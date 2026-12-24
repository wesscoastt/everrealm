import { Orchestra } from './Orchestra';
import { createSeededRandom } from '../../utils/random';

// The Everrealm score: original modal themes for each region, played by a director that leaves
// long stretches of quiet between statements, the way exploration music should.

const MODES = {
  ionian: [0, 2, 4, 5, 7, 9, 11],
  dorian: [0, 2, 3, 5, 7, 9, 10],
  phrygian: [0, 1, 3, 5, 7, 8, 10],
  lydian: [0, 2, 4, 6, 7, 9, 11],
  mixolydian: [0, 2, 4, 5, 7, 9, 10],
  aeolian: [0, 2, 3, 5, 7, 8, 10],
  /** Minor with the raised seventh: the Burnt Reach's old, hard country. */
  harmonic: [0, 2, 3, 5, 7, 8, 11],
  /** Phrygian with a major third: heat over the Glass Flats. */
  hijaz: [0, 1, 4, 5, 7, 8, 10],
  /** Lydian with a flat seventh: the Sallow Wood, where the Far Folk came down. */
  lydianDom: [0, 2, 4, 6, 7, 9, 10],
};

type Quality = 'maj' | 'min' | 'sus2' | 'sus4' | 'add9';
interface Chord { deg: number; q?: Quality; bars?: number }

export type ThemeId = 'title' | 'greenwake' | 'hollin' | 'crownroad' | 'brambledeep' | 'saltwind' | 'redstone' | 'starfall' | 'night' | 'deep'
  | 'ansbury' | 'harbour' | 'works' | 'hearth' | 'kirk' | 'holms' | 'inn' | 'festival'
  /** The long pieces: whole movements in several parts (see Part). */
  | 'heartland' | 'wildwood' | 'highlands' | 'dawn' | 'dusk'
  /** Morrow's own long pieces. */
  | 'keys' | 'amber' | 'held'
  /** Every dungeon and delve its own: the group dungeons' long pieces, the delves' slow themes. */
  | 'oldman' | 'kettle' | 'escapement' | 'kingsbarrow'
  | 'mortlake' | 'blackcut' | 'badger' | 'culvert' | 'smugglers' | 'tinner' | 'seep' | 'glimmer' | 'gullery' | 'hob' | 'holmsey' | 'priory'
  /** Verandah's own: the Sunken Temple, Black Gull Keep, the Tregarthen Vaults, the Drowned Cistern (in the manner of Soule's Oblivion). */
  | 'tidebell' | 'blackgull' | 'tregarthen' | 'cistern'
  /** Ten more, in the manner of Soule's Guild Wars and Oblivion and of Guild Wars 2's cities: Ansbury on a market
   * day, Gullmouth's quay, the Scarth fells, the green deeps, Kell's tinkers, Hollindale's meadows, rain at
   * night, the Glass Flats' caravans, Callis in the sun, and the Sickle's ice. */
  | 'charter' | 'shanty' | 'fells' | 'grove' | 'tinkers' | 'meadow' | 'rainfall' | 'caravan' | 'whitecity' | 'rime'
  /** Seven more (owner 2026-11-04: more varied, each region its own, Oblivion's mood): the Gannet cliffs, the fens, Tolmen
   * Moor, the Sunder's rift, ruins and abandoned keeps, the strange places, and a lament for the story's hard moments. */
  | 'cliffs' | 'fen' | 'moor' | 'rift' | 'ruins' | 'wonder' | 'lament'
  /** Four big ones (owner 2026-11-05: epic, in the manner of World of Warcraft's and the Elder Scrolls Online's scores): the
   * capital's anthem, a heroic march for the open country, a broad hymn for the high places, and the sea crossing. */
  | 'crown' | 'muster' | 'weather' | 'crossing'
  /** Every land its own (owner 2026-12-18: "different areas or continents have their own music soundtracks to fit the areas"):
   * Morrow's regions, towns and nights, which borrowed the Counties' until now; Inkholm; Gammer; the open sea; and Serra. */
  | 'glades' | 'amberwold' | 'bright' | 'sunder' | 'glassflats' | 'greywaste' | 'northgate' | 'tidewater' | 'vikings' | 'verandah' | 'coldharbour' | 'warmnight'
  | 'inkholm' | 'gammer' | 'opensea'
  | 'shingle' | 'stair' | 'sallow' | 'hill' | 'ambry' | 'ostra' | 'shelves' | 'cane' | 'pitch' | 'burnt' | 'debatable' | 'serranight'
  /** Serra's towns, its seven isles, the air above it, and everything under it. */
  | 'verrum' | 'perch' | 'landing' | 'longrow' | 'cullet' | 'kleft'
  | 'lazaret' | 'murra' | 'bellrocks' | 'saltholm' | 'corrie' | 'brother' | 'torama' | 'skyward'
  | 'underhill' | 'countinghouse' | 'abbey' | 'pitchbottom' | 'bonegallery' | 'sallowking'
  | 'ninefathom' | 'herring' | 'wethollow' | 'sawyers' | 'longcellar' | 'verrumtombs' | 'steps' | 'painted' | 'boiling' | 'teahole' | 'boring' | 'cellarglass';
type Lead = 'flute' | 'horn' | 'choir' | 'celesta' | 'strings' | 'oboe' | 'clarinet' | 'fiddle' | 'piano' | 'lute' | 'accordion' | 'glock'
  /** The flute an octave down (an alto flute, a shepherd's pipe), a marimba (rolled on the long notes), a recorder. */
  | 'lowflute' | 'marimba' | 'recorder';
/**
 * What the orchestra does under the tune, chord by chord, so a quiet piece keeps changing its colour:
 * pad (strings holding the chord), harp or lute (broken chords), pizz (a plucked ostinato in the bass),
 * pulse (spiccato quavers on the upper notes, the way a city theme moves), piano (an Alberti figure),
 * bells (glockenspiel on the off-beats), dance (a hand drum and strummed lute), march (drum on every beat,
 * timpani at the change), sparse (only the bass under a lone line).
 */
type Texture = 'pad' | 'harp' | 'lute' | 'pizz' | 'pulse' | 'piano' | 'bells' | 'dance' | 'march' | 'sparse'
  /** marimba: a marimba in three-three-two over a soft hand drum; swell: the strings breathing in and out like a sea
   * swell, a low harp note at each; drum: a slow big drum and open fifths low in the strings, a horn holding the root. */
  | 'marimba' | 'swell' | 'drum';

/**
 * One part of a long piece: its own progression and line, in its own key (a turn to the subdominant, a
 * lift to the relative major), quiet or with the whole orchestra in (tutti: horns doubling the line an
 * octave down, the choir holding the chords, timpani at each change, the strings swelling under it).
 * A piece's parts are played straight through, so it develops over three or four minutes instead of
 * stating a tune and stopping: a quiet opening, the theme, a development, a climax, a coda.
 */
interface Part {
  /** Semitones from the piece's own root. */
  key?: number;
  prog: Chord[];
  motif?: string;
  lead?: Lead;
  /** Bars a chord (2 if not given). */
  bars?: number;
  /** Rolling harp or celesta under it. */
  arp?: boolean;
  tutti?: boolean;
  /** Loudness against the piece's own (1). */
  dyn?: number;
}

interface Theme {
  id: ThemeId;
  /** A long piece: its parts, played through in order after the opening swell. */
  parts?: Part[];
  root: number; // MIDI of degree 0 in the pad octave
  mode: number[];
  bpm: number;
  prog: Chord[];
  /** Melodies as "degree:beats" tokens; r = rest. Degrees are relative to root + 12. */
  motifs: string[];
  lead: Lead[];
  pad: ('strings' | 'choir')[];
  vowel: 'ah' | 'oo' | 'eh';
  arp: 'harp' | 'celesta' | null;
  brightness: number;
  rest: [number, number];
  drone?: boolean;
  level: number;
  /** The textures it moves through, a section or a part at a time (none: the held pad, as before). */
  textures?: Texture[];
}

