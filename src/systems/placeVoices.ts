import type { Parts } from './Foley';

// What a place sounds like from where you're standing (owner's list: "ambience layers per region"). Two sorts of thing:
//
//   Calls    what a land has in it that speaks up now and then: a hoopoe on the Hill, parrots in the cane, tar turning over
//            in the Pitch (systems/Audio.ts BEDS says which land has which).
//   Marks    things standing in the world that make a noise of their own, heard from where they stand: a mill's sails, a
//            loom, a crane, a boat at her rope, the chapel striking (game/Soundmarks.ts finds them and keeps their time).
//
// All of it's made live from the same few parts as the rest, and quiet: it's there to be noticed when nothing else is.

export type PlaceCall = 'oystercatcher' | 'pebbles' | 'warbler' | 'bough' | 'greenhum' | 'hoopoe' | 'sheepbells' | 'swifts' | 'scops' | 'rockfall' | 'parrots' | 'canerattle'
  | 'tarblorp' | 'vent' | 'lavatick' | 'crows' | 'fardrum' | 'farhorn' | 'choughs' | 'blackbird' | 'thrush';
export type Mark = 'mill' | 'wheel' | 'pump' | 'loom' | 'crane' | 'clock' | 'hive' | 'forge' | 'rig' | 'vat' | 'press' | 'canvas' | 'flag' | 'cog' | 'chain' | 'bellows' | 'horn' | 'tarps' | 'hooter';

export interface PlaceParts extends Parts {
  /** A note that swells in and dies away, where tone() is struck. */
  swell(freq: number, type: OscillatorType, dur: number, peak: number, when?: number, slideTo?: number): void;
}
const R = Math.random, pick = <T>(a: T[]): T => a[Math.floor(R() * a.length)];

