import type { Breed } from '../entities/creatures';
import type { Parts } from './Foley';

// What you ride has its own voice (owner 2026-12-25: "my griffin neighed like a horse"; every mount did). Three sounds
// each: `call` when it comes, is named, is stolen or goes down; `rest` when it stops, settles or is seen to; and `step`,
// a pair of its feet. Made from the recordings there are, played slower or quicker, with a live layer over them.

export type MountSound = 'call' | 'rest' | 'step';

/** How much the live layers are brought up or down, to sit as loud as a horse does (measured against its neigh, snort and hoofbeat). */
const LIVE: Partial<Record<Breed, [call: number, rest: number, step: number]>> = {
  griffin: [1.9, 4.4, 1.2], gull: [2.2, 4.5, 5], flamingo: [2.8, 5.5, 5], cat: [1.6, 3.6, 1.6], sabre: [1, 3, 1], drake: [1, 3, 0.9], wyrm: [0.75, 2.4, 0.27],
  wyvern: [2.6, 3, 1.4], seadrake: [0.65, 4.2, 0.26], turtle: [2.6, 5.5, 0.27], strider: [1.6, 13, 0.9], elk: [2, 1, 1], kelpie: [1.4, 1, 1],
};
const lift = (p: Parts, k: number): Parts => (k === 1 ? p : {
  ...p, tone: (f, t, d, pk, w, s) => p.tone(f, t, d, pk * k, w, s), burst: (f, q, d, pk, t, w, s) => p.burst(f, q, d, pk * k, t, w, s), cry: (a, b, d, pk, fm, w, ro, wo) => p.cry(a, b, d, pk * k, fm, w, ro, wo),
});

const R = Math.random;
const near = (x: number, by = 0.08) => x * (1 - by + R() * by * 2);

/** A throat a recording gives, at another size; made live until the recording's come. */
function growl(p: Parts, v: number, rate: number): void {
  if (!p.rec('growl', v, near(rate, 0.05))) p.cry(105 * rate, 70 * rate, 0.9 / rate, 0.2 * v, [380 * rate, 900 * rate], 0, 0.7, 27);
}
/** Air let out through a big nose, or between teeth. */
function breath(p: Parts, v: number, f: number, dur: number, when = 0): void {
  p.burst(f, 0.7, dur, 0.24 * v, 'bandpass', when, f * 0.45);
}
/** Wings shaken out and folded: a run of soft feathery strokes. */
function ruffle(p: Parts, v: number, when = 0, n = 5): void {
  for (let i = 0; i < n; i++) p.burst(near(1500, 0.2), 0.8, 0.07, 0.15 * v * (1 - i / (n + 2)), 'bandpass', when + i * 0.062, 700);
}
/** A held cry: one breath after another, each run into the next, following a line of pitches; they rub together, which is the rasp. */
function held(p: Parts, v: number, line: number[], dur: number, mouth: [number, number], when = 0, rough = 0.25, wob = 0): void {
  const n = line.length - 1, each = dur / n;
  for (let i = 0; i < n; i++) {
    const mid = (line[i] + line[i + 1]) / 2, k = i === 0 ? 0.75 : i === n - 1 ? 0.6 : 1;
    p.cry(near(line[i], 0.012), line[i + 1], each * 3.4, v * k, [mid * mouth[0], mid * mouth[1]], when + i * each, rough, wob);
  }
}
/** An eagle's scream: up quick, held, and falling away hoarse at the end. */
function scream(p: Parts, v: number, f: number, dur: number, when = 0): void {
  held(p, 0.13 * v, [f * 0.8, f, f * 1.02, f * 0.98, f * 0.93, f * 0.86, f * 0.76, f * 0.62], dur, [1.05, 1.9], when, 0.4, 27);
}