const THEMES: Record<ThemeId, Theme> = {
  // "Everrealm": the main theme. Aeolian on D, rising from the tonic to the fifth and settling back.
  title: {
    id: 'title', root: 50, mode: MODES.aeolian, bpm: 64,
    prog: [{ deg: 0 }, { deg: 5 }, { deg: 2 }, { deg: 6 }, { deg: 0 }, { deg: 3 }, { deg: 5 }, { deg: 4, q: 'maj' }],
    motifs: [
      '0:2 4:3 3:1 2:2 1:2 0:4 r:2 -2:2 0:2 1:2 2:6 r:2',
      '4:2 5:3 4:1 3:2 2:2 1:4 r:2 2:2 3:2 1:2 0:6 r:2',
      '7:3 6:1 4:4 5:2 4:2 3:4 2:2 3:2 4:2 1:2 0:8',
    ],
    lead: ['horn', 'choir', 'strings'], pad: ['strings', 'choir'], vowel: 'ah', arp: 'harp', brightness: 0.55, rest: [6, 10], level: 1,
  },
  // Hollindale: pastoral Mixolydian on G, flute over warm strings and harp.
  greenwake: {
    id: 'greenwake', root: 55, mode: MODES.mixolydian, bpm: 72,
    prog: [{ deg: 0 }, { deg: 3 }, { deg: 0 }, { deg: 6, q: 'maj' }, { deg: 5 }, { deg: 3 }, { deg: 0, q: 'add9' }, { deg: 4, q: 'sus4' }],
    motifs: [
      '4:1 5:1 4:1 2:1 1:2 2:1 0:3 r:2 4:1 5:1 7:2 6:1 5:3 r:2',
      '4:2 2:2 1:2 0:4 r:2 -1:1 0:1 2:2 1:6 r:2',
      '2:1 4:1 5:2 4:1 2:1 4:3 r:1 5:1 7:1 8:2 7:1 5:1 4:4 r:2',
    ],
    lead: ['flute', 'flute', 'strings'], pad: ['strings'], vowel: 'ah', arp: 'harp', brightness: 0.5, rest: [14, 26], level: 0.9,
  },
  // Hollin Ford: same family, lighter and closer, harp-led.
  hollin: {
    id: 'hollin', root: 55, mode: MODES.ionian, bpm: 80,
    prog: [{ deg: 0 }, { deg: 4 }, { deg: 5 }, { deg: 3 }, { deg: 0 }, { deg: 1 }, { deg: 3, q: 'add9' }, { deg: 4 }],
    motifs: [
      '0:1 2:1 4:1 5:1 4:2 2:2 3:1 2:1 1:2 0:4 r:2',
      '4:1 5:1 7:2 5:1 4:1 2:2 3:2 1:2 2:4 r:2',
    ],
    lead: ['flute', 'celesta'], pad: ['strings'], vowel: 'ah', arp: 'harp', brightness: 0.45, rest: [16, 28], level: 0.75,
  },
  // Turnpike: stately Lydian on C, horns over full strings.
  crownroad: {
    id: 'crownroad', root: 48, mode: MODES.lydian, bpm: 66,
    prog: [{ deg: 0 }, { deg: 1, q: 'maj' }, { deg: 0 }, { deg: 4 }, { deg: 5 }, { deg: 3 }, { deg: 0, q: 'add9' }, { deg: 4, q: 'sus4' }],
    motifs: [
      '0:2 2:2 4:4 3:2 4:2 5:4 4:2 2:2 1:4 0:6 r:2',
      '4:2 6:2 7:4 r:1 6:1 4:2 5:4 3:2 2:2 3:4 r:4',
    ],
    lead: ['horn', 'strings', 'horn'], pad: ['strings'], vowel: 'ah', arp: null, brightness: 0.6, rest: [14, 24], level: 0.95,
  },
  // Hagworm Wood: Phrygian on E, a hushed choir and celesta in the undergrowth.
  brambledeep: {
    id: 'brambledeep', root: 52, mode: MODES.phrygian, bpm: 54,
    prog: [{ deg: 0 }, { deg: 1, q: 'maj' }, { deg: 0, q: 'sus2' }, { deg: 6 }, { deg: 3 }, { deg: 1, q: 'maj' }, { deg: 0 }],
    motifs: [
      '0:3 1:1 0:4 r:2 4:2 5:2 4:4 r:2 3:2 2:2 1:3 0:5',
      '4:2 r:1 5:1 4:2 2:2 1:6 r:4 0:2 1:2 0:8',
    ],
    lead: ['choir', 'celesta', 'flute'], pad: ['choir', 'strings'], vowel: 'oo', arp: 'celesta', brightness: 0.3, rest: [18, 32], level: 0.85,
  },
  // Fleet: Dorian on A, wide and wistful, harp arpeggios like surf.
  saltwind: {
    id: 'saltwind', root: 45, mode: MODES.dorian, bpm: 76,
    prog: [{ deg: 0 }, { deg: 3, q: 'maj' }, { deg: 0 }, { deg: 6 }, { deg: 2 }, { deg: 3, q: 'maj' }, { deg: 4 }, { deg: 0, q: 'sus2' }],
    motifs: [
      '0:1 1:1 2:1 4:3 5:2 4:1 2:1 1:4 r:2 2:1 4:1 5:1 7:3 6:2 5:2 4:6 r:2',
      '7:2 5:2 4:2 2:2 3:3 2:1 0:6 r:4',
    ],
    lead: ['flute', 'choir', 'strings'], pad: ['strings', 'choir'], vowel: 'ah', arp: 'harp', brightness: 0.5, rest: [14, 26], level: 0.9,
  },
  // Raddle: Phrygian on D, dry and sparse; low drones and distant horn.
  redstone: {
    id: 'redstone', root: 50, mode: MODES.phrygian, bpm: 50,
    prog: [{ deg: 0, q: 'sus2' }, { deg: 1, q: 'maj' }, { deg: 0 }, { deg: 6 }, { deg: 0 }, { deg: 5 }, { deg: 1, q: 'maj' }, { deg: 0, q: 'sus4' }],
    motifs: [
      '0:4 r:2 1:2 0:6 r:4 3:3 2:1 1:4 0:6 r:4',
      '4:3 3:1 1:4 r:2 0:2 1:2 -2:2 0:8',
    ],
    lead: ['horn', 'flute'], pad: ['strings'], vowel: 'oo', arp: 'harp', brightness: 0.35, rest: [20, 34], drone: true, level: 0.85,
  },
  // Scarth: Lydian on E-flat, high and vast; choir carries the line.
  starfall: {
    id: 'starfall', root: 51, mode: MODES.lydian, bpm: 50,
    prog: [{ deg: 0, q: 'add9' }, { deg: 1, q: 'maj' }, { deg: 0 }, { deg: 2 }, { deg: 5 }, { deg: 1, q: 'maj' }, { deg: 0, q: 'sus2' }, { deg: 4 }],
    motifs: [
      '4:4 6:2 7:6 r:2 7:2 8:2 6:4 4:4 r:2 3:2 4:2 2:4 0:8 r:4',
      '7:4 9:2 8:2 7:6 r:2 4:2 6:2 5:8',
    ],
    lead: ['choir', 'strings', 'celesta'], pad: ['choir', 'strings'], vowel: 'ah', arp: 'celesta', brightness: 0.7, rest: [16, 30], level: 0.9,
  },
  // Night: Ionian on A-flat, celesta over very soft strings.
  night: {
    id: 'night', root: 44, mode: MODES.ionian, bpm: 54,
    prog: [{ deg: 0 }, { deg: 5 }, { deg: 3, q: 'add9' }, { deg: 4, q: 'sus4' }, { deg: 0 }, { deg: 2 }, { deg: 5 }, { deg: 3 }],
    motifs: [
      '4:2 2:1 1:1 2:4 r:2 4:2 5:1 4:1 2:4 r:2 1:2 0:6 r:4',
      '7:2 6:1 4:1 5:4 r:2 4:2 2:2 1:4 0:6 r:4',
    ],
    lead: ['celesta', 'flute'], pad: ['strings'], vowel: 'oo', arp: 'harp', brightness: 0.25, rest: [20, 36], level: 0.7,
  },
  // Ansbury: a processional in F, horns over strings and choir, for the Charter's city.
  ansbury: {
    id: 'ansbury', root: 53, mode: MODES.ionian, bpm: 70,
    prog: [{ deg: 0 }, { deg: 3 }, { deg: 4 }, { deg: 0 }, { deg: 5 }, { deg: 3 }, { deg: 1 }, { deg: 4, q: 'sus4' }],
    motifs: [
      '0:2 2:2 4:2 5:2 4:4 2:2 3:2 4:4 r:2 7:2 6:2 4:2 5:4 4:2 2:2 0:6 r:2',
      '4:2 4:1 5:1 7:4 5:2 4:2 2:4 r:2 3:2 2:2 1:2 0:6 r:2',
    ],
    lead: ['horn', 'strings', 'horn'], pad: ['strings', 'choir'], vowel: 'ah', arp: 'harp', brightness: 0.6, rest: [12, 22], level: 0.9,
  },
  // Gullmouth: a harbour air in D Dorian that wants to be danced to, flute over plucked harp.
  harbour: {
    id: 'harbour', root: 50, mode: MODES.dorian, bpm: 92,
    prog: [{ deg: 0 }, { deg: 3, q: 'maj' }, { deg: 0 }, { deg: 6 }, { deg: 0 }, { deg: 3, q: 'maj' }, { deg: 4 }, { deg: 0 }],
    motifs: [
      '0:1 2:1 4:1 5:1 4:1 2:1 3:2 1:2 0:2 r:2 4:1 5:1 7:2 5:1 4:1 2:4 r:2',
      '7:1 5:1 4:1 2:1 4:2 3:2 2:1 1:1 0:4 r:2',
    ],
    lead: ['flute', 'flute', 'strings'], pad: ['strings'], vowel: 'ah', arp: 'harp', brightness: 0.5, rest: [12, 22], level: 0.85,
  },
  // Harrowgate Works: low A minor under a drone, horns at a distance, the sound of shifts.
  works: {
    id: 'works', root: 45, mode: MODES.aeolian, bpm: 58,
    prog: [{ deg: 0, q: 'sus4' }, { deg: 5 }, { deg: 6 }, { deg: 0 }, { deg: 3 }, { deg: 5 }, { deg: 4, q: 'maj' }, { deg: 0 }],
    motifs: [
      '0:2 r:1 0:1 3:2 2:2 0:4 r:2 -2:2 -1:2 0:6 r:4',
      '4:3 3:1 2:2 0:2 1:4 r:2 0:8',
    ],
    lead: ['horn', 'strings'], pad: ['strings'], vowel: 'oo', arp: null, brightness: 0.3, rest: [18, 30], drone: true, level: 0.9,
  },
  // Hamlets and camps (Kelderby, Fellers' Camp, the Waystation): fireside G, flute and celesta.
  hearth: {
    id: 'hearth', root: 55, mode: MODES.ionian, bpm: 76,
    prog: [{ deg: 0 }, { deg: 3 }, { deg: 0 }, { deg: 4 }, { deg: 5 }, { deg: 3 }, { deg: 4, q: 'sus4' }, { deg: 0 }],
    motifs: [
      '2:1 1:1 0:2 4:2 2:2 3:4 r:2 5:1 4:1 3:2 2:2 1:2 0:6 r:2',
      '0:2 2:1 4:1 5:2 4:2 2:6 r:2',
    ],
    lead: ['flute', 'celesta'], pad: ['strings'], vowel: 'ah', arp: 'harp', brightness: 0.4, rest: [16, 28], level: 0.75,
  },
  // The Glass Kirk: a slow choir in B, celesta like light off crystal.
  kirk: {
    id: 'kirk', root: 47, mode: MODES.ionian, bpm: 46,
    prog: [{ deg: 0, q: 'add9' }, { deg: 3 }, { deg: 5 }, { deg: 4, q: 'sus4' }, { deg: 0 }, { deg: 1 }, { deg: 3 }, { deg: 0 }],
    motifs: [
      '0:4 2:2 4:6 r:2 5:2 4:2 2:4 1:4 0:8 r:4',
      '4:4 5:4 7:8 r:2 6:2 5:2 4:8',
    ],
    lead: ['choir', 'choir', 'strings'], pad: ['choir'], vowel: 'oo', arp: 'celesta', brightness: 0.55, rest: [14, 26], level: 1.6,
  },
  // The Weatherholms: high Lydian A-flat, celesta and choir with a lot of air under them.
  holms: {
    id: 'holms', root: 56, mode: MODES.lydian, bpm: 48,
    prog: [{ deg: 0, q: 'add9' }, { deg: 1, q: 'maj' }, { deg: 0 }, { deg: 5 }, { deg: 2 }, { deg: 1, q: 'maj' }, { deg: 0, q: 'sus2' }, { deg: 4 }],
    motifs: [
      '7:4 8:2 9:6 r:2 7:2 6:2 4:8 r:4',
      '4:2 6:2 7:4 9:4 8:2 7:2 6:8',
    ],
    lead: ['celesta', 'choir', 'flute'], pad: ['choir', 'strings'], vowel: 'ah', arp: 'celesta', brightness: 0.8, rest: [16, 28], level: 0.85,
  },
  // Indoors in a town: an inn tune in F Mixolydian, close and easy.
  inn: {
    id: 'inn', root: 53, mode: MODES.mixolydian, bpm: 96,
    prog: [{ deg: 0 }, { deg: 6, q: 'maj' }, { deg: 0 }, { deg: 3 }, { deg: 0 }, { deg: 6, q: 'maj' }, { deg: 4 }, { deg: 0 }],
    motifs: [
      '0:1 1:1 2:1 4:1 2:1 1:1 0:2 4:1 5:1 4:1 2:1 1:4 r:2',
      '4:1 5:1 7:1 5:1 4:1 2:1 4:2 2:1 1:1 0:4 r:2',
    ],
    lead: ['flute', 'celesta', 'flute'], pad: ['strings'], vowel: 'ah', arp: 'harp', brightness: 0.45, rest: [10, 18], level: 0.7,
  },
  // A festival on the green: a jig in G, hardly stopping for breath.
  festival: {
    id: 'festival', root: 55, mode: MODES.ionian, bpm: 112,
    prog: [{ deg: 0 }, { deg: 4 }, { deg: 0 }, { deg: 4 }, { deg: 3 }, { deg: 0 }, { deg: 4 }, { deg: 0 }],
    motifs: [
      '4:1 4:1 5:1 7:1 5:1 4:1 2:2 0:1 2:1 4:1 2:1 1:2 r:1 4:1 4:1 5:1 7:1 9:1 7:1 5:2 4:1 2:1 1:1 2:1 0:3 r:1',
      '7:1 5:1 4:1 5:1 7:2 4:2 5:1 4:1 2:1 4:1 5:2 2:2 4:1 2:1 1:1 2:1 0:4 r:2',
    ],
    lead: ['flute', 'flute', 'strings'], pad: ['strings'], vowel: 'ah', arp: 'harp', brightness: 0.6, rest: [4, 8], level: 0.65,
  },
  // ---- The long pieces. Original themes in the manner of the great open-world scores: warm modal
  // harmony, long-breathed lines, the orchestra gathering to a climax and falling away. Each plays
  // about three to four minutes before the quiet comes back.

  // "The Charter Road": D major, for the open country of the heartland. Strings and harp, then the
  // horns take the tune into G, then everyone together, then the choir alone.
  heartland: {
    id: 'heartland', root: 50, mode: MODES.ionian, bpm: 66,
    prog: [{ deg: 0 }, { deg: 5 }, { deg: 3 }, { deg: 4, q: 'sus4' }],
    motifs: [], lead: ['flute'], pad: ['strings', 'choir'], vowel: 'ah', arp: 'harp', brightness: 0.6, rest: [30, 50], level: 1,
    parts: [
      { prog: [{ deg: 0 }, { deg: 5 }, { deg: 3 }, { deg: 4, q: 'sus4' }, { deg: 0 }, { deg: 2 }, { deg: 3 }, { deg: 4 }], motif: '0:2 1:1 2:1 4:4 3:2 2:2 1:4 r:2 2:2 3:2 4:2 5:4 4:2 2:2 3:6 r:2', lead: 'flute', arp: true, dyn: 0.85 },
      { key: 5, prog: [{ deg: 0 }, { deg: 4 }, { deg: 5 }, { deg: 3 }, { deg: 0 }, { deg: 4 }, { deg: 3, q: 'add9' }, { deg: 4, q: 'sus4' }], motif: '4:3 5:1 4:2 2:2 0:4 r:2 1:2 2:2 3:3 2:1 1:4 r:2 4:2 7:2 6:2 5:2 4:6 r:2', lead: 'horn' },
      { prog: [{ deg: 5 }, { deg: 3 }, { deg: 0 }, { deg: 4 }, { deg: 5 }, { deg: 3 }, { deg: 4 }, { deg: 0 }], motif: '7:4 6:2 4:2 5:4 4:2 2:2 3:4 4:2 5:2 4:8 r:2 2:2 4:2 7:6 r:2', lead: 'strings', tutti: true, dyn: 0.7 },
      { prog: [{ deg: 3, q: 'add9', bars: 3 }, { deg: 0, bars: 3 }, { deg: 3, bars: 3 }, { deg: 0, q: 'sus2', bars: 4 }], motif: '4:4 2:4 1:4 0:8', lead: 'choir', dyn: 0.7 },
    ],
  },
  // "The Deep Wood": E Dorian, for Hagworm and the forests. Flute in the undergrowth, the choir in G,
  // the strings and horns rising out of it, and the celesta left alone at the end.
  wildwood: {
    id: 'wildwood', root: 52, mode: MODES.dorian, bpm: 58,
    prog: [{ deg: 0 }, { deg: 3 }, { deg: 0 }, { deg: 6 }],
    motifs: [], lead: ['flute'], pad: ['strings', 'choir'], vowel: 'oo', arp: 'celesta', brightness: 0.4, rest: [30, 50], level: 0.95,
    parts: [
      { prog: [{ deg: 0 }, { deg: 3 }, { deg: 0 }, { deg: 6 }, { deg: 0 }, { deg: 2 }, { deg: 3 }, { deg: 4 }], motif: '0:2 2:2 3:3 2:1 0:4 r:2 4:2 3:2 2:2 3:2 1:6 r:2', lead: 'flute', arp: true, dyn: 0.85 },
      { key: 3, prog: [{ deg: 0 }, { deg: 5 }, { deg: 3 }, { deg: 4 }, { deg: 0 }, { deg: 5 }, { deg: 1 }, { deg: 4, q: 'sus4' }], motif: '4:4 5:2 4:2 2:4 r:2 3:2 4:2 2:2 0:8 r:2', lead: 'choir' },
      { prog: [{ deg: 5 }, { deg: 3 }, { deg: 0 }, { deg: 6 }, { deg: 5 }, { deg: 3 }, { deg: 4, q: 'maj' }, { deg: 0 }], motif: '7:3 8:1 7:2 5:2 4:4 3:2 4:2 5:4 4:2 3:2 2:4 r:2 0:4 1:2 2:2 0:8', lead: 'strings', tutti: true, dyn: 0.74 },
      { prog: [{ deg: 0, q: 'sus2', bars: 3 }, { deg: 3, bars: 3 }, { deg: 0, q: 'sus2', bars: 4 }], motif: '4:2 3:2 2:4 0:8', lead: 'celesta', arp: true, dyn: 0.6 },
    ],
  },
  // "The High Places": A minor, for the Scarth and the hard country. Horn over drums at a distance,
  // the choir in D, the whole orchestra at full stretch, then a horn alone on the wind.
  highlands: {
    id: 'highlands', root: 45, mode: MODES.aeolian, bpm: 60,
    prog: [{ deg: 0 }, { deg: 5 }, { deg: 2 }, { deg: 6 }],
    motifs: [], lead: ['horn'], pad: ['strings', 'choir'], vowel: 'ah', arp: 'harp', brightness: 0.55, rest: [30, 50], drone: true, level: 1,
    parts: [
      { prog: [{ deg: 0 }, { deg: 5 }, { deg: 2 }, { deg: 6 }, { deg: 0 }, { deg: 5 }, { deg: 3 }, { deg: 4, q: 'maj' }], motif: '0:2 2:2 3:4 4:2 3:2 2:4 r:2 0:2 -1:2 0:2 2:6 r:2', lead: 'horn', dyn: 0.9 },
      { key: 5, prog: [{ deg: 0 }, { deg: 3 }, { deg: 5 }, { deg: 4, q: 'maj' }, { deg: 0 }, { deg: 6 }, { deg: 5 }, { deg: 4, q: 'sus4' }], motif: '4:4 3:2 2:2 3:4 1:4 r:2 2:2 3:2 4:2 5:6 r:2', lead: 'choir', arp: true },
      { prog: [{ deg: 5 }, { deg: 6 }, { deg: 0 }, { deg: 4, q: 'maj' }, { deg: 5 }, { deg: 6 }, { deg: 2 }, { deg: 4, q: 'maj' }], motif: '7:4 9:2 7:2 5:4 4:2 5:2 7:6 r:2 9:2 7:2 5:2 4:2 3:4 2:2 0:6', lead: 'strings', tutti: true, dyn: 0.62 },
      { prog: [{ deg: 0, q: 'sus4', bars: 3 }, { deg: 5, bars: 3 }, { deg: 6, bars: 3 }, { deg: 0, bars: 4 }], motif: '4:4 2:4 0:8', lead: 'horn', dyn: 0.65 },
    ],
  },
  // "First Light": G Lydian, for the early morning. The flute over a slow harp, the strings in D,
  // and a celesta going quietly back to the start.
  dawn: {
    id: 'dawn', root: 55, mode: MODES.lydian, bpm: 62,
    prog: [{ deg: 0 }, { deg: 1, q: 'maj' }, { deg: 0 }, { deg: 4 }],
    motifs: [], lead: ['flute'], pad: ['strings'], vowel: 'ah', arp: 'harp', brightness: 0.55, rest: [30, 50], level: 0.85,
    parts: [
      { prog: [{ deg: 0 }, { deg: 1, q: 'maj' }, { deg: 0 }, { deg: 4 }, { deg: 5 }, { deg: 3 }, { deg: 0, q: 'add9' }, { deg: 4, q: 'sus4' }], motif: '4:2 6:2 7:4 6:2 4:2 2:4 r:2 1:2 2:2 4:4 r:4', lead: 'flute', arp: true, dyn: 0.8 },
      { key: 7, prog: [{ deg: 0 }, { deg: 3 }, { deg: 4 }, { deg: 0 }, { deg: 5 }, { deg: 3 }, { deg: 1 }, { deg: 4 }], motif: '0:2 2:2 4:2 5:2 4:4 2:4 r:2 3:2 4:2 2:2 1:6', lead: 'strings' },
      { prog: [{ deg: 0, q: 'add9', bars: 4 }, { deg: 1, q: 'maj', bars: 4 }, { deg: 0, bars: 4 }], motif: '7:4 6:4 4:8', lead: 'celesta', arp: true, dyn: 0.65 },
    ],
  },
  // "Evensong": B Dorian, for the end of the day. Strings carrying it, the horn answering a tone
  // lower, the choir to put it to bed.
  dusk: {
    id: 'dusk', root: 47, mode: MODES.dorian, bpm: 56,
    prog: [{ deg: 0 }, { deg: 3 }, { deg: 6 }, { deg: 2 }],
    motifs: [], lead: ['strings'], pad: ['strings', 'choir'], vowel: 'oo', arp: 'harp', brightness: 0.4, rest: [30, 50], level: 0.85,
    parts: [
      { prog: [{ deg: 0 }, { deg: 3 }, { deg: 6 }, { deg: 2 }, { deg: 0 }, { deg: 3 }, { deg: 4 }, { deg: 0 }], motif: '2:2 3:2 4:4 3:2 2:2 0:4 r:2 -1:2 0:2 2:2 1:6 r:2', lead: 'strings', arp: true, dyn: 0.85 },
      { key: -2, prog: [{ deg: 5 }, { deg: 3 }, { deg: 0 }, { deg: 4, q: 'sus4' }, { deg: 5 }, { deg: 3 }, { deg: 4 }, { deg: 0 }], motif: '4:4 5:2 4:2 3:4 2:4 r:2 1:2 2:2 0:8', lead: 'horn' },
      { prog: [{ deg: 0, q: 'sus2', bars: 4 }, { deg: 3, bars: 4 }, { deg: 0, bars: 4 }], motif: '4:4 2:4 0:8', lead: 'choir', dyn: 0.7 },
    ],
  },
  // Underground: no tune at all, just held low voices and the odd pluck.
  deep: {
    id: 'deep', root: 48, mode: MODES.phrygian, bpm: 40,
    prog: [{ deg: 0, q: 'sus2' }, { deg: 1, q: 'maj' }, { deg: 0, q: 'sus4' }, { deg: 6 }],
    motifs: [],
    lead: [], pad: ['choir'], vowel: 'oo', arp: 'harp', brightness: 0.2, rest: [12, 24], drone: true, level: 1.25,
  },

  // ---- Morrow's long pieces: warmer, older, further from home.

  // "Salt and Sun": A Mixolydian, for the Keys and the Bright. Flute and harp over the islands, the
  // strings taking it up a fourth, everyone in, and the harp left with the sea.
  keys: {
    id: 'keys', root: 57, mode: MODES.mixolydian, bpm: 70,
    prog: [{ deg: 0 }, { deg: 6, q: 'maj' }, { deg: 3 }, { deg: 0 }],
    motifs: [], lead: ['flute'], pad: ['strings'], vowel: 'ah', arp: 'harp', brightness: 0.62, rest: [30, 50], level: 0.9,
    parts: [
      { prog: [{ deg: 0 }, { deg: 6, q: 'maj' }, { deg: 3 }, { deg: 0 }, { deg: 4, q: 'min' }, { deg: 3 }, { deg: 6, q: 'maj' }, { deg: 0, q: 'sus4' }], motif: '4:1 5:1 7:2 5:2 4:2 2:4 r:2 4:1 2:1 0:2 1:2 2:6 r:2', lead: 'flute', arp: true, dyn: 0.85 },
      { key: 5, prog: [{ deg: 0 }, { deg: 3 }, { deg: 4, q: 'min' }, { deg: 6, q: 'maj' }, { deg: 0 }, { deg: 5 }, { deg: 3 }, { deg: 4, q: 'sus4' }], motif: '2:2 4:2 5:3 4:1 2:2 0:4 r:2 5:2 7:2 6:2 4:6 r:2', lead: 'strings' },
      { prog: [{ deg: 3 }, { deg: 6, q: 'maj' }, { deg: 0 }, { deg: 4, q: 'min' }, { deg: 3 }, { deg: 6, q: 'maj' }, { deg: 4 }, { deg: 0 }], motif: '7:3 9:1 7:2 5:2 4:4 5:2 7:2 9:4 7:2 6:2 4:8', lead: 'horn', tutti: true, dyn: 0.72 },
      { prog: [{ deg: 0, q: 'add9', bars: 3 }, { deg: 6, q: 'maj', bars: 3 }, { deg: 0, q: 'sus2', bars: 4 }], motif: '4:4 2:4 0:8', lead: 'celesta', arp: true, dyn: 0.6 },
    ],
  },
  // "The Amber Light": E Lydian, for the Amberwold and the Glades. The celesta among old trees, a flute
  // answering it in B, the strings rising, and the choir alone at the end.
  amber: {
    id: 'amber', root: 52, mode: MODES.lydian, bpm: 58,
    prog: [{ deg: 0 }, { deg: 1, q: 'maj' }, { deg: 5 }, { deg: 4 }],
    motifs: [], lead: ['celesta'], pad: ['strings', 'choir'], vowel: 'oo', arp: 'celesta', brightness: 0.5, rest: [30, 50], level: 0.9,
    parts: [
      { prog: [{ deg: 0 }, { deg: 1, q: 'maj' }, { deg: 5 }, { deg: 4 }, { deg: 0, q: 'add9' }, { deg: 1, q: 'maj' }, { deg: 2 }, { deg: 4, q: 'sus4' }], motif: '0:2 3:2 4:4 6:2 4:2 2:4 r:2 3:2 4:2 1:2 2:6 r:2', lead: 'celesta', arp: true, dyn: 0.8 },
      { key: 7, prog: [{ deg: 0 }, { deg: 3 }, { deg: 5 }, { deg: 4 }, { deg: 0 }, { deg: 1, q: 'maj' }, { deg: 3 }, { deg: 4 }], motif: '4:3 3:1 4:2 6:2 7:4 r:2 6:2 4:2 3:2 4:6 r:2', lead: 'flute' },
      { prog: [{ deg: 5 }, { deg: 4 }, { deg: 0 }, { deg: 1, q: 'maj' }, { deg: 5 }, { deg: 2 }, { deg: 4 }, { deg: 0 }], motif: '7:4 8:2 7:2 6:4 4:2 6:2 7:6 r:2 4:2 6:2 4:2 3:2 2:4 0:6', lead: 'strings', tutti: true, dyn: 0.7 },
      { prog: [{ deg: 0, q: 'sus2', bars: 4 }, { deg: 1, q: 'maj', bars: 4 }, { deg: 0, bars: 4 }], motif: '6:4 4:4 0:8', lead: 'choir', dyn: 0.62 },
    ],
  },
  // "The Long Barrows": C minor, for the Held, the Sunder and the Greywaste. A horn far off over a
  // drone, the choir in F, the whole orchestra heavy and slow, and the horn again, nearer.
  held: {
    id: 'held', root: 48, mode: MODES.aeolian, bpm: 52,
    prog: [{ deg: 0 }, { deg: 6 }, { deg: 5 }, { deg: 4, q: 'maj' }],
    motifs: [], lead: ['horn'], pad: ['strings', 'choir'], vowel: 'ah', arp: 'harp', brightness: 0.4, rest: [30, 50], drone: true, level: 1,
    parts: [
      { prog: [{ deg: 0 }, { deg: 6 }, { deg: 5 }, { deg: 4, q: 'maj' }, { deg: 0 }, { deg: 3 }, { deg: 5 }, { deg: 4, q: 'sus4' }], motif: '0:4 2:2 3:2 4:4 3:2 2:2 0:6 r:2 -2:2 -1:2 0:8 r:2', lead: 'horn', dyn: 0.85 },
      { key: 5, prog: [{ deg: 0 }, { deg: 5 }, { deg: 3 }, { deg: 4, q: 'maj' }, { deg: 0 }, { deg: 6 }, { deg: 3 }, { deg: 4, q: 'maj' }], motif: '4:4 5:2 4:2 3:4 2:4 r:2 3:2 2:2 0:2 2:6 r:2', lead: 'choir', arp: true },
      { prog: [{ deg: 5 }, { deg: 3 }, { deg: 0 }, { deg: 4, q: 'maj' }, { deg: 5 }, { deg: 6 }, { deg: 4, q: 'maj' }, { deg: 0 }], motif: '7:4 8:2 7:2 5:4 3:2 4:2 5:6 r:2 7:2 5:2 4:2 3:2 2:4 0:8', lead: 'strings', tutti: true, dyn: 0.66 },
      { prog: [{ deg: 0, q: 'sus4', bars: 3 }, { deg: 6, bars: 3 }, { deg: 0, bars: 4 }], motif: '4:4 3:4 0:8', lead: 'horn', dyn: 0.62 },
    ],
  },

  // ---- The group dungeons: each a long piece of its own, for the hour or so a run takes.

  // "The Old Man's Workings": C Dorian, slow. A horn down the drift, the strings coming in under it in
  // F, the orchestra heavy as rock, and a celesta dripping like water at the end.
  oldman: {
    id: 'oldman', root: 48, mode: MODES.dorian, bpm: 50,
    prog: [{ deg: 0 }, { deg: 3 }, { deg: 6 }, { deg: 0 }],
    motifs: [], lead: ['horn'], pad: ['strings', 'choir'], vowel: 'oo', arp: 'harp', brightness: 0.3, rest: [20, 34], drone: true, level: 1.1,
    parts: [
      { prog: [{ deg: 0 }, { deg: 3 }, { deg: 6 }, { deg: 0 }, { deg: 2 }, { deg: 3 }, { deg: 4 }, { deg: 0, q: 'sus4' }], motif: '0:3 2:1 3:4 2:2 0:2 -2:4 r:2 0:2 3:2 5:2 3:6 r:2', lead: 'horn', dyn: 0.8 },
      { key: 5, prog: [{ deg: 0 }, { deg: 6 }, { deg: 3 }, { deg: 4 }, { deg: 0 }, { deg: 5 }, { deg: 3 }, { deg: 4, q: 'sus4' }], motif: '4:4 3:2 2:2 0:4 r:2 2:2 3:2 4:2 5:6 r:2', lead: 'strings', arp: true },
      { prog: [{ deg: 3 }, { deg: 0 }, { deg: 6 }, { deg: 4, q: 'maj' }, { deg: 3 }, { deg: 0 }, { deg: 4, q: 'maj' }, { deg: 0 }], motif: '7:4 5:2 4:2 3:4 4:2 5:2 7:6 r:2 5:2 4:2 3:2 2:2 0:8', lead: 'strings', tutti: true, dyn: 0.62 },
      { prog: [{ deg: 0, q: 'sus2', bars: 4 }, { deg: 6, bars: 4 }, { deg: 0, bars: 4 }], motif: '4:2 r:2 3:2 r:2 2:4 0:8', lead: 'celesta', arp: true, dyn: 0.55 },
    ],
  },
  // "Under the Kettle": F sharp minor, glass and cold. The celesta in the ice, the choir in B, the
  // strings rising toward the light below, and the choir alone again.
  kettle: {
    id: 'kettle', root: 54, mode: MODES.aeolian, bpm: 46,
    prog: [{ deg: 0, q: 'sus2' }, { deg: 5 }, { deg: 2 }, { deg: 6 }],
    motifs: [], lead: ['celesta'], pad: ['choir', 'strings'], vowel: 'oo', arp: 'celesta', brightness: 0.45, rest: [20, 34], level: 1.05,
    parts: [
      { prog: [{ deg: 0, q: 'sus2' }, { deg: 5 }, { deg: 2 }, { deg: 6 }, { deg: 0 }, { deg: 3 }, { deg: 5 }, { deg: 4, q: 'sus4' }], motif: '7:2 4:2 2:2 4:2 0:4 r:2 7:2 9:2 7:2 4:6 r:2', lead: 'celesta', arp: true, dyn: 0.8 },
      { key: 5, prog: [{ deg: 0 }, { deg: 5 }, { deg: 3 }, { deg: 4, q: 'maj' }, { deg: 0 }, { deg: 6 }, { deg: 5 }, { deg: 4, q: 'sus4' }], motif: '4:4 2:2 4:2 5:4 4:4 r:2 2:2 1:2 0:8', lead: 'choir' },
      { prog: [{ deg: 5 }, { deg: 6 }, { deg: 2 }, { deg: 4, q: 'maj' }, { deg: 5 }, { deg: 6 }, { deg: 0 }, { deg: 4, q: 'maj' }], motif: '4:2 5:2 7:4 9:2 7:2 5:4 4:4 r:2 7:2 9:2 11:4 9:2 7:2 4:8', lead: 'strings', tutti: true, dyn: 0.6 },
      { prog: [{ deg: 0, q: 'sus2', bars: 4 }, { deg: 5, bars: 4 }, { deg: 0, q: 'sus2', bars: 4 }], motif: '7:4 4:4 0:8', lead: 'choir', dyn: 0.55 },
    ],
  },
  // "The Escapement": G Phrygian, quicker, like a mechanism. The harp ticking, a horn over the wheels
  // in C, the whole orchestra driving, then the harp winding down.
  escapement: {
    id: 'escapement', root: 43, mode: MODES.phrygian, bpm: 64,
    prog: [{ deg: 0 }, { deg: 1, q: 'maj' }, { deg: 0 }, { deg: 6 }],
    motifs: [], lead: ['strings'], pad: ['strings'], vowel: 'ah', arp: 'harp', brightness: 0.45, rest: [20, 34], drone: true, level: 1.05,
    parts: [
      { prog: [{ deg: 0 }, { deg: 1, q: 'maj' }, { deg: 0 }, { deg: 6 }, { deg: 0 }, { deg: 1, q: 'maj' }, { deg: 3 }, { deg: 4 }], motif: '0:1 1:1 0:1 1:1 3:2 1:2 0:4 r:2 0:1 1:1 3:1 4:1 5:4 r:2', lead: 'strings', arp: true, dyn: 0.8 },
      { key: 5, prog: [{ deg: 0 }, { deg: 6 }, { deg: 5 }, { deg: 1, q: 'maj' }, { deg: 0 }, { deg: 3 }, { deg: 4 }, { deg: 1, q: 'maj' }], motif: '4:2 5:2 4:2 3:2 1:4 0:4 r:2 3:2 4:2 5:2 7:6 r:2', lead: 'horn', arp: true },
      { prog: [{ deg: 0 }, { deg: 1, q: 'maj' }, { deg: 5 }, { deg: 6 }, { deg: 0 }, { deg: 1, q: 'maj' }, { deg: 4 }, { deg: 0 }], motif: '7:2 8:2 7:2 5:2 4:2 5:2 7:4 r:2 8:2 7:2 5:2 4:2 1:2 0:8', lead: 'strings', tutti: true, dyn: 0.66 },
      { prog: [{ deg: 0, bars: 3 }, { deg: 1, q: 'maj', bars: 3 }, { deg: 0, q: 'sus4', bars: 4 }], motif: '4:2 3:2 1:2 0:10', lead: 'celesta', arp: true, dyn: 0.55 },
    ],
  },
  // "Kingsbarrow": D minor, the grandest of them. The choir in the hall of the kneeling dead, a horn
  // answering in G, the whole orchestra for the old king, and the choir putting him back to sleep.
  kingsbarrow: {
    id: 'kingsbarrow', root: 50, mode: MODES.aeolian, bpm: 44,
    prog: [{ deg: 0 }, { deg: 5 }, { deg: 3 }, { deg: 4, q: 'maj' }],
    motifs: [], lead: ['choir'], pad: ['choir', 'strings'], vowel: 'ah', arp: 'harp', brightness: 0.35, rest: [20, 34], drone: true, level: 1.1,
    parts: [
      { prog: [{ deg: 0 }, { deg: 5 }, { deg: 3 }, { deg: 4, q: 'maj' }, { deg: 0 }, { deg: 6 }, { deg: 5 }, { deg: 4, q: 'sus4' }], motif: '0:4 1:2 2:2 3:4 2:4 r:2 0:2 -1:2 0:8 r:2', lead: 'choir', dyn: 0.85 },
      { key: 5, prog: [{ deg: 0 }, { deg: 3 }, { deg: 6 }, { deg: 4, q: 'maj' }, { deg: 0 }, { deg: 5 }, { deg: 3 }, { deg: 4, q: 'maj' }], motif: '4:4 5:2 4:2 2:4 0:4 r:2 2:2 3:2 4:2 7:6 r:2', lead: 'horn', arp: true },
      { prog: [{ deg: 5 }, { deg: 3 }, { deg: 0 }, { deg: 4, q: 'maj' }, { deg: 5 }, { deg: 6 }, { deg: 2 }, { deg: 4, q: 'maj' }], motif: '7:4 9:2 7:2 5:4 4:2 5:2 7:8 r:2 9:2 7:2 5:2 4:2 2:4 0:8', lead: 'strings', tutti: true, dyn: 0.64 },
      { prog: [{ deg: 0, q: 'sus4', bars: 4 }, { deg: 5, bars: 4 }, { deg: 0, bars: 4 }], motif: '4:4 2:4 0:8', lead: 'choir', dyn: 0.55 },
    ],
  },

  // ---- Verandah's dungeons and delves (owner 2026-11-07: "think Jeremy Soule, Oblivion"): long and modal, warm under
  // the dark, every one in parts so it travels, and quiet between statements.

  // "Tidebell": the Sunken Temple. E Phrygian, the drowned temple of the bell: a celesta tolling the half-step down,
  // a choir on "oo" a long way under the water, low strings holding the floor, and in the second part a horn, once,
  // the prior's office still being sung; the last part lets the bell ring alone.
  tidebell: {
    id: 'tidebell', root: 52, mode: MODES.phrygian, bpm: 42,
    prog: [{ deg: 0 }, { deg: 1, q: 'maj' }, { deg: 0 }, { deg: 6 }],
    motifs: [], lead: ['celesta', 'choir'], pad: ['choir', 'strings'], vowel: 'oo', arp: 'celesta', brightness: 0.22, rest: [18, 30], drone: true, level: 1.15,
    parts: [
      { prog: [{ deg: 0, bars: 2 }, { deg: 1, q: 'maj', bars: 2 }, { deg: 0, bars: 2 }, { deg: 6, bars: 2 }], motif: '4:2 r:2 4:2 3:2 1:4 0:8 r:4', lead: 'celesta', dyn: 0.6 },
      { prog: [{ deg: 0 }, { deg: 5 }, { deg: 1, q: 'maj' }, { deg: 0 }, { deg: 3 }, { deg: 1, q: 'maj' }, { deg: 6 }, { deg: 0 }], motif: '0:4 1:4 3:2 4:2 3:4 1:4 0:8 r:2', lead: 'choir', dyn: 0.8 },
      { key: 3, prog: [{ deg: 0 }, { deg: 3 }, { deg: 4, q: 'sus4' }, { deg: 0 }], motif: '4:6 5:2 4:4 2:4 0:8 r:4', lead: 'horn', arp: true, dyn: 0.7 },
      { prog: [{ deg: 0, q: 'sus2', bars: 4 }, { deg: 1, q: 'maj', bars: 4 }], motif: '4:2 r:6 4:2 r:6 1:8', lead: 'celesta', dyn: 0.45 },
    ],
  },
  // "Black Gull": the keep. G minor and grey weather: a harp walking like a watch on the wall, strings swelling like
  // the sea against the cliff, a horn calling from the tower, and the false lamp in the flute at the end.
  blackgull: {
    id: 'blackgull', root: 55, mode: MODES.aeolian, bpm: 58,
    prog: [{ deg: 0 }, { deg: 5 }, { deg: 6 }, { deg: 4, q: 'maj' }],
    motifs: [], lead: ['horn', 'strings'], pad: ['strings'], vowel: 'ah', arp: 'harp', brightness: 0.4, rest: [10, 20], drone: false, level: 1.05,
    parts: [
      { prog: [{ deg: 0 }, { deg: 5 }, { deg: 6 }, { deg: 4, q: 'maj' }], motif: '0:2 2:2 3:2 4:2 3:4 2:2 0:2 -1:4 0:4', lead: 'horn', arp: true, dyn: 0.75 },
      { prog: [{ deg: 5 }, { deg: 3 }, { deg: 0 }, { deg: 4, q: 'maj' }, { deg: 5 }, { deg: 6 }, { deg: 2 }, { deg: 4, q: 'maj' }], motif: '7:4 5:2 4:2 3:4 4:4 7:6 r:2 5:2 4:2 3:2 2:2 0:8', lead: 'strings', tutti: true, dyn: 0.9 },
      { key: 5, prog: [{ deg: 0 }, { deg: 3 }, { deg: 4, q: 'maj' }, { deg: 0 }], motif: '4:2 5:2 7:4 5:2 4:2 2:4 0:8', lead: 'horn', dyn: 0.8 },
      { prog: [{ deg: 0, bars: 2 }, { deg: 6, bars: 2 }, { deg: 0, q: 'sus4', bars: 4 }], motif: '9:4 7:4 4:8 r:4 2:4 0:8', lead: 'flute', dyn: 0.5 },
    ],
  },
  // "Tregarthen": the Vaults. B minor, a household's lament: strings in long breaths, the choir on "ah" answering, the
  // harp turning slowly through the tombs, and a horn in D for the lord who got up; the end comes down a step at a time.
  tregarthen: {
    id: 'tregarthen', root: 47, mode: MODES.aeolian, bpm: 40,
    prog: [{ deg: 0 }, { deg: 3 }, { deg: 5 }, { deg: 4, q: 'maj' }],
    motifs: [], lead: ['strings', 'choir'], pad: ['choir', 'strings'], vowel: 'ah', arp: 'harp', brightness: 0.3, rest: [18, 32], drone: true, level: 1.1,
    parts: [
      { prog: [{ deg: 0 }, { deg: 3 }, { deg: 5 }, { deg: 4, q: 'maj' }, { deg: 0 }, { deg: 6 }, { deg: 3 }, { deg: 4, q: 'sus4' }], motif: '0:4 2:2 3:2 4:6 3:2 2:4 0:8 r:4', lead: 'strings', arp: true, dyn: 0.7 },
      { prog: [{ deg: 5 }, { deg: 3 }, { deg: 0 }, { deg: 4, q: 'maj' }], motif: '4:4 5:4 7:8 5:4 4:4 2:8', lead: 'choir', dyn: 0.75 },
      { key: 3, prog: [{ deg: 0 }, { deg: 5 }, { deg: 3 }, { deg: 4, q: 'maj' }], motif: '0:4 4:4 5:2 4:2 2:4 0:8 r:2', lead: 'horn', arp: true, dyn: 0.7 },
      { prog: [{ deg: 0, bars: 4 }, { deg: 6, bars: 2 }, { deg: 5, bars: 2 }, { deg: 0, q: 'sus4', bars: 4 }], motif: '4:4 3:4 2:4 1:4 0:12', lead: 'strings', dyn: 0.5 },
    ],
  },
  // "Cistern": the Drowned Cistern. F Dorian, cold water: a celesta dripping, an oboe wandering the corridors, the
  // choir low on "oo", and a drone that never quite lets go.
  cistern: {
    id: 'cistern', root: 53, mode: MODES.dorian, bpm: 44,
    prog: [{ deg: 0 }, { deg: 3 }, { deg: 0 }, { deg: 6 }],
    motifs: [], lead: ['oboe', 'celesta'], pad: ['choir'], vowel: 'oo', arp: 'celesta', brightness: 0.25, rest: [16, 28], drone: true, level: 1.15,
    parts: [
      { prog: [{ deg: 0, bars: 2 }, { deg: 3, bars: 2 }, { deg: 0, bars: 2 }, { deg: 6, bars: 2 }], motif: '7:2 r:2 5:2 r:4 4:2 r:2 2:4 r:6', lead: 'celesta', dyn: 0.5 },
      { prog: [{ deg: 0 }, { deg: 3 }, { deg: 4 }, { deg: 0 }, { deg: 6 }, { deg: 3 }, { deg: 4, q: 'sus4' }, { deg: 0 }], motif: '0:4 2:2 3:2 5:6 4:2 3:4 2:4 0:8', lead: 'oboe', arp: true, dyn: 0.65 },
      { prog: [{ deg: 3 }, { deg: 0 }, { deg: 6 }, { deg: 0, q: 'sus2' }], motif: '4:8 3:4 2:4 0:12 r:4', lead: 'choir', dyn: 0.6 },
    ],
  },

  // ---- The delves and public dungeons: each a slow theme of its own, quiet between statements.

  // Mortlake Cellars: D Dorian, damp vaults. Strings low, the choir under them, a celesta dripping.
  mortlake: {
    id: 'mortlake', root: 50, mode: MODES.dorian, bpm: 46,
    prog: [{ deg: 0 }, { deg: 3 }, { deg: 0 }, { deg: 6 }],
    motifs: ['0:3 2:1 3:4 2:2 0:6 r:2', '4:2 3:2 2:2 0:2 -1:4 0:6 r:2'],
    lead: ['strings', 'celesta'], pad: ['choir'], vowel: 'oo', arp: 'celesta', brightness: 0.25, rest: [14, 26], drone: true, level: 1.15,
  },
  // The Black Cut: C minor, a working pit. A horn down the shaft over a drone, the harp like a pick.
  blackcut: {
    id: 'blackcut', root: 48, mode: MODES.aeolian, bpm: 50,
    prog: [{ deg: 0 }, { deg: 6 }, { deg: 5 }, { deg: 4, q: 'maj' }],
    motifs: ['0:2 2:2 3:4 2:2 0:2 -2:4 r:2', '3:2 4:2 5:2 4:2 3:4 2:2 0:6 r:2'],
    lead: ['horn', 'strings'], pad: ['strings'], vowel: 'ah', arp: 'harp', brightness: 0.25, rest: [14, 26], drone: true, level: 1.15,
  },
  // Badger Holt: G Dorian, earthy and close. A flute among roots, the harp warm under it.
  badger: {
    id: 'badger', root: 55, mode: MODES.dorian, bpm: 54,
    prog: [{ deg: 0 }, { deg: 3 }, { deg: 4 }, { deg: 0 }],
    motifs: ['0:1 2:1 3:2 4:2 3:1 2:1 0:4 r:2', '4:2 5:2 4:2 2:2 3:4 r:2'],
    lead: ['flute'], pad: ['strings'], vowel: 'oo', arp: 'harp', brightness: 0.35, rest: [14, 26], level: 1,
  },
  // Withy Culvert: E Phrygian, cold stone and running water. The celesta alone over the choir.
  culvert: {
    id: 'culvert', root: 52, mode: MODES.phrygian, bpm: 44,
    prog: [{ deg: 0, q: 'sus2' }, { deg: 1, q: 'maj' }, { deg: 0 }, { deg: 6 }],
    motifs: ['7:2 5:2 4:2 1:2 0:6 r:2', '4:1 5:1 7:2 8:2 7:4 r:2'],
    lead: ['celesta'], pad: ['choir'], vowel: 'oo', arp: 'celesta', brightness: 0.3, rest: [14, 26], drone: true, level: 1.1,
  },
  // Smugglers' Hole: A minor, a sea cave. The strings in a slow tune that wants to be a song.
  smugglers: {
    id: 'smugglers', root: 57, mode: MODES.aeolian, bpm: 56,
    prog: [{ deg: 0 }, { deg: 6 }, { deg: 2 }, { deg: 4, q: 'maj' }],
    motifs: ['0:2 2:1 3:1 4:2 3:2 2:2 0:4 r:2', '4:2 5:2 4:1 2:1 0:2 -1:2 0:6 r:2'],
    lead: ['strings', 'flute'], pad: ['strings'], vowel: 'ah', arp: 'harp', brightness: 0.35, rest: [14, 26], level: 1,
  },
  // Tinner's Adit: B flat Mixolydian, the tinners' old hymn underground. Horn and choir.
  tinner: {
    id: 'tinner', root: 46, mode: MODES.mixolydian, bpm: 48,
    prog: [{ deg: 0 }, { deg: 6, q: 'maj' }, { deg: 3 }, { deg: 0 }],
    motifs: ['0:2 2:2 4:4 3:2 2:2 0:6 r:2', '4:2 6:2 4:2 2:2 3:4 2:4 r:2'],
    lead: ['horn', 'choir'], pad: ['strings', 'choir'], vowel: 'ah', arp: 'harp', brightness: 0.3, rest: [14, 26], drone: true, level: 1.1,
  },
  // The Cold Seep: F sharp Lydian, glass grown in the dark. Celesta and choir, high and still.
  seep: {
    id: 'seep', root: 54, mode: MODES.lydian, bpm: 42,
    prog: [{ deg: 0, q: 'add9' }, { deg: 1, q: 'maj' }, { deg: 0 }, { deg: 4 }],
    motifs: ['7:2 6:2 4:4 3:2 4:6 r:2', '4:2 6:2 7:2 9:4 7:4 r:2'],
    lead: ['celesta'], pad: ['choir'], vowel: 'eh', arp: 'celesta', brightness: 0.5, rest: [14, 26], level: 1.05,
  },
  // The Glimmer: C sharp minor, the frozen dark under the Sickle. Choir and a far-off celesta.
  glimmer: {
    id: 'glimmer', root: 49, mode: MODES.aeolian, bpm: 40,
    prog: [{ deg: 0, q: 'sus2' }, { deg: 5 }, { deg: 0 }, { deg: 3 }],
    motifs: ['4:4 2:2 0:2 -1:6 r:2', '7:2 5:2 4:4 2:6 r:2'],
    lead: ['choir', 'celesta'], pad: ['choir'], vowel: 'oo', arp: 'celesta', brightness: 0.35, rest: [14, 26], drone: true, level: 1.1,
  },
  // The Gullery: B Phrygian, wings in the dark. Strings in short phrases, the harp fluttering.
  gullery: {
    id: 'gullery', root: 47, mode: MODES.phrygian, bpm: 50,
    prog: [{ deg: 0 }, { deg: 1, q: 'maj' }, { deg: 6 }, { deg: 0 }],
    motifs: ['0:1 1:1 0:2 r:1 3:1 1:1 0:4 r:2', '4:2 3:1 1:1 0:4 r:2'],
    lead: ['strings'], pad: ['strings'], vowel: 'ah', arp: 'harp', brightness: 0.3, rest: [14, 26], drone: true, level: 1.1,
  },
  // Hob's Barrow: D Phrygian, very old and very low. The choir holding, almost no tune at all.
  hob: {
    id: 'hob', root: 38, mode: MODES.phrygian, bpm: 38,
    prog: [{ deg: 0 }, { deg: 1, q: 'maj' }, { deg: 0, q: 'sus4' }, { deg: 6 }],
    motifs: ['0:4 1:4 0:8 r:4', '3:4 1:4 0:8 r:4'],
    lead: ['choir'], pad: ['choir'], vowel: 'oo', arp: null, brightness: 0.18, rest: [14, 26], drone: true, level: 1.25,
  },
  // Holmsey: A Dorian, the drowned church. The choir singing what it used to.
  holmsey: {
    id: 'holmsey', root: 45, mode: MODES.dorian, bpm: 44,
    prog: [{ deg: 0 }, { deg: 3 }, { deg: 6 }, { deg: 0 }],
    motifs: ['0:2 2:2 3:2 4:4 3:2 2:2 0:6 r:2', '4:2 5:2 4:2 3:2 2:4 0:6 r:2'],
    lead: ['choir'], pad: ['strings', 'choir'], vowel: 'ah', arp: 'harp', brightness: 0.3, rest: [14, 26], level: 1.05,
  },
  // The Undercroft at Corra Priory: E minor, plainchant under the grey. A single line, then the choir.
  priory: {
    id: 'priory', root: 52, mode: MODES.aeolian, bpm: 42,
    prog: [{ deg: 0, q: 'sus4' }, { deg: 6 }, { deg: 0 }, { deg: 3 }],
    motifs: ['0:2 2:2 3:2 2:2 3:2 4:4 3:2 2:2 0:6 r:2', '4:2 3:2 2:4 0:2 -1:2 0:8 r:2'],
    lead: ['choir', 'strings'], pad: ['choir'], vowel: 'ah', arp: null, brightness: 0.25, rest: [14, 26], drone: true, level: 1.15,
  },

  // ---------------------------------------------------------------- Ten more (2026-10-29)
  // "Market Day": Ansbury on a market morning, the way a Guild Wars 2 city moves. D major, quick, spiccato
  // under it and a horn call over; then the pizzicato walks, then the drum and the strings march.
  charter: {
    id: 'charter', root: 50, mode: MODES.ionian, bpm: 92,
    prog: [{ deg: 0 }, { deg: 4 }, { deg: 5 }, { deg: 3 }, { deg: 0 }, { deg: 3 }, { deg: 4 }, { deg: 0 }],
    motifs: [
      '0:1 2:1 4:2 4:1 5:1 4:2 2:1 4:1 7:3 r:1 6:1 5:1 4:2 2:2 3:1 2:1 1:4',
      '4:2 5:1 6:1 7:3 6:1 5:2 4:1 2:1 4:4 3:1 2:1 1:1 2:1 0:4',
    ],
    lead: ['horn', 'oboe', 'strings'], pad: ['strings'], vowel: 'ah', arp: 'harp', brightness: 0.65, rest: [5, 8], level: 1,
    textures: ['pulse', 'pizz', 'march', 'harp'],
  },
  // "Rope and Tar": Gullmouth's quay, a shanty swing on a squeezebox and a fiddle, the hand drum under it.
  shanty: {
    id: 'shanty', root: 55, mode: MODES.mixolydian, bpm: 104,
    prog: [{ deg: 0 }, { deg: 6 }, { deg: 3 }, { deg: 0 }, { deg: 0 }, { deg: 6 }, { deg: 4 }, { deg: 0 }],
    motifs: [
      '0:1 0:1 2:1 4:1 5:2 4:2 2:1 2:1 1:1 2:1 4:4 4:1 5:1 6:1 7:1 6:2 4:2 2:1 1:1 0:2 r:2',
      '4:1 4:1 5:1 4:1 2:2 0:2 1:1 2:1 4:2 2:2 r:2 0:1 1:1 2:2 1:1 0:1 -1:2 0:4',
    ],
    lead: ['accordion', 'fiddle'], pad: ['strings'], vowel: 'ah', arp: null, brightness: 0.6, rest: [4, 7], level: 1,
    textures: ['dance', 'lute', 'dance', 'pizz'],
  },
  // "Over the Fells": the Scarth highlands, a Norn-ish reel. E dorian, fiddle and horn, the drum and lute.
  fells: {
    id: 'fells', root: 52, mode: MODES.dorian, bpm: 96,
    prog: [{ deg: 0 }, { deg: 3, q: 'maj' }, { deg: 0 }, { deg: 6 }, { deg: 0 }, { deg: 3, q: 'maj' }, { deg: 6 }, { deg: 0 }],
    motifs: [
      '0:1 1:1 2:1 4:1 3:1 2:1 0:2 4:1 5:1 6:1 7:1 6:2 4:2 2:1 3:1 4:1 2:1 1:2 0:2',
      '7:2 6:1 4:1 5:2 4:2 2:1 4:1 3:1 2:1 1:2 -1:2 0:1 2:1 4:1 2:1 0:4',
    ],
    lead: ['fiddle', 'horn', 'fiddle'], pad: ['strings'], vowel: 'oo', arp: null, brightness: 0.5, rest: [5, 9], level: 1,
    textures: ['dance', 'pulse', 'sparse', 'lute'],
  },
  // "The Green Deeps": the old woods by day, airy as the Sylvari's grove. F lydian, choir and harp, bells.
  grove: {
    id: 'grove', root: 53, mode: MODES.lydian, bpm: 70,
    prog: [{ deg: 0, q: 'add9' }, { deg: 1 }, { deg: 0 }, { deg: 4, q: 'sus2' }, { deg: 5 }, { deg: 1 }, { deg: 0, q: 'add9' }, { deg: 0 }],
    motifs: [
      '4:3 3:1 4:2 6:2 4:4 r:2 2:2 3:2 4:2 1:6 r:2',
      '6:2 7:2 8:4 7:2 6:2 4:4 3:2 4:2 2:8',
    ],
    lead: ['choir', 'flute', 'glock'], pad: ['strings', 'choir'], vowel: 'oo', arp: 'harp', brightness: 0.55, rest: [7, 12], drone: true, level: 1,
    textures: ['harp', 'bells', 'sparse', 'pad'],
  },
  // "Brass and Bellows": Kell's tinkers, bright and busy as the Asura. A mixolydian, bells, plucks and a piano.
  tinkers: {
    id: 'tinkers', root: 57, mode: MODES.mixolydian, bpm: 108,
    prog: [{ deg: 0 }, { deg: 6 }, { deg: 3 }, { deg: 0 }, { deg: 5 }, { deg: 6 }, { deg: 4, q: 'sus4' }, { deg: 0 }],
    motifs: [
      '0:1 4:1 7:1 4:1 6:1 4:1 2:1 4:1 5:2 4:1 2:1 1:2 r:2 0:1 2:1 4:1 2:1 6:2 4:2 2:1 0:1 1:2 0:4',
      '7:1 6:1 7:1 4:1 5:1 4:1 2:2 3:1 4:1 2:1 0:1 1:4',
    ],
    lead: ['glock', 'clarinet', 'piano'], pad: ['strings'], vowel: 'eh', arp: 'celesta', brightness: 0.7, rest: [4, 7], level: 1,
    textures: ['bells', 'pizz', 'pulse', 'piano'],
  },
  // "Hay Harvest": Hollindale's fields, pastoral as Oblivion's. C major, an oboe over harp and lute.
  meadow: {
    id: 'meadow', root: 48, mode: MODES.ionian, bpm: 76,
    prog: [{ deg: 0 }, { deg: 3 }, { deg: 5 }, { deg: 4 }, { deg: 0 }, { deg: 3 }, { deg: 1 }, { deg: 4 }],
    motifs: [
      '4:2 2:1 0:1 2:2 4:2 5:3 4:1 2:4 r:2 2:2 3:1 2:1 1:2 0:2 1:6 r:2',
      '0:2 4:2 7:3 6:1 5:2 4:2 2:4 3:1 2:1 1:2 -1:2 0:8',
    ],
    lead: ['oboe', 'flute', 'clarinet'], pad: ['strings'], vowel: 'ah', arp: 'harp', brightness: 0.55, rest: [6, 10], level: 1,
    textures: ['harp', 'lute', 'pizz', 'pad'],
  },
  // "Rain on the Thatch": night in the Counties, a piano alone and then a clarinet, as quiet as Pre-Searing.
  rainfall: {
    id: 'rainfall', root: 57, mode: MODES.aeolian, bpm: 60,
    prog: [{ deg: 0 }, { deg: 5 }, { deg: 2 }, { deg: 6 }, { deg: 3 }, { deg: 0 }, { deg: 4, q: 'maj' }, { deg: 0 }],
    motifs: [
      '4:3 2:1 0:4 1:2 2:2 0:4 r:4',
      '7:3 5:1 4:2 2:2 3:3 2:1 0:4 r:4',
      '2:2 4:2 5:2 4:2 2:6 r:2',
    ],
    lead: ['piano', 'clarinet', 'piano'], pad: ['strings'], vowel: 'oo', arp: 'harp', brightness: 0.35, rest: [8, 14], drone: true, level: 0.9,
    textures: ['piano', 'sparse', 'harp', 'piano'],
  },
  // "The Long Road South": the Glass Flats' caravans, E phrygian, an oboe and a lute over the hand drum.
  caravan: {
    id: 'caravan', root: 52, mode: MODES.phrygian, bpm: 88,
    prog: [{ deg: 0 }, { deg: 1 }, { deg: 0 }, { deg: 6 }, { deg: 5 }, { deg: 1 }, { deg: 0 }, { deg: 0 }],
    motifs: [
      '0:1 1:1 2:2 1:1 0:1 -1:2 0:4 2:1 3:1 4:2 3:1 2:1 1:2 0:4',
      '4:2 5:1 4:1 3:2 2:2 1:1 2:1 1:1 0:1 -1:4',
    ],
    lead: ['oboe', 'lute', 'oboe'], pad: ['strings'], vowel: 'ah', arp: null, brightness: 0.5, rest: [5, 9], drone: true, level: 1,
    textures: ['dance', 'lute', 'sparse', 'dance'],
  },
  // "White Stone": Callis in the sun, B-flat mixolydian, a clarinet and a fiddle over guitar and piano.
  whitecity: {
    id: 'whitecity', root: 46, mode: MODES.mixolydian, bpm: 84,
    prog: [{ deg: 0 }, { deg: 3 }, { deg: 6 }, { deg: 0 }, { deg: 3 }, { deg: 4, q: 'min' }, { deg: 6 }, { deg: 0 }],
    motifs: [
      '2:1 4:1 7:2 6:1 4:1 5:2 4:4 2:1 1:1 0:2 2:2 1:4',
      '4:2 5:1 6:1 7:2 4:2 6:1 5:1 4:1 2:1 4:4 2:2 1:2 0:4',
    ],
    lead: ['clarinet', 'fiddle', 'piano'], pad: ['strings'], vowel: 'ah', arp: 'harp', brightness: 0.6, rest: [5, 9], level: 1,
    textures: ['lute', 'piano', 'pizz', 'pad'],
  },
  // "Rime": the Sickle, glassy and still, B minor, bells and a far choir, then nothing but a flute.
  rime: {
    id: 'rime', root: 47, mode: MODES.aeolian, bpm: 58,
    prog: [{ deg: 0, q: 'sus2' }, { deg: 5 }, { deg: 3 }, { deg: 6 }, { deg: 0 }, { deg: 5 }, { deg: 2 }, { deg: 0, q: 'sus2' }],
    motifs: [
      '7:3 6:1 4:4 3:2 2:2 4:4 r:4',
      '2:2 3:2 4:4 6:2 4:2 2:6 r:2',
    ],
    lead: ['glock', 'choir', 'flute'], pad: ['strings', 'choir'], vowel: 'oo', arp: 'celesta', brightness: 0.4, rest: [8, 14], drone: true, level: 0.9,
    textures: ['bells', 'sparse', 'pad', 'harp'],
  },
  // "Gannet Light": the cliffs over the sea, wind in the grass and the birds below. D mixolydian, a horn
  // call answered by the strings, the harp like the sea under it, and the whole orchestra on the headland.
  cliffs: {
    id: 'cliffs', root: 50, mode: MODES.mixolydian, bpm: 64,
    prog: [{ deg: 0 }, { deg: 6 }, { deg: 3 }, { deg: 0 }],
    motifs: [], lead: ['horn'], pad: ['strings'], vowel: 'ah', arp: 'harp', brightness: 0.6, rest: [24, 40], level: 1,
    parts: [
      { prog: [{ deg: 0, q: 'sus2' }, { deg: 6 }, { deg: 0 }, { deg: 3 }, { deg: 0, q: 'sus2' }, { deg: 6 }, { deg: 3 }, { deg: 4 }], motif: '0:2 4:2 7:6 r:2 6:2 4:2 5:4 4:4 r:2 2:2 4:2 3:2 2:2 0:6 r:4', lead: 'horn', arp: true, dyn: 0.8 },
      { prog: [{ deg: 3 }, { deg: 0 }, { deg: 6 }, { deg: 3 }, { deg: 4 }, { deg: 0 }, { deg: 6 }, { deg: 0, q: 'sus4' }], motif: '7:3 8:1 7:2 4:2 6:6 r:2 4:2 6:2 7:2 9:2 7:4 r:2 6:2 4:4 2:4 4:8', lead: 'strings' },
      { key: 5, prog: [{ deg: 0 }, { deg: 4 }, { deg: 6 }, { deg: 3 }, { deg: 0 }, { deg: 4 }, { deg: 3 }, { deg: 0 }], motif: '0:2 4:2 7:4 9:2 7:2 11:6 r:2 9:2 7:2 6:4 7:2 4:2 7:8', lead: 'horn', tutti: true, dyn: 0.75 },
      { prog: [{ deg: 3, bars: 3 }, { deg: 6, bars: 3 }, { deg: 0, q: 'sus2', bars: 4 }], motif: '4:6 2:2 0:8', lead: 'flute', dyn: 0.6 },
    ],
  },
  // "Low Water": the Wrath Levels and Inkholm's fens. G aeolian, a clarinet low over a held drone, the
  // plucked bass like something moving in the reeds, the choir far off; slow, and never quite settling.
  fen: {
    id: 'fen', root: 43, mode: MODES.aeolian, bpm: 52,
    prog: [{ deg: 0 }, { deg: 5 }, { deg: 0 }, { deg: 3 }, { deg: 6 }, { deg: 5 }, { deg: 3, q: 'sus2' }, { deg: 0 }],
    motifs: [
      '0:3 1:1 2:4 r:2 4:2 3:2 2:2 0:6 r:4 -1:2 0:2 2:3 1:1 0:8',
      '4:4 5:2 4:2 2:4 r:2 3:2 2:2 0:2 -2:6 r:2 0:2 2:2 1:2 0:8',
    ],
    lead: ['clarinet', 'oboe', 'choir'], pad: ['strings', 'choir'], vowel: 'oo', arp: null, brightness: 0.3, rest: [18, 32], drone: true, level: 0.85,
    textures: ['pizz', 'sparse', 'pad'],
  },
  // "The Barrow Moor": Tolmen's heather and its kings under the mounds. A dorian, a lone voice of the choir,
  // a horn far off, the strings a long breath under them; wide open, and older than the Charter.
  moor: {
    id: 'moor', root: 45, mode: MODES.dorian, bpm: 48,
    prog: [{ deg: 0 }, { deg: 3, q: 'maj' }, { deg: 0 }, { deg: 6 }],
    motifs: [], lead: ['choir'], pad: ['strings'], vowel: 'ah', arp: null, brightness: 0.4, rest: [30, 50], level: 0.9,
    parts: [
      { prog: [{ deg: 0, bars: 3 }, { deg: 6, bars: 3 }, { deg: 3, q: 'maj', bars: 3 }, { deg: 0, bars: 3 }], motif: '0:4 2:2 3:2 4:8 r:2 3:2 2:2 0:4 -1:4 0:8 r:4', lead: 'choir', dyn: 0.7 },
      { prog: [{ deg: 3, q: 'maj' }, { deg: 0 }, { deg: 4 }, { deg: 0 }, { deg: 3, q: 'maj' }, { deg: 6 }, { deg: 4 }, { deg: 0 }], motif: '4:3 5:1 4:2 2:2 3:6 r:2 2:2 3:2 4:2 7:2 6:4 4:4 r:2 3:2 2:4 0:8', lead: 'horn' },
      { prog: [{ deg: 6 }, { deg: 3, q: 'maj' }, { deg: 0 }, { deg: 4 }, { deg: 6 }, { deg: 3, q: 'maj' }, { deg: 4 }, { deg: 0 }], motif: '7:4 6:2 4:2 5:6 r:2 4:2 5:2 7:4 9:2 7:2 6:8 r:2 4:2 3:2 2:2 0:8', lead: 'strings', tutti: true, dyn: 0.7 },
      { prog: [{ deg: 0, q: 'sus2', bars: 4 }, { deg: 0, bars: 4 }], motif: '4:6 2:2 0:12', lead: 'choir', dyn: 0.55 },
    ],
  },
  // "Where the Land Came Apart": Morrow's Sunder and the Grey Waste. E phrygian, the strings held tight and
  // low, the celesta like glass breaking a long way off, the choir in the half-step: uneasy, enormous.
  rift: {
    id: 'rift', root: 40, mode: MODES.phrygian, bpm: 44,
    prog: [{ deg: 0 }, { deg: 1, q: 'maj' }, { deg: 0 }, { deg: 6 }, { deg: 5 }, { deg: 1, q: 'maj' }, { deg: 0, q: 'sus4' }, { deg: 0 }],
    motifs: [
      '0:4 1:4 0:2 -1:2 0:8 r:4 3:2 4:2 5:4 4:2 3:2 1:8',
      '7:6 8:2 7:4 5:4 4:2 3:2 1:4 0:12',
    ],
    lead: ['strings', 'choir', 'celesta'], pad: ['strings', 'choir'], vowel: 'oo', arp: 'celesta', brightness: 0.35, rest: [24, 44], drone: true, level: 0.85,
    textures: ['sparse', 'pad', 'pizz'],
  },
  // "The Fallen Keep": ruins, broken towers, the abandoned castles. C aeolian, a slow march of the low strings,
  // the oboe over them grieving for whoever held it, a horn that was a fanfare once, and the timpani far off.
  ruins: {
    id: 'ruins', root: 48, mode: MODES.aeolian, bpm: 56,
    prog: [{ deg: 0 }, { deg: 5 }, { deg: 3 }, { deg: 4 }],
    motifs: [], lead: ['oboe'], pad: ['strings'], vowel: 'oo', arp: null, brightness: 0.4, rest: [24, 40], level: 0.95,
    parts: [
      { prog: [{ deg: 0 }, { deg: 5 }, { deg: 3 }, { deg: 4 }, { deg: 0 }, { deg: 5 }, { deg: 6 }, { deg: 4, q: 'sus4' }], motif: '4:3 3:1 2:2 0:2 2:4 r:2 3:2 4:2 5:2 4:4 2:4 r:2 1:2 2:2 0:8', lead: 'oboe', dyn: 0.75 },
      { prog: [{ deg: 2 }, { deg: 5 }, { deg: 3 }, { deg: 6 }, { deg: 2 }, { deg: 5 }, { deg: 4 }, { deg: 0 }], motif: '7:4 6:2 4:2 6:4 5:2 4:2 2:6 r:2 4:2 5:2 7:4 9:2 7:2 6:8', lead: 'horn' },
      { key: 3, prog: [{ deg: 0 }, { deg: 4 }, { deg: 5 }, { deg: 3 }, { deg: 0 }, { deg: 4 }, { deg: 3 }, { deg: 4 }], motif: '0:2 2:2 4:4 5:2 4:2 7:6 r:2 6:2 4:2 5:4 4:2 2:2 4:8', lead: 'strings', tutti: true, dyn: 0.7 },
      { prog: [{ deg: 5, bars: 3 }, { deg: 4, q: 'sus4', bars: 3 }, { deg: 0, bars: 4 }], motif: '2:6 1:2 0:12', lead: 'oboe', dyn: 0.55 },
    ],
  },
  // "Something Old Here": the strange places: the stone rings, the wonders, the views nobody expected.
  // B-flat lydian, the celesta and harp turning over a held chord, the choir with no words, a flute rising.
  wonder: {
    id: 'wonder', root: 46, mode: MODES.lydian, bpm: 54,
    prog: [{ deg: 0, q: 'add9' }, { deg: 1, q: 'maj' }, { deg: 0, q: 'add9' }, { deg: 4, q: 'sus2' }, { deg: 5 }, { deg: 1, q: 'maj' }, { deg: 2 }, { deg: 0, q: 'add9' }],
    motifs: [
      '4:2 6:2 7:4 r:2 9:2 8:2 7:2 6:6 r:2 4:2 3:2 4:2 2:8',
      '11:4 9:2 7:2 8:4 6:2 4:2 7:8 r:4 6:2 4:2 2:2 1:2 0:8',
    ],
    lead: ['celesta', 'flute', 'choir'], pad: ['choir', 'strings'], vowel: 'ah', arp: 'harp', brightness: 0.8, rest: [20, 36], level: 0.85,
    textures: ['harp', 'bells', 'pad'],
  },
  // "For Those Who Didn't Come Home": the story's hard moments. D aeolian, a single cello line (the strings
  // low) with the oboe answering, the choir under the turn, and a major chord at the end like a door opening.
  lament: {
    id: 'lament', root: 50, mode: MODES.aeolian, bpm: 50,
    prog: [{ deg: 0 }, { deg: 5 }, { deg: 2 }, { deg: 6 }],
    motifs: [], lead: ['strings'], pad: ['strings', 'choir'], vowel: 'oo', arp: null, brightness: 0.4, rest: [24, 40], level: 0.9,
    parts: [
      { prog: [{ deg: 0, bars: 3 }, { deg: 5, bars: 3 }, { deg: 2, bars: 3 }, { deg: 6, bars: 3 }], motif: '0:4 2:2 3:2 4:6 r:2 3:2 2:2 0:4 -2:4 0:8 r:2', lead: 'strings', dyn: 0.65 },
      { prog: [{ deg: 5 }, { deg: 3 }, { deg: 0 }, { deg: 4 }, { deg: 5 }, { deg: 6 }, { deg: 2 }, { deg: 4, q: 'sus4' }], motif: '4:3 5:1 7:4 r:2 6:2 5:2 4:2 2:6 r:2 3:2 4:2 5:4 4:2 2:2 3:8', lead: 'oboe' },
      { prog: [{ deg: 5 }, { deg: 6 }, { deg: 2 }, { deg: 5 }, { deg: 3 }, { deg: 4 }, { deg: 2, q: 'maj' }, { deg: 2, q: 'maj' }], motif: '7:4 9:2 7:2 6:4 4:4 5:2 4:2 2:4 r:2 4:2 6:2 7:2 9:8', lead: 'strings', tutti: true, dyn: 0.65 },
      { prog: [{ deg: 2, q: 'maj', bars: 4 }, { deg: 2, q: 'sus2', bars: 4 }], motif: '4:6 2:2 0:12', lead: 'choir', dyn: 0.5 },
    ],
  },
  // "The Crown's Road": Ansbury's anthem. D major, a lone horn at first, then the strings take the tune, a lift to
  // the subdominant with the brass doubled, and a climax with the choir and timpani at every change before it settles.
  crown: {
    id: 'crown', root: 50, mode: MODES.ionian, bpm: 76,
    prog: [{ deg: 0 }, { deg: 4 }, { deg: 5 }, { deg: 3 }],
    motifs: [], lead: ['horn'], pad: ['strings', 'choir'], vowel: 'ah', arp: 'harp', brightness: 0.65, rest: [20, 34], level: 1,
    textures: ['harp', 'pulse', 'march', 'pad', 'harp'],
    parts: [
      { prog: [{ deg: 0, q: 'sus2' }, { deg: 5 }, { deg: 3 }, { deg: 4 }, { deg: 0, q: 'sus2' }, { deg: 5 }, { deg: 3 }, { deg: 4, q: 'sus4' }], motif: '0:3 2:1 4:4 5:2 4:2 2:6 r:2 3:2 2:2 1:2 2:2 0:8', lead: 'horn', arp: true, dyn: 0.6 },
      { prog: [{ deg: 0 }, { deg: 4 }, { deg: 5 }, { deg: 3 }, { deg: 0 }, { deg: 4 }, { deg: 3 }, { deg: 4 }], motif: '4:2 5:2 6:2 7:4 6:2 5:2 4:6 r:2 2:2 4:2 5:4 4:2 3:2 2:8 r:2', lead: 'strings' },
      { key: 5, prog: [{ deg: 3 }, { deg: 4 }, { deg: 2 }, { deg: 5 }, { deg: 3 }, { deg: 4 }, { deg: 0 }, { deg: 0, q: 'sus4' }], motif: '7:3 8:1 9:4 8:2 7:2 5:4 7:4 r:2 4:2 5:2 7:2 8:4 7:4 9:8 r:2', lead: 'horn', tutti: true, dyn: 0.85 },
      { prog: [{ deg: 5 }, { deg: 3 }, { deg: 0 }, { deg: 4 }, { deg: 5 }, { deg: 3 }, { deg: 4, q: 'sus4' }, { deg: 0 }], motif: '7:4 9:2 8:2 7:4 4:4 5:2 7:2 8:4 7:6 r:2 9:3 8:1 7:2 5:2 4:2 2:2 0:8', lead: 'horn', tutti: true, dyn: 1 },
      { prog: [{ deg: 3, bars: 3 }, { deg: 4, bars: 3 }, { deg: 0, q: 'sus2', bars: 4 }], motif: '4:6 2:2 0:12', lead: 'flute', dyn: 0.55 },
    ],
  },
  // "The Long Muster": the open country's march. A minor, an oboe over a quiet pulse, then the horns, the strings and
  // brass together a third up, and the whole orchestra with the choir; it ends on the strings alone.
  muster: {
    id: 'muster', root: 45, mode: MODES.aeolian, bpm: 80,
    prog: [{ deg: 0 }, { deg: 5 }, { deg: 2 }, { deg: 6 }],
    motifs: [], lead: ['horn'], pad: ['strings', 'choir'], vowel: 'ah', arp: null, brightness: 0.55, rest: [20, 34], level: 1,
    textures: ['pulse', 'march', 'pad', 'march', 'pad'],
    parts: [
      { prog: [{ deg: 0 }, { deg: 5 }, { deg: 2 }, { deg: 6 }, { deg: 0 }, { deg: 5 }, { deg: 3 }, { deg: 4, q: 'maj' }], motif: '0:2 2:2 4:4 3:2 2:2 0:4 r:2 -1:2 0:2 2:2 4:6 r:2 3:2 2:2 1:2 2:8', lead: 'oboe', dyn: 0.6 },
      { prog: [{ deg: 0 }, { deg: 5 }, { deg: 2 }, { deg: 6 }, { deg: 3 }, { deg: 5 }, { deg: 4, q: 'maj' }, { deg: 4, q: 'maj' }], motif: '4:3 5:1 7:4 6:2 5:2 4:4 2:4 r:2 4:2 5:2 6:2 7:4 6:4 4:8', lead: 'horn' },
      { key: 3, prog: [{ deg: 0 }, { deg: 5 }, { deg: 3 }, { deg: 6 }, { deg: 0 }, { deg: 5 }, { deg: 4, q: 'maj' }, { deg: 0 }], motif: '7:2 9:2 10:4 9:2 7:2 6:4 7:4 r:2 4:2 6:2 7:2 9:6 7:2 6:4 4:8', lead: 'strings', tutti: true, dyn: 0.9 },
      { prog: [{ deg: 5 }, { deg: 6 }, { deg: 0 }, { deg: 0 }, { deg: 5 }, { deg: 6 }, { deg: 4, q: 'maj' }, { deg: 0 }], motif: '7:4 7:2 9:2 10:6 r:2 9:2 7:2 6:2 4:2 5:4 4:4 r:2 2:2 4:2 7:4 6:4 4:2 2:2 0:8', lead: 'horn', tutti: true, dyn: 1 },
      { prog: [{ deg: 5, bars: 3 }, { deg: 6, bars: 3 }, { deg: 0, bars: 4 }], motif: '2:4 1:2 0:10', lead: 'strings', dyn: 0.5 },
    ],
  },
  // "Above the Weather": the high places. C lydian, wide and slow, a flute over the celesta, the strings climbing,
  // then the horns and the choir together, and a last long note from the celesta.
  weather: {
    id: 'weather', root: 48, mode: MODES.lydian, bpm: 60,
    prog: [{ deg: 0 }, { deg: 1 }, { deg: 5 }, { deg: 4 }],
    motifs: [], lead: ['flute'], pad: ['strings', 'choir'], vowel: 'ah', arp: 'celesta', brightness: 0.7, rest: [24, 40], level: 0.95,
    textures: ['pad', 'harp', 'pad', 'pad', 'bells'],
    parts: [
      { prog: [{ deg: 0, q: 'sus2' }, { deg: 1 }, { deg: 0, q: 'sus2' }, { deg: 4 }, { deg: 0, q: 'sus2' }, { deg: 1 }, { deg: 5 }, { deg: 4 }], motif: '4:4 3:2 4:2 6:6 r:2 4:2 3:2 1:2 0:8 r:2', lead: 'flute', arp: true, dyn: 0.6 },
      { prog: [{ deg: 0 }, { deg: 1 }, { deg: 5 }, { deg: 4 }, { deg: 0 }, { deg: 1 }, { deg: 3 }, { deg: 4, q: 'sus4' }], motif: '0:2 4:2 7:6 6:2 4:4 r:2 3:2 4:2 6:2 7:4 8:4 r:2 6:2 4:8', lead: 'strings', arp: true },
      { prog: [{ deg: 3 }, { deg: 4 }, { deg: 5 }, { deg: 4 }, { deg: 3 }, { deg: 1 }, { deg: 4, q: 'sus4' }, { deg: 0 }], motif: '7:3 8:1 9:4 8:2 7:2 6:4 4:4 r:2 6:2 7:2 8:2 9:6 8:2 7:8', lead: 'horn', tutti: true, dyn: 0.85 },
      { prog: [{ deg: 5 }, { deg: 3 }, { deg: 0 }, { deg: 4 }, { deg: 5 }, { deg: 3 }, { deg: 1 }, { deg: 0 }], motif: '9:4 8:2 7:2 6:4 7:4 r:2 4:2 6:2 7:2 8:4 7:4 9:8 r:2 7:8', lead: 'choir', tutti: true, dyn: 0.95 },
      { prog: [{ deg: 0, q: 'sus2', bars: 4 }, { deg: 4, bars: 2 }, { deg: 0, bars: 4 }], motif: '4:4 6:4 7:12', lead: 'celesta', dyn: 0.5 },
    ],
  },
  // "Over the Southern Sea": the crossing, and Morrow's coasts and keys. D mixolydian at a sailor's pace, an oboe,
  // then the horn, the strings lifting a fourth with the brass under them, and the choir over the whole orchestra.
  crossing: {
    id: 'crossing', root: 50, mode: MODES.mixolydian, bpm: 84,
    prog: [{ deg: 0 }, { deg: 6 }, { deg: 3 }, { deg: 0 }],
    motifs: [], lead: ['horn'], pad: ['strings', 'choir'], vowel: 'ah', arp: 'harp', brightness: 0.65, rest: [20, 34], level: 1,
    textures: ['lute', 'pulse', 'pad', 'march', 'harp'],
    parts: [
      { prog: [{ deg: 0 }, { deg: 6 }, { deg: 3 }, { deg: 0 }, { deg: 0 }, { deg: 6 }, { deg: 3 }, { deg: 4 }], motif: '0:2 2:1 4:1 5:2 4:2 2:4 r:2 0:2 -1:2 0:2 2:6 r:2', lead: 'oboe', arp: true, dyn: 0.6 },
      { prog: [{ deg: 0 }, { deg: 6 }, { deg: 3 }, { deg: 0 }, { deg: 4 }, { deg: 3 }, { deg: 6 }, { deg: 0 }], motif: '4:2 5:2 7:4 6:2 4:2 5:4 r:2 3:2 4:2 5:2 6:6 r:2 4:2 2:2 0:8', lead: 'horn' },
      { key: 5, prog: [{ deg: 3 }, { deg: 0 }, { deg: 6 }, { deg: 3 }, { deg: 4 }, { deg: 0 }, { deg: 6 }, { deg: 4, q: 'sus4' }], motif: '7:2 9:2 10:4 9:2 7:2 8:6 r:2 7:2 6:2 5:2 4:2 5:4 4:4 r:2 2:2 4:2 7:8', lead: 'strings', tutti: true, dyn: 0.85 },
      { prog: [{ deg: 0 }, { deg: 6 }, { deg: 3 }, { deg: 0 }, { deg: 3 }, { deg: 6 }, { deg: 4 }, { deg: 0 }], motif: '7:4 9:2 10:2 11:4 9:4 r:2 7:2 9:2 10:2 9:4 7:4 r:2 6:2 4:2 2:2 0:10', lead: 'horn', tutti: true, dyn: 1 },
      { prog: [{ deg: 6, bars: 3 }, { deg: 3, bars: 3 }, { deg: 0, bars: 4 }], motif: '4:6 5:2 4:12', lead: 'flute', dyn: 0.5 },
    ],
  },

  // ---------------------------------------------------------------- Every land its own (2026-12-18)
  // Original pieces in the manner of Soule's Morrowind, Oblivion, Skyrim and Guild Wars scores: slow, modal, the line rising
  // and falling over held strings and voices, and long quiet between statements. No two share a key, a mode and a lead,
  // and each has three tunes (or a long piece in parts) so it doesn't come round the same way twice.

  // ---- Morrow: warmer, older and stranger than home.

  // "Lanterns on the Water": the Glades and Reedwater on its stilts. C-sharp dorian, an alto flute low over the sawgrass,
  // the strings breathing like the tide under the boardwalks, the choir far off, a clarinet for the evening.
  glades: {
    id: 'glades', root: 49, mode: MODES.dorian, bpm: 62,
    prog: [{ deg: 0 }, { deg: 3, q: 'maj' }, { deg: 6 }, { deg: 0, q: 'sus2' }, { deg: 4, q: 'min' }, { deg: 3, q: 'maj' }, { deg: 2 }, { deg: 0 }],
    motifs: [
      '0:2 2:2 3:3 2:1 0:4 r:2 4:2 5:4 4:2 3:2 2:6 r:2 1:2 0:1 -1:1 0:8',
      '5:3 4:1 5:2 7:2 6:6 r:2 4:2 3:2 4:4 2:4 r:2 0:2 2:2 3:8',
      '7:4 r:1 6:1 5:2 4:4 2:4 r:2 3:2 4:2 5:2 3:2 2:8 r:2 0:8',
    ],
    lead: ['lowflute', 'choir', 'clarinet'], pad: ['strings', 'choir'], vowel: 'oo', arp: 'harp', brightness: 0.42, rest: [16, 28], level: 0.9,
    textures: ['swell', 'harp', 'sparse', 'bells'],
  },
  // "Leaf-Fall": the Amberwold and Branchley up its two great trees. F minor, an oboe over a lute, a horn answering from
  // further in, and the harp turning like leaves coming down.
  amberwold: {
    id: 'amberwold', root: 53, mode: MODES.aeolian, bpm: 68,
    prog: [{ deg: 0 }, { deg: 5 }, { deg: 2 }, { deg: 6 }, { deg: 0 }, { deg: 3 }, { deg: 4 }, { deg: 4, q: 'maj' }],
    motifs: [
      '4:2 3:1 2:1 0:2 2:2 3:4 2:2 0:2 -1:6 r:2 0:2 2:2 4:3 5:1 4:2 2:2 3:8',
      '0:3 4:1 4:4 5:2 4:2 2:4 r:2 3:3 2:1 0:2 -2:2 -1:8',
      '7:1 6:1 5:1 4:1 5:2 4:2 2:4 r:2 4:1 3:1 2:1 0:1 2:2 3:2 4:4 r:2 2:2 1:2 0:8',
    ],
    lead: ['oboe', 'horn', 'lute'], pad: ['strings'], vowel: 'ah', arp: 'harp', brightness: 0.45, rest: [14, 24], level: 0.95,
    textures: ['lute', 'harp', 'pad', 'pizz'],
  },
  // "Cala Roja": the Bright Coast in the sun. E major and quick, a lute and a fiddle trading the tune over a hand drum,
  // an oboe for the hot middle of the day.
  bright: {
    id: 'bright', root: 52, mode: MODES.ionian, bpm: 100,
    prog: [{ deg: 0 }, { deg: 4 }, { deg: 5 }, { deg: 3 }, { deg: 0 }, { deg: 1 }, { deg: 4, q: 'sus4' }, { deg: 0 }],
    motifs: [
      '0:1 2:1 4:1 5:1 7:2 5:1 4:1 2:2 3:1 4:1 2:4 r:2 4:1 5:1 7:1 9:1 7:2 5:2 4:1 2:1 1:2 0:4 r:2',
      '7:2 6:1 5:1 4:2 2:2 4:1 5:1 4:1 2:1 0:4 r:2 2:1 3:1 4:2 5:2 4:2 2:6 r:2',
      '4:3 2:1 4:2 5:2 7:4 r:2 5:3 4:1 2:2 1:2 0:8',
    ],
    lead: ['lute', 'fiddle', 'oboe'], pad: ['strings'], vowel: 'ah', arp: 'harp', brightness: 0.68, rest: [6, 11], level: 0.95,
    textures: ['dance', 'lute', 'pulse', 'harp'],
  },
  // "The Hanging Fields": the Sunder and Liftwick, ground the white tore loose and left in the air. C-sharp lydian, very
  // slow and high: a celesta, the choir in G-sharp, the strings at full stretch, and the celesta left hanging.
  sunder: {
    id: 'sunder', root: 49, mode: MODES.lydian, bpm: 48,
    prog: [{ deg: 0, q: 'add9' }, { deg: 1, q: 'maj' }, { deg: 0 }, { deg: 4 }],
    motifs: [], lead: ['celesta'], pad: ['strings', 'choir'], vowel: 'ah', arp: 'celesta', brightness: 0.75, rest: [30, 50], level: 0.9,
    textures: ['sparse', 'bells', 'swell', 'pad'],
    parts: [
      { prog: [{ deg: 0, q: 'add9' }, { deg: 1, q: 'maj' }, { deg: 0 }, { deg: 4 }, { deg: 5 }, { deg: 1, q: 'maj' }, { deg: 0, q: 'sus2' }, { deg: 4, q: 'sus4' }], motif: '4:4 3:2 4:2 6:4 7:4 r:2 6:2 4:2 3:2 4:8 r:4', lead: 'celesta', arp: true, dyn: 0.75 },
      { key: 7, prog: [{ deg: 0 }, { deg: 2 }, { deg: 5 }, { deg: 1, q: 'maj' }, { deg: 0 }, { deg: 4 }, { deg: 1, q: 'maj' }, { deg: 0, q: 'sus2' }], motif: '0:4 1:2 2:2 4:6 r:2 5:2 4:2 2:4 1:4 r:2 0:8', lead: 'choir' },
      { prog: [{ deg: 5 }, { deg: 1, q: 'maj' }, { deg: 0 }, { deg: 4 }, { deg: 5 }, { deg: 2 }, { deg: 1, q: 'maj' }, { deg: 0 }], motif: '7:4 9:2 8:2 7:4 6:2 4:2 6:6 r:2 7:2 8:2 9:4 7:4 6:2 4:2 7:8', lead: 'strings', tutti: true, dyn: 0.7 },
      { prog: [{ deg: 0, q: 'add9', bars: 4 }, { deg: 1, q: 'maj', bars: 4 }, { deg: 0, q: 'sus2', bars: 4 }], motif: '6:4 4:4 3:4 4:12', lead: 'celesta', arp: true, dyn: 0.55 },
    ],
  },
  // "Heat on the Glass": the Glass Flats. D phrygian with the major third, slow as the heat: a clarinet low over a drone,
  // a celesta like light off the glass, an oboe for the caravans that cross it.
  glassflats: {
    id: 'glassflats', root: 50, mode: MODES.hijaz, bpm: 52,
    prog: [{ deg: 0, q: 'maj' }, { deg: 1, q: 'maj' }, { deg: 0, q: 'maj' }, { deg: 6, q: 'min' }, { deg: 3, q: 'min' }, { deg: 1, q: 'maj' }, { deg: 5, q: 'maj' }, { deg: 0, q: 'maj' }],
    motifs: [
      '0:3 1:1 2:4 r:2 3:2 2:2 1:4 0:4 r:2 4:3 5:1 4:2 2:2 1:8',
      '7:2 r:2 8:2 7:2 4:4 r:2 5:2 4:2 2:6 r:2 1:2 0:8',
      '4:4 5:2 4:2 2:3 1:1 2:4 r:2 0:2 -1:2 0:2 1:2 2:4 1:4 0:8',
    ],
    lead: ['clarinet', 'celesta', 'oboe'], pad: ['strings'], vowel: 'eh', arp: 'celesta', brightness: 0.55, rest: [18, 30], drone: true, level: 0.95,
    textures: ['sparse', 'bells', 'swell', 'drum'],
  },
  // "Ash Country": the Greywaste. G-sharp phrygian, the slowest thing in the score: a horn a long way off, a big drum
  // once a bar, the choir low on "oo", and a great deal of nothing between.
  greywaste: {
    id: 'greywaste', root: 44, mode: MODES.phrygian, bpm: 44,
    prog: [{ deg: 0, q: 'sus2' }, { deg: 1, q: 'maj' }, { deg: 0 }, { deg: 6 }, { deg: 3 }, { deg: 1, q: 'maj' }, { deg: 5 }, { deg: 0 }],
    motifs: [
      '0:4 r:4 1:2 0:6 r:4 -2:2 -1:2 0:8',
      '4:6 3:2 1:4 r:4 3:4 1:2 0:10',
      '0:2 3:2 4:8 r:2 5:2 4:2 3:4 1:4 r:2 0:8',
    ],
    lead: ['horn', 'choir', 'strings'], pad: ['strings', 'choir'], vowel: 'oo', arp: null, brightness: 0.28, rest: [26, 44], drone: true, level: 0.9,
    textures: ['drum', 'sparse', 'pad'],
  },
  // "The Pass Bell": Northgate across the only road into the Held. F-sharp mixolydian, the cathedral's choir over the wall, a horn
  // on the gate, little bells in the tower.
  northgate: {
    id: 'northgate', root: 54, mode: MODES.mixolydian, bpm: 58,
    prog: [{ deg: 0 }, { deg: 6, q: 'maj' }, { deg: 3 }, { deg: 0 }, { deg: 4, q: 'min' }, { deg: 3 }, { deg: 6, q: 'maj' }, { deg: 0, q: 'sus4' }],
    motifs: [
      '0:2 2:2 3:4 4:4 3:2 2:2 0:4 r:2 3:2 4:2 5:4 4:2 2:2 3:8',
      '4:3 3:1 4:2 5:2 7:6 r:2 5:2 4:2 2:4 0:6',
      '7:2 6:2 5:2 4:2 5:4 r:2 4:2 3:2 2:2 1:2 2:4 r:2 0:8',
    ],
    lead: ['choir', 'horn', 'glock'], pad: ['strings', 'choir'], vowel: 'ah', arp: 'celesta', brightness: 0.5, rest: [14, 24], level: 0.95,
    textures: ['bells', 'pad', 'pizz', 'sparse'],
  },
  // "Tidewater": the Keys, Saltpenny on its hulls and Conch Key on the causeway. A-flat mixolydian, a lute and a clarinet
  // in an easy islanders' swing, little bells, the harp like water slapping a hull.
  tidewater: {
    id: 'tidewater', root: 56, mode: MODES.mixolydian, bpm: 94,
    prog: [{ deg: 0 }, { deg: 6, q: 'maj' }, { deg: 3 }, { deg: 0 }, { deg: 4, q: 'min' }, { deg: 6, q: 'maj' }, { deg: 3 }, { deg: 0, q: 'sus4' }],
    motifs: [
      '0:1 1:1 2:1 4:1 5:2 4:1 2:1 4:3 r:1 6:1 5:1 4:2 2:2 1:4 r:2 2:1 4:1 2:1 1:1 0:4',
      '4:2 6:2 7:3 6:1 4:4 r:2 2:2 4:1 2:1 0:2 -1:2 0:6',
      '7:1 r:1 7:1 6:1 4:2 r:2 5:1 r:1 5:1 4:1 2:2 r:2 4:1 2:1 1:1 2:1 0:4',
    ],
    lead: ['lute', 'clarinet', 'glock'], pad: ['strings'], vowel: 'ah', arp: 'harp', brightness: 0.6, rest: [8, 14], level: 0.9,
    textures: ['lute', 'bells', 'dance', 'harp'],
  },
  // "The Long Hall": Viking City and its isles. G minor over a drone, a fiddle in the hall, a horn off the water, the
  // men's voices on "eh", and a big slow drum.
  vikings: {
    id: 'vikings', root: 43, mode: MODES.aeolian, bpm: 72,
    prog: [{ deg: 0 }, { deg: 6 }, { deg: 0 }, { deg: 5 }, { deg: 3 }, { deg: 6 }, { deg: 4, q: 'sus4' }, { deg: 0 }],
    motifs: [
      '0:2 2:1 3:1 4:2 3:1 2:1 0:4 r:2 4:2 5:1 6:1 7:2 6:1 4:1 3:4 r:2 2:2 0:2 -1:2 0:6',
      '0:4 4:4 3:2 2:2 0:4 r:4 -2:2 -1:2 0:8',
      '4:4 5:2 4:2 3:4 2:4 r:2 3:2 2:2 0:8',
    ],
    lead: ['fiddle', 'horn', 'choir'], pad: ['strings', 'choir'], vowel: 'eh', arp: null, brightness: 0.4, rest: [12, 22], drone: true, level: 1,
    textures: ['drum', 'march', 'sparse', 'pad'],
  },
  // "Verandah": the port town and its country. C mixolydian, warm and unhurried: a clarinet, a piano under the awnings,
  // the strings for the long view down to the harbour.
  verandah: {
    id: 'verandah', root: 48, mode: MODES.mixolydian, bpm: 88,
    prog: [{ deg: 0 }, { deg: 6, q: 'maj' }, { deg: 3 }, { deg: 0 }, { deg: 5 }, { deg: 3 }, { deg: 6, q: 'maj' }, { deg: 0 }],
    motifs: [
      '4:2 5:1 4:1 2:2 0:2 2:1 4:1 6:2 4:4 r:2 3:1 4:1 5:2 4:1 2:1 3:2 1:2 0:4',
      '0:1 4:1 7:2 6:1 4:1 5:2 4:2 r:2 2:1 4:1 6:2 5:1 4:1 2:4 r:2 4:2 2:2 0:4',
      '7:3 6:1 4:4 5:2 6:2 7:4 r:2 9:2 7:2 6:2 4:2 5:8',
    ],
    lead: ['clarinet', 'piano', 'strings'], pad: ['strings'], vowel: 'ah', arp: 'harp', brightness: 0.58, rest: [10, 18], level: 0.9,
    textures: ['piano', 'lute', 'pulse', 'harp'],
  },
  // "Cold Harbour": the fishing port at the Held's edge. E-flat minor, a squeezebox played slow in a cold shed, a fiddle,
  // and the strings low like weather coming in.
  coldharbour: {
    id: 'coldharbour', root: 51, mode: MODES.aeolian, bpm: 64,
    prog: [{ deg: 0 }, { deg: 3 }, { deg: 5 }, { deg: 4, q: 'maj' }, { deg: 0 }, { deg: 6 }, { deg: 3 }, { deg: 0, q: 'sus4' }],
    motifs: [
      '0:2 2:2 3:3 2:1 0:4 r:2 3:2 4:2 5:3 4:1 3:4 r:2 2:2 1:2 -1:4 0:6',
      '4:3 5:1 6:2 5:2 4:6 r:2 2:2 3:2 4:4 2:4 0:8',
      '7:6 6:2 5:4 4:4 r:2 3:2 2:2 3:4 0:8',
    ],
    lead: ['accordion', 'fiddle', 'strings'], pad: ['strings'], vowel: 'oo', arp: 'harp', brightness: 0.35, rest: [14, 24], level: 0.9,
    textures: ['sparse', 'lute', 'pad', 'pizz'],
  },
  // "Warm Dark": night anywhere in Morrow. D-flat major, a clarinet, a celesta and the harp, nothing louder.
  warmnight: {
    id: 'warmnight', root: 49, mode: MODES.ionian, bpm: 52,
    prog: [{ deg: 0, q: 'add9' }, { deg: 3 }, { deg: 5 }, { deg: 4, q: 'sus4' }, { deg: 0 }, { deg: 2 }, { deg: 3 }, { deg: 4 }],
    motifs: [
      '4:3 3:1 2:2 0:2 2:6 r:2 4:2 5:2 4:2 2:2 1:8 r:4',
      '7:2 9:2 7:4 r:2 6:2 4:2 5:4 r:4 4:2 2:2 0:8',
      '2:2 4:2 7:6 r:2 6:2 5:2 4:4 2:4 r:2 1:2 0:8',
    ],
    lead: ['clarinet', 'celesta', 'flute'], pad: ['strings'], vowel: 'oo', arp: 'harp', brightness: 0.25, rest: [20, 34], level: 0.72,
    textures: ['harp', 'sparse', 'piano'],
  },

  // ---- The Counties' last borrower, the island that swims, and the open sea.

  // "Caps and Gills": Inkholm, the mushroom isle off Gullmouth. E-flat lydian and a little odd: the glockenspiel, a
  // clarinet stepping carefully, plucked strings like something small going by.
  inkholm: {
    id: 'inkholm', root: 51, mode: MODES.lydian, bpm: 80,
    prog: [{ deg: 0 }, { deg: 1, q: 'maj' }, { deg: 0 }, { deg: 4 }, { deg: 5 }, { deg: 1, q: 'maj' }, { deg: 6 }, { deg: 0 }],
    motifs: [
      '0:1 4:1 3:1 4:1 6:2 4:2 r:2 7:1 6:1 4:1 3:1 2:2 r:2 3:1 4:1 6:1 7:1 8:2 7:2 6:1 4:1 3:4',
      '3:2 4:1 3:1 2:2 0:2 r:2 3:2 4:1 6:1 4:4 r:2 2:2 1:2 0:6',
      '7:1 8:1 7:1 6:1 4:2 r:2 6:1 7:1 6:1 4:1 3:2 r:2 4:2 3:2 0:4',
    ],
    lead: ['glock', 'clarinet', 'celesta'], pad: ['strings'], vowel: 'oo', arp: 'celesta', brightness: 0.5, rest: [12, 22], level: 0.9,
    textures: ['bells', 'pizz', 'sparse', 'harp'],
  },
  // "Gammer's Round": aboard the turtle. A major in a slow rocking three, an alto flute, the celesta, the cellos, and
  // the strings rising and falling under her like the swell she swims through.
  gammer: {
    id: 'gammer', root: 45, mode: MODES.ionian, bpm: 66,
    prog: [{ deg: 0 }, { deg: 3 }, { deg: 0 }, { deg: 4, q: 'sus4' }, { deg: 5 }, { deg: 3 }, { deg: 1 }, { deg: 4 }],
    motifs: [
      '4:3 2:1 4:2 5:3 4:1 2:2 0:6 r:2 2:3 4:1 5:2 7:3 5:1 4:2 2:6 r:2',
      '7:3 6:1 4:2 5:3 4:1 2:2 3:6 r:2 4:3 2:1 1:2 0:8',
      '0:3 2:1 4:2 7:6 r:2 6:3 5:1 4:2 2:6 r:2 4:2 1:2 0:8',
    ],
    lead: ['lowflute', 'celesta', 'strings'], pad: ['strings'], vowel: 'oo', arp: 'harp', brightness: 0.45, rest: [16, 30], level: 0.85,
    textures: ['swell', 'harp', 'sparse', 'bells'],
  },
  // "Open Water": out of sight of land. C-sharp minor, the strings breathing like the swell, a horn in F-sharp, the choir over the
  // whole orchestra, and the strings alone again.
  opensea: {
    id: 'opensea', root: 49, mode: MODES.aeolian, bpm: 58,
    prog: [{ deg: 0 }, { deg: 5 }, { deg: 3 }, { deg: 6 }],
    motifs: [], lead: ['strings'], pad: ['strings', 'choir'], vowel: 'ah', arp: 'harp', brightness: 0.45, rest: [24, 40], level: 0.95,
    textures: ['swell', 'harp', 'pad', 'swell'],
    parts: [
      { prog: [{ deg: 0 }, { deg: 5 }, { deg: 3 }, { deg: 6 }, { deg: 0 }, { deg: 2 }, { deg: 3 }, { deg: 4, q: 'maj' }], motif: '0:4 2:2 3:2 4:6 r:2 3:2 2:2 0:4 -2:4 r:2 -1:2 0:8', lead: 'strings', dyn: 0.7 },
      { key: 5, prog: [{ deg: 0 }, { deg: 6 }, { deg: 5 }, { deg: 6 }, { deg: 0 }, { deg: 3 }, { deg: 4, q: 'maj' }, { deg: 0 }], motif: '4:4 5:2 4:2 2:4 3:4 r:2 4:2 5:2 7:6 r:2 5:2 4:8', lead: 'horn', arp: true },
      { prog: [{ deg: 5 }, { deg: 6 }, { deg: 0 }, { deg: 4, q: 'maj' }, { deg: 5 }, { deg: 3 }, { deg: 6 }, { deg: 0 }], motif: '7:4 9:2 7:2 5:4 4:4 r:2 5:2 7:2 8:6 7:2 5:2 4:8', lead: 'choir', tutti: true, dyn: 0.7 },
      { prog: [{ deg: 0, q: 'sus2', bars: 4 }, { deg: 5, bars: 4 }, { deg: 0, bars: 4 }], motif: '4:6 2:2 0:12', lead: 'strings', dyn: 0.5 },
    ],
  },

  // ---- Serra, the free expansion: its own suite (docs/CONTINENT3.md, Music), further from home than Morrow.

  // "Grey Shingle": the Shingle Coast, cold beaches under the chalk. B-flat dorian, an alto flute and a fiddle over the
  // strings breathing like the tide on stones.
  shingle: {
    id: 'shingle', root: 46, mode: MODES.dorian, bpm: 58,
    prog: [{ deg: 0 }, { deg: 6 }, { deg: 3, q: 'maj' }, { deg: 0, q: 'sus2' }, { deg: 2 }, { deg: 3, q: 'maj' }, { deg: 4, q: 'min' }, { deg: 0 }],
    motifs: [
      '0:4 1:2 2:2 4:6 r:2 3:2 2:2 0:4 -1:4 r:2 0:8',
      '4:2 5:2 7:4 5:2 4:2 2:6 r:2 4:2 2:1 1:1 0:4 -2:4 0:6',
      '7:4 6:2 5:2 4:8 r:2 5:2 4:2 2:2 1:2 2:8',
    ],
    lead: ['lowflute', 'fiddle', 'strings'], pad: ['strings'], vowel: 'oo', arp: 'harp', brightness: 0.38, rest: [16, 28], level: 0.9,
    textures: ['swell', 'sparse', 'harp', 'pad'],
  },
  // "Herring Weather": Stair, the herring port where the packet comes in. B minor, a squeezebox and a fiddle in a
  // working song, the hand drum, a horn for the boats going out.
  stair: {
    id: 'stair', root: 47, mode: MODES.aeolian, bpm: 90,
    prog: [{ deg: 0 }, { deg: 6 }, { deg: 5 }, { deg: 4, q: 'maj' }, { deg: 0 }, { deg: 3 }, { deg: 6 }, { deg: 0 }],
    motifs: [
      '4:1 2:1 0:2 2:1 3:1 4:2 3:1 2:1 0:2 -1:2 0:4 r:2 7:1 6:1 4:2 6:1 7:1 8:2 7:1 6:1 4:4 r:2',
      '0:2 4:2 3:1 2:1 0:2 3:2 2:1 1:1 -1:2 r:2 0:1 2:1 4:1 5:1 4:2 2:2 0:6 r:2',
      '0:3 2:1 4:4 3:2 2:2 0:4 r:4 4:3 5:1 4:2 2:2 0:8',
    ],
    lead: ['accordion', 'fiddle', 'horn'], pad: ['strings'], vowel: 'ah', arp: null, brightness: 0.5, rest: [8, 14], level: 0.95,
    textures: ['dance', 'pizz', 'lute', 'march'],
  },
  // "Under the Sallows": the Sallow Wood, where the Far Folk came down. A lydian with a flat seventh, the strangest light in
  // the score: an alto flute low under the willows, the choir in D, the strings rising out of the moss, the celesta alone.
  sallow: {
    id: 'sallow', root: 45, mode: MODES.lydianDom, bpm: 54,
    prog: [{ deg: 0 }, { deg: 1 }, { deg: 5 }, { deg: 0 }],
    motifs: [], lead: ['lowflute'], pad: ['strings', 'choir'], vowel: 'oo', arp: 'harp', brightness: 0.5, rest: [28, 46], level: 0.95,
    textures: ['harp', 'bells', 'swell', 'sparse'],
    parts: [
      { prog: [{ deg: 0 }, { deg: 1 }, { deg: 0 }, { deg: 5 }, { deg: 4 }, { deg: 1 }, { deg: 6, q: 'maj' }, { deg: 0, q: 'sus2' }], motif: '0:3 1:1 2:2 3:2 4:6 r:2 5:2 4:2 3:4 2:4 r:2 1:2 0:8', lead: 'lowflute', arp: true, dyn: 0.8 },
      { key: 5, prog: [{ deg: 0 }, { deg: 5 }, { deg: 1 }, { deg: 4 }, { deg: 0 }, { deg: 6, q: 'maj' }, { deg: 1 }, { deg: 0 }], motif: '4:4 6:2 5:2 4:4 3:2 4:2 1:6 r:2 2:2 3:2 4:8', lead: 'choir' },
      { prog: [{ deg: 5 }, { deg: 1 }, { deg: 0 }, { deg: 4 }, { deg: 5 }, { deg: 6, q: 'maj' }, { deg: 1 }, { deg: 0 }], motif: '7:4 8:2 9:2 10:6 r:2 9:2 8:2 7:4 5:4 r:2 7:2 8:2 7:8', lead: 'strings', tutti: true, dyn: 0.68 },
      { prog: [{ deg: 0, q: 'sus2', bars: 4 }, { deg: 1, bars: 4 }, { deg: 0, bars: 4 }], motif: '3:4 4:4 2:4 0:12', lead: 'celesta', arp: true, dyn: 0.55 },
    ],
  },
  // "The Warm Hill": the Hill Country round Ambry, over the sleeping dragon who isn't. E-flat mixolydian, slow and huge, and
  // it grows: a horn far off, the strings in A-flat over the harp, the choir, the whole orchestra, and the choir alone.
  hill: {
    id: 'hill', root: 51, mode: MODES.mixolydian, bpm: 56,
    prog: [{ deg: 0 }, { deg: 6, q: 'maj' }, { deg: 3 }, { deg: 0 }],
    motifs: [], lead: ['horn'], pad: ['strings', 'choir'], vowel: 'ah', arp: 'harp', brightness: 0.55, rest: [30, 50], level: 1,
    textures: ['sparse', 'harp', 'pad', 'pizz'],
    parts: [
      { prog: [{ deg: 0 }, { deg: 6, q: 'maj' }, { deg: 3 }, { deg: 0 }, { deg: 4, q: 'min' }, { deg: 6, q: 'maj' }, { deg: 3 }, { deg: 0, q: 'sus4' }], motif: '0:4 4:4 3:2 2:2 3:6 r:2 4:2 6:2 7:4 6:4 r:2 4:8', lead: 'horn', dyn: 0.6 },
      { key: 5, prog: [{ deg: 0 }, { deg: 3 }, { deg: 6, q: 'maj' }, { deg: 0 }, { deg: 5 }, { deg: 3 }, { deg: 4, q: 'min' }, { deg: 0 }], motif: '4:3 3:1 4:2 6:2 7:6 r:2 6:2 4:2 3:2 1:2 2:8', lead: 'strings', arp: true, dyn: 0.75 },
      { prog: [{ deg: 5 }, { deg: 3 }, { deg: 0 }, { deg: 6, q: 'maj' }, { deg: 5 }, { deg: 3 }, { deg: 4, q: 'min' }, { deg: 0, q: 'sus4' }], motif: '7:4 6:2 4:2 3:4 4:4 r:2 3:2 2:2 0:4 -1:4 r:2 0:8', lead: 'choir', dyn: 0.85 },
      { prog: [{ deg: 0 }, { deg: 6, q: 'maj' }, { deg: 3 }, { deg: 0 }, { deg: 5 }, { deg: 6, q: 'maj' }, { deg: 4, q: 'min' }, { deg: 0 }], motif: '0:2 4:2 7:6 r:2 9:2 7:2 6:4 4:4 r:2 7:2 6:2 4:2 3:2 4:8', lead: 'horn', tutti: true, dyn: 0.75 },
      { prog: [{ deg: 0, q: 'sus2', bars: 4 }, { deg: 6, q: 'maj', bars: 4 }, { deg: 0, bars: 4 }], motif: '4:6 3:2 0:12', lead: 'choir', dyn: 0.55 },
    ],
  },
  // "Ambry Galliard": the great city on its market days. G dorian, quick, a dance of the guild halls: a recorder over a
  // lute, a fiddle in dotted steps, the hand drum, and the little bells of the clock towers.
  ambry: {
    id: 'ambry', root: 55, mode: MODES.dorian, bpm: 104,
    prog: [{ deg: 0 }, { deg: 6 }, { deg: 2 }, { deg: 6 }, { deg: 0 }, { deg: 3, q: 'maj' }, { deg: 4, q: 'maj' }, { deg: 0 }],
    motifs: [
      '0:1 2:1 4:2 3:1 2:1 0:2 1:1 2:1 3:1 4:1 2:2 r:2 4:1 5:1 6:2 5:1 4:1 3:2 2:1 1:1 0:4 r:2',
      '7:2 6:1 5:1 4:2 2:2 3:1 4:1 5:1 4:1 2:4 r:2 0:1 1:1 2:2 3:2 1:2 0:4',
      '4:1.5 5:0.5 4:1 2:1 0:2 4:2 7:1.5 6:0.5 5:1 4:1 3:2 2:2 r:2 4:1 3:1 2:1 1:1 0:4',
    ],
    lead: ['recorder', 'lute', 'fiddle'], pad: ['strings'], vowel: 'ah', arp: 'harp', brightness: 0.65, rest: [6, 10], level: 1,
    textures: ['dance', 'lute', 'pulse', 'bells'],
  },
  // "White Terraces": Ostra, the Shelvers' white city stepping down to its harbour. B mixolydian, stately and bright: an
  // oboe over the harp, the temple's choir facing east over the sea, the strings climbing the Lamp Stair.
  ostra: {
    id: 'ostra', root: 47, mode: MODES.mixolydian, bpm: 76,
    prog: [{ deg: 0 }, { deg: 6, q: 'maj' }, { deg: 3 }, { deg: 0 }, { deg: 4, q: 'min' }, { deg: 3 }, { deg: 6, q: 'maj' }, { deg: 0, q: 'sus4' }],
    motifs: [
      '0:2 2:1 4:1 5:2 4:2 2:3 1:1 0:4 r:2 4:2 6:1 7:1 9:2 7:2 6:3 4:1 5:4 r:2',
      '4:4 5:2 6:2 7:6 r:2 6:2 4:2 5:4 2:4 r:2 0:8',
      '7:3 6:1 4:2 2:2 4:4 r:2 5:2 6:2 7:2 9:2 7:8 r:2 6:2 4:2 0:8',
    ],
    lead: ['oboe', 'choir', 'strings'], pad: ['strings', 'choir'], vowel: 'ah', arp: 'harp', brightness: 0.66, rest: [10, 18], level: 0.95,
    textures: ['harp', 'pulse', 'pad', 'bells'],
  },
  // "The Shelves": limestone stepped like a staircase, shepherds and cave towns. A-flat dorian over a drone: a shepherd's
  // pipe calling, the horn answering off the next cliff, an oboe, and long rests for the echo.
  shelves: {
    id: 'shelves', root: 44, mode: MODES.dorian, bpm: 60,
    prog: [{ deg: 0, q: 'sus2' }, { deg: 3, q: 'maj' }, { deg: 0 }, { deg: 6 }, { deg: 2 }, { deg: 3, q: 'maj' }, { deg: 6 }, { deg: 0 }],
    motifs: [
      '0:2 4:2 3:1 2:1 3:4 r:4 4:2 7:2 6:1 5:1 4:4 r:4 2:2 1:2 0:8',
      '0:4 r:2 4:4 r:2 3:2 2:2 0:6 r:2 -3:2 -1:2 0:8',
      '4:3 5:1 7:4 r:2 5:2 4:2 3:4 r:2 2:2 3:2 1:4 0:8',
    ],
    lead: ['lowflute', 'horn', 'oboe'], pad: ['strings'], vowel: 'oo', arp: 'harp', brightness: 0.45, rest: [18, 30], drone: true, level: 0.9,
    textures: ['sparse', 'harp', 'pizz'],
  },
  // "Cane and Mangrove": the Cane Coast, hot and wet. F mixolydian, a marimba over hand drums in three-three-two, a clarinet
  // in the shade, a flute high over the cane.
  cane: {
    id: 'cane', root: 53, mode: MODES.mixolydian, bpm: 100,
    prog: [{ deg: 0 }, { deg: 6, q: 'maj' }, { deg: 0 }, { deg: 3 }, { deg: 4, q: 'min' }, { deg: 6, q: 'maj' }, { deg: 3 }, { deg: 0 }],
    motifs: [
      '0:1 2:1 4:1.5 5:0.5 4:1 2:1 0:2 r:1 6:1 5:1 4:1 2:2 4:2 r:2 2:1 4:1 6:1 7:1 6:1 4:1 2:1 1:1 0:4',
      '4:2 6:1.5 4:0.5 2:2 0:2 2:3 4:1 2:4 r:2 4:1 5:1 6:2 7:2 6:1 4:1 2:6 r:2',
      '7:1 r:1 7:1 6:1 7:2 4:2 r:2 6:1 r:1 6:1 5:1 6:2 2:2 r:2 4:1 5:1 4:1 2:1 0:4',
    ],
    lead: ['marimba', 'clarinet', 'flute'], pad: ['strings'], vowel: 'ah', arp: 'harp', brightness: 0.62, rest: [6, 11], level: 0.95,
    textures: ['marimba', 'dance', 'marimba', 'lute'],
  },
  // "Black Water": the Pitch, the tar lake in the jungle. B-flat phrygian over a drone, a clarinet low and slow, the
  // marimba down in its bottom octave, the choir on "oo" like something under the surface.
  pitch: {
    id: 'pitch', root: 46, mode: MODES.phrygian, bpm: 64,
    prog: [{ deg: 0 }, { deg: 1, q: 'maj' }, { deg: 0 }, { deg: 6 }, { deg: 0, q: 'sus4' }, { deg: 1, q: 'maj' }, { deg: 5 }, { deg: 0 }],
    motifs: [
      '0:3 1:1 0:2 -2:2 -1:4 0:4 r:4 3:2 2:2 1:4 0:8',
      '4:1 r:1 4:1 3:1 1:2 0:2 r:2 4:1 5:1 4:1 3:1 1:4 r:4 0:1 1:1 0:1 -1:1 0:4',
      '0:4 1:4 3:6 r:2 1:4 0:12',
    ],
    lead: ['clarinet', 'marimba', 'choir'], pad: ['strings', 'choir'], vowel: 'oo', arp: null, brightness: 0.3, rest: [16, 28], drone: true, level: 0.9,
    textures: ['marimba', 'sparse', 'drum'],
  },
  // "Where the Green Runs Out": the Burnt Reach, black lava and basalt, the dragon's oldest bones. C harmonic minor, very
  // slow: the horns low, the choir on "eh", a big drum, the leading tone pulling at the end of every phrase.
  burnt: {
    id: 'burnt', root: 48, mode: MODES.harmonic, bpm: 46,
    prog: [{ deg: 0 }, { deg: 5 }, { deg: 3 }, { deg: 4, q: 'maj' }, { deg: 0 }, { deg: 2, q: 'maj' }, { deg: 5 }, { deg: 4, q: 'maj' }],
    motifs: [
      '0:4 2:2 3:2 4:8 r:4 5:2 4:2 2:4 -1:4 r:2 0:8',
      '4:6 5:2 4:4 r:2 2:2 3:2 2:4 1:4 r:2 0:10',
      '7:4 6:2 5:2 4:6 r:2 3:2 2:2 1:2 -1:2 0:10',
    ],
    lead: ['horn', 'choir', 'strings'], pad: ['strings', 'choir'], vowel: 'eh', arp: null, brightness: 0.35, rest: [22, 38], drone: true, level: 1,
    textures: ['drum', 'sparse', 'pad'],
  },
  // "Nobody's Barley": the Debatable Land. A border tune, D dorian over a drone, that starts as if it's going to be a march and
  // keeps turning into a song about somebody who didn't come home. The fiddle has it, then the oboe, with a drum a long way off.
  debatable: {
    id: 'debatable', root: 50, mode: MODES.dorian, bpm: 66,
    prog: [{ deg: 0 }, { deg: 0 }, { deg: 6 }, { deg: 3 }, { deg: 0 }, { deg: 2 }, { deg: 6 }, { deg: 0 }],
    motifs: [
      '0:2 1:1 2:1 4:4 3:2 2:2 1:4 -1:2 0:2 0:8 r:4',
      '4:2 4:1 5:1 7:4 6:2 5:2 4:4 2:2 3:2 4:8 r:4',
      '7:3 6:1 5:2 4:2 5:4 3:2 2:2 1:2 -1:2 0:10 r:2',
    ],
    lead: ['fiddle', 'oboe', 'horn'], pad: ['strings', 'choir'], vowel: 'oo', arp: null, brightness: 0.42, rest: [18, 32], drone: true, level: 1,
    textures: ['drum', 'sparse', 'pad'],
  },
  // "Green Night": night anywhere in Serra. D lydian with a flat seventh (the Sallows' mode, in another key), a celesta, an alto flute, the choir with no words, and the green
  // humming under all of it.
  serranight: {
    id: 'serranight', root: 50, mode: MODES.lydianDom, bpm: 50,
    prog: [{ deg: 0, q: 'add9' }, { deg: 1, q: 'maj' }, { deg: 5 }, { deg: 4 }, { deg: 0 }, { deg: 6, q: 'maj' }, { deg: 1, q: 'maj' }, { deg: 0, q: 'sus2' }],
    motifs: [
      '4:2 6:2 7:4 r:2 6:2 4:2 3:4 r:4 4:2 2:2 0:8',
      '0:3 1:1 2:2 3:2 4:6 r:2 3:2 2:2 1:4 0:6 r:2',
      '4:4 3:4 4:8 r:2 6:2 5:2 4:8',
    ],
    lead: ['celesta', 'lowflute', 'choir'], pad: ['strings', 'choir'], vowel: 'oo', arp: 'harp', brightness: 0.3, rest: [20, 34], drone: true, level: 0.75,
    textures: ['harp', 'sparse', 'bells'],
  },

  // ---- Serra's towns

  // "The Senate Sits": Verrum, the old capital, living in a tenth of itself. A mixolydian, grand and threadbare: a horn
  // call over a slow march, the choir where the senate was, and an oboe on its own for the empty streets.
  verrum: {
    id: 'verrum', root: 57, mode: MODES.mixolydian, bpm: 68,
    prog: [{ deg: 0 }, { deg: 3 }, { deg: 6, q: 'maj' }, { deg: 0 }, { deg: 5 }, { deg: 3 }, { deg: 4, q: 'min' }, { deg: 0, q: 'sus4' }],
    motifs: [
      '0:3 0:1 4:4 5:2 4:2 2:4 r:2 3:2 2:2 1:2 0:8',
      '4:2 2:2 1:2 0:2 -1:4 0:4 r:4 2:2 3:2 4:2 1:2 0:6 r:2',
      '7:4 6:2 5:2 4:6 r:2 5:3 4:1 3:2 2:2 1:4 0:8',
    ],
    lead: ['horn', 'oboe', 'choir'], pad: ['strings', 'choir'], vowel: 'ah', arp: 'harp', brightness: 0.5, rest: [12, 20], level: 0.95,
    textures: ['march', 'sparse', 'pad', 'harp'],
  },
  // "Up in the Boughs": Perch, the Sallow tree-town. E lydian with a flat seventh, the Wood's own mode with people living
  // in it: a lute on the bridges, a recorder two trees off, and the little bells they hang for the wind.
  perch: {
    id: 'perch', root: 52, mode: MODES.lydianDom, bpm: 78,
    prog: [{ deg: 0 }, { deg: 1, q: 'maj' }, { deg: 0, q: 'add9' }, { deg: 4 }, { deg: 5 }, { deg: 1, q: 'maj' }, { deg: 6, q: 'maj' }, { deg: 0 }],
    motifs: [
      '4:1 3:1 2:2 3:1 4:1 6:2 5:1 4:1 2:4 r:2 1:1 2:1 3:2 1:2 0:4 r:2',
      '0:1 2:1 3:1 4:3 r:2 7:2 6:1 4:1 3:2 2:4 r:2',
      '7:2 8:2 6:2 4:4 r:2 5:2 4:2 3:2 1:2 0:6 r:2',
    ],
    lead: ['recorder', 'lute', 'lowflute'], pad: ['strings', 'choir'], vowel: 'oo', arp: 'harp', brightness: 0.55, rest: [10, 18], level: 0.9,
    textures: ['bells', 'lute', 'harp', 'swell'],
  },
  // "Tar on Your Boots": Pitch Landing. F dorian, a skimmers' work song: an accordion that has got some in it, a clarinet
  // taking the rude verse, and the marimba knocking like casks.
  landing: {
    id: 'landing', root: 53, mode: MODES.dorian, bpm: 92,
    prog: [{ deg: 0 }, { deg: 0 }, { deg: 3, q: 'maj' }, { deg: 0 }, { deg: 6, q: 'maj' }, { deg: 3, q: 'maj' }, { deg: 4, q: 'min' }, { deg: 0 }],
    motifs: [
      '0:1.5 2:0.5 3:1 2:1 0:2 -1:1 0:1 2:2 0:2 r:2 4:1.5 5:0.5 4:1 3:1 2:2 1:2 0:4',
      '4:1 4:1 5:1 4:1 2:2 0:2 r:2 3:1 3:1 4:1 3:1 1:2 -1:2 0:4 r:2',
      '0:2 r:1 2:1 3:2 4:4 r:2 6:1 5:1 4:2 2:2 0:4',
    ],
    lead: ['accordion', 'clarinet', 'marimba'], pad: ['strings'], vowel: 'ah', arp: null, brightness: 0.42, rest: [8, 14], level: 0.95,
    textures: ['marimba', 'dance', 'pizz'],
  },
  // "Cut and Carry": the Long Row, the free cutters' town. C mixolydian, quick and glad about it: the marimba and the drum,
  // and a flute that goes up at the end of the line, where it used to go down.
  longrow: {
    id: 'longrow', root: 48, mode: MODES.mixolydian, bpm: 112,
    prog: [{ deg: 0 }, { deg: 3 }, { deg: 6, q: 'maj' }, { deg: 0 }, { deg: 0 }, { deg: 3 }, { deg: 4, q: 'min' }, { deg: 0 }],
    motifs: [
      '4:1 4:0.5 5:0.5 4:1 2:1 0:1 2:1 4:2 r:1 5:1 5:0.5 6:0.5 5:1 3:1 2:2 r:2 4:1 5:1 6:1 7:3',
      '7:1.5 6:0.5 4:2 5:1.5 4:0.5 2:2 r:2 3:1 4:1 2:1 1:1 2:1 4:1 7:4 r:2',
      '0:1 2:1 4:1 2:1 3:1 5:1 7:2 r:2 6:1 4:1 5:1 2:1 4:4 r:2',
    ],
    lead: ['marimba', 'flute', 'fiddle'], pad: ['strings'], vowel: 'ah', arp: 'harp', brightness: 0.7, rest: [6, 10], level: 0.95,
    textures: ['marimba', 'dance', 'lute'],
  },
  // "Glass and Ash": Cullet, the glass-blowers on the lava. E harmonic minor under a glockenspiel: something hard with a
  // light in it. The horn is the furnace.
  cullet: {
    id: 'cullet', root: 52, mode: MODES.harmonic, bpm: 72,
    prog: [{ deg: 0 }, { deg: 3 }, { deg: 0 }, { deg: 4, q: 'maj' }, { deg: 5 }, { deg: 3 }, { deg: 4, q: 'maj' }, { deg: 0 }],
    motifs: [
      '4:1 r:1 5:1 r:1 4:2 2:2 0:4 r:2 3:1 r:1 2:1 r:1 1:2 -1:2 0:6 r:2',
      '0:3 1:1 2:4 r:2 4:3 3:1 2:2 1:2 0:6 r:2',
      '7:2 6:2 7:4 r:2 5:2 4:2 3:2 2:2 0:8',
    ],
    lead: ['glock', 'horn', 'oboe'], pad: ['strings'], vowel: 'eh', arp: 'harp', brightness: 0.5, rest: [12, 20], level: 0.9,
    textures: ['bells', 'pizz', 'drum', 'harp'],
  },
  // "Front Doors in the Cliff": Kleft, the cave town. D dorian and domestic: a clarinet leaning out of a window, a lute
  // indoors, and a bass that's somebody walking down four hundred steps for the milk.
  kleft: {
    id: 'kleft', root: 50, mode: MODES.dorian, bpm: 84,
    prog: [{ deg: 0 }, { deg: 3, q: 'maj' }, { deg: 0 }, { deg: 4, q: 'min' }, { deg: 2 }, { deg: 3, q: 'maj' }, { deg: 6 }, { deg: 0 }],
    motifs: [
      '7:1 6:1 5:1 4:1 3:1 2:1 1:1 0:3 r:2 2:1 3:1 4:2 2:2 0:4 r:2',
      '0:2 4:1 3:1 2:2 3:2 5:2 4:4 r:2 4:1 2:1 1:2 0:4',
      '4:1.5 3:0.5 4:2 7:2 5:2 4:2 r:2 3:1 2:1 1:1 2:1 0:4 r:2',
    ],
    lead: ['clarinet', 'lute', 'accordion'], pad: ['strings'], vowel: 'ah', arp: 'harp', brightness: 0.5, rest: [10, 16], level: 0.9,
    textures: ['pizz', 'lute', 'piano'],
  },

  // ---- The seven isles

  // "Forty Days": the Lazaret, the plague island. A minor, a piano in the sisters' day room, a cello-low string line, and
  // the choir for the ones who counted to forty and the ones who didn't.
  lazaret: {
    id: 'lazaret', root: 45, mode: MODES.aeolian, bpm: 56,
    prog: [{ deg: 0 }, { deg: 5 }, { deg: 2 }, { deg: 6 }, { deg: 3 }, { deg: 0 }, { deg: 4, q: 'min' }, { deg: 0, q: 'sus2' }],
    motifs: [
      '4:2 2:2 0:4 r:2 3:2 2:2 1:4 r:2 0:2 1:2 2:4 0:6 r:2',
      '7:3 5:1 4:4 r:2 5:2 4:2 2:6 r:2 1:2 0:6',
      '0:4 2:4 4:6 r:2 3:4 1:4 0:8',
    ],
    lead: ['piano', 'strings', 'choir'], pad: ['strings'], vowel: 'oo', arp: null, brightness: 0.35, rest: [16, 26], level: 0.9,
    textures: ['piano', 'sparse', 'pad'],
  },
  // "Lace and Lagoon": Murra, painted houses on the water. G ionian in a slow lilt: a mandolin's worth of lute, an
  // accordion across the canal, and the glockenspiel for the light on the ceilings.
  murra: {
    id: 'murra', root: 55, mode: MODES.ionian, bpm: 88,
    prog: [{ deg: 0 }, { deg: 5 }, { deg: 1 }, { deg: 4 }, { deg: 0 }, { deg: 3 }, { deg: 4 }, { deg: 0 }],
    motifs: [
      '4:1.5 5:0.5 4:1 2:2 r:1 3:1.5 4:0.5 3:1 1:2 r:1 2:1 3:1 4:1 5:1 4:2 2:1 0:3 r:2',
      '7:2 6:1 5:2 4:1 3:2 2:1 1:3 r:2 1:1 2:1 3:1 6:2 4:1 7:4',
      '0:1 2:1 4:1 7:3 r:1 6:1 5:1 4:1 5:3 r:2 4:1 3:1 1:1 0:4',
    ],
    lead: ['lute', 'accordion', 'glock'], pad: ['strings'], vowel: 'ah', arp: 'harp', brightness: 0.68, rest: [8, 14], level: 0.9,
    textures: ['lute', 'swell', 'bells', 'dance'],
  },
  // "Twelve Keepers": the Bell Rocks. D aeolian. A bell every few bars, always the same one, whatever the tune's doing;
  // the strings are the sea coming over the reef and a horn answers a ship that may not be there.
  bellrocks: {
    id: 'bellrocks', root: 50, mode: MODES.aeolian, bpm: 52,
    prog: [{ deg: 0, q: 'sus2' }, { deg: 5 }, { deg: 0 }, { deg: 6 }, { deg: 3 }, { deg: 5 }, { deg: 4, q: 'min' }, { deg: 0 }],
    motifs: [
      '7:2 r:6 7:2 r:2 5:2 4:2 7:2 r:6',
      '0:4 4:4 3:2 2:2 0:4 r:4 4:4 6:2 5:2 4:8',
      '4:3 5:1 4:2 2:2 0:6 r:2 7:2 r:6',
    ],
    lead: ['celesta', 'horn', 'lowflute'], pad: ['strings'], vowel: 'oo', arp: null, brightness: 0.3, rest: [16, 28], drone: true, level: 0.9,
    textures: ['swell', 'sparse'],
  },
  // "Salt in Everything": Salt Holm, pans and windmills and a wind that never stops. B-flat mixolydian, a reel for people
  // who rake for a living, the pizzicato turning like sails.
  saltholm: {
    id: 'saltholm', root: 46, mode: MODES.mixolydian, bpm: 100,
    prog: [{ deg: 0 }, { deg: 0 }, { deg: 6, q: 'maj' }, { deg: 0 }, { deg: 3 }, { deg: 0 }, { deg: 6, q: 'maj' }, { deg: 0 }],
    motifs: [
      '0:1 1:0.5 2:0.5 4:1 2:1 4:1 5:0.5 4:0.5 2:2 6:1 5:0.5 4:0.5 3:1 1:1 0:4 r:2',
      '7:1 7:0.5 6:0.5 4:1 5:1 4:2 2:2 r:1 1:1 2:1 3:1 4:1 1:1 0:4 r:2',
      '4:2 2:1 0:1 1:2 -1:2 0:2 2:2 4:4 r:2',
    ],
    lead: ['fiddle', 'recorder', 'accordion'], pad: ['strings'], vowel: 'ah', arp: null, brightness: 0.6, rest: [8, 14], level: 0.9,
    textures: ['pizz', 'dance', 'swell'],
  },
  // "Eleven Boats": Corrie, the whalers' island. C dorian, a slow rowing song: everybody in on the heavy beat, and a verse
  // the fiddle plays alone because nobody left can sing it.
  corrie: {
    id: 'corrie', root: 48, mode: MODES.dorian, bpm: 62,
    prog: [{ deg: 0 }, { deg: 3, q: 'maj' }, { deg: 0 }, { deg: 6 }, { deg: 0 }, { deg: 2 }, { deg: 6 }, { deg: 0 }],
    motifs: [
      '0:2 0:1 2:1 4:2 3:1 2:1 3:2 1:2 0:4 r:2 4:2 4:1 5:1 7:2 5:1 4:1 3:2 2:2 0:6 r:2',
      '4:3 3:1 2:2 0:2 -1:4 r:2 0:2 2:2 3:2 1:2 0:6 r:2',
      '7:4 5:2 4:2 5:4 r:2 3:2 2:2 1:2 0:8',
    ],
    lead: ['choir', 'fiddle', 'horn'], pad: ['strings'], vowel: 'ah', arp: null, brightness: 0.4, rest: [12, 22], level: 0.95,
    textures: ['drum', 'sparse', 'swell'],
  },
  // "Beehives": the Brother's Isle, stone cells and one very old rule. G aeolian, plainchant, the line by itself and then
  // the line again a fifth away; a harp at the end like rain on a stone roof.
  brother: {
    id: 'brother', root: 43, mode: MODES.aeolian, bpm: 48,
    prog: [{ deg: 0, q: 'sus4' }, { deg: 6 }, { deg: 3 }, { deg: 0, q: 'sus2' }],
    motifs: [
      '0:2 1:1 2:1 3:4 2:2 3:2 1:2 0:6 r:4',
      '4:2 5:1 6:1 7:4 6:2 5:2 4:8 r:4',
      '4:2 3:2 2:2 1:2 2:2 0:8 r:6',
    ],
    lead: ['choir', 'choir', 'lowflute'], pad: ['choir'], vowel: 'oo', arp: 'harp', brightness: 0.28, rest: [20, 34], drone: true, level: 0.95,
    textures: ['sparse', 'harp'],
  },
  // "The Faces Look Inland": Tor Ama. A-flat lydian over a hand drum and a marimba, warm and wide, sung by a great many
  // people who know every word: the only isle where the choir gets the good tune.
  torama: {
    id: 'torama', root: 44, mode: MODES.lydian, bpm: 82,
    prog: [{ deg: 0 }, { deg: 1, q: 'maj' }, { deg: 0 }, { deg: 4 }, { deg: 5 }, { deg: 1, q: 'maj' }, { deg: 4, q: 'sus4' }, { deg: 0 }],
    motifs: [
      '0:2 2:2 4:4 r:2 5:2 4:2 2:4 r:2 1:2 2:2 4:2 2:2 0:6 r:2',
      '4:1 4:1 5:2 4:2 7:4 r:2 6:1 6:1 5:2 4:2 2:6 r:2',
      '7:3 6:1 4:2 5:2 4:4 r:2 2:2 1:2 0:8',
    ],
    lead: ['choir', 'marimba', 'flute'], pad: ['strings', 'choir'], vowel: 'ah', arp: 'harp', brightness: 0.62, rest: [10, 18], level: 0.95,
    textures: ['marimba', 'pad', 'dance'],
  },

  // "Second Post": in the air over Serra on something with wings. D lydian, and it goes up: the harp under your stirrups,
  // a horn with a lot of sky in it, the strings taking the tune over the top, the whole orchestra when the cloud opens.
  skyward: {
    id: 'skyward', root: 50, mode: MODES.lydian, bpm: 108,
    prog: [{ deg: 0 }, { deg: 1, q: 'maj' }, { deg: 0 }, { deg: 4 }],
    motifs: [], lead: ['horn'], pad: ['strings'], vowel: 'ah', arp: 'harp', brightness: 0.7, rest: [8, 14], level: 0.95,
    textures: ['harp', 'pulse', 'pulse', 'harp'],
    parts: [
      { prog: [{ deg: 0 }, { deg: 1, q: 'maj' }, { deg: 0 }, { deg: 4 }, { deg: 5 }, { deg: 1, q: 'maj' }, { deg: 4, q: 'sus4' }, { deg: 0 }], motif: '0:2 4:4 r:2 3:1 4:1 6:2 4:4 r:2 5:2 7:4 r:2 6:1 5:1 4:2 1:4 0:4', lead: 'horn', arp: true, dyn: 0.7 },
      { key: 5, prog: [{ deg: 0 }, { deg: 4 }, { deg: 5 }, { deg: 3, q: 'min' }, { deg: 0 }, { deg: 1, q: 'maj' }, { deg: 4 }, { deg: 0 }], motif: '4:3 5:1 7:4 r:2 8:2 7:2 5:2 4:6 r:2 2:2 4:2 5:4 4:4', lead: 'strings', arp: true, dyn: 0.85 },
      { prog: [{ deg: 0 }, { deg: 1, q: 'maj' }, { deg: 5 }, { deg: 4 }, { deg: 0 }, { deg: 1, q: 'maj' }, { deg: 4 }, { deg: 0 }], motif: '0:1 2:1 4:2 7:6 r:2 9:2 8:2 7:4 r:2 6:1 7:1 9:2 11:4 9:2 7:6', lead: 'horn', tutti: true, dyn: 0.78 },
      { prog: [{ deg: 1, q: 'maj' }, { deg: 0, q: 'add9' }, { deg: 1, q: 'maj' }, { deg: 0, q: 'add9', bars: 4 }], motif: '8:4 7:4 6:4 4:12', lead: 'flute', arp: true, dyn: 0.6 },
    ],
  },

  // ---- Under Serra: the raid, the five dungeons and the twelve delves, each its own.

  // "Under the Hill": the raid. Everything the Hill's own tune does above ground, upside down in E-flat minor: the horn's
  // call falls where it climbed, the choir breathes in time with her, and the last part is the Hill's tune, right way up.
  underhill: {
    id: 'underhill', root: 39, mode: MODES.aeolian, bpm: 54,
    prog: [{ deg: 0 }, { deg: 5 }, { deg: 3 }, { deg: 0 }],
    motifs: [], lead: ['horn', 'choir'], pad: ['strings', 'choir'], vowel: 'oo', arp: null, brightness: 0.35, rest: [8, 16], drone: true, level: 1.1,
    textures: ['drum', 'swell', 'drum', 'pad'],
    parts: [
      { prog: [{ deg: 0, bars: 4 }, { deg: 5, bars: 2 }, { deg: 0, bars: 2 }], motif: '7:4 3:4 4:2 5:2 4:6 r:2 2:2 1:2 0:8', lead: 'horn', dyn: 0.6 },
      { prog: [{ deg: 0 }, { deg: 1, q: 'maj' }, { deg: 0 }, { deg: 6 }, { deg: 3 }, { deg: 5 }, { deg: 1, q: 'maj' }, { deg: 0 }], motif: '0:6 1:2 0:8 r:2 3:4 2:2 1:4 0:8', lead: 'choir', dyn: 0.8 },
      { key: 5, prog: [{ deg: 0 }, { deg: 5 }, { deg: 3 }, { deg: 4, q: 'maj' }, { deg: 0 }, { deg: 6 }, { deg: 5 }, { deg: 4, q: 'maj' }], motif: '4:3 3:1 2:2 4:2 7:6 r:2 5:2 4:2 3:2 2:2 1:4 4:4', lead: 'strings', tutti: true, dyn: 0.75 },
      { key: 12, prog: [{ deg: 0, q: 'maj' }, { deg: 6, q: 'maj' }, { deg: 3, q: 'maj' }, { deg: 0, q: 'maj' }], motif: '0:4 4:4 3:4 r:2 4:2 6:4 7:8', lead: 'horn', dyn: 0.6 },
    ],
  },
  // "Double Entry": the Corvo Counting House. F-sharp harmonic minor, a very exact little dance that keeps adding up: a
  // piano for the sums, pizzicato for the coins, a lute upstairs where somebody's being entertained.
  countinghouse: {
    id: 'countinghouse', root: 54, mode: MODES.harmonic, bpm: 96,
    prog: [{ deg: 0 }, { deg: 4, q: 'maj' }, { deg: 0 }, { deg: 3 }, { deg: 5 }, { deg: 3 }, { deg: 4, q: 'maj' }, { deg: 0 }],
    motifs: [
      '0:1 2:1 1:1 0:1 -1:1 1:1 0:2 r:2 3:1 5:1 4:1 3:1 2:1 1:1 0:2 r:2',
      '4:1 r:1 4:1 r:1 5:1 4:1 2:2 r:2 3:1 r:1 1:1 r:1 -1:1 1:1 0:2 r:2',
      '7:1.5 6:0.5 7:2 4:2 2:2 r:2 5:1 4:1 3:1 1:1 0:4 r:2',
    ],
    lead: ['piano', 'lute', 'glock'], pad: ['strings'], vowel: 'ah', arp: null, brightness: 0.4, rest: [10, 18], level: 1,
    textures: ['pizz', 'pulse', 'sparse'],
  },
  // "Compline, Flooded": the Drowned Abbey. C-sharp aeolian, the office sung on time under nine feet of water, the organ
  // stops held in the strings, one bell, and the tide going in and out of all of it.
  abbey: {
    id: 'abbey', root: 49, mode: MODES.aeolian, bpm: 44,
    prog: [{ deg: 0 }, { deg: 3 }, { deg: 0 }, { deg: 6 }],
    motifs: [], lead: ['choir'], pad: ['choir', 'strings'], vowel: 'ah', arp: 'celesta', brightness: 0.26, rest: [14, 24], drone: true, level: 1.1,
    textures: ['swell', 'sparse', 'pad'],
    parts: [
      { prog: [{ deg: 0, bars: 2 }, { deg: 6, bars: 2 }, { deg: 3, bars: 2 }, { deg: 0, bars: 2 }], motif: '0:2 1:2 2:4 1:2 2:2 3:2 1:2 0:8 r:4', lead: 'choir', dyn: 0.7 },
      { prog: [{ deg: 5 }, { deg: 2 }, { deg: 3 }, { deg: 0 }, { deg: 5 }, { deg: 6 }, { deg: 4, q: 'sus4' }, { deg: 0 }], motif: '7:4 6:2 4:2 5:4 4:4 r:2 2:2 3:2 1:2 0:8', lead: 'strings', arp: true, dyn: 0.75 },
      { prog: [{ deg: 0, q: 'sus2', bars: 4 }, { deg: 6, bars: 2 }, { deg: 0, bars: 4 }], motif: '7:2 r:6 7:2 r:6 4:4 0:8', lead: 'celesta', dyn: 0.5 },
    ],
  },
  // "What It Keeps": the Pitch's Bottom. B-flat phrygian, a slow drum and a clarinet at the very end of its reach. Every
  // phrase starts to climb and doesn't get out.
  pitchbottom: {
    id: 'pitchbottom', root: 34, mode: MODES.phrygian, bpm: 50,
    prog: [{ deg: 0 }, { deg: 1, q: 'maj' }, { deg: 0, q: 'sus4' }, { deg: 0 }, { deg: 3 }, { deg: 1, q: 'maj' }, { deg: 6 }, { deg: 0 }],
    motifs: [
      '0:2 1:2 3:2 4:2 3:1 1:1 0:6 r:4',
      '4:3 5:1 4:2 1:2 0:4 r:2 -1:2 0:8 r:2',
      '7:1 r:3 5:1 r:3 4:1 r:1 1:2 0:8 r:4',
    ],
    lead: ['clarinet', 'choir', 'marimba'], pad: ['choir', 'strings'], vowel: 'oo', arp: null, brightness: 0.18, rest: [12, 22], drone: true, level: 1.2,
    textures: ['drum', 'sparse', 'marimba'],
  },
  // "Long as a Street": the Bone Gallery. G harmonic minor, a marimba for the ribs, the horns blown through something that
  // was never a horn, and a big drum that is probably only the heat.
  bonegallery: {
    id: 'bonegallery', root: 43, mode: MODES.harmonic, bpm: 58,
    prog: [{ deg: 0 }, { deg: 5 }, { deg: 0 }, { deg: 4, q: 'maj' }, { deg: 3 }, { deg: 0 }, { deg: 5 }, { deg: 4, q: 'maj' }],
    motifs: [
      '0:1 0:1 2:1 r:1 1:1 1:1 -1:2 0:4 r:4 3:1 3:1 5:1 r:1 4:4 r:2',
      '0:4 4:6 r:2 5:2 4:2 3:2 1:2 0:8',
      '7:1 6:1 7:1 r:1 4:4 r:2 5:1 4:1 3:1 2:1 -1:2 0:4 r:2',
    ],
    lead: ['marimba', 'horn', 'choir'], pad: ['strings'], vowel: 'eh', arp: null, brightness: 0.32, rest: [12, 20], drone: true, level: 1.1,
    textures: ['drum', 'marimba', 'sparse'],
  },
  // "The King Was a Tree": the Sallow King's Root. B lydian with a flat seventh, going slowly wrong: the Wood's tune in the
  // low flute, the same tune in the strings a half-step too high, and the choir holding on to the right note.
  sallowking: {
    id: 'sallowking', root: 47, mode: MODES.lydianDom, bpm: 50,
    prog: [{ deg: 0 }, { deg: 1 }, { deg: 0 }, { deg: 5 }],
    motifs: [], lead: ['lowflute'], pad: ['choir', 'strings'], vowel: 'oo', arp: 'harp', brightness: 0.35, rest: [12, 20], drone: true, level: 1.1,
    textures: ['harp', 'sparse', 'swell'],
    parts: [
      { prog: [{ deg: 0 }, { deg: 1 }, { deg: 0 }, { deg: 4 }], motif: '0:3 1:1 2:2 3:2 4:6 r:2 3:2 2:2 0:8', lead: 'lowflute', arp: true, dyn: 0.7 },
      { key: 1, prog: [{ deg: 0 }, { deg: 1 }, { deg: 6, q: 'maj' }, { deg: 0 }], motif: '0:3 1:1 2:2 3:2 4:6 r:2 5:2 3:2 1:8', lead: 'strings', dyn: 0.8 },
      { prog: [{ deg: 5 }, { deg: 1 }, { deg: 4 }, { deg: 0 }], motif: '4:8 6:4 5:4 4:12 r:4', lead: 'choir', dyn: 0.75 },
      { prog: [{ deg: 0, q: 'sus2', bars: 4 }, { deg: 1, bars: 2 }, { deg: 0, bars: 4 }], motif: '4:4 2:4 0:12', lead: 'celesta', dyn: 0.5 },
    ],
  },

  // Ninefathom: eight men went down and nine lamps came up. E aeolian, a squeezebox one of them left in the galleries.
  ninefathom: {
    id: 'ninefathom', root: 40, mode: MODES.aeolian, bpm: 46,
    prog: [{ deg: 0 }, { deg: 5 }, { deg: 0 }, { deg: 6 }],
    motifs: ['0:3 2:1 4:4 3:2 2:2 0:6 r:4', '4:2 r:2 2:2 r:2 1:2 0:8 r:4'],
    lead: ['accordion', 'lowflute'], pad: ['strings'], vowel: 'oo', arp: null, brightness: 0.25, rest: [14, 26], drone: true, level: 1.1, textures: ['swell', 'sparse'],
  },
  // The Herring Stairs: G dorian, Stair's own working song, hummed by somebody who doesn't want to be heard.
  herring: {
    id: 'herring', root: 43, mode: MODES.dorian, bpm: 62,
    prog: [{ deg: 0 }, { deg: 6 }, { deg: 3, q: 'maj' }, { deg: 0 }],
    motifs: ['4:1 2:1 0:2 2:1 3:1 4:2 3:1 2:1 0:4 r:4', '0:1 -1:1 0:2 2:2 1:4 r:2 0:4 r:2'],
    lead: ['clarinet', 'fiddle'], pad: ['strings'], vowel: 'oo', arp: null, brightness: 0.3, rest: [14, 24], level: 1.05, textures: ['pizz', 'sparse'],
  },
  // The Wet Hollow: C lydian with a flat seventh, moss and drips, a celesta that's only water most of the time.
  wethollow: {
    id: 'wethollow', root: 48, mode: MODES.lydianDom, bpm: 48,
    prog: [{ deg: 0, q: 'add9' }, { deg: 1 }, { deg: 0 }, { deg: 5 }],
    motifs: ['7:1 r:2 4:1 r:2 6:1 r:1 3:4 2:4 r:4', '4:2 3:2 2:2 3:2 0:8 r:4'],
    lead: ['celesta', 'lowflute'], pad: ['choir'], vowel: 'oo', arp: 'celesta', brightness: 0.35, rest: [14, 26], drone: true, level: 1.05, textures: ['harp', 'sparse'],
  },
  // The Sawyers' Pit: A phrygian, a two-man saw, forward and back, and one of the men is gone.
  sawyers: {
    id: 'sawyers', root: 45, mode: MODES.phrygian, bpm: 60,
    prog: [{ deg: 0 }, { deg: 0 }, { deg: 1, q: 'maj' }, { deg: 0 }],
    motifs: ['0:1 1:1 0:1 1:1 0:2 r:2 3:1 4:1 3:1 1:1 0:4 r:4', '4:2 3:2 1:2 0:4 r:6'],
    lead: ['fiddle', 'strings'], pad: ['strings'], vowel: 'oo', arp: null, brightness: 0.28, rest: [14, 24], drone: true, level: 1.05, textures: ['drum', 'sparse'],
  },
  // The Long Cellar: F mixolydian, wine and candle-smoke, a lute that has been at the barrels.
  longcellar: {
    id: 'longcellar', root: 41, mode: MODES.mixolydian, bpm: 70,
    prog: [{ deg: 0 }, { deg: 6, q: 'maj' }, { deg: 3 }, { deg: 0 }],
    motifs: ['0:1 2:1 4:1.5 r:0.5 4:1 3:1 1:3 r:2 2:1 1:1 0:4 r:4', '7:1 6:1 4:2 r:1 5:1 4:1 2:3 r:2 0:4 r:2'],
    lead: ['lute', 'clarinet'], pad: ['strings'], vowel: 'ah', arp: 'harp', brightness: 0.35, rest: [14, 24], level: 1, textures: ['lute', 'pizz'],
  },
  // The tombs under Verrum: D harmonic minor, the city's march with everyone lying down.
  verrumtombs: {
    id: 'verrumtombs', root: 38, mode: MODES.harmonic, bpm: 42,
    prog: [{ deg: 0 }, { deg: 3 }, { deg: 5 }, { deg: 4, q: 'maj' }],
    motifs: ['0:3 0:1 4:4 3:2 2:2 1:4 0:6 r:4', '7:4 5:2 4:2 2:4 r:2 1:2 -1:2 0:8 r:2'],
    lead: ['horn', 'choir'], pad: ['choir', 'strings'], vowel: 'ah', arp: null, brightness: 0.22, rest: [16, 28], drone: true, level: 1.15, textures: ['march', 'sparse'],
  },
  // The Steps: B dorian, a stair cut down through the limestone and a shepherd's pipe coming back up it, late.
  steps: {
    id: 'steps', root: 47, mode: MODES.dorian, bpm: 50,
    prog: [{ deg: 0, q: 'sus2' }, { deg: 6 }, { deg: 3, q: 'maj' }, { deg: 0 }],
    motifs: ['7:2 6:2 5:2 4:2 3:2 2:2 0:6 r:6', '0:2 4:4 r:4 0:2 4:4 r:4 2:2 0:6'],
    lead: ['lowflute', 'oboe'], pad: ['strings'], vowel: 'oo', arp: 'harp', brightness: 0.3, rest: [14, 26], drone: true, level: 1.05, textures: ['pizz', 'sparse'],
  },
  // The painted caves: E mixolydian, a hand drum behind a wall and a marimba in front of it, both ten thousand years old.
  painted: {
    id: 'painted', root: 40, mode: MODES.mixolydian, bpm: 66,
    prog: [{ deg: 0 }, { deg: 0 }, { deg: 6, q: 'maj' }, { deg: 0 }],
    motifs: ['0:1 0:0.5 2:0.5 4:1 2:1 0:2 r:2 6:1 4:1 2:2 0:4 r:4', '4:1 r:1 4:1 5:1 4:2 r:2 2:1 0:3 r:4'],
    lead: ['marimba', 'flute'], pad: ['choir'], vowel: 'ah', arp: null, brightness: 0.35, rest: [12, 22], drone: true, level: 1.05, textures: ['marimba', 'drum'],
  },
  // The Boiling House: G-sharp aeolian, coppers and steam, the drum of a mill that ought to have stopped.
  boiling: {
    id: 'boiling', root: 44, mode: MODES.aeolian, bpm: 74,
    prog: [{ deg: 0 }, { deg: 6 }, { deg: 5 }, { deg: 0 }],
    motifs: ['0:1 r:1 0:1 r:1 2:1 1:1 0:2 r:2 4:1 r:1 3:1 r:1 2:2 0:4 r:2', '4:3 2:1 3:3 1:1 0:6 r:4'],
    lead: ['clarinet', 'strings'], pad: ['strings'], vowel: 'eh', arp: null, brightness: 0.32, rest: [12, 22], drone: true, level: 1.1, textures: ['drum', 'pizz', 'marimba'],
  },
  // The Teahole: B-flat dorian, still brown water with the sky in it, a harp and hardly anything else.
  teahole: {
    id: 'teahole', root: 46, mode: MODES.dorian, bpm: 44,
    prog: [{ deg: 0, q: 'add9' }, { deg: 3, q: 'maj' }, { deg: 6 }, { deg: 0, q: 'sus2' }],
    motifs: ['4:4 5:2 4:2 2:6 r:4 1:2 0:8 r:2', '7:2 r:2 5:2 r:2 4:8 r:6'],
    lead: ['oboe', 'celesta'], pad: ['strings', 'choir'], vowel: 'oo', arp: 'harp', brightness: 0.32, rest: [16, 28], level: 1, textures: ['harp', 'swell'],
  },
  // The Boring: F-sharp phrygian, the Corvo's drill, in five notes, going down.
  boring: {
    id: 'boring', root: 42, mode: MODES.phrygian, bpm: 58,
    prog: [{ deg: 0 }, { deg: 1, q: 'maj' }, { deg: 0 }, { deg: 1, q: 'maj' }],
    motifs: ['4:1 3:1 2:1 1:1 0:4 r:4 4:1 3:1 2:1 1:1 -1:2 0:4 r:4', '0:6 1:2 0:8 r:6'],
    lead: ['strings', 'horn'], pad: ['strings'], vowel: 'oo', arp: null, brightness: 0.22, rest: [14, 24], drone: true, level: 1.15, textures: ['drum', 'pizz'],
  },
  // The glass caves under the Burnt Reach: E-flat harmonic minor, a glockenspiel on something that rings back.
  cellarglass: {
    id: 'cellarglass', root: 51, mode: MODES.harmonic, bpm: 46,
    prog: [{ deg: 0, q: 'sus2' }, { deg: 5 }, { deg: 0 }, { deg: 4, q: 'maj' }],
    motifs: ['7:1 r:3 6:1 r:3 4:4 r:4 7:1 r:3 4:6', '4:2 5:2 7:4 6:2 4:6 r:6'],
    lead: ['glock', 'choir'], pad: ['choir'], vowel: 'eh', arp: 'celesta', brightness: 0.42, rest: [14, 26], drone: true, level: 1.05, textures: ['bells', 'sparse'],
  },
};