export function placeCall(c: PlaceCall, v: number, p: PlaceParts): void {
  switch (c) {
    case 'oystercatcher': { // piping, quicker and quicker, along the tideline
      let at = 0; for (let i = 0; i < 9; i++) { p.tone(2700, 'sine', 0.09, 0.016 * v, at, 3100); at += 0.24 - i * 0.017; }
      break;
    }
    case 'pebbles': { // a wave going out through the shingle, dragging it
      const n = 26; for (let i = 0; i < n; i++) { const k = Math.sin(Math.PI * (i / n)); p.burst(1500 + R() * 2600, 3.5, 0.02 + R() * 0.02, 0.12 * v * k + 0.004, 'bandpass', i * 0.055 + R() * 0.03); }
      p.burst(1100, 0.6, 1.6, 0.045 * v, 'bandpass', 0, 500);
      break;
    }
    case 'warbler': { // a willow warbler: a run of clear notes falling away to nothing
      let f = 4300 + R() * 300, at = 0; for (let i = 0; i < 13; i++) { const d = 0.07 + i * 0.006; p.tone(f, 'sine', d, 0.015 * v * (1 - i * 0.055), at, f * 0.86); f *= 0.945; at += d + 0.03; }
      break;
    }
    case 'bough': { const f = 46 + R() * 20; p.cry(f, f * 1.25, 1.4 + R(), 0.03 * v, [260, 620], 0, 0.7, 0); p.burst(1900, 0.6, 1.8, 0.03 * v, 'bandpass', 0.3, 900); break; }
    case 'greenhum': { // the green under the roots, if you stand still: a fifth, very low and a long way down
      const f = pick([98, 110, 131]); p.swell(f, 'sine', 5, 0.03 * v); p.swell(f * 1.5, 'sine', 4.4, 0.014 * v, 0.5); p.swell(f * 4.02, 'sine', 3, 0.0035 * v, 1.2); break;
    }
    case 'hoopoe': for (let k = 0; k < 2; k++) for (let i = 0; i < 3; i++) p.swell(560, 'sine', 0.16, 0.03 * v, k * 1.5 + i * 0.23, 520); break;
    case 'sheepbells': { // flat little tin bells, somebody's flock moving along
      const f = [pick([620, 700, 780]), pick([540, 860])]; for (let i = 0; i < 7; i++) { const g = f[i % 2] * (0.99 + R() * 0.02), at = i * 0.34 + R() * 0.25; p.tone(g, 'triangle', 0.3, 0.014 * v, at); p.tone(g * 2.7, 'sine', 0.16, 0.006 * v, at); }
      break;
    }
    case 'swifts': { // a screaming party going over the roofs
      for (let i = 0; i < 5; i++) { const at = i * 0.16 + R() * 0.08, f = 5200 + R() * 900; p.cry(f, f * 0.86, 0.32, 0.013 * v, [5200, 6800], at, 0.2, 24); }
      break;
    }
    case 'scops': { const n = 2 + Math.floor(R() * 3); for (let i = 0; i < n; i++) p.swell(1270, 'sine', 0.24, 0.022 * v, i * 2.5, 1210); break; }
    case 'rockfall': { let at = 0; for (let i = 0; i < 9; i++) { p.burst(700 + R() * 1300, 5, 0.03, 0.09 * v * (1 - i / 11), 'bandpass', at); at += 0.07 + R() * 0.2; } break; }
    case 'parrots': { const n = 3 + Math.floor(R() * 4); for (let i = 0; i < n; i++) { const f = 1500 + R() * 900; p.cry(f, f * (0.7 + R() * 0.7), 0.13 + R() * 0.1, 0.014 * v, [2100, 3600], i * 0.2 + R() * 0.16, 0.8, 14); } break; }
    case 'canerattle': for (let i = 0; i < 20; i++) p.burst(2600 + R() * 2400, 1.6, 0.03 + R() * 0.04, 0.1 * v * Math.sin(Math.PI * (i / 20)) + 0.003, 'bandpass', i * 0.06 + R() * 0.05); break;
    case 'tarblorp': { // one slow bubble as big as a barrel, and its skin going
      const f = 58 + R() * 26; p.swell(f, 'sine', 0.9, 0.05 * v, 0, f * 1.7); p.tone(f * 2.2, 'sine', 0.16, 0.03 * v, 0.72, f * 5); p.burst(600, 1, 0.12, 0.05 * v, 'lowpass', 0.74, 200);
      break;
    }
    case 'vent': p.burst(420, 0.7, 2.6, 0.12 * v, 'lowpass', 0, 900); p.burst(2600, 0.5, 2.2, 0.035 * v, 'bandpass', 0.15, 1500); p.swell(44, 'sine', 2.2, 0.05 * v); break;
    case 'lavatick': for (let i = 0; i < 6; i++) { const f = 1800 + R() * 2600; p.tone(f, 'sine', 0.05, 0.016 * v, i * 0.3 + R() * 0.25, f * 0.7); p.burst(f, 8, 0.012, 0.05 * v, 'bandpass', i * 0.3 + R() * 0.25); } break;
    case 'crows': { const n = 2 + Math.floor(R() * 3), f = 420 + R() * 90; for (let i = 0; i < n; i++) p.cry(f, f * 0.8, 0.26, 0.022 * v, [1150, 2000], i * 0.5, 0.95, 0); break; }
    case 'fardrum': { // somebody else's war, over the hill
      const beat = pick([[0, 0.6, 0.9, 1.2], [0, 0.45, 0.9, 1.8], [0, 0.3, 0.6, 1.2, 1.8]]); for (let k = 0; k < 2; k++) for (const b of beat) { p.tone(74, 'sine', 0.35, 0.028 * v, k * 2.4 + b, 48); p.burst(260, 1, 0.06, 0.03 * v, 'lowpass', k * 2.4 + b); }
      break;
    }
    case 'farhorn': p.cry(174, 176, 1.1, 0.011 * v, [520, 1100], 0, 0.15, 4); p.cry(232, 232, 1.9, 0.011 * v, [520, 1100], 1.05, 0.15, 4); break;
    case 'choughs': { const n = 2 + Math.floor(R() * 2); for (let i = 0; i < n; i++) p.cry(1750, 1050, 0.34, 0.013 * v, [1700, 3100], i * 0.55 + R() * 0.1, 0.5, 9); break; }
    case 'blackbird': { // fluting, unhurried, with a scratchy end to it
      let at = 0; for (let i = 0; i < 6; i++) { const f = pick([1680, 1890, 2120, 2380, 2000]), d = 0.15 + R() * 0.16; p.swell(f, 'sine', d, 0.022 * v, at, f * (0.9 + R() * 0.24)); at += d + 0.03 + R() * 0.07; }
      for (let i = 0; i < 4; i++) p.tone(4700 + R() * 1500, 'sine', 0.03, 0.006 * v, at + i * 0.045);
      break;
    }
    case 'thrush': { // says everything twice, and then again in case
      for (let k = 0; k < 2; k++) { const f = 2100 + R() * 1100, g = 2000 + R() * 1400, n = 2 + Math.floor(R() * 2); for (let i = 0; i < n; i++) { const at = k * 1.5 + i * 0.4; p.tone(f, 'sine', 0.12, 0.02 * v, at, g); p.tone(g * 1.1, 'sine', 0.1, 0.017 * v, at + 0.13, f); } }
      break;
    }
  }
}

