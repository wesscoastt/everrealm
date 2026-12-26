import type { Tune, Voice } from './tunes';

// Emotes: the shared list behind /wave and the rest, and the emote wheel (ui/emoteWheel.ts). `secs` is how long a
// one-shot plays; loops (dance, sit, kneel, sleep...) hold until you move. What each looks like is in
// entities/humanoid.ts and entities/emotePoses.ts, and server/server.mjs keeps the list of the ones it passes on.

export type EmoteAnim = 'wave' | 'bow' | 'cheer' | 'dance' | 'sit' | 'clap' | 'point' | 'kneel' | 'laugh' | 'salute' | 'shrug' | 'sleep'
  | 'jig' | 'hornpipe' | 'clockwork' | 'twirl' | 'stamp' | 'sway' | 'cockerel' | 'think' | 'flex' | 'facepalm' | 'weep' | 'beckon';
export type EmoteGroup = 'say' | 'dance' | 'rest';

export interface EmoteDef {
  id: EmoteAnim;
  name: string;
  group: EmoteGroup;
  /** What chat says: "<name> waves." */
  text: string;
  /** Seconds it plays for; 0 loops until you move. */
  secs: number;
  icon: string;
}

export const EMOTES: EmoteDef[] = [
  { id: 'wave', name: 'Wave', group: 'say', text: 'waves.', secs: 2.2, icon: '👋' },
  { id: 'bow', name: 'Bow', group: 'say', text: 'bows.', secs: 2, icon: '🙇' },
  { id: 'salute', name: 'Salute', group: 'say', text: 'salutes.', secs: 2, icon: '🫡' },
  { id: 'beckon', name: 'Come on', group: 'say', text: 'waves everyone over.', secs: 2.4, icon: '🫴' },
  { id: 'cheer', name: 'Cheer', group: 'say', text: 'cheers!', secs: 2.4, icon: '🙌' },
  { id: 'clap', name: 'Clap', group: 'say', text: 'claps.', secs: 2.4, icon: '👏' },
  { id: 'point', name: 'Point', group: 'say', text: 'points.', secs: 2, icon: '👉' },
  { id: 'shrug', name: 'Shrug', group: 'say', text: 'shrugs.', secs: 1.8, icon: '🤷' },
  { id: 'dance', name: 'Dance', group: 'dance', text: 'dances.', secs: 0, icon: '💃' },
  { id: 'jig', name: 'Jig', group: 'dance', text: 'dances a jig.', secs: 0, icon: '🎻' },
  { id: 'hornpipe', name: 'Hornpipe', group: 'dance', text: 'dances the hornpipe.', secs: 0, icon: '⚓' },
  { id: 'clockwork', name: 'Clockwork', group: 'dance', text: 'goes all clockwork.', secs: 0, icon: '⚙️' },
  { id: 'twirl', name: 'Twirl', group: 'dance', text: 'twirls.', secs: 0, icon: '🌀' },
  { id: 'stamp', name: 'Stamp', group: 'dance', text: 'stamps out a dance.', secs: 0, icon: '🥁' },
  { id: 'sway', name: 'Sway', group: 'dance', text: 'sways to the music.', secs: 0, icon: '🌾' },
  { id: 'cockerel', name: 'Cockerel', group: 'dance', text: 'struts about like a cockerel.', secs: 0, icon: '🐓' },
  { id: 'sit', name: 'Sit', group: 'rest', text: 'sits down.', secs: 0, icon: '🪑' },
  { id: 'kneel', name: 'Kneel', group: 'rest', text: 'kneels.', secs: 0, icon: '🧎' },
  { id: 'sleep', name: 'Sleep', group: 'rest', text: 'lies down for a nap.', secs: 0, icon: '💤' },
  { id: 'think', name: 'Think', group: 'rest', text: 'thinks about it.', secs: 3.4, icon: '🤔' },
  { id: 'laugh', name: 'Laugh', group: 'rest', text: 'laughs.', secs: 2.2, icon: '😄' },
  { id: 'flex', name: 'Show off', group: 'rest', text: 'shows off.', secs: 3, icon: '💪' },
  { id: 'facepalm', name: 'Despair', group: 'rest', text: 'can’t look.', secs: 2.6, icon: '🤦' },
  { id: 'weep', name: 'Weep', group: 'rest', text: 'weeps.', secs: 3.2, icon: '😢' },
];

export const emoteById = (id: string): EmoteDef | undefined => EMOTES.find((e) => e.id === id);