const QUAL: Record<Quality, number[]> = { maj: [0, 4, 7], min: [0, 3, 7], sus2: [0, 2, 7], sus4: [0, 5, 7], add9: [0, 4, 7, 14] };

/**
 * The older themes and the dungeons' pieces move through textures too now, so none of them is one held pad
 * from end to end: the country themes take a plucked or broken-chord section in turn, the long pieces a
 * part or two over a harp, a pizzicato or a lone line, the dungeons something sparser and stranger.
 */
const TEXTURES: Partial<Record<ThemeId, Texture[]>> = {
  greenwake: ['harp', 'pad', 'lute', 'pizz'], hollin: ['lute', 'harp', 'pad', 'pizz'], crownroad: ['pulse', 'pad', 'harp', 'pizz'],
  brambledeep: ['sparse', 'harp', 'pad', 'bells'], saltwind: ['harp', 'pad', 'pizz', 'sparse'], redstone: ['pizz', 'pad', 'sparse', 'dance'],
  starfall: ['sparse', 'pad', 'bells', 'harp'], night: ['sparse', 'harp', 'pad', 'piano'], ansbury: ['pulse', 'pad', 'pizz', 'harp'],
  harbour: ['lute', 'pad', 'dance', 'pizz'], works: ['march', 'pizz', 'pad', 'pulse'], hearth: ['lute', 'pad', 'piano', 'harp'],
  inn: ['dance', 'lute', 'pad', 'dance'], festival: ['dance', 'bells', 'dance', 'pulse'], holms: ['harp', 'sparse', 'pad', 'bells'],
  heartland: ['pad', 'harp', 'pizz', 'lute', 'pad'], wildwood: ['pad', 'sparse', 'harp', 'bells'], highlands: ['pad', 'pizz', 'sparse', 'pulse'],
  dawn: ['harp', 'pad', 'lute'], dusk: ['pad', 'piano', 'harp'], keys: ['lute', 'pad', 'dance', 'pizz'], amber: ['harp', 'pad', 'bells', 'lute'], held: ['sparse', 'pad', 'pizz', 'sparse'],
  oldman: ['sparse', 'pizz', 'pad', 'march'], kettle: ['pad', 'sparse', 'pulse', 'pizz'], escapement: ['pulse', 'bells', 'pad', 'pizz'], kingsbarrow: ['sparse', 'pad', 'pizz', 'bells'],
  mortlake: ['sparse', 'pad', 'harp'], blackcut: ['pizz', 'sparse', 'pad'], badger: ['sparse', 'pizz', 'pad'], culvert: ['pizz', 'sparse', 'pad'], smugglers: ['lute', 'sparse', 'pad'],
  tinner: ['sparse', 'pizz', 'pad'], seep: ['bells', 'sparse', 'pad'], glimmer: ['bells', 'harp', 'sparse'], gullery: ['harp', 'sparse', 'pad'], hob: ['pizz', 'sparse', 'pad'],
  holmsey: ['harp', 'sparse', 'pad'], priory: ['sparse', 'pad', 'bells'],
};
for (const [id, tx] of Object.entries(TEXTURES)) if (!THEMES[id as ThemeId].textures) THEMES[id as ThemeId].textures = tx;

