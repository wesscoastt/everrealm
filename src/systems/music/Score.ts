import { Orchestra } from './Orchestra';
import { chordNotes, degToMidi, harmonise, MODES, octaveFor, parseMotif, phrasing, under, voiceLead, type Chord, type Note } from './harmony';
import { PIECES } from './pieces';
import { createSeededRandom } from '../../utils/random';

// The Everrealm score: original modal themes for each region, played by a director that leaves
// long stretches of quiet between statements, the way exploration music should.

export type ThemeId = 'title' | 'greenwake' | 'hollin' | 'crownroad' | 'brambledeep' | 'saltwind' | 'redstone' | 'starfall' | 'night' | 'deep'
  /** The title's piece again, for the open road: on the title screen the recorded menu song plays over it. */
  | 'everrealm'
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
  | 'lazaret' | 'murra' | 'better' | 'oldmoney' | 'overmuch' | 'bellrocks' | 'saltholm' | 'corrie' | 'brother' | 'torama' | 'skyward'
  | 'underhill' | 'countinghouse' | 'abbey' | 'pitchbottom' | 'bonegallery' | 'sallowking'
  | 'ninefathom' | 'herring' | 'wethollow' | 'sawyers' | 'longcellar' | 'verrumtombs' | 'steps' | 'painted' | 'boiling' | 'teahole' | 'boring' | 'cellarglass';
export type Lead = 'flute' | 'horn' | 'choir' | 'celesta' | 'strings' | 'oboe' | 'clarinet' | 'fiddle' | 'piano' | 'lute' | 'accordion' | 'glock'
  /** The flute an octave down (an alto flute, a shepherd's pipe), a marimba (rolled on the long notes), a recorder. */
  | 'lowflute' | 'marimba' | 'recorder'
  /** Alone out in front: a cello, a cor anglais, one wordless voice, a harp, a hammered dulcimer. */
  | 'cello' | 'corang' | 'voice' | 'harp' | 'dulcimer';
/**
 * What the orchestra does under the tune, chord by chord, so a quiet piece keeps changing its colour:
 * pad (strings holding the chord), harp or lute (broken chords), pizz (a plucked ostinato in the bass),
 * pulse (spiccato quavers on the upper notes, the way a city theme moves), piano (an Alberti figure),
 * bells (glockenspiel on the off-beats), dance (a hand drum and strummed lute), march (drum on every beat,
 * timpani at the change), sparse (only the bass under a lone line).
 */
export type Texture = 'pad' | 'harp' | 'lute' | 'pizz' | 'pulse' | 'piano' | 'bells' | 'dance' | 'march' | 'sparse'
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
export interface Part {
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
  /** The tune and its chords were written together: play them as they stand. (The rest have their chords fitted to the tune: harmony.ts.) */
  written?: boolean;
  /** What's under it (else the piece's textures in turn). */
  tex?: Texture;
  /** A second line against the tune, and who has it. */
  counter?: string;
  counterLead?: Lead;
}

export interface Theme {
  id: ThemeId;
  /** A long piece: its parts, played through in order after the opening swell. */
  parts?: Part[];
  root: number; // MIDI of degree 0 in the pad octave
  mode: number[];
  bpm: number;
  /** Beats in a bar: 4 if not given, 3 for a waltz or a galliard, 6 for a jig or a barcarole (the beat is then the quaver). */
  meter?: 3 | 4 | 6;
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
  /** How loud the tune is against its chords, 1 if not given: under it for a choir singing alone over a quiet drone. */
  tune?: number;
  /** The textures it moves through, a section or a part at a time (none: the held pad, as before). */
  textures?: Texture[];
}