function call(b: Breed | undefined, v: number, p: Parts): void {
  switch (b) {
    // An eagle before and a lion behind: the scream, a shorter one after it, and the lion under both
    case 'griffin': { const f = near(2050); scream(p, v, f, 0.85); scream(p, v * 0.7, f * 0.93, 0.45, 1.15); growl(p, v * 0.09, 0.82); return; }
    // A gull the size of a horse: the long call, each a little lower
    case 'gull': { const f = near(920), n = 4; for (let i = 0; i < n; i++) held(p, 0.2 * v, [f * 0.85, f * (1.08 - i * 0.04), f * 0.95, f * 0.68], 0.28, [1.4, 2.7], i * 0.42, 0.25); return; }
    // Two honks through a long neck
    case 'flamingo': for (const [at, k] of [[0, 1], [0.3, 0.8]] as const) p.cry(near(310), 235, 0.2, 0.34 * v * k, [720, 1650], at, 0.35, 38); return;
    // A great cat's yowl, and one with more tooth to it
    case 'cat': if (!p.rec('meow', v * 1.4, near(0.55, 0.05))) p.cry(260, 170, 0.9, 0.26 * v, [620, 1500], 0, 0.3, 9); growl(p, v * 0.4, 1.1); return;
    case 'sabre': growl(p, v, 0.85); p.cry(near(185), 95, 0.85, 0.26 * v, [520, 1250], 0.08, 0.7, 24); return;
    // Scales: a roar with a hiss at the end of it. The grave-wyrm's comes up from lower down, the wyvern's is a shriek
    case 'drake': growl(p, v, 0.7); p.cry(near(150), 82, 1.0, 0.26 * v, [430, 1050], 0.05, 0.8, 19); p.burst(3800, 0.7, 0.5, 0.09 * v, 'bandpass', 0.95, 2200); return;
    case 'wyrm': growl(p, v, 0.5); p.cry(near(88), 52, 1.5, 0.32 * v, [260, 640], 0.05, 0.8, 11); p.burst(1500, 0.6, 0.8, 0.09 * v, 'bandpass', 1.1, 500); return;
    case 'wyvern': { const f = near(660); held(p, 0.15 * v, [f * 0.7, f, f * 1.08, f * 0.95, f * 0.75, f * 0.5], 0.9, [1.7, 3.4], 0, 0.6, 33); } growl(p, v * 0.1, 0.85); return;
    // The sea drake booms, like something heard through a hull
    case 'seadrake': p.tone(near(150), 'sine', 0.9, 0.3 * v, 0, 92); p.cry(near(165), 92, 1.0, 0.24 * v, [340, 820], 0.04, 0.4, 7); p.burst(900, 0.7, 0.45, 0.12 * v, 'lowpass', 0.85, 300); return;
    // A turtle has no voice to speak of: a long breath, and a groan in the shell
    case 'turtle': breath(p, v * 1.2, 1300, 0.9); p.cry(near(98), 66, 0.9, 0.22 * v, [240, 560], 0.5, 0.3, 6); return;
    // An ox, slower for the stone on it
    case 'slabback': if (!p.rec('moo', v, near(0.72, 0.04))) p.cry(112, 84, 1.4, 0.3 * v, [330, 760], 0, 0.2, 5); return;
    // Clockwork: the spring taken up a tooth at a time, and a pipe blown clear
    case 'strider': {
      for (let i = 0; i < 9; i++) { p.burst(2600 + i * 130, 7, 0.016, 0.22 * v, 'bandpass', i * 0.05); p.tone(700 + i * 45, 'triangle', 0.03, 0.05 * v, i * 0.05); }
      p.tone(near(784, 0.02), 'triangle', 0.4, 0.13 * v, 0.52); p.tone(near(988, 0.02), 'triangle', 0.4, 0.1 * v, 0.52); p.burst(4200, 0.6, 0.45, 0.12 * v, 'highpass', 0.54, 2600); return;
    }
    // A stag's bugle: a groan that breaks upward and whistles
    case 'elk': p.cry(near(210), 430, 0.35, 0.22 * v, [600, 1400], 0, 0.3); held(p, 0.11 * v, [620, 840, 1040, 1140, 1180, 1150, 980], 1.05, [1.1, 2.1], 0.25, 0.12); p.tone(1160, 'sine', 1.1, 0.07 * v, 0.6, 1240); p.cry(190, 130, 0.35, 0.2 * v, [500, 1100], 1.45, 0.4, 20); return;
    case 'ram': if (!p.rec('baa', v, near(0.76, 0.04))) p.cry(230, 200, 0.8, 0.28 * v, [560, 1500], 0, 0.2, 13); return;
    // A horse, and the river it came out of
    case 'kelpie': neigh(p, v, 0.8); for (let i = 0; i < 6; i++) p.tone(near(420, 0.3), 'sine', 0.07, 0.07 * v, 0.15 + i * 0.13, 900); p.burst(800, 0.7, 0.7, 0.1 * v, 'lowpass', 0.3, 300); return;
    case 'shire': neigh(p, v, 0.86); return;
    case 'pack': neigh(p, v, 1.14); return;
    default: neigh(p, v, 1);
  }
}
function neigh(p: Parts, v: number, rate: number): void {
  if (!p.rec('neigh', v, rate)) { p.cry(760 * rate, 520 * rate, 0.9 / rate, 0.1 * v, [950 * rate, 2400 * rate], 0, 0.25, 9); p.burst(700, 0.8, 0.2, 0.12 * v, 'bandpass', 0.9, 350); }
}
function snort(p: Parts, v: number, rate: number): void {
  if (!p.rec('snort', v, rate)) { breath(p, v, 700 * rate, 0.25); breath(p, v * 0.6, 500 * rate, 0.15, 0.3); }
}