function degToMidi(t: Theme, deg: number, octave = 0): number {
  const o = Math.floor(deg / 7);
  const i = ((deg % 7) + 7) % 7;
  return t.root + (o + octave) * 12 + t.mode[i];
}

function chordNotes(t: Theme, c: Chord): number[] {
  const root = degToMidi(t, c.deg);
  if (c.q) {
    // Keep add9 in the mode's colour when the theme is minor-ish
    const q = c.q === 'add9' && t.mode[2] === 3 ? [0, 3, 7, 14] : QUAL[c.q];
    return q.map((s) => root + s);
  }
  return [0, 2, 4].map((k) => degToMidi(t, c.deg + k));
}

/** Close voicing around the pad register, low root for the basses. */
function voice(notes: number[], center: number): number[] {
  return notes.map((n) => {
    let m = n;
    while (m < center - 5) m += 12;
    while (m > center + 9) m -= 12;
    return m;
  }).sort((a, b) => a - b);
}

function parseMotif(s: string): { deg: number | null; beats: number }[] {
  return s.split(/\s+/).filter(Boolean).map((tok) => {
    const [d, b] = tok.split(':');
    return { deg: d === 'r' ? null : Number(d), beats: Number(b) };
  });
}

export interface MusicContext {
  theme: ThemeId;
  combat: boolean;
  /** The fight is against something big (an elite, a story boss, a world boss): the heavier layer. */
  boss?: boolean;
  /** Which land the fight is in: each has its own fighting music (FIGHT, BOSS). The Counties' if not given. */
  land?: MusicLand;
}