const THEMES: Record<ThemeId, Theme> = {
  // The title, the Counties' oldest places, the Sickle, Inkholm, Ambry and the lament: written out whole in pieces.ts.
  ...PIECES,
  everrealm: { ...PIECES.title, id: 'everrealm', rest: [24, 40] },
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
    lead: [], pad: ['choir'], vowel: 'oo', arp: 'harp', brightness: 0.2, rest: [12, 24], drone: true, level: 2,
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
    lead: ['strings', 'celesta'], pad: ['choir'], vowel: 'oo', arp: 'celesta', brightness: 0.25, rest: [14, 26], drone: true, level: 1.84, tune: 0.7,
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
    lead: ['celesta'], pad: ['choir'], vowel: 'oo', arp: 'celesta', brightness: 0.3, rest: [14, 26], drone: true, level: 1.76,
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
    lead: ['celesta'], pad: ['choir'], vowel: 'eh', arp: 'celesta', brightness: 0.5, rest: [14, 26], level: 1.68,
  },
  // The Glimmer: C sharp minor, the frozen dark under the Sickle. Choir and a far-off celesta.
  glimmer: {
    id: 'glimmer', root: 49, mode: MODES.aeolian, bpm: 40,
    prog: [{ deg: 0, q: 'sus2' }, { deg: 5 }, { deg: 0 }, { deg: 3 }],
    motifs: ['4:4 2:2 0:2 -1:6 r:2', '7:2 5:2 4:4 2:6 r:2'],
    lead: ['choir', 'celesta'], pad: ['choir'], vowel: 'oo', arp: 'celesta', brightness: 0.35, rest: [14, 26], drone: true, level: 1.76, tune: 0.55,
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
    lead: ['choir'], pad: ['choir'], vowel: 'oo', arp: null, brightness: 0.18, rest: [14, 26], drone: true, level: 2, tune: 0.3,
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
    lead: ['choir', 'strings'], pad: ['choir'], vowel: 'ah', arp: null, brightness: 0.25, rest: [14, 26], drone: true, level: 1.84, tune: 0.42,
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
  // "The Crown's Road": Ansbury's anthem. D major, a lone horn at first, then the strings take the tune, a lift to
  // the subdominant with the brass doubled, and a climax with the choir and timpani at every change before it settles.
  crown: {
    id: 'crown', root: 50, mode: MODES.ionian, bpm: 76,
    prog: [{ deg: 0 }, { deg: 4 }, { deg: 5 }, { deg: 3 }],
    motifs: [], lead: ['horn'], pad: ['strings', 'choir'], vowel: 'ah', arp: 'harp', brightness: 0.65, rest: [20, 34], level: 0.8,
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
  // "Over the Southern Sea": the crossing, and Morrow's coasts and keys. C mixolydian at a sailor's pace, an oboe,
  // then the horn, the strings lifting a fourth with the brass under them, and the choir over the whole orchestra.
  crossing: {
    id: 'crossing', root: 48, mode: MODES.mixolydian, bpm: 84,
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

  // "Gammer's Round": aboard the turtle. A major in a slow rocking three, an alto flute, the celesta, the cellos, and
  // the strings rising and falling under her like the swell she swims through.
  gammer: {
    id: 'gammer', root: 45, mode: MODES.ionian, bpm: 84, meter: 3,
    prog: [{ deg: 0 }, { deg: 3 }, { deg: 0 }, { deg: 4, q: 'sus4' }, { deg: 5 }, { deg: 3 }, { deg: 1 }, { deg: 4 }],
    motifs: [
      '4:3 2:1 4:2 5:3 4:1 2:2 0:6 r:3 2:3 4:1 5:2 7:3 5:1 4:2 2:6 r:3',
      '7:3 6:1 4:2 5:3 4:1 2:2 3:6 r:3 4:3 2:1 1:2 0:6',
      '0:3 2:1 4:2 7:6 r:3 6:3 5:1 4:2 2:6 r:3 4:2 1:1 0:6',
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
    lead: ['horn', 'oboe', 'choir'], pad: ['strings', 'choir'], vowel: 'ah', arp: 'harp', brightness: 0.5, rest: [12, 20], level: 0.76,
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
  // "Can't Stop": Much Better. D ionian and always a little too quick: pizzicato feet on the pavement, a glockenspiel
  // that's pleased with itself, and a tune that gets to the end and is told to go round again.
  better: {
    id: 'better', root: 50, mode: MODES.ionian, bpm: 122,
    prog: [{ deg: 0 }, { deg: 5 }, { deg: 3 }, { deg: 4 }, { deg: 0 }, { deg: 2 }, { deg: 3 }, { deg: 4 }],
    motifs: [
      '4:0.5 4:0.5 5:0.5 4:0.5 2:1 r:1 4:0.5 4:0.5 5:0.5 7:0.5 6:1 r:1 5:0.5 5:0.5 4:0.5 2:0.5 3:1 1:1 4:3 r:1',
      '7:1 6:0.5 5:0.5 4:1 2:1 5:1 4:0.5 3:0.5 2:1 0:1 1:0.5 2:0.5 3:0.5 4:0.5 5:1 6:1 4:3 r:1',
      '0:0.5 2:0.5 4:1 0:0.5 2:0.5 5:1 4:1 2:1 1:2 1:0.5 3:0.5 5:1 4:1 2:1 0:3 r:1',
    ],
    lead: ['glock', 'recorder', 'lute'], pad: ['strings'], vowel: 'ah', arp: null, brightness: 0.74, rest: [6, 10], level: 0.85,
    textures: ['pizz', 'dance', 'pulse', 'pizz'],
  },
  // "Private Lake": Old Money. F lydian, very slow, and nobody in it has ever been late: a harp, and a horn a long way over the water.
  oldmoney: {
    id: 'oldmoney', root: 53, mode: MODES.lydian, bpm: 64,
    prog: [{ deg: 0 }, { deg: 1, q: 'maj' }, { deg: 0 }, { deg: 5 }, { deg: 3 }, { deg: 4 }, { deg: 1, q: 'maj' }, { deg: 0 }],
    motifs: [
      '4:3 5:1 7:2 6:2 4:4 r:4',
      '2:2 4:2 5:3 4:1 3:2 1:2 2:4 r:4',
      '7:2 6:1 5:1 4:4 5:2 3:2 0:4 r:4',
    ],
    lead: ['horn', 'lowflute', 'celesta'], pad: ['strings'], vowel: 'oo', arp: 'harp', brightness: 0.5, rest: [14, 24], level: 0.85,
    textures: ['harp', 'piano', 'sparse'],
  },
  // "Open Ten Till Four": the Castle. B-flat ionian. A fanfare for a king, who's upstairs doing the fire.
  overmuch: {
    id: 'overmuch', root: 46, mode: MODES.ionian, bpm: 84,
    prog: [{ deg: 0 }, { deg: 3 }, { deg: 0 }, { deg: 4 }, { deg: 5 }, { deg: 3 }, { deg: 4 }, { deg: 0 }],
    motifs: [
      '0:1 0:0.5 0:0.5 4:2 2:1 4:1 7:3 r:1 6:1 5:1 4:2 3:1 1:1 0:4',
      '4:1.5 5:0.5 4:1 3:1 2:2 0:2 3:1.5 4:0.5 5:1 6:1 7:4',
      '7:2 4:2 5:1 4:1 3:1 2:1 1:2 4:2 0:4 r:4',
    ],
    lead: ['horn', 'recorder', 'glock'], pad: ['strings'], vowel: 'ah', arp: null, brightness: 0.6, rest: [10, 18], level: 0.88,
    textures: ['march', 'pad', 'pizz', 'harp'],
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
    lead: ['choir', 'choir', 'lowflute'], pad: ['choir'], vowel: 'oo', arp: 'harp', brightness: 0.28, rest: [20, 34], drone: true, level: 1.42,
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
    motifs: [], lead: ['horn'], pad: ['strings'], vowel: 'ah', arp: 'harp', brightness: 0.7, rest: [8, 14], level: 0.82,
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
    lead: ['marimba', 'horn', 'choir'], pad: ['strings'], vowel: 'eh', arp: null, brightness: 0.32, rest: [12, 20], drone: true, level: 0.9,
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
    lead: ['celesta', 'lowflute'], pad: ['choir'], vowel: 'oo', arp: 'celesta', brightness: 0.35, rest: [14, 26], drone: true, level: 1.58, tune: 0.62, textures: ['harp', 'sparse'],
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
    lead: ['glock', 'choir'], pad: ['choir'], vowel: 'eh', arp: 'celesta', brightness: 0.42, rest: [14, 26], drone: true, level: 1.58, textures: ['bells', 'sparse'],
  },
};

/**
 * The older themes and the dungeons' pieces move through textures too now, so none of them is one held pad
 * from end to end: the country themes take a plucked or broken-chord section in turn, the long pieces a
 * part or two over a harp, a pizzicato or a lone line, the dungeons something sparser and stranger.
 */
const TEXTURES: Partial<Record<ThemeId, Texture[]>> = {
  holms: ['harp', 'sparse', 'pad', 'bells'],
  heartland: ['pad', 'harp', 'pizz', 'lute', 'pad'], wildwood: ['pad', 'sparse', 'harp', 'bells'], highlands: ['pad', 'pizz', 'sparse', 'pulse'],
  dawn: ['harp', 'pad', 'lute'], dusk: ['pad', 'piano', 'harp'], keys: ['lute', 'pad', 'dance', 'pizz'], amber: ['harp', 'pad', 'bells', 'lute'], held: ['sparse', 'pad', 'pizz', 'sparse'],
  oldman: ['sparse', 'pizz', 'pad', 'march'], kettle: ['pad', 'sparse', 'pulse', 'pizz'], escapement: ['pulse', 'bells', 'pad', 'pizz'], kingsbarrow: ['sparse', 'pad', 'pizz', 'bells'],
  mortlake: ['sparse', 'pad', 'harp'], blackcut: ['pizz', 'sparse', 'pad'], badger: ['sparse', 'pizz', 'pad'], culvert: ['pizz', 'sparse', 'pad'], smugglers: ['lute', 'sparse', 'pad'],
  tinner: ['sparse', 'pizz', 'pad'], seep: ['bells', 'sparse', 'pad'], glimmer: ['bells', 'harp', 'sparse'], gullery: ['harp', 'sparse', 'pad'], hob: ['pizz', 'sparse', 'pad'],
  holmsey: ['harp', 'sparse', 'pad'], priory: ['sparse', 'pad', 'bells'],
};
for (const [id, tx] of Object.entries(TEXTURES)) if (!THEMES[id as ThemeId].textures) THEMES[id as ThemeId].textures = tx;

/** Where each instrument really sounds, and sounds well: a tune is moved by octaves to lie inside it. */
const RANGE: Record<Lead, [number, number]> = {
  flute: [62, 91], horn: [43, 72], choir: [55, 79], celesta: [67, 101], strings: [57, 91], oboe: [59, 85], clarinet: [52, 84], fiddle: [56, 88],
  piano: [52, 91], lute: [48, 79], accordion: [55, 84], glock: [79, 105], lowflute: [55, 77], recorder: [67, 91], marimba: [52, 84],
  cello: [40, 72], corang: [53, 77], voice: [58, 81], harp: [52, 88], dulcimer: [57, 84],
};
/** Leads that can lean on a note with a quick one above it, the second time round. */
const GRACES = new Set<Lead>(['fiddle', 'recorder', 'accordion', 'flute', 'oboe', 'lute']);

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
  /** Its tune, over the four phrases: "semitones above the first root:beats". It plays every other time round. */
  tune: string;
}
const FIGHT: Record<MusicLand, Fight> = {
  // D minor, 132: the driving spiccato and taiko the Counties have always had.
  counties: { bpm: 132, roots: [50, 46, 48, 50], fig: [0, 0, 3, 0, 5, 0, 3, 2], accents: [0, 4], drums: [[0, 0.5], [2, 0.38], [3.5, 0.22]], horns: [7, 12], strings: [0, 7, 15],
    tune: '7:3 8:0.5 7:0.5 5:1 3:1 2:1 3:1 0:1.5 3:1.5 8:3 7:1 5:1 5:1.5 2:1.5 10:3 8:1 5:1 7:3 5:0.5 3:0.5 0:3 r:1' },
  // Morrow: E phrygian, 126, in three-three-two, the half-step above the root biting, frame drums slapping between.
  morrow: { bpm: 126, roots: [52, 53, 50, 52], fig: [0, 7, 1, 0, 7, 1, 3, 1], accents: [0, 3, 6], drums: [[0, 0.5], [1.5, 0.34], [3, 0.3]], slaps: true, horns: [8, 13], strings: [0, 7, 13],
    tune: '0:1.5 1:1.5 3:1 7:1.5 5:1.5 3:1 5:1.5 8:1.5 5:1 1:3 3:1 5:1.5 3:1.5 -2:1 5:1.5 3:1.5 1:1 0:1.5 3:1.5 1:1 0:3 r:1' },
  // Serra: C harmonic minor, 138, war drums on every beat, the leading tone pulling, the choir shouting back.
  serra: { bpm: 138, roots: [48, 44, 43, 48], fig: [0, 3, 7, 3, 8, 7, 3, -1], accents: [0, 2, 4, 6], drums: [[0, 0.55], [1, 0.26], [2, 0.42], [3, 0.26]], horns: [7, 11], strings: [0, 3, 7], choir: [12, 15, 19],
    tune: '0:1 2:1 3:2 7:3 8:1 8:2 7:1 8:1 12:3 10:1 11:2 14:2 11:1 8:1 7:2 12:1.5 11:0.5 12:2 7:3 r:1' },
};
interface Boss { bpm: number; roots: number[]; fig: number[]; choir: number[]; vowel: 'ah' | 'oo' | 'eh'; horns: [number, number]; strings: number[]; tune: string }
const BOSS: Record<MusicLand, Boss> = {
  // A minor, 144: choir hits and timpani on every bar.
  counties: { bpm: 144, roots: [45, 41, 43, 40], fig: [0, 0, 7, 0, 3, 0, 7, 5], choir: [12, 15, 19], vowel: 'ah', horns: [7, 12], strings: [0, 3, 7, 12], tune: '0:3 2:1 3:2 7:2 8:4 12:3 8:1 10:3 8:1 7:2 5:2 7:2 8:2 11:3 r:1' },
  // B phrygian, 140: the half-step grinding in the strings, the choir low on "oo".
  morrow: { bpm: 140, roots: [47, 48, 45, 47], fig: [0, 1, 7, 0, 1, 7, 8, 7], choir: [12, 15, 20], vowel: 'oo', horns: [8, 13], strings: [0, 1, 7, 12], tune: '0:3 1:1 0:2 -2:2 1:3 5:1 8:4 10:3 8:1 5:2 1:2 0:2 3:1 1:1 0:3 r:1' },
  // F harmonic minor, 150: the dragon's country, the choir shouting on "eh", the horns on the minor sixth.
  serra: { bpm: 150, roots: [41, 37, 36, 41], fig: [0, 3, 7, 8, 7, 3, 0, -1], choir: [12, 15, 19], vowel: 'eh', horns: [8, 12], strings: [0, 3, 7, 11], tune: '7:3 8:1 7:2 3:2 8:2 12:2 15:3 12:1 14:3 12:1 11:2 7:2 12:3 11:1 12:3 r:1' },
};

/** Short cues over whatever is playing. */
export type Sting = 'discover' | 'chapter' | 'victory';

type Section = 'swell' | 'statement' | 'interlude' | 'rest';

export class Score {
  /** The players themselves, for a cue that sounds at once. */
  private players: Orchestra;
  /** The players through the desk: a note asked for here waits in `desk` until it's nearly due (see play). */
  private orch: Orchestra;
  private desk: { t: number; piece: number; play: () => void }[] = [];
  private deskSorted = true;
  /** Which piece the notes being written belong to: 0 for the fighting, which has no piece. */
  private piece = 0;
  private pieces = 0;
  private out: GainNode;
  private explore: GainNode;
  private combatBus: GainNode;
  private current: { theme: Theme; bus: GainNode; cursor: number; step: number; motifIx: number } | null = null;
  private combatCursor = 0;
  private combatOn = false;
  private combatBar = 0;
  private fights = 0;
  private rnd = createSeededRandom(2026);
  private wanted: MusicContext = { theme: 'title', combat: false };
  enabled = true;
  private realtime: boolean;

  constructor(readonly ctx: BaseAudioContext, destination: AudioNode) {
    this.out = ctx.createGain();
    this.out.gain.value = 0.9;
    this.out.connect(destination);
    this.players = new Orchestra(ctx, this.out);
    this.orch = new Proxy(this.players, {
      get: (o, k) => {
        const v = Reflect.get(o, k, o) as unknown;
        if (typeof v !== 'function') return v;
        return (t: number, ...rest: unknown[]) => { this.desk.push({ t, piece: this.piece, play: () => { (v as (...a: unknown[]) => void).call(o, t, ...rest); } }); this.deskSorted = false; };
      },
    });
    this.explore = ctx.createGain();
    this.explore.connect(this.players.input);
    this.combatBus = ctx.createGain();
    this.combatBus.gain.value = 0;
    this.combatBus.connect(this.players.input);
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
    this.piece = this.pieces;
    while (cur.cursor < until) cur.cursor = this.scheduleSection(cur, cur.cursor);
    this.piece = 0;

    // Combat layer: duck the exploration music and run an ostinato in two-bar chunks.
    if (this.wanted.combat !== this.combatOn) {
      this.combatOn = this.wanted.combat;
      const g = this.combatBus.gain, e = this.explore.gain;
      g.cancelScheduledValues(now); e.cancelScheduledValues(now);
      g.setValueAtTime(g.value, now); e.setValueAtTime(e.value, now);
      if (this.combatOn) {
        g.linearRampToValueAtTime(0.8, now + 1.2);
        e.linearRampToValueAtTime(0.18, now + 1.5);
        this.combatCursor = Math.max(this.combatCursor, now + 0.1);
        this.combatBar = this.fights++ % 2 ? 4 : 0; // (every other fight comes in on the tune: most are over before it would have come round)
        this.players.swell(now, 1.0, 0.05, this.combatBus);
      } else {
        g.linearRampToValueAtTime(0, now + 4);
        e.linearRampToValueAtTime(1, now + 5);
      }
    }
    if (this.combatOn) {
      const horizon = this.realtime ? Math.min(until, now + 6) : until;
      while (this.combatCursor < horizon) this.combatCursor = this.wanted.boss ? this.scheduleBoss(this.combatCursor) : this.scheduleCombat(this.combatCursor);
    }
    this.play(until, now);
  }

  /**
   * Hands the players every note due before `until`. A section is written a minute at a time, but a note given to the
   * audio thread costs it work from that moment, sounding or not: held here till nearly due, the music costs a fraction.
   */
  private play(until: number, now: number): void {
    if (!this.deskSorted) { this.desk.sort((a, b) => a.t - b.t); this.deskSorted = true; }
    let i = 0;
    for (; i < this.desk.length && this.desk[i].t < until; i++) {
      // (what a stall made late is let go: played now, it would all land at once)
      if (!this.realtime || this.desk[i].t > now - 0.2) this.desk[i].play();
    }
    this.desk.splice(0, i);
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
    const bus = this.players.input; // (through the hall with everyone else; straight to the speakers it sounded like another recording)
    if (kind === 'discover') {
      [62, 66, 69, 74, 78].forEach((m, i) => this.players.harp(now + i * 0.11, m, 0.22, bus));
      this.players.strings(now + 0.45, [62, 66, 69, 73], 3.2, 0.12, bus, { attack: 0.6, release: 2.4, bright: 0.75 });
      this.players.celesta(now + 0.55, 86, 0.1, bus);
    } else if (kind === 'chapter') {
      const call: [number, number][] = [[57, 0.5], [62, 0.5], [66, 0.5], [69, 1.6]];
      let t = now;
      for (const [m, d] of call) { this.players.horn(t, m, d * 0.95, 0.22, bus); t += d; }
      this.players.strings(now + 1.4, [50, 57, 62, 66], 3.4, 0.13, bus, { attack: 0.5, release: 2.6, bright: 0.65 });
      this.players.choir(now + 1.5, [62, 66, 69], 3, 0.09, bus, 'ah', 0.6);
    } else {
      this.players.timpani(now, 38, 0.36, bus);
      this.players.timpani(now + 0.3, 38, 0.26, bus);
      const fan: [number, number][] = [[62, 0.25], [62, 0.25], [62, 0.25], [66, 0.75], [69, 1.8]];
      let t = now + 0.6;
      for (const [m, d] of fan) { this.players.horn(t, m, d * 0.9, 0.24, bus); this.players.horn(t, m - 12, d * 0.9, 0.14, bus); t += d; }
      this.players.strings(t - 1.8, [50, 57, 62, 66, 69], 3, 0.14, bus, { attack: 0.3, release: 2.4, bright: 0.8 });
      this.players.timpani(t - 1.8, 38, 0.32, bus);
    }
  }

  private switchTheme(theme: Theme, now: number): void {
    if (this.current) {
      const old = this.current.bus;
      old.gain.cancelScheduledValues(now);
      old.gain.setValueAtTime(old.gain.value, now);
      old.gain.linearRampToValueAtTime(0, now + 5);
      setTimeout(() => old.disconnect(), 45000);
      // (nothing of the old piece is wanted once it has faded)
      this.desk = this.desk.filter((n) => n.piece === 0 || n.t < now + 5);
    }
    this.pieces++;
    const bus = this.ctx.createGain();
    bus.gain.setValueAtTime(0, now);
    bus.gain.linearRampToValueAtTime(theme.level, now + 4);
    bus.connect(this.explore);
    this.current = { theme, bus, cursor: now + (this.current ? 2.5 : 0.3), step: 0, motifIx: 0 };
  }

  /**
   * One chord's worth of a texture under the tune (see Texture). The figures are laid out by the bar: eight quavers in
   * common time, six in a waltz or a galliard (three beats of two), six in a jig (two beats of three).
   */
  private texture(tex: Texture, t: Theme, c: Chord, notes: number[], time: number, len: number, beat: number, dyn: number, bus: GainNode): void {
    const O = this.orch, meter = t.meter ?? 4, bass = this.bassNote(t, c), fifth = this.bassNote(t, { deg: c.deg + 4 });
    const step = meter === 6 ? beat : beat / 2, bar = beat * meter, per = meter === 4 ? 8 : 6, end = time + len - step * 0.5;
    /** The quavers the weight falls on: the crotchets, or the two halves of a jig's bar. */
    const pulse = meter === 6 ? 3 : 2;
    // Under everything but the dances: the bass, and a light pad where the theme has strings
    if (tex !== 'dance' && tex !== 'march') O.bass(time, bass, len, (tex === 'sparse' ? 0.035 : 0.042) * dyn, bus);
    if (tex !== 'sparse' && tex !== 'dance' && tex !== 'swell' && t.pad.includes('strings')) O.strings(time, notes, len, (tex === 'pad' ? 0.13 : 0.05) * dyn, bus, { attack: Math.min(2, len * 0.4), release: 2.2, bright: t.brightness });
    if (tex === 'pad' && t.pad.includes('choir')) O.choir(time, notes.slice(0, 3), len - 1, 0.07 * dyn, bus, t.vowel, Math.min(2.2, len * 0.4));
    // The chord's notes from the bottom up, two octaves and more
    const up = [...notes, ...notes.map((n) => n + 12), ...notes.map((n) => n + 24)];
    switch (tex) {
      case 'harp': case 'lute': {
        // Broken chords, a quaver each. The harp rolls up two octaves and back, then weaves; the lute keeps close, thumb and fingers
        const roll = per === 8 ? [[0, 1, 2, 3, 4, 3, 2, 1], [0, 2, 1, 3, 2, 4, 3, 2]] : [[0, 1, 2, 3, 2, 1], [0, 2, 1, 3, 1, 2]];
        const pick = per === 8 ? [[0, 2, 1, 2, 3, 2, 1, 2], [0, 1, 2, 3, 2, 1, 2, 1]] : [[0, 2, 1, 2, 1, 2], [0, 1, 2, 3, 2, 1]];
        let i = 0;
        for (let k = time; k < end; k += step, i++) {
          const fig = (tex === 'harp' ? roll : pick)[Math.floor(i / per) % 2], pos = i % per, n = up[fig[pos]] + 12;
          const lean = pos === 0 ? 1.15 : pos % pulse === 0 ? 0.95 : 0.78;
          if (tex === 'harp') O.harp(k + this.rnd() * 0.012, n, 0.17 * lean * dyn, bus);
          else O.lute(k + this.rnd() * 0.01, n, 0.17 * lean * dyn, bus);
        }
        break;
      }
      case 'pizz': {
        // A walking pluck in the bass, a beat each: root, fifth, octave, fifth
        const seq = meter === 4 ? [bass + 12, fifth + 12, bass + 24, fifth + 12] : meter === 3 ? [bass + 12, fifth + 12, bass + 24] : [bass + 12, fifth + 12];
        const gap = meter === 6 ? beat * 3 : beat;
        let i = 0;
        for (let k = time; k < end; k += gap, i++) O.pizz(k + this.rnd() * 0.01, seq[i % seq.length], (i % seq.length === 0 ? 0.26 : 0.18) * dyn, bus);
        break;
      }
      case 'pulse': {
        // Spiccato quavers rocking between the top two notes, the weight on the beat
        const a = notes[notes.length - 1] + 12, b = notes[notes.length - 2] + 12;
        let i = 0;
        for (let k = time; k < end; k += step, i++) {
          const pos = i % per;
          O.spiccato(k, pos % 2 ? b : a, (pos === 0 ? 0.082 : pos % pulse === 0 ? 0.066 : 0.043) * dyn, bus);
        }
        break;
      }
      case 'piano': {
        // The left hand under the right: a low note, then the chord broken over it
        const fig = per === 8 ? [0, 2, 1, 2, 3, 2, 1, 2] : meter === 3 ? [0, 2, 3, 2, 4, 2] : [0, 1, 2, 3, 2, 1];
        let i = 0;
        for (let k = time; k < end; k += step, i++) {
          const pos = i % per;
          O.piano(k + this.rnd() * 0.012, up[fig[pos]], (pos === 0 ? 0.13 : 0.07 + (pos % pulse === 0 ? 0.015 : 0)) * dyn, bus, 2.2);
        }
        break;
      }
      case 'bells': {
        // The glockenspiel across the beat, high, a chord note each
        const gap = meter === 6 ? beat * 3 : meter === 3 ? beat : beat * 1.5;
        let i = 0;
        for (let k = time; k < end; k += gap, i++) O.glock(k, up[(i * 2) % notes.length] + 24, (i === 0 ? 0.075 : 0.055) * dyn, bus);
        break;
      }
      case 'dance': {
        // A hand drum, a plucked bass and a strummed lute: boom and chick in common time, one and two-three in a waltz, a jig's long and short
        const low = meter === 4 ? [0, 4] : meter === 3 ? [0] : [0, 3], strum = meter === 4 ? [2, 6] : meter === 3 ? [2, 4] : [2, 5];
        const slap = meter === 4 ? [3, 6, 7] : meter === 3 ? [2, 4, 5] : [2, 4, 5];
        let i = 0;
        for (let k = time; k < end; k += step, i++) {
          const pos = i % per;
          if (low.includes(pos)) { O.frameDrum(k, (pos === 0 ? 0.22 : 0.17) * dyn, bus); O.pizz(k, (pos === 0 ? bass : fifth) + 12, 0.24 * dyn, bus); }
          if (slap.includes(pos)) O.frameDrum(k, (pos === per - 1 ? 0.09 : 0.13) * dyn, bus, true);
          if (strum.includes(pos)) notes.forEach((n, j) => O.lute(k + j * 0.018, n + 12, 0.13 * dyn, bus, 0.8));
        }
        break;
      }
      case 'march': {
        // A drum on the beat, spiccato roots over it, the timpani at the change
        let i = 0;
        for (let k = time; k < end; k += step, i++) {
          const pos = i % per;
          if (pos % pulse === 0) O.frameDrum(k, (pos === 0 ? 0.24 : 0.12) * dyn, bus);
          if (i === 0) O.timpani(k, bass, 0.16 * dyn, bus);
          O.spiccato(k, bass + 24, (pos % pulse ? 0.035 : 0.06) * dyn, bus);
          if (pos === 0) O.bass(k, bass, bar, 0.045 * dyn, bus, 0.05);
        }
        break;
      }
      case 'marimba': {
        // Three-three-two in quavers (two threes in the other times): chord notes walking up and back, a soft drum under
        const fig = per === 8 ? [0, 1, 2, 4, 2, 1, 3, 2] : [0, 1, 2, 3, 2, 1], accents = per === 8 ? [0, 3, 6] : [0, 3];
        let i = 0;
        for (let k = time; k < end; k += step, i++) {
          const pos = i % per, acc = accents.includes(pos);
          O.marimba(k, up[fig[pos]] + 12, (acc ? 0.2 : 0.11) * dyn, bus);
          if (pos === 0) O.frameDrum(k, 0.16 * dyn, bus);
          else if (acc) O.frameDrum(k, 0.09 * dyn, bus, true);
        }
        break;
      }
      case 'swell': {
        // The strings breathing in and out, up for half the bar and down for half, a low harp note on each breath
        for (let k = time, i = 0; k < end; k += bar, i++) {
          const d = Math.min(bar * 1.15, end - k + step);
          O.strings(k, notes, d, 0.1 * dyn, bus, { attack: bar * 0.45, release: bar * 0.55, bright: t.brightness });
          O.harp(k, (i % 2 ? fifth : bass) + 24, 0.13 * dyn, bus);
        }
        if (t.pad.includes('choir')) O.choir(time + beat, notes.slice(0, 2), len - beat * 2, 0.045 * dyn, bus, t.vowel, Math.min(2.6, len * 0.4));
        break;
      }
      case 'drum': {
        // A big drum on the one and again late in the bar, open fifths low in the strings, a horn holding the root a long way off
        const back = meter === 4 ? beat * 2.5 : meter === 3 ? beat * 2 : beat * 3;
        for (let k = time; k < end; k += bar) {
          O.taiko(k, 0.3 * dyn, bus);
          if (k + back < end) O.taiko(k + back, 0.16 * dyn, bus);
        }
        O.strings(time, [bass + 12, fifth + 12], len, 0.07 * dyn, bus, { attack: Math.min(2, len * 0.4), release: 2.4, bright: 0.3 });
        O.horn(time + beat, bass + 12, Math.max(beat, len - beat * 1.5), 0.06 * dyn, bus);
        break;
      }
      default: break; // pad, sparse: done above
    }
  }

  /** The bass's note for a chord, where basses and cellos can be heard (the written octave put some of the low pieces under any speaker). */
  private bassNote(t: Theme, c: Chord): number {
    let m = degToMidi(t, c.bass ?? c.deg, -1);
    while (m < 33) m += 12;
    while (m > 48) m -= 12;
    return m;
  }

  /** One note of a tune on its instrument. */
  private leadNote(lead: Lead, m: number, midi: number, d: number, dyn: number, bus: GainNode, t: Theme): void {
    const O = this.orch;
    switch (lead) {
      case 'flute': O.flute(m, midi, d * 0.95, 0.22 * dyn, bus); break;
      case 'lowflute': O.flute(m, midi, d * 0.95, 0.26 * dyn, bus); break;
      case 'horn': O.horn(m, midi, d * 0.98, 0.2 * dyn, bus); break;
      case 'choir': O.choir(m, [midi], d * 0.9, 0.28 * dyn, bus, t.vowel, Math.min(0.6, d * 0.3)); break;
      case 'celesta': O.celesta(m, midi, 0.16 * dyn, bus); break;
      case 'strings': O.strings(m, [midi], d, 0.17 * dyn, bus, { attack: Math.min(0.5, d * 0.3), release: Math.min(1.4, 0.5 + d * 0.4), bright: t.brightness + 0.15 }); break;
      case 'oboe': O.reed(m, midi, d * 0.95, 0.24 * dyn, bus, 'oboe'); break;
      case 'corang': O.reed(m, midi, d * 0.96, 0.26 * dyn, bus, 'corang'); break;
      case 'clarinet': O.reed(m, midi, d * 0.95, 0.26 * dyn, bus, 'clarinet'); break;
      case 'fiddle': O.fiddle(m, midi, d * 0.92, 0.16 * dyn, bus); break;
      case 'cello': O.cello(m, midi, d * 0.98, 0.22 * dyn, bus); break;
      case 'voice': O.soprano(m, midi, d * 0.96, 0.36 * dyn, bus, t.vowel); break;
      case 'piano': O.piano(m, midi, 0.2 * dyn, bus, Math.max(1.6, d + 1)); break;
      case 'harp': O.harp(m, midi, 0.5 * dyn, bus); break;
      case 'dulcimer': O.dulcimer(m, midi, 0.36 * dyn, bus); if (d > 1.6) O.dulcimer(m + d / 2, midi, 0.18 * dyn, bus); break;
      case 'lute': O.lute(m, midi, 0.4 * dyn, bus); if (d > 1.2) O.lute(m + d / 2, midi, 0.22 * dyn, bus); break;
      case 'accordion': O.accordion(m, midi, d * 0.95, 0.24 * dyn, bus); break;
      case 'glock': O.glock(m, midi, 0.12 * dyn, bus); break;
      case 'recorder': O.recorder(m, midi, d * 0.92, 0.22 * dyn, bus); break;
      case 'marimba': {
        // Struck, and rolled on a long note the way a player keeps a marimba sounding
        O.marimba(m, midi, 0.24 * dyn, bus);
        if (d > 1.1) for (let k = m + 0.13, i = 0; k < m + d - 0.1; k += 0.13, i++) O.marimba(k, midi, (i % 2 ? 0.1 : 0.13) * dyn, bus);
        break;
      }
    }
  }

  /**
   * A tune, played by somebody: in the octave its instrument sings in, each phrase swelling and falling away, a hair
   * off the beat as people are. With `second`, that instrument plays under it, a third or a sixth below in the chord.
   */
  private line(tune: Note[], lead: Lead, start: number, t: Theme, dyn: number, bus: GainNode, o: { harmony?: Chord[]; second?: Lead; graces?: boolean; double?: boolean; shift?: number } = {}): void {
    const beat = 60 / t.bpm, meter = t.meter ?? 4, loud = phrasing(tune, meter);
    const midis = tune.map((n) => (n.deg === null ? null : degToMidi(t, n.deg + (o.shift ?? 0), 1) + n.acc));
    const played = midis.filter((m): m is number => m !== null);
    if (!played.length) return;
    const oct = octaveFor(played, RANGE[lead]), hornOct = octaveFor(played, RANGE.horn);
    let m = start, at = 0;
    const pcsAt = (b: number): number[] | null => {
      let k = 0;
      for (const c of o.harmony ?? []) { k += (c.bars ?? 2) * meter; if (b < k - 1e-6) return chordNotes(t, c).map((n) => ((n % 12) + 12) % 12); }
      return null;
    };
    const lows = o.second && o.harmony ? tune.map((_, i) => { if (midis[i] === null) return null; const b = tune.slice(0, i).reduce((a, n) => a + n.beats, 0), pcs = pcsAt(b); return pcs ? under(midis[i]!, pcs) : null; }) : null;
    const lowOct = lows && o.second ? octaveFor(lows.filter((n): n is number => n !== null), RANGE[o.second]) : 0;
    tune.forEach((n, i) => {
      const d = n.beats * beat, midi = midis[i];
      if (midi !== null) {
        const k = m + this.rnd() * 0.014, v = loud[i] * dyn * (t.tune ?? 1);
        if (o.graces && GRACES.has(lead) && n.beats >= 1 && at % 2 === 0 && this.rnd() < 0.3) {
          const g = Math.min(0.07, d * 0.2);
          this.leadNote(lead, k, degToMidi(t, tune[i].deg! + (o.shift ?? 0) + 1, 1) + oct, g, v * 0.7, bus, t);
          this.leadNote(lead, k + g, midi + oct, d - g, v, bus, t);
        } else this.leadNote(lead, k, midi + oct, d, v, bus, t);
        const low = lows?.[i];
        if (low && o.second) this.leadNote(o.second, m + 0.01 + this.rnd() * 0.014, low + (o.second === lead ? oct : lowOct), d, v * 0.55, bus, t);
        if (o.double) this.orch.horn(m, midi + hornOct, d * 0.95, 0.09 * v, bus);
        // The harp doubles the start of a long note
        if (n.beats >= 3 && t.arp === 'harp' && lead !== 'harp') this.orch.harp(m, midi + octaveFor(played, RANGE.harp), 0.1 * dyn, bus);
      }
      m += d; at += n.beats;
    });
  }

  /** The orchestra under a tune, chord by chord: a texture, or the strings and choir holding, everyone in for a tutti. Gives back when it ends. */
  private bed(chords: Chord[], start: number, t: Theme, bus: GainNode, o: { tex: Texture | null; bars: number; strings: number; choir: number; dyn: number; arp?: boolean; tutti?: boolean }): number {
    const beat = 60 / t.bpm, bar = beat * (t.meter ?? 4), center = Math.max(56, Math.min(62, t.root + 12));
    let time = start, prev: number[] | null = null;
    for (const c of chords) {
      const len = bar * (c.bars ?? o.bars);
      const notes = voiceLead(chordNotes(t, c), prev, center);
      prev = notes;
      if (o.tex) { this.texture(o.tex, t, c, notes, time, len, beat, o.dyn, bus); time += len; continue; }
      if (o.strings) this.orch.strings(time, notes, len, o.strings * o.dyn, bus, { attack: Math.min(2.2, len * 0.4), release: 2.6, bright: t.brightness + (o.tutti ? 0.15 : 0) });
      if (o.choir) this.orch.choir(time, notes.slice(0, 3), Math.max(0.5, len - 0.9), o.choir * o.dyn, bus, t.vowel, Math.min(2.3, len * 0.45));
      this.orch.bass(time, this.bassNote(t, c), len, (o.tutti ? 0.055 : 0.045) * o.dyn, bus, Math.min(0.6, len * 0.2));
      if (o.tutti) {
        // Timpani at the change, the horns holding the root and fifth under the line
        this.orch.timpani(time, this.bassNote(t, c), 0.18 * o.dyn, bus);
        this.orch.horn(time, this.bassNote(t, c) + 12, len * 0.95, 0.07 * o.dyn, bus);
        this.orch.horn(time, this.bassNote(t, { deg: c.deg + 4 }) + 12, len * 0.95, 0.05 * o.dyn, bus);
      }
      if (o.arp && t.arp) {
        // Rolling arpeggio across the chord, two octaves
        const up = [...notes, ...notes.map((n) => n + 12)], step = t.meter === 6 ? beat : beat / (t.bpm > 65 ? 2 : 1);
        let i = 0;
        for (let k = time; k < time + len - step * 0.5; k += step, i++) {
          const n = up[i % up.length] + 12;
          if (t.arp === 'harp') this.orch.harp(k, n, 0.18 * o.dyn, bus); else this.orch.celesta(k, n + 12, 0.065 * o.dyn, bus);
        }
      }
      time += len;
    }
    return time;
  }

  private scheduleSection(cur: { theme: Theme; bus: GainNode; cursor: number; step: number; motifIx: number }, start: number): number {
    const t = cur.theme;
    const beat = 60 / t.bpm, meter = t.meter ?? 4, bar = beat * meter;
    // A long piece: the swell, its parts in order, then a long quiet
    if (t.parts) {
      const n = t.parts.length, k = cur.step % (n + 2);
      cur.step++;
      if (k === n + 1) { const [a, b] = t.rest; const len = a + this.rnd() * (b - a); if (t.drone) this.orch.bass(start + 1, this.bassNote(t, { deg: 0 }), len - 2, 0.03, cur.bus, 3); return start + len; }
      if (k > 0) return this.schedulePart(cur, start, t.parts[k - 1]);
    }
    // Section order: swell, statement, interlude, rest, statement, rest ...
    const order: Section[] = t.motifs.length ? ['swell', 'statement', 'interlude', 'rest', 'statement', 'rest'] : ['swell', 'interlude', 'rest'];
    const sec = order[cur.step % order.length];
    cur.step++;
    if (sec === 'rest') {
      const [a, b] = t.rest;
      const len = a + this.rnd() * (b - a);
      if (t.drone) this.orch.bass(start + 1, this.bassNote(t, { deg: 0 }), len - 2, 0.035, cur.bus, 3);
      return start + len;
    }
    // A theme with textures takes the next one each section (the swell keeps its pad)
    const tex: Texture | null = t.textures && sec !== 'swell' ? t.textures[cur.step % t.textures.length] : null;
    const strings = t.pad.includes('strings'), choir = t.pad.includes('choir');
    if (sec !== 'statement') {
      return this.bed(sec === 'swell' ? t.prog.slice(0, 4) : t.prog, start, t, cur.bus,
        { tex, bars: 2, strings: strings ? (sec === 'swell' ? 0.1 : 0.13) : 0, choir: choir ? 0.075 : 0, dyn: 1, arp: sec === 'interlude' }) + bar * 0.5;
    }
    // A statement: the tune enters a bar in, over chords chosen for it. A short one comes round again, on the next
    // instrument with the first playing under it; a long one is told once.
    const ix = cur.motifIx++, tune = parseMotif(t.motifs[ix % t.motifs.length]), lead = t.lead[ix % t.lead.length];
    const shift = ix >= t.motifs.length && this.rnd() < 0.3 ? 2 : 0; // later statements sometimes rise a third
    const tones = shift ? tune.map((n) => (n.deg === null ? n : { ...n, deg: n.deg + shift })) : tune;
    const fitted = harmonise(t, t.prog, tones, meter), beats = fitted.reduce((a, c) => a + c.bars! * meter, 0);
    const twice = beats <= 34, last = fitted[fitted.length - 1], home: Chord = { deg: last.deg, q: last.q, bars: 2 };
    const all: Chord[] = [{ ...fitted[0], bars: 1 }, ...fitted, ...(twice ? fitted : []), home];
    const end = this.bed(all, start, t, cur.bus, { tex, bars: 2, strings: strings ? 0.13 : 0, choir: choir && this.rnd() < 0.5 ? 0.075 : 0, dyn: 1 });
    this.line(tones, lead, start + bar, t, 1, cur.bus, { harmony: fitted });
    if (twice) {
      const next = t.lead[(ix + 1) % t.lead.length];
      this.line(tones, next, start + bar + beats * beat, t, 1, cur.bus, { harmony: fitted, second: lead, graces: true });
    }
    return end + bar * 0.5;
  }

  /** A part of a long piece: its chords under it, its line over it, the orchestra gathered if it's the climax. */
  private partCount = 0;
  private schedulePart(cur: { theme: Theme; bus: GainNode }, start: number, p: Part): number {
    const t: Theme = { ...cur.theme, root: cur.theme.root + (p.key ?? 0) };
    const meter = t.meter ?? 4, beat = 60 / t.bpm, bar = beat * meter, dyn = p.dyn ?? 1, bus = cur.bus;
    let tex: Texture | null = p.tex ?? (!p.tutti && t.textures ? t.textures[this.partCount++ % t.textures.length] : null);
    if (tex === 'pad' && !p.tex) tex = null; // (the part's own pad has the arpeggio in it)
    const lead = p.lead ?? t.lead[0], tune = p.motif ? parseMotif(p.motif) : [];
    let beneath: Chord[] = p.prog, enter = start;
    if (tune.length && !p.written) {
      // The line enters a bar in, over chords chosen for it, and the last is held a while after it
      const fitted = harmonise(t, p.prog.map((c) => ({ ...c, bars: c.bars ?? p.bars ?? 2 })), tune, meter), last = fitted[fitted.length - 1];
      beneath = [{ ...fitted[0], bars: 1 }, ...fitted, { deg: last.deg, q: last.q, bars: 2 }];
      enter = start + bar;
      this.line(tune, lead, enter, t, dyn * 1.05, bus, { harmony: fitted, double: p.tutti });
    } else if (tune.length) this.line(tune, lead, enter, t, dyn * 1.05, bus, { double: p.tutti, graces: !!p.counter });
    if (p.counter && p.counterLead) this.line(parseMotif(p.counter), p.counterLead, enter, t, dyn * 0.62, bus);
    const end = this.bed(beneath, start, t, bus,
      { tex, bars: p.bars ?? 2, strings: p.tutti ? 0.15 : 0.12, choir: t.pad.includes('choir') || p.tutti ? (p.tutti ? 0.1 : 0.065) : 0, dyn, arp: p.arp, tutti: p.tutti });
    // (a cymbal swell into the climax)
    if (p.tutti) this.orch.swell(Math.max(0, start - bar), bar, 0.05 * dyn, bus);
    return end + (p.written ? 0 : bar * 0.5);
  }

  /** The fight's tune, a phrase of it (eight beats) at a time: strings in octaves, the horns with them. */
  private battleLine(tune: string, phrase: number, key: number, start: number, beat: number, dyn: number): void {
    let at = 0;
    for (const n of parseMotif(tune)) {
      if (n.deg !== null && at >= phrase * 8 && at < phrase * 8 + 8) {
        const t = start + (at - phrase * 8) * beat, d = n.beats * beat, m = key + n.deg;
        this.orch.strings(t, [m + 24], d * 0.9, 0.17 * dyn, this.combatBus, { attack: Math.min(0.09, d * 0.25), release: 0.35, bright: 0.85 });
        this.orch.strings(t, [m + 12], d * 0.9, 0.12 * dyn, this.combatBus, { attack: Math.min(0.09, d * 0.25), release: 0.35, bright: 0.7 });
        this.orch.horn(t, m + (key >= 48 ? 0 : 12), d * 0.95, 0.17 * dyn, this.combatBus);
      }
      at += n.beats;
    }
  }

  /** The drums' run into the next round: quavers, then semiquavers, growing. */
  private drumFill(start: number, beat: number): void {
    for (const [i, at] of [0, 0.5, 1, 1.5, 2, 2.25, 2.5, 2.75, 3, 3.25, 3.5, 3.75].entries()) this.orch.taiko(start + at * beat, 0.12 + i * 0.028, this.combatBus);
  }

  /**
   * Against something big, in each land its own way (see BOSS): choir hits and timpani on every bar, and its tune over
   * them every other time round the four phrases.
   */
  private scheduleBoss(start: number): number {
    const s = BOSS[this.wanted.land ?? 'counties'];
    const beat = 60 / s.bpm, bar = beat * 4, phrase = this.combatBar % s.roots.length, sung = Math.floor(this.combatBar / s.roots.length) % 2 === 1;
    const r = s.roots[phrase], fig = s.fig, last = phrase === s.roots.length - 1;
    for (let b = 0; b < 2; b++) {
      const t0 = start + b * bar;
      for (let i = 0; i < 8; i++) {
        // (the figure turned about in the second bar, so it isn't the same eight notes for ever)
        const n = fig[b === 1 && i >= 4 ? 11 - i : i];
        this.orch.spiccato(t0 + i * beat * 0.5, r - 12 + n, i % 2 === 0 ? 0.26 : 0.17, this.combatBus);
        this.orch.spiccato(t0 + i * beat * 0.5, r + n, i % 4 === 0 ? 0.14 : 0.09, this.combatBus);
        if (i % 2 === 0 && !(last && b === 1)) this.orch.taiko(t0 + i * beat * 0.5, i === 0 ? 0.55 : 0.28, this.combatBus);
      }
      this.orch.timpani(t0, r - 24, 0.36, this.combatBus);
      this.orch.timpani(t0 + beat * 2.5, r - 24, 0.22, this.combatBus);
    }
    if (last) this.drumFill(start + bar, beat);
    // A choir stab every phrase; then either the horns' call or the tune
    this.orch.choir(start, s.choir.map((k) => r + k), beat * 3, 0.16, this.combatBus, s.vowel, 0.08);
    if (sung) this.battleLine(s.tune, phrase, s.roots[0], start, beat, 1.1);
    else {
      this.orch.horn(start + beat * 4, r + s.horns[0], beat * 2, 0.22, this.combatBus);
      this.orch.horn(start + beat * 6, r + s.horns[1], beat * 2, 0.2, this.combatBus);
    }
    this.orch.strings(start, s.strings.map((k) => r + k), bar * 2, sung ? 0.09 : 0.14, this.combatBus, { attack: 0.2, release: 0.8, bright: 0.8 });
    this.combatBar++;
    return start + bar * 2;
  }

  /**
   * A fight, in each land its own way (see FIGHT): a spiccato ostinato, drums and timpani. The first time round the four
   * phrases the horns stab every other one; the second, the strings and horns have the tune.
   */
  private scheduleCombat(start: number): number {
    const s = FIGHT[this.wanted.land ?? 'counties'];
    const beat = 60 / s.bpm, bar = beat * 4, phrase = this.combatBar % s.roots.length, sung = Math.floor(this.combatBar / s.roots.length) % 2 === 1;
    const r = s.roots[phrase], fig = s.fig, last = phrase === s.roots.length - 1;
    for (let b = 0; b < 2; b++) {
      const t0 = start + b * bar;
      for (let i = 0; i < 8; i++) {
        const acc = s.accents.includes(i), n = fig[b === 1 && i >= 4 ? 11 - i : i];
        this.orch.spiccato(t0 + i * beat * 0.5, r - 12 + n, acc ? 0.24 : 0.16, this.combatBus);
        this.orch.spiccato(t0 + i * beat * 0.5, r + n, acc ? 0.12 : 0.08, this.combatBus);
        if (s.slaps && !acc && i % 2 === 1) this.orch.frameDrum(t0 + i * beat * 0.5, 0.2, this.combatBus, true);
      }
      if (last && sung && b === 1) this.drumFill(t0, beat);
      else for (const [at, vel] of s.drums) this.orch.taiko(t0 + beat * at, vel, this.combatBus);
      if (b === 0) this.orch.timpani(t0, r - 24, 0.32, this.combatBus);
    }
    if (sung) {
      this.battleLine(s.tune, phrase, s.roots[0], start, beat, 0.95);
      if (s.choir && phrase % 2 === 1) this.orch.choir(start + bar, s.choir.map((k) => r + k), beat * 3, 0.1, this.combatBus, 'eh', 0.1);
    } else if (phrase % 2 === 0) {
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
