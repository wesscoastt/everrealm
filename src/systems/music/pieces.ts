import { chords, MODES } from './harmony';
import type { Lead, Part, Texture, Theme, ThemeId } from './Score';

// The score's written-out pieces: the title, the places a new traveller comes to first, and a few further on. In these
// the tune, its chords and the line against it were written together, bar by bar, and each has its own shape: a tune, an
// answer in another key or another colour, the tune come back changed, and a close. They're in the time their place
// wants: a waltz by the fire, a jig on the quay and at the festival, a galliard on Ambry's steps, a slow three at night.

export type PieceId = 'title' | 'greenwake' | 'hollin' | 'crownroad' | 'brambledeep' | 'saltwind' | 'redstone' | 'starfall' | 'night' | 'ansbury'
  | 'harbour' | 'works' | 'hearth' | 'kirk' | 'inn' | 'festival' | 'rime' | 'lament' | 'inkholm' | 'ambry';

/** One part: its chords (a bar each unless marked), the tune over them from the first beat, who plays it, and what's under it. */
function part(prog: string, motif: string, lead: Lead, tex: Texture | undefined, o: Partial<Part> = {}): Part {
  return { prog: chords(prog), motif, lead, written: true, ...(tex ? { tex } : {}), ...o };
}
const twice = (s: string) => `${s} ${s}`;

type Written = Omit<Theme, 'id' | 'motifs' | 'lead' | 'prog' | 'parts'> & { prog: string; parts: Part[] };
const piece = (id: PieceId & ThemeId, w: Written): Theme => ({ ...w, id, prog: chords(w.prog), motifs: [], lead: [w.parts[0].lead!] });

// ---- The title. The tune climbs a fifth and steps back down; everything else in the piece is made of that.
const TITLE_A = '0:2 4:3 3:1 2:2 1:3 0:1 0:4 0:2 5:3 4:1 3:2 4:3 2:1 1:4';
const TITLE_B = '0:2 4:3 3:1 2:2 1:2 3:2 5:4 4:2 7:3 6:1 5:2 4:2 1:1 2:1 0:4';

// ---- Tunes that come round more than once in their pieces
const GREENWAKE = '4:1 5:1 4:1 2:2 1:1 0:2 2:1 1:3 4:1 5:1 4:1 6:2 5:1 7:2 5:1 5:3 7:2 6:1 6:1 5:1 3:1 5:2 3:1 4:2 2:1 2:1 3:1 2:1 1:2 -1:1 0:3 0:2 r:1';
const HOLLIN = '4:2 2:1 0:2 2:1 4:3 7:3 5:2 3:1 5:2 4:1 4:3 1:3 2:2 4:1 7:2 6:1 5:3 2:3 3:2 1:1 -1:2 1:1 0:5 r:1';
const HARBOUR = '0:2 2:1 4:2 2:1 4:1 5:1 4:1 2:3 3:2 1:1 -1:2 1:1 3:1 2:1 0:3 r:1 0:2 2:1 4:2 7:1 6:2 4:1 2:3 3:1 2:1 1:1 -1:2 1:1 0:5 r:1';
const HEARTH = '2:1 3:1 4:1 4:2 2:1 5:1 4:1 3:1 2:3 2:1 1:1 0:1 3:2 1:1 1:1 2:1 -1:1 1:3 2:1 3:1 4:1 7:2 4:1 5:1 7:1 5:1 4:3 3:1 5:1 3:1 1:2 -1:1 0:3 0:2 r:1';
const JIG = '4:1 2:1 4:1 7:2 4:1 4:1 2:1 0:1 2:3 3:1 5:1 7:1 5:2 3:1 4:1 3:1 1:1 1:2 4:1 4:1 2:1 4:1 7:2 4:1 5:1 7:1 5:1 2:3 3:1 2:1 1:1 -1:1 1:1 4:1 0:4 r:2';
const GALLIARD = '0:1 0:1 2:1 4:1.5 3:0.5 2:1 3:1 1:1 3:1 -1:2 1:1 2:1 4:1 6:1 5:1.5 4:0.5 3:1 4:1 1:1 -1#:1 0:3';
const GALLIARD_B = '6:1 6:1 4:1 8:1.5 6:0.5 6:1 7:1 4:1 2:1 5:2 3:1 4:1 2:1 4:1 3:1.5 2:0.5 1:1 1:1 4:1 -1#:1 0:3';
const REEL = '0:0.5 1:0.5 2:0.5 4:0.5 2:1 4:1 5:0.5 4:0.5 2:0.5 1:0.5 0:2 1:0.5 3:0.5 3:0.5 1:0.5 -1:1 1:1 0:1 3:1 5:2 0:0.5 1:0.5 2:0.5 4:0.5 2:1 4:1 5:1 7:0.5 5:0.5 3:2 6:0.5 5:0.5 3:0.5 1:0.5 -1:1 1:1 0:3 r:1';
const REEL_B = '7:1 7:0.5 6:0.5 4:1 2:1 6:1 6:0.5 5:0.5 3:1 1:1 5:1 5:0.5 4:0.5 3:1 0:1 2:0.5 3:0.5 4:3 7:1 7:0.5 6:0.5 4:1 2:1 6:1 6:0.5 5:0.5 3:1 1:1 4:0.5 5:0.5 6:1 4:1 1:1 0:3 r:1';
const HYMN = '2:2 4:2 5:3 3:1 4:2 2:2 1:4 2:2 0:2 3:2 5:2 3:2 1:2 0:4';
const ICICLES = '7:1 4:1 2:1 7:1 5:1 2:1 6:1 4:1 2:1 6:1 3:1 1:1 9:2 7:1 5:3 7:2 5:1 4:3';
const INVENTION = '0:0.5 2:0.5 4:1 3:1 4:1 5:0.5 3:0.5 1:1 3:2 4:0.5 6:0.5 8:1 6:1 4:1 7:3 r:1 7:0.5 5:0.5 2:1 5:1 7:1 8:0.5 7:0.5 5:1 3:2 1:0.5 3:0.5 4:1 6:1 4:1 4:1 2:1 0:2';