export type MusicLand = 'counties' | 'morrow' | 'serra';

/** A land's fighting music: key and pace, the ostinato under it, where the drums fall, and what the horns and strings stab. */
interface Fight {
  bpm: number;
  /** The root of each two-bar phrase, in turn. */
  roots: number[];
  /** The ostinato, a quaver each: semitones over the phrase's root. */
  fig: number[];
  /** The quavers that take the accent. */
  accents: number[];
  /** Big drums in a bar: [beat, loudness]. */
  drums: [number, number][];
  /** Frame-drum slaps on the unaccented off-beats. */
  slaps?: boolean;
  horns: [number, number];
  strings: number[];
  /** A choir stab ("eh") in the second bar of a horn phrase. */
  choir?: number[];
}
const FIGHT: Record<MusicLand, Fight> = {
  // D minor, 132: the driving spiccato and taiko the Counties have always had.
  counties: { bpm: 132, roots: [50, 46, 48, 50], fig: [0, 0, 3, 0, 5, 0, 3, 2], accents: [0, 4], drums: [[0, 0.5], [2, 0.38], [3.5, 0.22]], horns: [7, 12], strings: [0, 7, 15] },
  // Morrow: E phrygian, 126, in three-three-two, the half-step above the root biting, frame drums slapping between.
  morrow: { bpm: 126, roots: [52, 53, 50, 52], fig: [0, 7, 1, 0, 7, 1, 3, 1], accents: [0, 3, 6], drums: [[0, 0.5], [1.5, 0.34], [3, 0.3]], slaps: true, horns: [8, 13], strings: [0, 7, 13] },
  // Serra: C harmonic minor, 138, war drums on every beat, the leading tone pulling, the choir shouting back.
  serra: { bpm: 138, roots: [48, 44, 43, 48], fig: [0, 3, 7, 3, 8, 7, 3, -1], accents: [0, 2, 4, 6], drums: [[0, 0.55], [1, 0.26], [2, 0.42], [3, 0.26]], horns: [7, 11], strings: [0, 3, 7], choir: [12, 15, 19] },
};
interface Boss { bpm: number; roots: number[]; fig: number[]; choir: number[]; vowel: 'ah' | 'oo' | 'eh'; horns: [number, number]; strings: number[] }
const BOSS: Record<MusicLand, Boss> = {
  // A minor, 144: choir hits and timpani on every bar.
  counties: { bpm: 144, roots: [45, 41, 43, 40], fig: [0, 0, 7, 0, 3, 0, 7, 5], choir: [12, 15, 19], vowel: 'ah', horns: [7, 12], strings: [0, 3, 7, 12] },
  // B phrygian, 140: the half-step grinding in the strings, the choir low on "oo".
  morrow: { bpm: 140, roots: [47, 48, 45, 47], fig: [0, 1, 7, 0, 1, 7, 8, 7], choir: [12, 15, 20], vowel: 'oo', horns: [8, 13], strings: [0, 1, 7, 12] },
  // F harmonic minor, 150: the dragon's country, the choir shouting on "eh", the horns on the minor sixth.
  serra: { bpm: 150, roots: [41, 37, 36, 41], fig: [0, 3, 7, 8, 7, 3, 0, -1], choir: [12, 15, 19], vowel: 'eh', horns: [8, 12], strings: [0, 3, 7, 11] },
};