/** The wheel's own eight, till you choose others (the 'wheel' flag). */
export const WHEEL_START: EmoteAnim[] = ['wave', 'cheer', 'jig', 'hornpipe', 'clockwork', 'cockerel', 'sit', 'laugh'];

// ---------------------------------------------------------------- What the dances sound like
// Each dance is one player in the same band: eight bars in D at the same pace, on the realm's clock, so anybody's dance
// goes with anybody else's, and every new dancer brings an instrument in. game/DanceBand.ts plays them.

const ionian = [0, 2, 4, 5, 7, 9, 11];
/** Seconds to a beat, and beats to the whole tune. */
export const DANCE_BEAT = 0.5, DANCE_BEATS = 32;
const tune = (id: string, root: number, lead: string): Tune => ({ id, name: id, from: '', desc: '', bpm: 60 / DANCE_BEAT, root, mode: ionian, parts: { lead, drum: lead } });
const bars = (s: string, n: number): string => Array.from({ length: n }, () => s).join(' ');

export const DANCE_TUNES: Partial<Record<EmoteAnim, { voice: Voice; part: 'lead' | 'drum'; tune: Tune; vol: number }>> = {
  dance: { voice: 'lute', part: 'lead', vol: 0.8, tune: tune('dance', 50, [0, 3, 0, 4, 5, 3, 4, 0].map((r) => `${r}:1 ${r + 4}:0.5 ${r + 7}:0.5 ${r + 2}:1 ${r + 7}:0.5 ${r + 4}:0.5`).join(' ')) },
  jig: { voice: 'fiddle', part: 'lead', vol: 0.62, tune: tune('jig', 62, '4:0.5 2:0.5 4:0.5 5:0.5 4:1 2:1 5:0.5 3:0.5 5:0.5 7:0.5 5:1 3:1 4:0.5 2:0.5 0:0.5 2:0.5 4:1 7:1 6:0.5 5:0.5 4:0.5 1:0.5 4:2 7:0.5 5:0.5 7:0.5 9:0.5 7:1 5:1 5:0.5 3:0.5 5:0.5 7:0.5 5:1 7:1 6:0.5 8:0.5 6:0.5 5:0.5 4:1 1:1 2:0.5 1:0.5 0:1 0:2') },
  hornpipe: { voice: 'whistle', part: 'lead', vol: 0.55, tune: tune('hornpipe', 62, '0:0.75 1:0.25 2:0.75 4:0.25 7:1 4:1 3:0.75 4:0.25 5:0.75 7:0.25 5:1 3:1 2:0.75 4:0.25 7:0.75 4:0.25 2:1 0:1 1:0.75 2:0.25 4:0.75 1:0.25 -1:2 5:0.75 4:0.25 5:0.75 7:0.25 9:1 7:1 5:0.75 7:0.25 5:0.75 3:0.25 5:2 4:0.75 6:0.25 8:0.75 6:0.25 4:1 1:1 0:1 4:1 0:2') },
  clockwork: { voice: 'harp', part: 'lead', vol: 0.75, tune: tune('clockwork', 74, [0, 3, 0, 4, 5, 3, 4, 0].map((r) => `${r}:0.5 ${r}:0.25 ${r}:0.25 ${r + 2}:0.5 r:0.5 ${r + 4}:0.5 ${r + 2}:0.5 ${r}:0.5 r:0.5`).join(' ')) },
  twirl: { voice: 'bone', part: 'lead', vol: 0.6, tune: tune('twirl', 62, '4:3 5:1 7:4 4:3 2:1 1:4 2:3 4:1 5:4 4:2 6:2 7:4') },
  stamp: { voice: 'drum', part: 'drum', vol: 0.9, tune: tune('stamp', 62, bars('x:1 o:0.5 o:0.5 x:1 o:0.5 x:0.5', 8)) },
  sway: { voice: 'gurdy', part: 'lead', vol: 0.4, tune: tune('sway', 50, '4:4 5:4 4:4 1:4 2:4 5:4 4:4 4:4') },
  cockerel: { voice: 'pipes', part: 'lead', vol: 0.42, tune: tune('cockerel', 62, '4:0.5 4:0.5 7:1 4:0.5 4:0.5 2:1 5:0.5 5:0.5 7:1 5:0.5 5:0.5 3:1 4:0.5 4:0.5 7:1 4:0.5 2:0.5 0:1 1:0.5 1:0.5 4:1 1:2 5:0.5 5:0.5 9:1 7:0.5 5:0.5 7:1 5:0.5 5:0.5 7:1 5:0.5 5:0.5 3:1 4:0.5 4:0.5 8:1 6:0.5 4:0.5 1:1 2:0.5 1:0.5 0:1 0:2') },
};
