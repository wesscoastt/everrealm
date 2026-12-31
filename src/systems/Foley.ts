// The sounds of bodies and weapons (the sound overhaul, 2026-12-23): feet on what they're on, each weapon's own swing and
// blow, a bow drawn and let go, a guard struck, steel out of its sheath, the body when it's hurt or out of breath.
// Made live from the same few parts as the rest (systems/Audio.ts). A few start from a recording of something near and
// change its pitch and weight (FROM), with a live layer over it.

export type FoleySfx =
  // Weapons through the air, and landing
  | 'swingDagger' | 'swingRapier' | 'swingAxe' | 'swingGreat' | 'swingSpear' | 'swingFist' | 'swingStaff'
  | 'hitBlade' | 'hitBlunt' | 'hitFist' | 'hitPierce' | 'arrowHit'
  // Bows, guards, sheaths
  | 'bowDraw' | 'bowLoose' | 'xbowLoose' | 'guardUp' | 'block' | 'perfect' | 'guardBreak' | 'sheathe' | 'unsheathe'
  // A key lights up, and each calling's own moment (data/rhythm.ts)
  | 'lit' | 'mWarden' | 'mReaver' | 'mKindler' | 'mWizard' | 'mPathfinder' | 'mMender' | 'mGrave' | 'mProwler'
  // The body
  | 'gasp' | 'pant' | 'heart' | 'dive' | 'rung' | 'saddle' | 'jingle' | 'stepLeaves' | 'stepTile' | 'stepGlass' | 'stepSoft' | 'hoofSoft' | 'stepHeavy' | 'stepClaw'
  // The world
  | 'whaleSong' | 'dolphinClicks' | 'breathOut' | 'castLine' | 'reelLine' | 'pick' | 'rooster' | 'dogFar' | 'uiTab';

/** What the sounds are made of: systems/Audio.ts, handed in. Every part goes wherever the sound is being played from. */
export interface Parts {
  tone(freq: number, type: OscillatorType, dur: number, peak: number, when?: number, slideTo?: number): void;
  burst(freq: number, q: number, dur: number, peak: number, type?: BiquadFilterType, when?: number, sweepTo?: number): void;
  cry(f0: number, f1: number, dur: number, peak: number, formants: [number, number], when?: number, rough?: number, wob?: number): void;
  whoosh(v: number, len?: number, high?: number): void;
  impact(v: number, weight: number): void;
  /** The recording of another sound, at another speed (lower is slower and heavier); false if there isn't one. */
  rec(name: string, v: number, rate: number): boolean;
}

const R = Math.random;
/** Left foot, right foot. */
let foot = false;

/** A step: the heel coming down, and the toe a moment after. Each surface says what one part of it sounds like. */
function step(v: number, part: (at: number, k: number, r: number) => void): void {
  foot = !foot;
  const r = (foot ? 1.04 : 0.95) * (0.92 + R() * 0.16);
  part(0, v * (0.85 + R() * 0.3), r);
  part(0.052 + R() * 0.022, v * (0.45 + R() * 0.25), r * 1.12);
}

/** Steel ringing: partials that don't line up, the high ones gone first. */
function ring(p: Parts, f: number, v: number, secs: number, when = 0): void {
  for (const [m, a, d] of [[1, 1, 1], [1.51, 0.6, 0.8], [2.33, 0.4, 0.55], [3.17, 0.22, 0.35]] as const) p.tone(f * m, 'sine', secs * d, v * a, when);
}