/** Short cues over whatever is playing. */
export type Sting = 'discover' | 'chapter' | 'victory';

type Section = 'swell' | 'statement' | 'interlude' | 'rest';

export class Score {
  readonly orch: Orchestra;
  private out: GainNode;
  private explore: GainNode;
  private combatBus: GainNode;
  private current: { theme: Theme; bus: GainNode; cursor: number; step: number; motifIx: number } | null = null;
  private combatCursor = 0;
  private combatOn = false;
  private combatBar = 0;
  private rnd = createSeededRandom(2026);
  private wanted: MusicContext = { theme: 'title', combat: false };
  enabled = true;
  private realtime: boolean;

  constructor(readonly ctx: BaseAudioContext, destination: AudioNode) {
    this.out = ctx.createGain();
    this.out.gain.value = 0.9;
    this.out.connect(destination);
    this.orch = new Orchestra(ctx, this.out);
    this.explore = ctx.createGain();
    this.explore.connect(this.orch.input);
    this.combatBus = ctx.createGain();
    this.combatBus.gain.value = 0;
    this.combatBus.connect(this.orch.input);
    this.realtime = !(typeof OfflineAudioContext !== 'undefined' && ctx instanceof OfflineAudioContext);
  }

  setContext(c: MusicContext): void {
    this.wanted = c;
  }