export const PIECES: Record<PieceId, Theme> = {
  // "Everrealm": D minor. A horn with the tune, the strings and a cello answering, the flute opening it out toward F, the
  // whole orchestra an octave up, and the horn alone again to end in the major.
  title: piece('title', {
    root: 50, mode: MODES.aeolian, bpm: 64, prog: '0*2 5*2', pad: ['strings', 'choir'], vowel: 'ah', arp: 'harp', brightness: 0.55, rest: [6, 10], level: 1,
    parts: [
      part('0 2 6 5 3 6 0/4 4maj', TITLE_A, 'horn', 'pad', { dyn: 0.9 }),
      part('0 2 6 3 0 5 4maj 0', TITLE_B, 'strings', 'harp', { counter: '2:4 2:2 4:2 3:4 3:2 0:2 2:4 2:2 0:2 1:2 -1#:2 0:4', counterLead: 'cello' }),
      part('2 6 5 2/4 3 6 4sus4 4maj', '6:2 4:1 6:1 8:3 6:1 7:2 9:2 9:1 8:1 6:2 7:2 5:1 7:1 8:2 10:2 8:1 7:1 8:2 6#:4', 'flute', 'harp', { counter: '2:4 3:4 2:2 0:2 4:4 3:4 1:2 3:2 4:4 4:4', counterLead: 'clarinet' }),
      part('0 2 6 5 3 6 0/4 4maj 5 3 4sus4*0.5 4maj*0.5 0', '7:2 11:2 11:1 10:1 9:2 8:3 7:1 7:2 9:2 10:3 9:1 8:2 10:2 11:3 9:1 8:2 6#:2 7:4 5:2 7:2 8:1 7:1 6#:2 7:4', 'strings', undefined, { tutti: true, dyn: 0.8 }),
      part('0 0/2 5*0.5 6*0.5 0maj*2', '0:2 4:4 r:2 2:2 1:2 0:8', 'horn', 'pad', { dyn: 0.65 }),
    ],
  }),
  // "Greenwake": the first country anyone sees. G Mixolydian, an easy three: flute over the harp, a clarinet down in C, the
  // strings with the tune and the clarinet under them, and a last line on the celesta.
  greenwake: piece('greenwake', {
    root: 55, mode: MODES.mixolydian, bpm: 96, meter: 3, prog: '0*2 3*2 0*2', pad: ['strings'], vowel: 'ah', arp: 'harp', brightness: 0.5, rest: [14, 24], level: 0.68,
    parts: [
      part('0 0 3 4 0 6 3 3 0 6 3 0 5 6 0 0', GREENWAKE, 'flute', 'harp'),
      part('0 0 6 0 3 0 4 4 0 3 6 0 5 6 0 0', '2:2 4:1 4:3 3:1 1:1 3:1 2:3 5:2 7:1 4:2 2:1 1:2 4:1 4:3 2:2 4:1 7:3 6:1 5:1 3:1 4:3 2:2 0:1 1:2 3:1 2:1 1:1 0:1 0:2 r:1', 'clarinet', 'pizz', { key: 5 }),
      part('0 0 3 4 0 6 3 3 0 6 3 0 5 6 0 0', GREENWAKE, 'strings', 'lute', { counter: '2:3 4:3 5:3 4:3 2:3 3:3 3:3 3:2 4:1 4:3 3:3 3:3 2:3 0:3 -1:3 2:3 2:3', counterLead: 'clarinet' }),
      part('3 0 6 0*2', '5:2 4:1 2:3 1:2 3:1 0:6', 'celesta', 'harp', { dyn: 0.7 }),
    ],
  }),
  // "Hollin Ford": a barcarole in G for a village on a river. Recorder over a lute, the oboe turning to E minor, and the
  // tune again on the flute with a clarinet holding long notes under it.
  hollin: piece('hollin', {
    root: 55, mode: MODES.ionian, bpm: 192, meter: 6, prog: '0*2 3*2 0*2', pad: ['strings'], vowel: 'ah', arp: 'harp', brightness: 0.45, rest: [16, 26], level: 0.75,
    parts: [
      part(twice('0 0 3 4 0 5 1*0.5 4*0.5 0'), twice(HOLLIN), 'recorder', 'lute'),
      part('5 2 3 0 1 4 4 0', '7:2 6:1 5:3 4:2 2:1 4:3 5:2 4:1 3:3 4:3 2:3 3:2 2:1 1:3 4:2 5:1 6:3 8:2 6:1 4:3 7:5 r:1', 'oboe', 'pizz'),
      part('0 0 3 4 0 5 1*0.5 4*0.5 0 5*2 1 4 0*2', `${HOLLIN} 7:3 5:3 2:6 3:3 1:3 1:3 4:3 0:6 0:5 r:1`, 'flute', 'harp', { counter: '2:6 2:6 0:6 -1:6 2:6 0:6 1:3 -3:3 2:6 0:6 5:6 5:6 4:6 2:6 2:5 r:1', counterLead: 'clarinet' }),
    ],
  }),
  // "The Turnpike": C Lydian, a road with traffic on it. A dotted horn call over spiccato, the strings in the minor, then
  // everyone on the road at once, and an oboe going on ahead.
  crownroad: piece('crownroad', {
    root: 48, mode: MODES.lydian, bpm: 76, prog: '0*2 1*2', pad: ['strings'], vowel: 'ah', arp: null, brightness: 0.6, rest: [14, 24], level: 0.95,
    parts: [
      part('0 1 0/2 4 5 1 4 0', '0:1.5 2:0.5 4:2 3:1.5 4:0.5 5:2 7:3 6:1 6:2 4:2 5:1.5 4:0.5 2:2 3:1.5 2:0.5 1:2 1:2 4:2 4:3 r:1', 'horn', 'pulse'),
      part('5 2 1 4 5 6 1*0.5 4*0.5 0', '7:2 9:1 7:1 6:3 4:1 5:2 8:1 5:1 6:4 7:2 9:2 8:3 6:1 5:1 3:1 4:1 6:1 7:4', 'strings', 'pizz', { counter: '2:4 2:4 1:4 1:2 -1:2 2:4 3:4 1:2 1:2 2:4', counterLead: 'cello' }),
      part('0 1 0 4 5 1 4 0', '7:1.5 9:0.5 11:2 10:1.5 11:0.5 12:2 11:3 9:1 8:2 6:2 9:1.5 8:0.5 7:2 8:1.5 7:0.5 5:2 6:2 8:2 7:4', 'strings', undefined, { tutti: true, dyn: 0.75 }),
      part('0 1 0*2', '4:3 2:1 3:3 1:1 0:7 r:1', 'oboe', 'pulse', { dyn: 0.7 }),
    ],
  }),
  // "Hagworm Wood": E Phrygian, a slow three with too much space in it. A cor anglais low down, one voice further off than
  // it ought to be, and a celesta that never finishes its line.
  brambledeep: piece('brambledeep', {
    root: 52, mode: MODES.phrygian, bpm: 66, meter: 3, prog: '0*2 1*2 0sus2*2', pad: ['choir', 'strings'], vowel: 'oo', arp: 'celesta', brightness: 0.3, rest: [18, 30], drone: true, level: 0.85,
    parts: [
      part('0 0 1 0 0 1 6 0 3 1 6 0sus2', '0:2 1:1 0:3 3:2 1:1 2:3 4:2 5:1 5:1 3:2 3:1 1:1 -1:1 0:3 5:2 3:1 5:1 1:2 -1:2 1:1 0:3', 'corang', 'sparse'),
      part('5 2 3 0 1 6 0 0', '7:3 6:2 4:1 5:3 4:3 3:2 5:1 3:2 1:1 2:3 0:3', 'voice', 'swell', { counter: '2:3 2:3 0:3 2:3 1:3 -1:3 0:3 0:3', counterLead: 'cello' }),
      part('0 1 6 0 1 0*2', '4:1 r:2 5:1 r:2 3:1 r:2 2:3 1:3 0:6', 'celesta', 'sparse', { dyn: 0.7 }),
    ],
  }),
  // "Fleet": A Dorian, six in a bar, the sea coming in over flat sand. Flute, then a cello, then the strings up on the
  // top of the swell with the horn under, and a fiddle on the shingle at the end.
  saltwind: piece('saltwind', {
    root: 45, mode: MODES.dorian, bpm: 138, meter: 6, prog: '0*2 3*2', pad: ['strings', 'choir'], vowel: 'ah', arp: 'harp', brightness: 0.5, rest: [14, 24], level: 0.9,
    parts: [
      part('0 3 0 6 2 3 6 0', '0:2 2:1 4:3 5:3 3:3 4:2 5:1 4:2 2:1 1:6 2:2 4:1 6:3 7:3 5:3 6:2 5:1 3:2 1:1 0:5 r:1', 'flute', 'swell'),
      part('2 6 0 3 2 3 4 0', '2:4 4:2 3:4 1:2 0:2 2:1 4:3 3:6 4:4 6:2 5:2 7:1 5:3 4:3 1:3 0:5 r:1', 'cello', 'harp'),
      part('0 3 2 6 0 3 6*0.5 4*0.5 0', '7:2 9:1 11:3 10:3 7:3 9:2 8:1 6:3 8:6 7:2 9:1 11:3 12:3 10:3 8:2 6:1 4:2 6:1 7:5 r:1', 'strings', 'swell', { counter: '2:6 3:6 4:6 3:6 4:6 5:3 3:3 1:3 1:3 2:6', counterLead: 'horn' }),
      part('0 3 0*2', '4:2 5:1 4:2 2:1 3:3 0:3 0:12', 'fiddle', 'harp', { dyn: 0.65 }),
    ],
  }),
  // "Raddle": D Phrygian, dry country. A cor anglais turning small ornaments over a drone, a horn on the far side of the
  // valley, and a voice at the end that might be the wind.
  redstone: piece('redstone', {
    root: 50, mode: MODES.phrygian, bpm: 54, prog: '0sus4*2 1*2', pad: ['strings'], vowel: 'oo', arp: 'harp', brightness: 0.35, rest: [20, 32], drone: true, level: 0.85,
    parts: [
      part('0sus4 0 1 0 6 5 1 0sus4', '0:3 1:0.5 0:0.5 0:3 r:1 1:2 3:1 1:1 2:1 1:0.5 2:0.5 0:2 3:3 1:1 2:1.5 1:0.5 0:2 1:2 3:1 1:1 0:4', 'corang', 'sparse'),
      part('0 3 6 0 5 6 1 0', '4:4 5:2 3:2 3:3 1:1 2:4 7:3 5:1 6:1 5:1 3:2 3:1 2:1 1:2 0:4', 'horn', 'drum', { dyn: 0.9 }),
      part('0 1 0*2', '4:1 5:0.5 4:0.5 2:2 3:1 5:1 1:2 0:7 r:1', 'voice', 'sparse', { dyn: 0.75 }),
    ],
  }),
  // "Scarth": E-flat Lydian, height and distance. One voice in wide steps, a horn in G minor, the whole orchestra on the
  // ridge, and a celesta like the first stars.
  starfall: piece('starfall', {
    root: 51, mode: MODES.lydian, bpm: 54, prog: '0add9*2 1*2', pad: ['choir', 'strings'], vowel: 'ah', arp: 'celesta', brightness: 0.7, rest: [16, 28], level: 0.9,
    parts: [
      part('0 1 0 4 5 1 4 0', '0:1 4:3 5:3 3:1 4:1 7:3 6:4 7:1 9:3 8:3 5:1 6:2 4:2 7:4', 'voice', 'swell'),
      part('2 5 1 4 2 5 1*0.5 4*0.5 0', '4:3 2:1 5:3 2:1 3:2 5:2 4:4 6:3 4:1 7:4 5:1 3:1 1:2 0:4', 'horn', 'harp', { counter: '6:4 7:4 8:4 8:4 9:4 9:4 8:2 8:2 7:4', counterLead: 'strings' }),
      part('0 1 0 4 5 1 4 0', '7:1 11:3 12:3 10:1 11:3 9:1 8:4 7:1 12:3 12:3 8:1 8:2 6:2 7:4', 'strings', undefined, { tutti: true, dyn: 0.75 }),
      part('0 1 0*2', '7:1 4:1 2:2 5:1 3:1 1:2 0:8', 'celesta', 'bells', { dyn: 0.7 }),
    ],
  }),
  // "Night": a nocturne in A-flat, a slow three at the piano. The clarinet has the middle, over the minor chords.
  night: piece('night', {
    root: 44, mode: MODES.ionian, bpm: 66, meter: 3, prog: '0*2 5*2', pad: ['strings'], vowel: 'oo', arp: 'harp', brightness: 0.25, rest: [20, 34], level: 0.58,
    parts: [
      part('0 5 3 4 2 5 1 4sus4 0 5 3 0/2 1 4 0 0', '4:2 2:1 7:2 5:1 5:2 3:1 4:3 6:2 4:1 5:1 4:1 2:1 3:2 1:1 1:3 4:2 2:1 7:2 9:1 10:2 7:1 9:2 7:1 8:1 7:1 5:1 6:2 4:1 7:3 7:2 r:1', 'celesta', 'piano'),
      part('5 2 3 0 1 5 4 0', '2:2 0:1 2:1 4:2 5:2 3:1 2:3 1:1 3:1 5:1 7:3 6:1 4:1 1:1 0:3', 'clarinet', 'harp', { counter: '0:3 -1:3 0:3 0:3 1:3 0:3 -1:3 2:3', counterLead: 'cello' }),
      part('0 5 3 0*2', '4:2 2:1 7:2 5:1 3:3 0:6', 'piano', 'sparse', { dyn: 0.75 }),
    ],
  }),
  // "Ansbury": F major, a city that thinks well of itself. An oboe over spiccato, turned like something for the Charter's
  // chapel, the horns in C, then the bells-and-banners version.
  ansbury: piece('ansbury', {
    root: 53, mode: MODES.ionian, bpm: 84, prog: '0*2 3*2', pad: ['strings', 'choir'], vowel: 'ah', arp: 'harp', brightness: 0.6, rest: [12, 20], level: 0.9,
    parts: [
      part('0 4 5 3 1 0/2 3*0.5 4*0.5 0', '4:1 2:0.5 3:0.5 4:1 7:1 6:1.5 5:0.5 4:2 5:1 7:1 9:1.5 7:0.5 5:3 3:1 3:1 1:0.5 2:0.5 3:1 5:1 4:1.5 3:0.5 2:2 3:1 5:1 4:1 1:1 0:3 r:1', 'oboe', 'pulse'),
      part('0 3 4 0 5 2 1*0.5 4*0.5 0', '0:2 2:1 4:1 5:3 3:1 4:1 6:1 8:2 7:4 7:1.5 6:0.5 5:2 6:1.5 5:0.5 4:2 5:1 3:1 1:1 4:1 0:3 r:1', 'horn', 'pizz', { key: 7, counter: '2:4 3:4 1:4 2:4 2:4 4:4 3:2 1:2 2:4', counterLead: 'cello' }),
      part('0 3 4 5 3 0/2 1*0.5 4*0.5 0', '7:2 9:1 11:1 10:3 7:1 8:1 9:1 11:2 9:4 10:1.5 9:0.5 7:2 9:1.5 8:0.5 7:2 8:1 5:1 6:1 8:1 7:4', 'strings', undefined, { tutti: true, dyn: 0.75 }),
      part('0 4 5 3*0.5 4*0.5 0', '4:1 2:0.5 3:0.5 4:1 7:1 6:1.5 5:0.5 4:2 5:1 2:1 0:2 3:1 5:1 1:2 0:4', 'clarinet', 'lute', { dyn: 0.75 }),
    ],
  }),
  // "Gullmouth Quay": a jig in D Dorian. The squeezebox has it, a fiddle takes the high strain, then they go at it together.
  harbour: piece('harbour', {
    root: 50, mode: MODES.dorian, bpm: 276, meter: 6, prog: '0*2 3*2 0*2', pad: ['strings'], vowel: 'ah', arp: 'harp', brightness: 0.5, rest: [12, 20], level: 0.85,
    parts: [
      part(twice('0 0 6 3 0 2 6 0'), twice(HARBOUR), 'accordion', 'dance'),
      part(twice('0 6 3 0 0 6 4 0'), twice('7:3 4:2 7:1 6:2 5:1 3:3 5:2 7:1 5:2 3:1 4:5 r:1 7:2 8:1 9:3 8:2 6:1 3:3 4:1 5:1 6:1 4:2 1:1 0:5 r:1'), 'fiddle', 'lute'),
      part(twice('0 0 6 3 0 2 6 0'), twice(HARBOUR), 'fiddle', 'dance', { counter: twice('2:6 2:3 0:3 1:6 3:3 r:3 2:6 2:3 4:3 1:3 -1:3 2:6'), counterLead: 'accordion' }),
    ],
  }),
  // "The Works": A minor, a shift's worth of it. A cello on a figure like a beam engine, drum and spiccato under it, and
  // the horns over the top when the furnace doors open.
  works: piece('works', {
    root: 45, mode: MODES.aeolian, bpm: 66, prog: '0*2 5*2', pad: ['strings'], vowel: 'oo', arp: null, brightness: 0.35, rest: [18, 28], drone: true, level: 0.9,
    parts: [
      part('0 5 3 4maj 0 5 3*0.5 4maj*0.5 0', '0:1.5 0:0.5 2:2 2:1.5 0:0.5 -2:2 0:1 3:1 5:2 4:3 -1#:1 0:1.5 0:0.5 4:2 5:1.5 4:0.5 2:2 3:1 0:1 1:1 -1#:1 0:3 r:1', 'cello', 'march'),
      part('2 6 5 4maj 2 6 5*0.5 4maj*0.5 0', '4:3 2:1 3:3 1:1 2:2 0:2 1:2 4:2 6:3 4:1 8:2 6:2 7:1 5:1 6#:2 7:4', 'horn', 'march', { counter: '2:4 1:4 0:4 -1#:4 4:4 3:4 2:2 1:2 0:4', counterLead: 'strings' }),
      part('0 5 0*2', '0:1.5 0:0.5 2:2 2:2 0:2 0:7 r:1', 'cello', 'sparse', { dyn: 0.75 }),
    ],
  }),
  // "Hearthside": a waltz in C with its boots off. Clarinet and lute, a cello telling the middle of the story, and the
  // clarinet's tune on the harp to finish.
  hearth: piece('hearth', {
    root: 48, mode: MODES.ionian, bpm: 104, meter: 3, prog: '0*2 3*2 0*2', pad: ['strings'], vowel: 'ah', arp: 'harp', brightness: 0.4, rest: [16, 26], level: 0.85,
    parts: [
      part('0 0 3 0 5 1 4 4 0 0 3 0 1 4 0 0', HEARTH, 'clarinet', 'lute'),
      part('5 2 3 0 1 5 4 0', '0:2 2:1 4:3 3:2 0:1 2:3 1:2 3:1 2:2 0:1 -1:2 1:1 0:3', 'cello', 'harp'),
      part('0 0 3 0 5 1 4 4 0 0 3 0 1 4 0 0', HEARTH, 'harp', 'pizz', { counter: '0:3 2:3 3:3 0:3 0:3 1:3 -1:3 -1:3 2:3 2:3 3:3 2:3 1:3 1:3 2:3 2:2 r:1', counterLead: 'clarinet' }),
    ],
  }),
  // "The Glass Kirk": a hymn in B, the choir in four parts, a single voice for the second verse, and the light coming
  // through on the celesta for the third.
  kirk: piece('kirk', {
    root: 47, mode: MODES.ionian, bpm: 50, prog: '0add9*2 3*2', pad: ['choir'], vowel: 'oo', arp: 'celesta', brightness: 0.55, rest: [14, 24], level: 0.9,
    parts: [
      part('0 3 0/2 4 5 3 1*0.5 4*0.5 0', HYMN, 'choir', 'pad'),
      part('5 2 3 4sus4*0.5 4*0.5 0 3 0/4*0.5 4*0.5 0', '7:3 5:1 6:3 4:1 5:2 7:2 7:2 6:2 7:2 9:2 10:3 7:1 9:2 8:2 7:4', 'voice', 'pad'),
      part('0 3 0/2 4 5 3 1*0.5 4*0.5 0*2', `${HYMN} 0:4`, 'choir', 'pad', { counter: '7:1 9:1 11:2 10:1 9:1 7:2 9:1 7:1 4:2 6:1 8:1 11:2 9:1 7:1 5:2 7:1 10:1 12:2 8:2 6:2 7:8', counterLead: 'celesta' }),
    ],
  }),
  // "Last Orders": a reel in F Mixolydian. Fiddle, then the squeezebox in the high strain, then the dulcimer has a turn and
  // the fiddle won't let it have the room to itself.
  inn: piece('inn', {
    root: 53, mode: MODES.mixolydian, bpm: 112, prog: '0*2 6*2 0*2', pad: ['strings'], vowel: 'ah', arp: 'harp', brightness: 0.45, rest: [10, 16], level: 0.95,
    parts: [
      part(twice('0 0 6 3 0 3 6 0'), twice(REEL), 'fiddle', 'dance'),
      part('0 6 3 0 0 6 4 0', REEL_B, 'accordion', 'dance'),
      part('0 0 6 3 0 3 6 0', REEL, 'dulcimer', 'pizz'),
      part('0 6 3 0 0 6 4 0', REEL_B, 'dulcimer', 'dance', { counter: '2:2 4:2 3:2 1:2 3:2 5:2 4:3 r:1 2:2 4:2 3:2 1:2 1:2 -1:2 0:3 r:1', counterLead: 'fiddle' }),
    ],
  }),
  // "The Green": a proper jig in G, for a festival. Recorder, then a fiddle up the top, then everybody.
  festival: piece('festival', {
    root: 55, mode: MODES.ionian, bpm: 336, meter: 6, prog: '0*2 4*2', pad: ['strings'], vowel: 'ah', arp: 'harp', brightness: 0.6, rest: [4, 8], level: 0.95,
    parts: [
      part(twice('0 0 3 4 0 5 1*0.5 4*0.5 0'), twice(JIG), 'recorder', 'dance'),
      part(twice('0 4 3 0 5 1 4 0'), twice('7:2 9:1 9:1 8:1 7:1 8:2 6:1 4:3 7:1 5:1 7:1 10:2 7:1 9:3 7:3 9:1 8:1 7:1 7:2 5:1 8:1 7:1 5:1 5:2 3:1 4:1 5:1 6:1 8:2 6:1 7:4 r:2'), 'fiddle', 'dance'),
      part(twice('0 0 3 4 0 5 1*0.5 4*0.5 0'), twice(JIG), 'accordion', 'dance', { counter: twice('2:6 2:3 0:3 3:6 1:3 -1:3 2:6 2:3 0:3 1:3 1:3 2:4 r:2'), counterLead: 'fiddle' }),
      part('0 4 3 0 5 1 4 0', '7:2 9:1 9:1 8:1 7:1 8:2 6:1 4:3 7:1 5:1 7:1 10:2 7:1 9:3 7:3 9:1 8:1 7:1 7:2 5:1 8:1 7:1 5:1 5:2 3:1 4:1 5:1 6:1 8:2 6:1 7:4 r:2', 'recorder', 'pulse', { counter: '4:6 4:6 5:6 4:6 5:6 3:6 4:6 4:4 r:2', counterLead: 'dulcimer' }),
    ],
  }),
  // "Rime": the Sickle. B minor, ice. A celesta letting broken chords fall, one voice over the strings, then both, a cello under.
  rime: piece('rime', {
    root: 47, mode: MODES.aeolian, bpm: 60, meter: 3, prog: '0sus2*2 5*2', pad: ['strings', 'choir'], vowel: 'oo', arp: 'celesta', brightness: 0.55, rest: [10, 18], drone: true, level: 0.85,
    parts: [
      part('0 5 2 6 0 5 3 4', ICICLES, 'celesta', 'sparse'),
      part('0 5 3 0 2 6 5 4 0sus2*2', '4:3 5:2 7:1 7:2 5:1 4:3 4:2 6:1 8:3 7:1 5:1 2:1 1:3 0:5 r:1', 'voice', 'swell'),
      part('0 5 2 6 0 5 3 4 0sus2*2', `${ICICLES} 7:6`, 'glock', 'bells', { counter: '2:3 0:3 -1:3 -1:3 2:3 0:3 3:3 1:3 0:6', counterLead: 'cello' }),
    ],
  }),
  // "For Those Who Didn't Come Home": D minor, for the story's hard moments. A cello over a bass that goes down a step at a time; a cor anglais that
  // nearly gets away from it; the strings with the cello under them, going down again; and one voice.
  lament: piece('lament', {
    root: 50, mode: MODES.aeolian, bpm: 52, prog: '0*2 5*2', pad: ['strings'], vowel: 'oo', arp: null, brightness: 0.35, rest: [24, 38], level: 0.95,
    parts: [
      part('0 6 5 4maj 0 6 5*0.5 4maj*0.5 0', '4:3 2:1 3:3 1:1 2:3 0:1 1:2 -1#:2 2:1 4:1 7:2 6:3 3:1 5:1 2:1 1:2 0:4', 'cello', 'pad', { dyn: 0.9 }),
      part('3 0 5 2 3 0/2 4sus4*0.5 4maj*0.5 5', '5:3 3:1 4:4 2:2 5:2 4:4 7:3 5:1 4:2 2:2 0:2 -1#:2 0:4', 'corang', 'pad'),
      part('0 6 5 4maj 0 6 5*0.5 4maj*0.5 0', '11:3 9:1 10:3 8:1 9:3 7:1 8:2 6#:2 9:1 11:1 14:2 13:3 10:1 12:1 9:1 8:2 7:4', 'strings', 'pad', { counter: '0:4 -1:4 -2:4 -3:4 0:4 -1:4 -2:2 -3:2 0:4', counterLead: 'cello' }),
      part('3 0 4sus4 0*2', '5:2 3:2 4:4 1:2 0:2 0:8', 'voice', 'pad', { dyn: 0.75 }),
    ],
  }),
  // "Caps and Gills": Inkholm. E-flat Lydian, scholars disagreeing politely. A little invention: the clarinet has the subject, the
  // glockenspiel worries at it in the minor, and the dulcimer has it back with the clarinet arguing underneath.
  inkholm: piece('inkholm', {
    root: 51, mode: MODES.lydian, bpm: 92, prog: '0*2 1*2', pad: ['strings'], vowel: 'ah', arp: 'celesta', brightness: 0.45, rest: [12, 20], level: 1.05,
    parts: [
      part('0 1 4 0 5 1 4 0', INVENTION, 'clarinet', 'pizz'),
      part('2 5 1 4 2 5 1*0.5 4*0.5 0', '4:1 2:0.5 4:0.5 6:2 5:1 2:0.5 5:0.5 7:2 8:1 5:0.5 3:0.5 5:2 4:3 r:1 6:1 4:0.5 6:0.5 9:2 9:0.5 8:0.5 7:1 5:2 5:1 3:1 1:1 4:1 0:3 r:1', 'glock', 'pizz', { counter: '2:2 4:2 2:2 0:2 1:2 3:2 1:3 r:1 2:2 4:2 2:2 0:2 1:2 -1:2 0:3 r:1', counterLead: 'oboe' }),
      part('0 1 4 0 5 1 4 0', INVENTION, 'dulcimer', 'pulse', { counter: '2:2 0:2 1:2 3:2 4:2 1:2 0:0.5 2:0.5 4:1 2:2 2:2 0:2 1:2 3:2 4:2 1:2 2:2 0:2', counterLead: 'clarinet' }),
    ],
  }),
  // "Ambry Galliard": G Dorian, in three, hop on the fourth step. Recorder and lute, the fiddle's strain, the lute alone for
  // the couples who can really dance it, and the whole band.
  ambry: piece('ambry', {
    root: 55, mode: MODES.dorian, bpm: 152, meter: 3, prog: '0*2 6*2 0*2', pad: ['strings'], vowel: 'ah', arp: 'harp', brightness: 0.55, rest: [6, 10], level: 0.8,
    parts: [
      part(twice('0 0 6 6 2 3 4maj 0'), twice(GALLIARD), 'recorder', 'dance'),
      part(twice('2 6 0 3 0 6 4maj 0'), twice(GALLIARD_B), 'fiddle', 'dance'),
      part('0 0 6 6 2 3 4maj 0 2 6 0 3 0 6 4maj 0', `${GALLIARD} ${GALLIARD_B}`, 'lute', 'pizz'),
      part(twice('0 0 6 6 2 3 4maj 0'), twice(GALLIARD), 'dulcimer', 'pulse', { counter: twice('2:3 2:3 3:3 1:3 4:3 3:3 1:3 0:3'), counterLead: 'recorder' }),
      part(twice('2 6 0 3 0 6 4maj 0'), twice(GALLIARD_B), 'recorder', 'dance', { counter: twice('4:3 3:3 4:3 3:3 2:3 1:3 1:3 0:3'), counterLead: 'fiddle' }),
    ],
  }),
};