/** Play one of these; false if it isn't one of them (Audio.play goes on to its own list). */
export function foley(name: string, v: number, p: Parts): boolean {
  switch (name) {
    // ------------------------------------------------------------------------------------------- Feet
    case 'stepGrass': step(v, (at, k, r) => {
      p.burst(3100 * r, 0.7, 0.075, 0.075 * k, 'bandpass', at, 1700);                 // blades brushing the boot
      p.burst(240 * r, 0.9, 0.055, 0.2 * k, 'lowpass', at, 110);                      // and the turf giving
      if (R() < 0.6) p.burst(4600 + R() * 1600, 3, 0.02, 0.03 * k, 'bandpass', at + 0.02 + R() * 0.03);
    }); return true;
    case 'stepLeaves': step(v, (at, k, r) => {
      for (let i = 0; i < 6; i++) p.burst((2400 + R() * 3600) * r, 2.5, 0.014 + R() * 0.02, 0.11 * k * (1 - i * 0.12), 'bandpass', at + i * 0.011 + R() * 0.012);
      p.burst(230 * r, 0.9, 0.05, 0.15 * k, 'lowpass', at, 110);
    }); return true;
    case 'stepStone': step(v, (at, k, r) => {
      p.burst(2300 * r, 1.8, 0.016, 0.3 * k, 'bandpass', at);                         // the hard edge of the heel
      p.tone(170 * r, 'sine', 0.045, 0.16 * k, at, 85);
      p.burst(4800, 1, 0.035, 0.028 * k, 'bandpass', at + 0.008, 3000);               // grit under it
    }); return true;
    // Marble, mosaic, polished shell: a clean light tap, and the room's own answer to it
    case 'stepTile': step(v, (at, k, r) => {
      p.burst(3000 * r, 2.4, 0.012, 0.26 * k, 'bandpass', at);
      p.tone(880 * r, 'sine', 0.032, 0.05 * k, at, 760);
      p.tone(210 * r, 'sine', 0.04, 0.11 * k, at, 120);
      p.burst(1500 * r, 1.2, 0.09, 0.022 * k, 'bandpass', at + 0.03, 900);
    }); return true;
    // Glass, ice, crystal: harder and higher, with a faint ring in it
    case 'stepGlass': step(v, (at, k, r) => {
      p.burst(4200 * r, 2.6, 0.012, 0.2 * k, 'bandpass', at);
      p.tone(1960 * r, 'sine', 0.13, 0.022 * k, at, 1930 * r); p.tone(2890 * r, 'sine', 0.08, 0.011 * k, at);
      p.tone(240 * r, 'sine', 0.035, 0.08 * k, at, 150);
    }); return true;
    // Wool, thatch, hay, a mushroom's cap: nearly nothing
    case 'stepSoft': step(v, (at, k, r) => {
      p.burst(330 * r, 0.7, 0.085, 0.24 * k, 'lowpass', at, 130);
      p.burst(2100 * r, 0.6, 0.07, 0.02 * k, 'bandpass', at + 0.01, 1200);
    }); return true;
    // A hoof where the ground gives
    case 'hoofSoft': for (let i = 0; i < 2; i++) { const at = i * 0.11, r = 0.92 + R() * 0.16, k = v * (i ? 0.8 : 1); p.tone(92 * r, 'sine', 0.075, 0.3 * k, at, 52); p.burst(420 * r, 0.8, 0.07, 0.24 * k, 'lowpass', at, 150); p.burst(2300 * r, 0.7, 0.06, 0.02 * k, 'bandpass', at + 0.015, 1300); } return true;
    case 'stepWood': step(v, (at, k, r) => {
      p.tone(178 * r, 'triangle', 0.085, 0.2 * k, at, 104);                           // the hollow under the board
      p.tone(392 * r, 'sine', 0.05, 0.05 * k, at, 330);
      p.burst(1350 * r, 2, 0.018, 0.16 * k, 'bandpass', at);
    });
      if (R() < 0.07) p.cry(230 + R() * 60, 290, 0.17, 0.035 * v, [620, 1500], 0.05, 0.25, 11);
      return true;
    case 'stepGravel': step(v, (at, k, r) => {
      for (let i = 0; i < 6; i++) p.burst((1700 + R() * 2600) * r, 2.2, 0.012 + R() * 0.014, 0.17 * k * (1 - i * 0.1), 'bandpass', at + i * 0.011 + R() * 0.008);
      p.burst(260 * r, 0.9, 0.05, 0.16 * k, 'lowpass', at, 120);
    }); return true;
    case 'stepSand': step(v, (at, k, r) => {
      p.burst(1250 * r, 0.5, 0.11, 0.13 * k, 'lowpass', at, 420);
      p.burst(3600 * r, 0.8, 0.07, 0.022 * k, 'bandpass', at + 0.01, 2200);
    }); return true;
    case 'stepSnow': step(v, (at, k, r) => {
      for (let i = 0; i < 8; i++) p.burst((1200 + R() * 1300) * r, 4, 0.016, 0.15 * k * (0.5 + i * 0.07), 'bandpass', at + i * 0.011);
      p.burst(330 * r, 1.2, 0.09, 0.14 * k, 'lowpass', at, 170);                      // packed down
    }); return true;
    case 'stepWater': step(v, (at, k, r) => {
      p.burst(1100 * r, 0.7, 0.15, 0.24 * k, 'lowpass', at, 330);
      for (let i = 0; i < 2; i++) { const f = 620 + R() * 700; p.tone(f, 'sine', 0.045, 0.045 * k, at + 0.04 + R() * 0.09, f * 1.7); }
    }); return true;
    case 'stepMetal': step(v, (at, k, r) => {
      ring(p, 545 * r, 0.055 * k, 0.2, at);
      p.burst(2500 * r, 2, 0.016, 0.18 * k, 'bandpass', at);
    }); return true;
    case 'stepDirt': case 'step': step(v, (at, k, r) => {
      p.burst(560 * r, 0.8, 0.065, 0.24 * k, 'lowpass', at, 190);
      if (R() < 0.7) p.burst(2500 + R() * 1500, 2.5, 0.014, 0.05 * k, 'bandpass', at + R() * 0.02);
    }); return true;
    case 'stepMud': step(v, (at, k, r) => {
      p.burst(480 * r, 1.4, 0.12, 0.24 * k, 'lowpass', at, 170);
      p.tone(170 * r, 'sine', 0.09, 0.06 * k, at + 0.07, 330);                        // and the boot pulled out of it
      p.burst(1500, 2.4, 0.035, 0.05 * k, 'bandpass', at + 0.11);
    }); return true;
    // Something big, and something with claws
    case 'stepHeavy': p.tone(72 * (0.9 + R() * 0.2), 'sine', 0.2, 0.42 * v, 0, 36); p.burst(300, 0.8, 0.14, 0.3 * v, 'lowpass', 0, 110); p.burst(1500, 1.5, 0.04, 0.05 * v, 'bandpass', 0.02); return true;
    case 'stepClaw': for (let i = 0; i < 2; i++) { p.burst(380, 0.9, 0.05, 0.13 * v, 'lowpass', i * 0.075, 170); p.burst(3200 + R() * 900, 3, 0.012, 0.05 * v, 'bandpass', i * 0.075 + 0.006); } return true;
    case 'jingle': for (let i = 0; i < 3; i++) { p.tone(3300 + R() * 2600, 'sine', 0.05, 0.016 * v, i * 0.022 + R() * 0.02); } p.burst(5200, 3, 0.03, 0.03 * v, 'bandpass', 0.01); return true;

    // ------------------------------------------------------------------------------------------- Weapons through the air
    case 'swingDagger': if (!p.rec('swing', v * 0.75, 1.42)) p.whoosh(v * 0.7, 0.12, 4200); return true;
    case 'swingRapier': if (!p.rec('swing', v * 0.7, 1.28)) p.whoosh(v * 0.7, 0.13, 3900); p.tone(4100 + R() * 500, 'sine', 0.16, 0.016 * v, 0.02); return true;
    case 'swingSpear': if (!p.rec('swing', v * 0.8, 1.12)) p.whoosh(v * 0.8, 0.16, 2200); p.burst(620, 1, 0.12, 0.1 * v, 'bandpass', 0, 1300); return true;
    case 'swingAxe': if (!p.rec('swing', v, 0.84)) p.whoosh(v, 0.26, 1900); p.burst(320, 0.8, 0.2, 0.16 * v, 'bandpass', 0.02, 640); return true;
    case 'swingGreat': if (!p.rec('swing', v * 1.15, 0.68)) p.whoosh(v * 1.1, 0.36, 1500); p.burst(210, 0.7, 0.32, 0.3 * v, 'bandpass', 0.02, 460); return true;
    case 'swingFist': p.whoosh(v * 0.55, 0.13, 1500); p.burst(1900, 0.8, 0.07, 0.035 * v, 'bandpass', 0, 900); return true;
    case 'swingStaff': p.whoosh(v * 0.8, 0.24, 1300); p.burst(420, 1.2, 0.18, 0.1 * v, 'bandpass', 0.02, 760); return true;
    // ...and landing
    case 'hitBlade': if (!p.rec('hit', v, 1.02)) p.impact(v, 1); p.burst(3900, 1.4, 0.05, 0.12 * v, 'bandpass', 0, 2100); p.tone(2300 + R() * 500, 'sine', 0.14, 0.022 * v, 0.01); return true;
    case 'hitBlunt': if (!p.rec('hitHeavy', v * 0.9, 0.95)) p.impact(v * 1.1, 1.4); p.tone(88, 'sine', 0.16, 0.3 * v, 0, 44); return true;
    case 'hitFist': if (!p.rec('hit', v * 0.85, 0.86)) p.impact(v * 0.8, 0.9); p.burst(900, 1, 0.04, 0.16 * v, 'bandpass', 0, 420); return true;
    case 'hitPierce': if (!p.rec('hit', v * 0.8, 1.24)) p.impact(v * 0.8, 0.8); p.burst(5200, 1.6, 0.03, 0.07 * v, 'bandpass'); return true;
    case 'arrowHit': p.tone(210, 'triangle', 0.07, 0.24 * v, 0, 120); p.burst(1700, 1.6, 0.03, 0.26 * v, 'bandpass'); for (let i = 0; i < 4; i++) p.tone(150, 'triangle', 0.02, 0.05 * v * (1 - i * 0.22), 0.03 + i * 0.022); return true;

    // ------------------------------------------------------------------------------------------- Bows, guards, sheaths
    case 'bowDraw': p.cry(120, 178, 0.28, 0.035 * v, [520, 1300], 0, 0.3, 21); for (let i = 0; i < 4; i++) p.burst(1300 + i * 170, 5, 0.012, 0.05 * v, 'bandpass', 0.03 + i * 0.06); return true;
    case 'bowLoose': p.tone(196, 'triangle', 0.2, 0.26 * v, 0, 148); p.tone(588, 'sine', 0.09, 0.08 * v); p.burst(1900, 1.4, 0.025, 0.3 * v, 'bandpass'); p.burst(2600, 0.9, 0.24, 0.14 * v, 'bandpass', 0.02, 5400); return true;
    case 'xbowLoose': p.tone(150, 'triangle', 0.1, 0.34 * v, 0, 84); p.burst(2300, 2, 0.02, 0.4 * v, 'bandpass'); p.burst(3400, 4, 0.015, 0.15 * v, 'bandpass', 0.035); p.burst(3000, 0.9, 0.18, 0.13 * v, 'bandpass', 0.01, 6000); return true;
    case 'guardUp': p.burst(1400, 0.9, 0.09, 0.09 * v, 'bandpass', 0, 700); p.burst(2700, 3, 0.02, 0.08 * v, 'bandpass', 0.06); p.tone(150, 'sine', 0.05, 0.08 * v, 0.06, 100); return true;
    case 'block': p.rec('clink', v * 0.7, 0.66); p.tone(118, 'sine', 0.14, 0.42 * v, 0, 58); p.burst(1500, 1.1, 0.05, 0.34 * v, 'bandpass', 0, 700); ring(p, 900 + R() * 120, 0.04 * v, 0.22); return true;
    case 'perfect': p.rec('clink', v * 0.9, 0.9); p.tone(130, 'sine', 0.16, 0.4 * v, 0, 62); p.burst(3100, 1.2, 0.04, 0.32 * v, 'bandpass'); ring(p, 1480, 0.1 * v, 0.95); p.tone(2960, 'sine', 0.7, 0.03 * v, 0.03); return true;
    case 'lit': ring(p, 1175, 0.045 * v, 0.5); ring(p, 1760, 0.05 * v, 0.7, 0.07); return true;
    case 'mWarden': ring(p, 392, 0.14 * v, 1.1); p.tone(98, 'sine', 0.35, 0.3 * v, 0, 60); return true;
    case 'mReaver': p.tone(92, 'sawtooth', 0.4, 0.1 * v, 0, 150); p.burst(420, 1.2, 0.35, 0.22 * v, 'bandpass', 0, 1100); p.tone(62, 'sine', 0.3, 0.36 * v, 0.02, 44); return true;
    case 'mKindler': p.burst(900, 0.7, 0.4, 0.2 * v, 'bandpass', 0, 3200); p.tone(330, 'triangle', 0.25, 0.09 * v, 0, 660); return true;
    case 'mWizard': for (let i = 0; i < 5; i++) ring(p, 2100 + i * 260, 0.028 * v, 0.4, i * 0.055); p.burst(5200, 2, 0.2, 0.07 * v, 'bandpass', 0, 2600); return true;
    case 'mPathfinder': p.cry(150, 210, 0.16, 0.04 * v, [560, 1400], 0, 0.3, 21); p.tone(784, 'sine', 0.12, 0.06 * v, 0.12); return true;
    case 'mMender': ring(p, 1047, 0.05 * v, 0.9); ring(p, 1319, 0.045 * v, 0.9, 0.08); ring(p, 1568, 0.045 * v, 1.1, 0.16); return true;
    case 'mGrave': p.tone(196, 'sine', 0.6, 0.13 * v, 0, 98); p.burst(700, 2, 0.5, 0.13 * v, 'bandpass', 0, 240); p.tone(233, 'triangle', 0.5, 0.05 * v, 0.08, 116); return true;
    case 'mProwler': p.burst(3000, 0.8, 0.22, 0.13 * v, 'bandpass', 0, 700); p.tone(440, 'sine', 0.1, 0.05 * v, 0.05, 220); return true;
    case 'guardBreak': p.impact(v * 1.2, 1.5); for (let i = 0; i < 5; i++) p.burst(1100 + R() * 1900, 3, 0.04, 0.12 * v, 'bandpass', 0.03 + i * 0.035); return true;
    case 'unsheathe': p.burst(2600, 2.2, 0.2, 0.13 * v, 'bandpass', 0, 6200); ring(p, 2350, 0.028 * v, 0.7, 0.13); return true;
    case 'sheathe': p.burst(5600, 2.2, 0.17, 0.09 * v, 'bandpass', 0, 2300); p.tone(190, 'triangle', 0.05, 0.14 * v, 0.17, 120); p.burst(1900, 2, 0.02, 0.1 * v, 'bandpass', 0.17); return true;

    // ------------------------------------------------------------------------------------------- The body
    case 'jump': p.burst(620, 0.9, 0.07, 0.13 * v, 'lowpass', 0, 260); p.burst(1700, 0.8, 0.16, 0.035 * v, 'bandpass', 0.01, 3000); p.cry(172, 146, 0.07, 0.022 * v, [620, 1250], 0, 0.5); return true;
    case 'land': p.tone(96, 'sine', 0.12, 0.42 * v, 0, 46); p.burst(420, 0.8, 0.11, 0.4 * v, 'lowpass', 0, 130); p.burst(2100, 1.4, 0.04, 0.07 * v, 'bandpass', 0.01); p.burst(1500, 0.8, 0.12, 0.03 * v, 'bandpass', 0.05); return true;
    case 'roll': p.burst(760, 0.7, 0.13, 0.26 * v, 'lowpass', 0, 260); p.burst(560, 0.8, 0.16, 0.24 * v, 'lowpass', 0.15, 170); p.burst(2300, 0.7, 0.32, 0.05 * v, 'bandpass', 0.02, 1100); return true;
    case 'swim': p.burst(860, 0.6, 0.34, 0.24 * v, 'lowpass', 0, 330); p.burst(2300, 0.8, 0.2, 0.045 * v, 'bandpass', 0.05, 1200); for (let i = 0; i < 3; i++) { const f = 480 + R() * 620; p.tone(f, 'sine', 0.05, 0.03 * v, 0.14 + R() * 0.2, f * 1.8); } return true;
    case 'dive': p.burst(900, 0.6, 0.4, 0.4 * v, 'lowpass', 0, 170); for (let i = 0; i < 9; i++) { const f = 280 + R() * 520; p.tone(f, 'sine', 0.06, 0.05 * v, 0.08 + i * 0.06 + R() * 0.04, f * 2); } return true;
    // Under the water: your breath going up past your ears, and the great ones talking a long way off
    case 'breathOut': for (let i = 0; i < 9; i++) { const f = 190 + R() * 330; p.tone(f, 'sine', 0.05 + R() * 0.05, 0.075 * v * (1 - i * 0.06), i * 0.055 + R() * 0.03, f * (1.7 + R() * 0.6)); } p.burst(420, 0.8, 0.4, 0.05 * v, 'lowpass', 0, 240); return true;
    case 'whaleSong': { let at = 0; for (let i = 0, n = 2 + Math.floor(R() * 3); i < n; i++) { const f = 95 + R() * 190, to = f * (R() < 0.5 ? 0.55 : 1.8), len = 1.4 + R() * 1.6; p.tone(f, 'sine', len, 0.2 * v, at, to); p.tone(f * 2.01, 'sine', len * 0.9, 0.06 * v, at + 0.05, to * 2.01); p.tone(f * 3.02, 'triangle', len * 0.6, 0.02 * v, at + 0.1, to * 3.02); at += len * 0.85 + R() * 0.8; } return true; }
    case 'dolphinClicks': { const n = 10 + Math.floor(R() * 14); for (let i = 0; i < n; i++) p.burst(5200 + R() * 2600, 4, 0.006, 0.11 * v, 'bandpass', i * (0.055 - i * 0.0014)); const f = 4200 + R() * 2200; p.tone(f, 'sine', 0.34, 0.05 * v, n * 0.03 + 0.2, f * 1.7); p.tone(f * 1.6, 'sine', 0.22, 0.035 * v, n * 0.03 + 0.56, f * 0.95); return true; }
    case 'gasp': p.burst(1500, 0.8, 0.34, 0.16 * v, 'bandpass', 0, 2700); p.burst(800, 0.9, 0.3, 0.09 * v, 'bandpass', 0.42, 480); return true;
    case 'pant': for (let i = 0; i < 3; i++) { p.burst(1700, 0.9, 0.2, 0.075 * v, 'bandpass', i * 0.62, 2300); p.burst(900, 0.9, 0.22, 0.06 * v, 'bandpass', i * 0.62 + 0.3, 520); } return true;
    case 'heart': p.tone(58, 'sine', 0.13, 0.5 * v, 0, 40); p.tone(52, 'sine', 0.14, 0.36 * v, 0.2, 36); return true;
    case 'rung': p.tone(230 * (0.9 + R() * 0.2), 'triangle', 0.06, 0.16 * v, 0, 150); p.burst(1500, 2, 0.02, 0.12 * v, 'bandpass'); p.burst(2300, 0.8, 0.1, 0.03 * v, 'bandpass', 0.04, 1300); return true;
    case 'saddle': p.cry(96, 142, 0.32, 0.05 * v, [430, 1150], 0, 0.35, 17); p.burst(500, 0.9, 0.1, 0.14 * v, 'lowpass', 0.16, 200); for (let i = 0; i < 3; i++) p.tone(3000 + R() * 1700, 'sine', 0.07, 0.02 * v, 0.2 + i * 0.05); return true;
    case 'hoof': for (const [at, k] of [[0, 1], [0.11, 0.7]] as const) { const r = 0.9 + R() * 0.2; p.tone(205 * r, 'triangle', 0.06, 0.24 * v * k, at, 104); p.burst(1300 * r, 1.8, 0.022, 0.24 * v * k, 'bandpass', at); p.burst(420, 0.9, 0.06, 0.12 * v * k, 'lowpass', at, 170); } return true;

    // ------------------------------------------------------------------------------------------- The world
    case 'castLine': p.whoosh(v * 0.6, 0.3, 3000); for (let i = 0; i < 16; i++) p.burst(3600, 6, 0.008, 0.045 * v * (1 - i / 20), 'bandpass', 0.16 + i * 0.022); return true;
    case 'reelLine': for (let i = 0; i < 5; i++) p.burst(2900 + R() * 300, 7, 0.009, 0.075 * v, 'bandpass', i * 0.042); return true;
    case 'pick': p.burst(2700, 1.6, 0.03, 0.13 * v, 'bandpass', 0, 1500); p.burst(4300, 0.9, 0.12, 0.05 * v, 'bandpass', 0.02, 2500); p.tone(340, 'triangle', 0.04, 0.06 * v, 0.01, 210); return true;
    case 'uiTab': p.burst(2100, 1.6, 0.02, 0.05 * v, 'bandpass'); p.tone(1250, 'sine', 0.03, 0.02 * v); return true;
    case 'rooster': { let at = 0; for (const [a, b, d] of [[520, 690, 0.16], [690, 760, 0.14], [760, 980, 0.3], [980, 560, 0.75]] as const) { p.cry(a, b, d, 0.1 * v, [1150, 2500], at, 0.3, 9); at += d + 0.03; } return true; }
    case 'dogFar': { const n = 2 + Math.floor(R() * 3); for (let i = 0; i < n; i++) { p.cry(330, 230, 0.11, 0.12 * v, [640, 1350], i * 0.36 + R() * 0.05, 0.5); } return true; }
  }
  return false;
}

/** The swing and the blow of each kind of weapon (data/gear.ts model families), bare hands last. */
export function weaponSounds(family: string | undefined): { swing: FoleySfx | 'swing'; hit: FoleySfx } {
  switch (family) {
    case 'dagger': return { swing: 'swingDagger', hit: 'hitPierce' };
    case 'rapier': return { swing: 'swingRapier', hit: 'hitPierce' };
    case 'spear': return { swing: 'swingSpear', hit: 'hitPierce' };
    case 'halberd': case 'scythe': case 'greatsword': case 'greataxe': return { swing: 'swingGreat', hit: 'hitBlade' };
    case 'hammer': case 'maul': return { swing: 'swingGreat', hit: 'hitBlunt' };
    case 'axe': case 'cleaver': return { swing: 'swingAxe', hit: 'hitBlade' };
    case 'mace': case 'flail': case 'club': return { swing: 'swingAxe', hit: 'hitBlunt' };
    case 'staff': return { swing: 'swingStaff', hit: 'hitBlunt' };
    case undefined: return { swing: 'swingFist', hit: 'hitFist' };
    default: return { swing: 'swing', hit: 'hitBlade' };
  }
}