  /** Schedule music up to `until` (seconds on the context clock). Call often in real time, once offline. */
  advance(until: number): void {
    const now = this.ctx.currentTime;
    const want = THEMES[this.wanted.theme];
    if (!this.current || this.current.theme.id !== want.id) this.switchTheme(want, now);
    const cur = this.current!;
    // (after a stall the music picks up from now, cleanly, rather than playing what it missed all at once)
    if (this.realtime && cur.cursor < now - 0.25) cur.cursor = now + 0.15;
    if (this.realtime && this.combatOn && this.combatCursor < now - 0.25) this.combatCursor = now + 0.15;
    while (cur.cursor < until) cur.cursor = this.scheduleSection(cur, cur.cursor);

    // Combat layer: duck the exploration music and run an ostinato in two-bar chunks.
    if (this.wanted.combat !== this.combatOn) {
      this.combatOn = this.wanted.combat;
      const g = this.combatBus.gain, e = this.explore.gain;
      g.cancelScheduledValues(now); e.cancelScheduledValues(now);
      g.setValueAtTime(g.value, now); e.setValueAtTime(e.value, now);
      if (this.combatOn) {
        g.linearRampToValueAtTime(1, now + 1.2);
        e.linearRampToValueAtTime(0.18, now + 1.5);
        this.combatCursor = Math.max(this.combatCursor, now + 0.1);
        this.orch.swell(now, 1.0, 0.05, this.combatBus);
      } else {
        g.linearRampToValueAtTime(0, now + 4);
        e.linearRampToValueAtTime(1, now + 5);
      }
    }
    if (this.combatOn) {
      const horizon = this.realtime ? Math.min(until, now + 6) : until;
      while (this.combatCursor < horizon) this.combatCursor = this.wanted.boss ? this.scheduleBoss(this.combatCursor) : this.scheduleCombat(this.combatCursor);
    }
  }