function rest(b: Breed | undefined, v: number, p: Parts): void {
  switch (b) {
    // The beak clacked twice, a low chirrup, and the feathers settled
    case 'griffin': for (const at of [0, 0.11]) { p.burst(2100, 5, 0.022, 0.34 * v, 'bandpass', at); p.tone(near(620), 'triangle', 0.03, 0.12 * v, at, 380); } p.cry(near(900), 1250, 0.14, 0.12 * v, [1400, 2700], 0.24, 0.15, 40); ruffle(p, v * 1.3, 0.4); return;
    case 'gull': p.cry(near(620), 480, 0.12, 0.2 * v, [1100, 2200], 0, 0.25); p.cry(near(600), 450, 0.12, 0.18 * v, [1100, 2200], 0.17, 0.25); ruffle(p, v * 1.2, 0.34); return;
    case 'flamingo': p.cry(near(260), 215, 0.12, 0.24 * v, [650, 1500], 0, 0.3, 30); ruffle(p, v, 0.18, 4); return;
    // A purr too big for a house
    case 'cat': case 'sabre': { const f = b === 'cat' ? 150 : 105; for (let i = 0; i < 16; i++) p.burst(f, 2.5, 0.05, (i % 8 < 4 ? 0.5 : 0.36) * v, 'lowpass', i * 0.055); return; }
    case 'drake': case 'wyvern': breath(p, v * 1.3, 2600, 0.55); growl(p, v * 0.35, b === 'drake' ? 0.75 : 1); return;
    case 'wyrm': breath(p, v * 1.4, 1100, 0.9); growl(p, v * 0.35, 0.5); return;
    case 'seadrake': breath(p, v * 1.5, 1700, 0.4); for (let i = 0; i < 5; i++) p.tone(near(380, 0.3), 'sine', 0.06, 0.09 * v, 0.3 + i * 0.09, 760); return;
    case 'turtle': breath(p, v * 1.2, 900, 0.8); return;
    case 'slabback': snort(p, v, 0.68); for (let i = 0; i < 3; i++) p.burst(near(620, 0.2), 1.6, 0.07, 0.16 * v, 'bandpass', 0.35 + i * 0.09, 300); return;
    case 'strider': for (let i = 0; i < 6; i++) p.burst(3000 - i * 220, 7, 0.016, 0.24 * v * (1 - i / 9), 'bandpass', i * i * 0.022); p.burst(3600, 0.6, 0.5, 0.1 * v, 'highpass', 0.12, 1800); return;
    case 'elk': snort(p, v, 1.12); return;
    case 'ram': snort(p, v, 1.3); return;
    case 'shire': snort(p, v, 0.85); return;
    case 'pack': snort(p, v, 1.15); return;
    default: snort(p, v, 1);
  }
}

/** Two of its feet, a beat apart. Hooves (and anything not named here) are the horse's own: false. */
function step(b: Breed | undefined, v: number, p: Parts): boolean {
  switch (b) {
    // Talons before, pads behind
    case 'griffin': case 'wyvern': case 'drake': {
      const k = b === 'drake' ? 1.35 : 1;
      p.burst(3100 * near(1), 3, 0.014, 0.22 * v, 'bandpass'); p.burst(2600 * near(1), 3, 0.012, 0.16 * v, 'bandpass', 0.018); p.burst(360, 0.9, 0.06, 0.4 * v * k, 'lowpass', 0, 160);
      p.burst(260, 0.8, 0.08, 0.42 * v * k, 'lowpass', 0.12, 110); return true;
    }
    case 'cat': case 'sabre': for (const at of [0, 0.12]) p.burst(near(300), 0.8, 0.07, 0.42 * v, 'lowpass', at, 120); return true;
    // Webbed feet, slapping
    case 'gull': case 'flamingo': for (const at of [0, 0.13]) p.burst(near(1100), 1.2, 0.035, 0.34 * v, 'bandpass', at, 520); return true;
    case 'turtle': case 'wyrm': case 'seadrake': p.tone(near(74), 'sine', 0.14, 0.42 * v, 0, 44); p.burst(300, 0.8, 0.12, 0.4 * v, 'lowpass', 0, 110); p.burst(1300, 0.7, 0.2, 0.09 * v, 'bandpass', 0.1, 600); return true;
    case 'strider': for (const at of [0, 0.13]) { p.tone(near(560), 'triangle', 0.09, 0.14 * v, at, 420); p.tone(near(1420), 'sine', 0.06, 0.05 * v, at); p.burst(2800, 4, 0.014, 0.2 * v, 'bandpass', at); } return true;
    default: return false;
  }
}

/** Makes the sound; false for a step on hooves, which the horse's own does (Foley 'hoof'). */
export function mountVoice(breed: Breed | undefined, what: MountSound, v: number, p: Parts): boolean {
  const k = (breed && LIVE[breed]) || [1, 1, 1];
  if (what === 'step') return step(breed, v, lift(p, k[2]));
  if (what === 'call') call(breed, v, lift(p, k[0])); else rest(breed, v, lift(p, k[1]));
  return true;
}

/** What to call it, when it hasn't a name of its own. */
const WORDS: Partial<Record<Breed, string>> = {
  griffin: 'griffin', gull: 'gull', flamingo: 'flamingo', cat: 'great cat', sabre: 'sabre-cat', drake: 'drake', wyrm: 'wyrm', wyvern: 'wyvern', seadrake: 'sea drake',
  turtle: 'turtle', slabback: 'slabback', strider: 'strider', elk: 'mount', ram: 'ram',
};
export const mountWord = (breed: Breed | undefined): string => (breed && WORDS[breed]) || 'horse';