export function placeMark(m: Mark, v: number, p: PlaceParts): void {
  switch (m) {
    case 'mill': // one sail going by, and the shaft easing round in its seat
      p.burst(380, 0.8, 1.1, 0.16 * v, 'lowpass', 0, 180); p.burst(1500, 0.5, 0.8, 0.02 * v, 'bandpass', 0.1, 700);
      if (R() < 0.5) p.cry(88 + R() * 20, 116, 0.5, 0.035 * v, [420, 980], 0.4, 0.5, 0);
      break;
    case 'wheel': for (let i = 0; i < 4; i++) { p.burst(900 + R() * 700, 0.9, 0.34, 0.08 * v, 'bandpass', i * 0.5, 420); p.tone(210 + R() * 90, 'sine', 0.1, 0.03 * v, i * 0.5 + 0.1, 420); } p.cry(66, 78, 0.6, 0.03 * v, [300, 800], 0.7, 0.6, 0); break;
    case 'pump': for (let i = 0; i < 3; i++) { p.cry(640, 820, 0.16, 0.022 * v, [1300, 2500], i * 0.75, 0.5, 0); p.burst(1400, 0.8, 0.34, 0.09 * v, 'bandpass', i * 0.75 + 0.3, 600); } break;
    case 'loom': { const n = 4 + Math.floor(R() * 4); for (let i = 0; i < n; i++) { const at = i * 0.62; p.burst(1900, 3, 0.03, 0.14 * v, 'bandpass', at); p.burst(700, 1.5, 0.05, 0.16 * v, 'lowpass', at + 0.02); p.burst(1300, 4, 0.03, 0.09 * v, 'bandpass', at + 0.26); p.burst(300, 1, 0.07, 0.2 * v, 'lowpass', at + 0.42); } break; }
    case 'crane': { const n = 7 + Math.floor(R() * 5); for (let i = 0; i < n; i++) { p.burst(2300, 7, 0.016, 0.16 * v, 'bandpass', i * 0.13); p.tone(880, 'triangle', 0.03, 0.02 * v, i * 0.13); } p.cry(74, 96, n * 0.13, 0.03 * v, [360, 900], 0, 0.6, 0); break; }
    case 'clock': for (let i = 0; i < 4; i++) p.tone(i % 2 ? 1250 : 1480, 'triangle', 0.05, 0.05 * v, i * 1, 700); break;
    case 'hive': { const f = 190 + R() * 40; p.swell(f, 'sawtooth', 3.2, 0.012 * v, 0, f * 1.05); p.swell(f * 1.02, 'triangle', 3.2, 0.018 * v, 0.1, f * 0.97); break; }
    case 'forge': { const n = 3 + Math.floor(R() * 3), f = 1180 + R() * 260; for (let i = 0; i < n; i++) { p.tone(f, 'triangle', 0.5, 0.027 * v, i * 0.52); p.tone(f * 2.76, 'sine', 0.3, 0.012 * v, i * 0.52); p.burst(3200, 3, 0.02, 0.08 * v, 'bandpass', i * 0.52); } p.tone(f * 1.02, 'triangle', 0.16, 0.02 * v, n * 0.52 - 0.3); break; }
    case 'rig': { // a boat at her rope: the rope takes the strain, water under the boards, something loose tapping the mast
      const r = R(); if (r < 0.5) p.cry(104 + R() * 50, 128 + R() * 40, 0.7, 0.032 * v, [480, 1100], 0, 0.7, 0);
      if (r > 0.3) for (let i = 0; i < 3; i++) p.burst(520 + R() * 300, 1.2, 0.16, 0.05 * v, 'bandpass', i * 0.3 + R() * 0.1, 260);
      if (r > 0.7) for (let i = 0; i < 4; i++) p.tone(1900, 'triangle', 0.04, 0.02 * v, 0.2 + i * 0.27 + R() * 0.05);
      break;
    }
    case 'vat': for (let i = 0; i < 3; i++) { p.burst(500, 1, 0.3, 0.07 * v, 'bandpass', i * 0.6, 300); p.tone(180 + R() * 80, 'sine', 0.09, 0.03 * v, i * 0.6 + 0.2, 340); } break;
    case 'press': p.cry(60, 92, 1.1, 0.045 * v, [300, 760], 0, 0.7, 0); p.burst(260, 1, 0.1, 0.2 * v, 'lowpass', 1.15); p.burst(1600, 2, 0.03, 0.06 * v, 'bandpass', 1.15); break;
    case 'canvas': case 'tarps': for (let i = 0; i < 2 + Math.floor(R() * 2); i++) { p.burst(520, 0.8, 0.12, 0.13 * v, 'lowpass', i * 0.26 + R() * 0.1, 240); p.burst(1700, 0.8, 0.07, 0.035 * v, 'bandpass', i * 0.26 + R() * 0.1); } break;
    case 'flag': for (let i = 0; i < 5; i++) p.burst(1100 + R() * 500, 0.9, 0.06, 0.13 * v * (1 - i * 0.12), 'bandpass', i * 0.12 + R() * 0.04, 600); break;
    case 'cog': for (let i = 0; i < 6; i++) { p.burst(950, 4, 0.03, 0.12 * v, 'bandpass', i * 0.24); p.burst(240, 1, 0.05, 0.1 * v, 'lowpass', i * 0.24 + 0.02); } break;
    case 'chain': for (let i = 0; i < 6; i++) { const f = 1500 + R() * 1200; p.tone(f, 'triangle', 0.09, 0.022 * v, i * 0.11 + R() * 0.06, f * 0.94); } break;
    case 'bellows': for (let i = 0; i < 2; i++) { p.burst(520, 0.7, 0.8, 0.1 * v, 'bandpass', i * 1.5, 1100); p.burst(900, 0.7, 0.5, 0.05 * v, 'bandpass', i * 1.5 + 0.85, 380); } break;
    case 'hooter': // (Harrowgate Works': the steam gets there first, and then it finds its note and leans on it)
      p.burst(2600, 0.7, 0.5, 0.05 * v, 'bandpass', 0, 1500); p.cry(148, 233, 0.6, 0.05 * v, [420, 1100], 0.1, 0.1, 0); p.cry(233, 231, 3.6, 0.06 * v, [480, 1250], 0.55, 0.3, 1); p.cry(349, 346, 3.5, 0.03 * v, [700, 1600], 0.6, 0.3, 1); p.swell(116.5, 'triangle', 3.8, 0.05 * v, 0.5); p.cry(228, 120, 0.9, 0.045 * v, [420, 1000], 4.05, 0.1, 0); break;
    case 'horn': p.cry(98, 97, 2.6, 0.045 * v, [300, 640], 0, 0.25, 0); p.swell(49, 'sine', 2.6, 0.05 * v); break; // (a light in thick weather)
  }
}

/** A bell in a tower: its own note, struck so many times. Cast bells aren't in tune with themselves, and these aren't. */
export function strike(f: number, n: number, v: number, p: PlaceParts): void {
  for (let i = 0; i < n; i++) for (const [r, a, d] of [[0.5, 0.5, 3.6], [1, 0.5, 2.8], [1.19, 0.26, 2], [1.5, 0.16, 1.6], [2, 0.15, 1.2], [2.67, 0.07, 0.7]] as const) p.tone(f * r, 'sine', d, 0.16 * a * v, i * 2.1);
}