  /**
   * A cue over the music: the exploration bus ducks for a few seconds while it plays. Discovering a
   * place: a rising harp and a bright chord. A chapter: a horn call. A victory: a fanfare over timpani.
   */
  sting(kind: Sting): void {
    const now = this.ctx.currentTime + 0.05;
    const e = this.explore.gain;
    e.cancelScheduledValues(now); e.setValueAtTime(e.value, now);
    e.linearRampToValueAtTime(0.3, now + 0.3); e.linearRampToValueAtTime(this.combatOn ? 0.18 : 1, now + 5);
    const bus = this.out;
    if (kind === 'discover') {
      [62, 66, 69, 74, 78].forEach((m, i) => this.orch.harp(now + i * 0.11, m, 0.22, bus));
      this.orch.strings(now + 0.45, [62, 66, 69, 73], 3.2, 0.12, bus, { attack: 0.6, release: 2.4, bright: 0.75 });
      this.orch.celesta(now + 0.55, 86, 0.1, bus);
    } else if (kind === 'chapter') {
      const call: [number, number][] = [[57, 0.5], [62, 0.5], [66, 0.5], [69, 1.6]];
      let t = now;
      for (const [m, d] of call) { this.orch.horn(t, m, d * 0.95, 0.22, bus); t += d; }
      this.orch.strings(now + 1.4, [50, 57, 62, 66], 3.4, 0.13, bus, { attack: 0.5, release: 2.6, bright: 0.65 });
      this.orch.choir(now + 1.5, [62, 66, 69], 3, 0.09, bus, 'ah', 0.6);
    } else {
      this.orch.timpani(now, 38, 0.36, bus);
      this.orch.timpani(now + 0.3, 38, 0.26, bus);
      const fan: [number, number][] = [[62, 0.25], [62, 0.25], [62, 0.25], [66, 0.75], [69, 1.8]];
      let t = now + 0.6;
      for (const [m, d] of fan) { this.orch.horn(t, m, d * 0.9, 0.24, bus); this.orch.horn(t, m - 12, d * 0.9, 0.14, bus); t += d; }
      this.orch.strings(t - 1.8, [50, 57, 62, 66, 69], 3, 0.14, bus, { attack: 0.3, release: 2.4, bright: 0.8 });
      this.orch.timpani(t - 1.8, 38, 0.32, bus);
    }
  }

  private switchTheme(theme: Theme, now: number): void {
    if (this.current) {
      const old = this.current.bus;
      old.gain.cancelScheduledValues(now);
      old.gain.setValueAtTime(old.gain.value, now);
      old.gain.linearRampToValueAtTime(0, now + 5);
      setTimeout(() => old.disconnect(), 45000);
    }
    const bus = this.ctx.createGain();
    bus.gain.setValueAtTime(0, now);
    bus.gain.linearRampToValueAtTime(theme.level, now + 4);
    bus.connect(this.explore);
    this.current = { theme, bus, cursor: now + (this.current ? 2.5 : 0.3), step: 0, motifIx: 0 };
  }

  /** One chord's worth of a texture under the tune (see Texture). */
  private texture(tex: Texture, t: Theme, c: Chord, notes: number[], time: number, len: number, beat: number, dyn: number, bus: GainNode): void {
    const O = this.orch, root = degToMidi(t, c.deg, -1), fifth = degToMidi(t, c.deg + 4, -1);
    const eighth = beat / 2, end = time + len - eighth * 0.5;
    // Under everything but the sparsest: the bass, and a light pad where the theme has strings
    if (tex !== 'dance' && tex !== 'march') O.bass(time, root, len, (tex === 'sparse' ? 0.035 : 0.042) * dyn, bus);
    if (tex !== 'sparse' && tex !== 'dance' && tex !== 'swell' && t.pad.includes('strings')) O.strings(time, notes, len, (tex === 'pad' ? 0.13 : 0.05) * dyn, bus, { attack: Math.min(2, len * 0.4), release: 2.2, bright: t.brightness });
    if (tex === 'pad' && t.pad.includes('choir')) O.choir(time, notes.slice(0, 3), len - 1, 0.07 * dyn, bus, t.vowel, 2.2);
    const up = [...notes, ...notes.map((n) => n + 12)];
    switch (tex) {
      case 'harp': case 'lute': {
        // Broken chords: up and back, a quaver each, two octaves (the lute plays a lower, closer pattern)
        const seq = tex === 'harp' ? [...up, ...up.slice(1, -1).reverse()] : [notes[0], notes[2] ?? notes[0], notes[1], notes[2] ?? notes[1]];
        let i = 0;
        for (let k = time; k < end; k += eighth, i++) {
          const n = seq[i % seq.length] + 12;
          if (tex === 'harp') O.harp(k, n, 0.17 * dyn, bus); else O.lute(k, n, (i % 4 === 0 ? 0.2 : 0.13) * dyn, bus);
        }
        break;
      }
      case 'pizz': {
        // A walking pluck in the bass: root, fifth, octave, fifth, a crotchet each
        const seq = [root + 12, fifth + 12, root + 24, fifth + 12];
        let i = 0;
        for (let k = time; k < end; k += beat, i++) O.pizz(k, seq[i % 4], (i % 4 === 0 ? 0.26 : 0.18) * dyn, bus);
        break;
      }
      case 'pulse': {
        // Spiccato quavers on the top two notes, accented on the beat
        const a = notes[notes.length - 1] + 12, b = notes[notes.length - 2] + 12;
        let i = 0;
        for (let k = time; k < end; k += eighth, i++) O.spiccato(k, i % 2 ? b : a, (i % 2 ? 0.045 : 0.075) * dyn, bus);
        break;
      }
      case 'piano': {
        // An Alberti figure: low, high, middle, high
        const lo = notes[0], mid = notes[1] ?? notes[0], hi = notes[2] ?? notes[1] ?? notes[0];
        const seq = [lo, hi + 12, mid + 12, hi + 12];
        let i = 0;
        for (let k = time; k < end; k += eighth, i++) O.piano(k, seq[i % 4], (i % 4 === 0 ? 0.12 : 0.08) * dyn, bus, 2.2);
        break;
      }
      case 'bells': {
        // The glockenspiel on a dotted figure, high, a chord tone each
        let i = 0;
        for (let k = time; k < end; k += beat * 1.5, i++) O.glock(k, notes[i % notes.length] + 24, 0.07 * dyn, bus);
        break;
      }
      case 'dance': case 'march': {
        // A hand drum and the bass on the beat; strummed lute (dance) or spiccato roots (march) over it
        let i = 0;
        for (let k = time; k < end; k += eighth, i++) {
          const pos = i % 8;
          if (tex === 'dance') {
            if (pos === 0 || pos === 4) O.frameDrum(k, 0.22 * dyn, bus);
            if (pos === 3 || pos === 6 || pos === 7) O.frameDrum(k, 0.14 * dyn, bus, true);
            if (pos === 0 || pos === 4) O.pizz(k, pos === 0 ? root + 12 : fifth + 12, 0.24 * dyn, bus);
            if (pos === 2 || pos === 6) notes.forEach((n, j) => O.lute(k + j * 0.018, n + 12, 0.11 * dyn, bus));
          } else {
            if (pos % 2 === 0) O.frameDrum(k, (pos === 0 ? 0.24 : 0.12) * dyn, bus);
            if (pos === 0 && i === 0) O.timpani(k, root, 0.16 * dyn, bus);
            O.spiccato(k, root + 24, (pos % 2 ? 0.035 : 0.06) * dyn, bus);
            if (pos === 0) O.bass(k, root, beat * 4, 0.045 * dyn, bus, 0.05);
          }
        }
        break;
      }
      case 'marimba': {
        // Three-three-two in quavers: the accents on 1, the "and" of 2 and 4; chord tones walking up and back, a soft drum under
        const seq = [notes[0], notes[1] ?? notes[0], notes[2] ?? notes[0], (notes[1] ?? notes[0]) + 12, notes[2] ?? notes[0], notes[1] ?? notes[0], notes[0] + 12, notes[2] ?? notes[0]];
        let i = 0;
        for (let k = time; k < end; k += eighth, i++) {
          const pos = i % 8, acc = pos === 0 || pos === 3 || pos === 6;
          O.marimba(k, seq[pos] + 12, (acc ? 0.2 : 0.11) * dyn, bus);
          if (pos === 0) O.frameDrum(k, 0.16 * dyn, bus);
          else if (acc) O.frameDrum(k, 0.09 * dyn, bus, true);
        }
        break;
      }
      case 'swell': {
        // The strings breathing in and out, two beats up and two down, a low harp note on each breath
        for (let k = time, i = 0; k < end; k += beat * 4, i++) {
          const d = Math.min(beat * 4.6, end - k + eighth);
          O.strings(k, notes, d, 0.1 * dyn, bus, { attack: beat * 1.8, release: beat * 2.2, bright: t.brightness });
          O.harp(k, (i % 2 ? fifth : root) + 24, 0.13 * dyn, bus);
        }
        if (t.pad.includes('choir')) O.choir(time + beat, notes.slice(0, 2), len - beat * 2, 0.045 * dyn, bus, t.vowel, 2.6);
        break;
      }
      case 'drum': {
        // A big drum on the one and the "and" of three, open fifths low in the strings, a horn holding the root a long way off
        for (let k = time, i = 0; k < end; k += beat * 4, i++) {
          O.taiko(k, 0.3 * dyn, bus);
          if (k + beat * 2.5 < end) O.taiko(k + beat * 2.5, 0.16 * dyn, bus);
        }
        O.strings(time, [root + 12, fifth + 12], len, 0.07 * dyn, bus, { attack: Math.min(2, len * 0.4), release: 2.4, bright: 0.3 });
        O.horn(time + beat, root + 12, Math.max(beat, len - beat * 1.5), 0.06 * dyn, bus);
        break;
      }
      default: break; // pad, sparse: done above
    }
  }

  /** A note of the tune on one of the newer leads. */
  private leadNote(lead: Lead, m: number, midi: number, d: number, dyn: number, bus: GainNode): void {
    const O = this.orch;
    switch (lead) {
      case 'oboe': O.reed(m, midi + 12, d * 0.95, 0.24 * dyn, bus, 'oboe'); break;
      case 'clarinet': O.reed(m, midi + 12, d * 0.95, 0.26 * dyn, bus, 'clarinet'); break;
      case 'fiddle': O.fiddle(m, midi + 12, d * 0.92, 0.16 * dyn, bus); break;
      case 'piano': O.piano(m, midi + 12, 0.2 * dyn, bus, Math.max(1.6, d + 1)); break;
      case 'lute': O.lute(m, midi + 12, 0.26 * dyn, bus); if (d > 1.2) O.lute(m + d / 2, midi + 12, 0.14 * dyn, bus); break;
      case 'accordion': O.accordion(m, midi + 12, d * 0.95, 0.24 * dyn, bus); break;
      case 'glock': O.glock(m, midi + 24, 0.12 * dyn, bus); break;
      case 'lowflute': O.flute(m, midi, d * 0.95, 0.26 * dyn, bus); break;
      case 'recorder': O.recorder(m, midi + 12, d * 0.92, 0.22 * dyn, bus); break;
      case 'marimba': {
        // Struck, and rolled on a long note the way a player keeps a marimba sounding
        O.marimba(m, midi + 12, 0.24 * dyn, bus);
        if (d > 1.1) for (let k = m + 0.13, i = 0; k < m + d - 0.1; k += 0.13, i++) O.marimba(k, midi + 12, (i % 2 ? 0.1 : 0.13) * dyn, bus);
        break;
      }
      default: break;
    }
  }

  private scheduleSection(cur: { theme: Theme; bus: GainNode; cursor: number; step: number; motifIx: number }, start: number): number {
    const t = cur.theme;
    const beat = 60 / t.bpm;
    const bar = beat * 4;
    // A long piece: the swell, its parts in order, then a long quiet
    if (t.parts) {
      const n = t.parts.length, k = cur.step % (n + 2);
      cur.step++;
      if (k === n + 1) { const [a, b] = t.rest; const len = a + this.rnd() * (b - a); if (t.drone) this.orch.bass(start + 1, degToMidi(t, 0, -1), len - 2, 0.03, cur.bus, 3); return start + len; }
      if (k > 0) return this.schedulePart(cur, start, t.parts[k - 1]);
    }
    // Section order: swell, statement, interlude, rest, statement, rest ...
    const order: Section[] = t.motifs.length ? ['swell', 'statement', 'interlude', 'rest', 'statement', 'rest'] : ['swell', 'interlude', 'rest'];
    const sec = order[cur.step % order.length];
    cur.step++;
    if (sec === 'rest') {
      const [a, b] = t.rest;
      const len = a + this.rnd() * (b - a);
      if (t.drone) this.orch.bass(start + 1, degToMidi(t, 0, -1), len - 2, 0.035, cur.bus, 3);
      return start + len;
    }
    const chords = sec === 'swell' ? t.prog.slice(0, 4) : t.prog;
    const barsPer = sec === 'swell' ? 2 : 2;
    let time = start;
    let prev = t.root + 12;
    // A theme with textures takes the next one each section (the swell keeps its pad)
    const tex: Texture | null = t.textures && sec !== 'swell' ? t.textures[cur.step % t.textures.length] : null;
    if (tex) {
      for (const c of chords) {
        const len = bar * (c.bars ?? barsPer);
        const notes = voice(chordNotes(t, c), prev);
        prev = notes[1] ?? prev;
        this.texture(tex, t, c, notes, time, len, beat, 1, cur.bus);
        time += len;
      }
    } else for (const c of chords) {
      const len = bar * (c.bars ?? barsPer);
      const notes = voice(chordNotes(t, c), prev);
      prev = notes[1] ?? prev;
      const padVel = sec === 'swell' ? 0.1 : 0.13;
      if (t.pad.includes('strings')) this.orch.strings(time, notes, len, padVel, cur.bus, { attack: Math.min(2.2, len * 0.4), release: 2.6, bright: t.brightness });
      if (t.pad.includes('choir') && (sec !== 'statement' || this.rnd() < 0.5)) this.orch.choir(time, notes.slice(0, 3).map((n) => n + (t.root < 48 ? 12 : 0)), len - 1, 0.075, cur.bus, t.vowel, 2.4);
      this.orch.bass(time, degToMidi(t, c.deg, -1), len, 0.045, cur.bus);
      if (sec === 'interlude' && t.arp) {
        // Rolling arpeggio across the chord, two octaves
        const arpNotes = [...notes, ...notes.map((n) => n + 12)];
        const step = beat / (t.bpm > 65 ? 2 : 1);
        let i = 0;
        for (let k = time; k < time + len - step * 0.5; k += step, i++) {
          const n = arpNotes[i % arpNotes.length] + 12;
          if (t.arp === 'harp') this.orch.harp(k, n, 0.2, cur.bus);
          else this.orch.celesta(k, n + 12, 0.07, cur.bus);
        }
      }
      time += len;
    }
    if (sec === 'statement' && t.motifs.length) {
      // The tune enters a bar in, over the progression
      const motif = parseMotif(t.motifs[cur.motifIx % t.motifs.length]);
      const lead = t.lead[cur.motifIx % t.lead.length];
      cur.motifIx++;
      let m = start + bar;
      const shift = cur.motifIx > t.motifs.length && this.rnd() < 0.4 ? 2 : 0; // later statements sometimes rise a third
      for (const n of motif) {
        const d = n.beats * beat;
        if (n.deg !== null && m + d < time) {
          const midi = degToMidi(t, n.deg + shift, 1);
          switch (lead) {
            case 'flute': this.orch.flute(m, midi + 12, d * 0.95, 0.22, cur.bus); break;
            case 'horn': this.orch.horn(m, midi, d * 0.98, 0.2, cur.bus); break;
            case 'choir': this.orch.choir(m, [midi + 12], d * 0.9, 0.2, cur.bus, t.vowel, Math.min(0.6, d * 0.3)); break;
            case 'celesta': this.orch.celesta(m, midi + 12, 0.16, cur.bus); break;
            case 'strings': this.orch.strings(m, [midi + 12], d, 0.17, cur.bus, { attack: Math.min(0.5, d * 0.3), release: 1.4, bright: t.brightness + 0.15 }); break;
            default: this.leadNote(lead, m, midi, d, 1, cur.bus);
          }
          // Harp doubles the first beat of long notes for definition
          if (n.beats >= 3 && t.arp === 'harp') this.orch.harp(m, midi + 12, 0.11, cur.bus);
        }
        m += d;
      }
    }
    return time + bar * 0.5;
  }

  /** A part of a long piece: its chords under it, its line over it, the orchestra gathered if it's the climax. */
  private partCount = 0;
  private schedulePart(cur: { theme: Theme; bus: GainNode }, start: number, p: Part): number {
    const t: Theme = { ...cur.theme, root: cur.theme.root + (p.key ?? 0) };
    const beat = 60 / t.bpm, bar = beat * 4, dyn = p.dyn ?? 1, bus = cur.bus;
    let time = start, prev = t.root + 12;
    const tex: Texture | null = !p.tutti && t.textures ? t.textures[this.partCount++ % t.textures.length] : null;
    for (const c of p.prog) {
      const len = bar * (c.bars ?? p.bars ?? 2);
      const notes = voice(chordNotes(t, c), prev);
      prev = notes[1] ?? prev;
      if (tex && tex !== 'pad') { this.texture(tex, t, c, notes, time, len, beat, dyn, bus); time += len; continue; }
      this.orch.strings(time, notes, len, (p.tutti ? 0.15 : 0.12) * dyn, bus, { attack: Math.min(2.2, len * 0.4), release: 2.8, bright: t.brightness + (p.tutti ? 0.15 : 0) });
      if (t.pad.includes('choir') || p.tutti) this.orch.choir(time, notes.slice(0, 3).map((n) => n + (t.root < 48 ? 12 : 0)), len - 0.8, (p.tutti ? 0.1 : 0.065) * dyn, bus, t.vowel, 2.2);
      this.orch.bass(time, degToMidi(t, c.deg, -1), len, 0.05 * dyn, bus);
      if (p.tutti) {
        // Timpani at the change, the horns holding the root and fifth under the line
        this.orch.timpani(time, degToMidi(t, c.deg, -2), 0.18 * dyn, bus);
        this.orch.horn(time, degToMidi(t, c.deg, 0), len * 0.95, 0.07 * dyn, bus);
        this.orch.horn(time, degToMidi(t, c.deg + 4, 0), len * 0.95, 0.05 * dyn, bus);
      }
      if (p.arp && t.arp) {
        const arpNotes = [...notes, ...notes.map((n) => n + 12)];
        const step = beat / (t.bpm > 65 ? 2 : 1);
        let i = 0;
        for (let k = time; k < time + len - step * 0.5; k += step, i++) {
          const n = arpNotes[i % arpNotes.length] + 12;
          if (t.arp === 'harp') this.orch.harp(k, n, 0.18 * dyn, bus); else this.orch.celesta(k, n + 12, 0.065 * dyn, bus);
        }
      }
      time += len;
    }
    // (a cymbal swell into the climax)
    if (p.tutti) this.orch.swell(Math.max(0, start - bar), bar, 0.05 * dyn, bus);
    if (p.motif) {
      // The line enters a bar in; in the climax the horns double it an octave down
      let m = start + bar;
      const lead = p.lead ?? t.lead[0];
      for (const n of parseMotif(p.motif)) {
        const d = n.beats * beat;
        if (n.deg !== null && m + d < time) {
          const midi = degToMidi(t, n.deg, 1);
          switch (lead) {
            case 'flute': this.orch.flute(m, midi + 12, d * 0.95, 0.22 * dyn, bus); break;
            case 'horn': this.orch.horn(m, midi, d * 0.98, 0.21 * dyn, bus); break;
            case 'choir': this.orch.choir(m, [midi + 12], d * 0.9, 0.2 * dyn, bus, t.vowel, Math.min(0.6, d * 0.3)); break;
            case 'celesta': this.orch.celesta(m, midi + 12, 0.16 * dyn, bus); break;
            case 'strings': this.orch.strings(m, [midi + 12], d, 0.18 * dyn, bus, { attack: Math.min(0.5, d * 0.3), release: 1.4, bright: t.brightness + 0.2 }); break;
            default: this.leadNote(lead, m, midi, d, dyn, bus);
          }
          if (p.tutti) this.orch.horn(m, midi, d * 0.95, 0.09 * dyn, bus);
          if (n.beats >= 3 && t.arp === 'harp') this.orch.harp(m, midi + 12, 0.1 * dyn, bus);
        }
        m += d;
      }
    }
    return time + bar * 0.5;
  }

  /** Against something big, in each land its own way (see BOSS): choir hits and timpani on every bar. */
  private scheduleBoss(start: number): number {
    const s = BOSS[this.wanted.land ?? 'counties'];
    const beat = 60 / s.bpm, bar = beat * 4;
    const r = s.roots[this.combatBar % s.roots.length];
    const fig = s.fig;
    for (let b = 0; b < 2; b++) {
      const t0 = start + b * bar;
      for (let i = 0; i < 8; i++) {
        this.orch.spiccato(t0 + i * beat * 0.5, r - 12 + fig[i], i % 2 === 0 ? 0.26 : 0.17, this.combatBus);
        this.orch.spiccato(t0 + i * beat * 0.5, r + fig[i], i % 4 === 0 ? 0.14 : 0.09, this.combatBus);
        if (i % 2 === 0) this.orch.taiko(t0 + i * beat * 0.5, i === 0 ? 0.55 : 0.28, this.combatBus);
      }
      this.orch.timpani(t0, r - 24, 0.36, this.combatBus);
      this.orch.timpani(t0 + beat * 2.5, r - 24, 0.22, this.combatBus);
    }
    // A choir stab and the horns every phrase, a step higher each time round
    this.orch.choir(start, s.choir.map((k) => r + k), beat * 3, 0.16, this.combatBus, s.vowel, 0.08);
    this.orch.horn(start + beat * 4, r + s.horns[0], beat * 2, 0.22, this.combatBus);
    this.orch.horn(start + beat * 6, r + s.horns[1], beat * 2, 0.2, this.combatBus);
    this.orch.strings(start, s.strings.map((k) => r + k), bar * 2, 0.14, this.combatBus, { attack: 0.2, release: 0.8, bright: 0.8 });
    this.combatBar++;
    return start + bar * 2;
  }

  /** A fight, in each land its own way (see FIGHT): a spiccato ostinato, drums, timpani, horn stabs every other phrase. */
  private scheduleCombat(start: number): number {
    const s = FIGHT[this.wanted.land ?? 'counties'];
    const beat = 60 / s.bpm, bar = beat * 4;
    const r = s.roots[this.combatBar % s.roots.length];
    const fig = s.fig;
    for (let b = 0; b < 2; b++) {
      const t0 = start + b * bar;
      for (let i = 0; i < 8; i++) {
        const acc = s.accents.includes(i);
        this.orch.spiccato(t0 + i * beat * 0.5, r - 12 + fig[i], acc ? 0.24 : 0.16, this.combatBus);
        this.orch.spiccato(t0 + i * beat * 0.5, r + fig[i], acc ? 0.12 : 0.08, this.combatBus);
        if (s.slaps && !acc && i % 2 === 1) this.orch.frameDrum(t0 + i * beat * 0.5, 0.2, this.combatBus, true);
      }
      for (const [at, vel] of s.drums) this.orch.taiko(t0 + beat * at, vel, this.combatBus);
      if (b === 0) this.orch.timpani(t0, r - 24, 0.32, this.combatBus);
    }
    if (this.combatBar % 2 === 0) {
      this.orch.horn(start, r + s.horns[0], beat * 1.5, 0.2, this.combatBus);
      this.orch.horn(start, r + s.horns[1], beat * 1.5, 0.16, this.combatBus);
      this.orch.strings(start, s.strings.map((k) => r + k), bar * 2, 0.13, this.combatBus, { attack: 0.3, release: 1, bright: 0.7 });
      if (s.choir) this.orch.choir(start + bar, s.choir.map((k) => r + k), beat * 3, 0.12, this.combatBus, 'eh', 0.1);
    }
    this.combatBar++;
    return start + bar * 2;
  }
}

export const THEME_IDS = Object.keys(THEMES) as ThemeId[];
