import * as THREE from 'three';

/**
 * How a figure swings what it holds (owner 2026-12-31: "the combat needs to feel fluid and good like a triple a mmo").
 *
 * A swing is a path for the weapon hand and the way the weapon points along it, in the torso's own space (+x the
 * figure's left, +y up, +z ahead, metres), with the body's turn, lean, reach and dip beside it. The arms are bent to
 * meet it (Humanoid.reachTo), so the hand is where the weapon is and the elbow follows. Every family of weapon has
 * three blows that run on from each other (one ends where the next begins) and a fourth for the skills that strike.
 *
 * Time runs 0 to 1: drawn back by `wind`, landing at about 0.48 (Game.strike's hitAt), then a follow-through that has
 * settled by the end. A foe holds at `wind` while it's gathering a blow, so its weapon goes up before it comes down.
 */
export interface SwingKey {
  t: number;
  /** The weapon hand, and where the weapon's point is from it. */
  h: [number, number, number]; d: [number, number, number];
  /** The body: turned (right shoulder forward +), bowed forward, thrown forward, and down on the knees. */
  turn: number; lean: number; on: number; dip: number;
}
export interface Swing {
  /** When it's fully drawn back. */
  wind: number;
  /** What the edge turns about: the cut lies flat across it. */
  n: [number, number, number];
  keys: SwingKey[];
  /** Fists only: the other hand's path (else it balances the body, or holds the weapon too). */
  off?: { t: number; h: [number, number, number] }[];
}

type K = [t: number, h: [number, number, number], d: [number, number, number], turn: number, lean: number, on: number, dip: number];
const S = (wind: number, n: [number, number, number], keys: K[], off?: Swing['off']): Swing => ({ wind, n, off, keys: keys.map(([t, h, d, turn, lean, on, dip]) => ({ t, h, d, turn, lean, on, dip })) });

/** One hand: down across from the right shoulder, back again level, then over the top with the weight behind it. */
const BLADE: Swing[] = [
  S(0.3, [1, 1, 0], [
    [0, [-0.34, 0.42, 0.24], [-0.1, 0.8, 0.5], -0.2, 0.04, 0, 0],
    [0.3, [-0.46, 0.78, -0.02], [-0.45, 0.72, -0.52], -0.62, -0.04, -0.05, 0.02],
    [0.42, [-0.3, 0.68, 0.4], [-0.45, 0.45, 0.77], -0.1, 0.06, 0.05, 0.03],
    [0.5, [-0.02, 0.46, 0.54], [0.3, 0.02, 0.95], 0.28, 0.14, 0.12, 0.05],
    [0.62, [0.2, 0.26, 0.38], [0.88, -0.32, 0.34], 0.58, 0.18, 0.12, 0.05],
    [1, [0.24, 0.3, 0.3], [0.86, 0.1, 0.1], 0.5, 0.08, 0.04, 0.02],
  ]),
  S(0.26, [0, -1, -0.12], [
    [0, [0.24, 0.32, 0.3], [0.86, 0.1, 0.1], 0.5, 0.08, 0.04, 0.02],
    [0.26, [0.26, 0.48, 0.2], [0.8, 0.3, -0.5], 0.72, 0.02, 0, 0.03],
    [0.4, [0.1, 0.48, 0.48], [0.62, 0.14, 0.76], 0.3, 0.06, 0.06, 0.04],
    [0.5, [-0.2, 0.46, 0.52], [-0.22, 0.05, 0.97], -0.12, 0.1, 0.1, 0.05],
    [0.62, [-0.5, 0.44, 0.24], [-0.95, 0.06, 0.2], -0.5, 0.08, 0.08, 0.04],
    [1, [-0.46, 0.56, 0.1], [-0.6, 0.72, -0.2], -0.45, 0.02, 0.02, 0.01],
  ]),
  S(0.34, [1, 0.1, 0], [
    [0, [-0.44, 0.58, 0.1], [-0.55, 0.75, -0.2], -0.4, 0.02, 0.02, 0.01],
    [0.34, [-0.2, 0.98, -0.02], [0.02, 0.36, -0.93], -0.24, -0.2, -0.1, -0.03],
    [0.43, [-0.14, 0.9, 0.34], [0, 0.86, 0.5], -0.04, -0.02, 0.06, 0],
    [0.5, [-0.08, 0.52, 0.55], [0, 0.08, 1], 0.1, 0.26, 0.2, 0.1],
    [0.62, [-0.02, 0.18, 0.46], [0.08, -0.66, 0.74], 0.18, 0.42, 0.24, 0.15],
    [1, [-0.24, 0.3, 0.32], [-0.05, 0.35, 0.9], -0.08, 0.12, 0.05, 0.04],
  ]),
  // (a skill's blow: up from low on the right, right through)
  S(0.3, [1, -0.75, 0], [
    [0, [-0.4, 0.32, 0.2], [-0.2, 0.3, 0.8], -0.2, 0.06, 0, 0.02],
    [0.3, [-0.5, 0.16, -0.14], [-0.35, -0.45, -0.8], -0.8, 0.2, -0.05, 0.12],
    [0.42, [-0.36, 0.26, 0.36], [-0.4, -0.3, 0.86], -0.2, 0.16, 0.12, 0.1],
    [0.5, [-0.04, 0.52, 0.55], [0.1, 0.25, 0.96], 0.24, 0.08, 0.2, 0.05],
    [0.63, [0.2, 0.92, 0.26], [0.6, 0.78, 0.1], 0.6, -0.1, 0.16, -0.02],
    [1, [0.1, 0.6, 0.34], [0.5, 0.75, 0.3], 0.3, 0.02, 0.04, 0.01],
  ]),
];

/** A thin point: straight in, a cut across the hand, then the long lunge. */
const POINT: Swing[] = [
  S(0.3, [1, 0, 0], [
    [0, [-0.3, 0.44, 0.24], [0, 0.35, 0.93], -0.2, 0.02, 0, 0],
    [0.3, [-0.4, 0.5, -0.1], [0.06, 0.1, 0.99], -0.66, -0.04, -0.08, 0.05],
    [0.42, [-0.26, 0.54, 0.34], [0.03, 0.04, 1], -0.1, 0.1, 0.12, 0.08],
    [0.5, [-0.08, 0.56, 0.62], [0, 0, 1], 0.34, 0.2, 0.26, 0.12],
    [0.62, [-0.1, 0.54, 0.58], [0, 0.02, 1], 0.32, 0.18, 0.22, 0.11],
    [1, [-0.2, 0.48, 0.3], [0.3, 0.3, 0.88], 0.05, 0.05, 0.04, 0.02],
  ]),
  { ...BLADE[1] },
  S(0.36, [1, 0, 0], [
    [0, [-0.44, 0.56, 0.12], [-0.4, 0.7, 0.3], -0.4, 0.02, 0, 0],
    [0.36, [-0.4, 0.62, -0.16], [0.08, 0.06, 0.99], -0.78, -0.08, -0.16, 0.08],
    [0.44, [-0.2, 0.6, 0.42], [0.02, 0, 1], 0, 0.14, 0.2, 0.14],
    [0.5, [-0.04, 0.6, 0.64], [0, -0.04, 1], 0.42, 0.3, 0.38, 0.2],
    [0.66, [-0.06, 0.58, 0.6], [0, -0.02, 1], 0.4, 0.28, 0.34, 0.19],
    [1, [-0.28, 0.42, 0.28], [0, 0.35, 0.93], -0.1, 0.06, 0.05, 0.04],
  ]),
  { ...BLADE[3] },
];

/** Both hands, and the whole back in it: wide, slow to start and hard to stop. */
const HEAVY: Swing[] = [
  S(0.34, [1, 0.8, 0], [
    [0, [-0.14, 0.36, 0.36], [-0.1, 0.8, 0.5], -0.2, 0.06, 0, 0.03],
    [0.34, [-0.26, 0.74, 0.2], [-0.6, 0.62, -0.5], -0.95, -0.06, -0.1, 0.05],
    [0.44, [-0.16, 0.6, 0.42], [-0.42, 0.36, 0.83], -0.3, 0.12, 0.06, 0.08],
    [0.51, [-0.02, 0.4, 0.5], [0.24, -0.02, 0.97], 0.3, 0.26, 0.18, 0.13],
    [0.64, [0.14, 0.2, 0.4], [0.9, -0.4, 0.2], 0.85, 0.3, 0.2, 0.14],
    [1, [0.1, 0.28, 0.36], [0.9, 0, 0.05], 0.7, 0.14, 0.06, 0.06],
  ]),
  S(0.3, [0, -1, 0], [
    [0, [0.1, 0.28, 0.36], [0.9, 0, 0.05], 0.7, 0.14, 0.06, 0.06],
    [0.3, [0.14, 0.42, 0.3], [0.85, 0.2, -0.5], 1.0, 0.06, -0.02, 0.09],
    [0.42, [0.06, 0.42, 0.46], [0.6, 0.06, 0.8], 0.4, 0.14, 0.08, 0.1],
    [0.51, [-0.08, 0.42, 0.48], [-0.2, 0.02, 0.98], -0.2, 0.18, 0.16, 0.11],
    [0.64, [-0.24, 0.44, 0.34], [-0.95, 0.12, 0.1], -0.85, 0.14, 0.14, 0.1],
    [1, [-0.2, 0.56, 0.3], [-0.6, 0.75, -0.2], -0.7, 0.04, 0.04, 0.05],
  ]),
  S(0.38, [1, 0, 0], [
    [0, [-0.2, 0.56, 0.3], [-0.6, 0.75, -0.2], -0.6, 0.04, 0.04, 0.05],
    [0.38, [-0.06, 0.98, 0.1], [0, 0.3, -0.95], -0.1, -0.26, -0.14, -0.05],
    [0.45, [-0.06, 0.88, 0.36], [0, 0.88, 0.46], 0, 0, 0.06, 0.02],
    [0.51, [-0.06, 0.44, 0.52], [0, 0.02, 1], 0.04, 0.36, 0.24, 0.17],
    [0.64, [-0.04, 0.12, 0.44], [0, -0.7, 0.7], 0.06, 0.58, 0.3, 0.25],
    [1, [-0.12, 0.3, 0.38], [-0.05, 0.5, 0.86], -0.1, 0.16, 0.06, 0.06],
  ]),
  S(0.34, [1, -0.8, 0], [
    [0, [-0.14, 0.32, 0.36], [-0.2, 0.3, 0.8], -0.3, 0.1, 0, 0.05],
    [0.34, [-0.3, 0.2, 0.2], [-0.55, -0.4, -0.72], -1.05, 0.26, -0.06, 0.18],
    [0.44, [-0.18, 0.3, 0.42], [-0.45, -0.24, 0.86], -0.3, 0.2, 0.14, 0.15],
    [0.51, [-0.02, 0.5, 0.52], [0.12, 0.24, 0.96], 0.3, 0.08, 0.24, 0.08],
    [0.64, [0.1, 0.86, 0.26], [0.62, 0.78, -0.1], 0.9, -0.12, 0.18, 0],
    [1, [0.02, 0.5, 0.36], [0.4, 0.8, 0.3], 0.3, 0.04, 0.04, 0.03],
  ]),
];

/** A long shaft: the point first, then the length of it swept round, then up and down through. */
const SHAFT: Swing[] = [
  S(0.32, [1, 0, 0], [
    [0, [-0.24, 0.32, 0.2], [0.2, 0.3, 0.92], -0.3, 0.06, 0, 0.04],
    [0.32, [-0.4, 0.36, -0.14], [0.34, 0.12, 0.93], -0.85, 0, -0.1, 0.1],
    [0.42, [-0.3, 0.42, 0.2], [0.16, 0.06, 0.98], -0.35, 0.12, 0.12, 0.12],
    [0.5, [-0.14, 0.46, 0.5], [0, 0.02, 1], 0.2, 0.24, 0.3, 0.16],
    [0.62, [-0.16, 0.44, 0.46], [0, 0.04, 1], 0.16, 0.22, 0.26, 0.15],
    [1, [-0.24, 0.36, 0.24], [0.5, 0.3, 0.8], 0.1, 0.08, 0.05, 0.05],
  ]),
  S(0.3, [0, -1, 0.1], [
    [0, [-0.2, 0.36, 0.26], [0.6, 0.3, 0.7], 0.3, 0.08, 0.04, 0.05],
    [0.3, [-0.06, 0.42, 0.3], [0.96, 0.2, -0.1], 0.9, 0.04, 0, 0.09],
    [0.42, [-0.08, 0.42, 0.4], [0.62, 0.08, 0.78], 0.4, 0.12, 0.08, 0.1],
    [0.5, [-0.12, 0.42, 0.42], [-0.15, 0.02, 0.99], -0.15, 0.16, 0.14, 0.11],
    [0.63, [-0.22, 0.42, 0.32], [-0.95, 0.06, 0.2], -0.8, 0.12, 0.1, 0.1],
    [1, [-0.24, 0.5, 0.26], [-0.6, 0.75, 0], -0.6, 0.04, 0.03, 0.05],
  ]),
  { ...HEAVY[2] },
  { ...HEAVY[3] },
];

/** Short and quick: in and out, off the front foot. */
const KNIFE: Swing[] = [
  S(0.24, [1, 0.5, 0], [
    [0, [-0.3, 0.46, 0.3], [0.1, 0.5, 0.8], -0.2, 0.08, 0.02, 0.05],
    [0.24, [-0.42, 0.62, 0.12], [-0.2, 0.7, 0.4], -0.55, 0.02, -0.04, 0.05],
    [0.38, [-0.24, 0.58, 0.48], [0.1, 0.25, 0.95], 0, 0.14, 0.14, 0.08],
    [0.48, [0.04, 0.46, 0.55], [0.7, 0, 0.7], 0.4, 0.22, 0.2, 0.1],
    [0.6, [0.2, 0.36, 0.4], [0.95, -0.2, 0.1], 0.6, 0.2, 0.16, 0.1],
    [1, [0.16, 0.42, 0.34], [0.85, 0.2, 0.3], 0.4, 0.12, 0.06, 0.06],
  ]),
  S(0.22, [0, -1, 0], [
    [0, [0.16, 0.42, 0.34], [0.85, 0.2, 0.3], 0.4, 0.12, 0.06, 0.06],
    [0.22, [0.2, 0.54, 0.26], [0.9, 0.25, 0], 0.64, 0.08, 0.02, 0.07],
    [0.38, [0.02, 0.54, 0.52], [0.5, 0.1, 0.85], 0.2, 0.14, 0.14, 0.09],
    [0.48, [-0.24, 0.52, 0.52], [-0.3, 0.05, 0.95], -0.2, 0.18, 0.18, 0.1],
    [0.6, [-0.48, 0.48, 0.3], [-0.95, 0, 0.3], -0.5, 0.14, 0.12, 0.09],
    [1, [-0.42, 0.44, 0.2], [-0.3, 0.3, 0.9], -0.45, 0.08, 0.04, 0.05],
  ]),
  S(0.32, [1, 0, 0], [
    [0, [-0.42, 0.44, 0.18], [-0.2, 0.3, 0.93], -0.45, 0.08, 0.02, 0.05],
    [0.32, [-0.42, 0.4, -0.16], [0.1, 0.1, 0.99], -0.8, 0.06, -0.1, 0.12],
    [0.42, [-0.24, 0.5, 0.4], [0.04, 0.1, 0.99], 0, 0.2, 0.2, 0.14],
    [0.49, [-0.04, 0.56, 0.62], [0, 0.14, 0.99], 0.45, 0.3, 0.34, 0.15],
    [0.62, [-0.06, 0.56, 0.58], [0, 0.14, 0.99], 0.42, 0.28, 0.3, 0.14],
    [1, [-0.28, 0.46, 0.3], [0.05, 0.45, 0.88], -0.15, 0.08, 0.04, 0.05],
  ]),
  { ...BLADE[3] },
];

/** Bare hands: right straight, left hook, and the right again from underneath. */
const FISTS: Swing[] = [
  S(0.28, [1, 0, 0], [
    [0, [-0.24, 0.56, 0.26], [0, 1, 0], -0.2, 0.08, 0, 0.04],
    [0.28, [-0.34, 0.52, 0.06], [0, 1, 0], -0.66, 0.02, -0.06, 0.06],
    [0.46, [-0.06, 0.62, 0.6], [0, 1, 0], 0.5, 0.18, 0.2, 0.08],
    [0.58, [-0.08, 0.62, 0.56], [0, 1, 0], 0.46, 0.16, 0.18, 0.08],
    [1, [-0.24, 0.56, 0.28], [0, 1, 0], 0.1, 0.1, 0.04, 0.05],
  ], [{ t: 0, h: [0.22, 0.6, 0.32] }, { t: 1, h: [0.22, 0.58, 0.26] }]),
  S(0.26, [1, 0, 0], [
    [0, [-0.24, 0.56, 0.28], [0, 1, 0], 0.1, 0.1, 0.04, 0.05],
    [0.26, [-0.2, 0.6, 0.26], [0, 1, 0], 0.62, 0.04, -0.02, 0.07],
    [0.48, [-0.22, 0.6, 0.24], [0, 1, 0], -0.5, 0.14, 0.16, 0.08],
    [0.62, [-0.22, 0.6, 0.24], [0, 1, 0], -0.6, 0.12, 0.14, 0.08],
    [1, [-0.24, 0.56, 0.26], [0, 1, 0], -0.2, 0.08, 0.02, 0.05],
  ], [{ t: 0, h: [0.22, 0.58, 0.26] }, { t: 0.26, h: [0.5, 0.52, 0.1] }, { t: 0.4, h: [0.4, 0.62, 0.42] }, { t: 0.5, h: [0, 0.62, 0.56] }, { t: 0.64, h: [-0.08, 0.6, 0.46] }, { t: 1, h: [0.2, 0.58, 0.28] }]),
  S(0.34, [1, 0, 0], [
    [0, [-0.24, 0.56, 0.26], [0, 1, 0], -0.2, 0.08, 0.02, 0.05],
    [0.34, [-0.36, 0.14, 0.02], [0, 1, 0], -0.8, 0.26, -0.04, 0.2],
    [0.44, [-0.22, 0.3, 0.44], [0, 1, 0], -0.05, 0.18, 0.14, 0.14],
    [0.52, [-0.04, 0.8, 0.5], [0, 1, 0], 0.5, -0.06, 0.2, -0.02],
    [0.64, [-0.02, 0.94, 0.34], [0, 1, 0], 0.55, -0.14, 0.16, -0.04],
    [1, [-0.24, 0.56, 0.26], [0, 1, 0], -0.1, 0.06, 0.03, 0.04],
  ], [{ t: 0, h: [0.2, 0.58, 0.28] }, { t: 0.4, h: [0.18, 0.62, 0.32] }, { t: 1, h: [0.22, 0.6, 0.3] }]),
];
FISTS.push(FISTS[2]);

/** The way each family fights, and where the other hand takes the shaft (metres along it from the weapon hand), if it does. */
const STYLE: Record<string, { set: Swing[]; grip?: number }> = {
  sword: { set: BLADE }, sabre: { set: BLADE }, falchion: { set: BLADE }, longsword: { set: BLADE }, axe: { set: BLADE }, mace: { set: BLADE }, flail: { set: BLADE },
  rapier: { set: POINT }, dagger: { set: KNIFE },
  greatsword: { set: HEAVY, grip: -0.17 }, greataxe: { set: HEAVY, grip: 0.3 }, hammer: { set: HEAVY, grip: -0.12 }, cleaver: { set: HEAVY, grip: -0.12 },
  halberd: { set: SHAFT, grip: 0.46 }, spear: { set: SHAFT, grip: 0.46 }, scythe: { set: HEAVY, grip: 0.42 }, staff: { set: SHAFT, grip: 0.46 },
};
export function styleOf(family: string, armed: boolean): { set: Swing[]; grip?: number } {
  return armed ? STYLE[family] ?? STYLE.sword : { set: FISTS };
}

/** How each stands ready between blows: the weapon hand, where the weapon points, the other hand, and the turn of the body. */
export interface Ready { h: [number, number, number]; d: [number, number, number]; off: [number, number, number]; turn: number; lean: number }
const READY_BLADE: Ready = { h: [-0.28, 0.32, 0.34], d: [0.16, 0.62, 0.76], off: [0.36, 0.34, 0.26], turn: -0.26, lean: 0.1 };
const READY: Record<string, Ready> = {
  rapier: { h: [-0.2, 0.44, 0.44], d: [0.02, 0.2, 0.98], off: [0.42, 0.5, -0.14], turn: -0.5, lean: 0.04 },
  dagger: { h: [-0.24, 0.4, 0.4], d: [0.3, 0.45, 0.84], off: [0.24, 0.5, 0.36], turn: -0.2, lean: 0.2 },
  greatsword: { h: [-0.1, 0.24, 0.4], d: [-0.12, 0.66, 0.74], off: [0, 0, 0], turn: -0.22, lean: 0.12 },
  hammer: { h: [-0.12, 0.26, 0.4], d: [-0.4, 0.86, 0.3], off: [0, 0, 0], turn: -0.26, lean: 0.12 },
  greataxe: { h: [-0.18, 0.22, 0.32], d: [0.42, 0.72, 0.55], off: [0, 0, 0], turn: -0.3, lean: 0.14 },
  spear: { h: [-0.3, 0.2, 0.12], d: [0.4, 0.32, 0.86], off: [0, 0, 0], turn: -0.5, lean: 0.12 },
  fists: { h: [-0.2, 0.58, 0.34], d: [0, 1, 0], off: [0.2, 0.6, 0.38], turn: -0.22, lean: 0.12 },
};
READY.cleaver = READY.hammer; READY.scythe = READY.greataxe; READY.halberd = READY.spear; READY.staff = READY.spear;
export function readyOf(family: string, armed: boolean): Ready { return armed ? READY[family] ?? READY_BLADE : READY.fists; }

/** A moment of a swing, read off its keys on a smooth curve. */
export interface Moment { h: THREE.Vector3; d: THREE.Vector3; e: THREE.Vector3; off: THREE.Vector3; turn: number; lean: number; on: number; dip: number }
export const moment = (): Moment => ({ h: new THREE.Vector3(), d: new THREE.Vector3(), e: new THREE.Vector3(), off: new THREE.Vector3(), turn: 0, lean: 0, on: 0, dip: 0 });

/** A curve through uneven keys: its slope at each is the average of what's either side of it. */
function curve<T extends { t: number }>(keys: T[], u: number, get: (k: T) => number): number {
  let i = 0; while (i < keys.length - 2 && u > keys[i + 1].t) i++;
  const a = keys[i], b = keys[i + 1], span = Math.max(1e-5, b.t - a.t), k = Math.min(1, Math.max(0, (u - a.t) / span));
  const slope = (j: number) => {
    if (j <= 0 || j >= keys.length - 1) return 0;
    const p = keys[j - 1], q = keys[j + 1], c = keys[j];
    const l = (get(c) - get(p)) / Math.max(1e-5, c.t - p.t), r = (get(q) - get(c)) / Math.max(1e-5, q.t - c.t);
    return l * r <= 0 ? 0 : (l + r) / 2; // (at a turning point it stops: no swinging past the draw-back)
  };
  const m0 = slope(i) * span, m1 = slope(i + 1) * span, k2 = k * k, k3 = k2 * k;
  return (2 * k3 - 3 * k2 + 1) * get(a) + (k3 - 2 * k2 + k) * m0 + (3 * k2 - 2 * k3) * get(b) + (k3 - k2) * m1;
}

const N = new THREE.Vector3();
export function readSwing(s: Swing, u: number, out: Moment): Moment {
  const K = s.keys;
  out.h.set(curve(K, u, (k) => k.h[0]), curve(K, u, (k) => k.h[1]), curve(K, u, (k) => k.h[2]));
  out.d.set(curve(K, u, (k) => k.d[0]), curve(K, u, (k) => k.d[1]), curve(K, u, (k) => k.d[2])).normalize();
  // the edge leads: square to the weapon, in the plane of the cut
  out.e.crossVectors(N.set(...s.n), out.d);
  if (out.e.lengthSq() < 0.01) out.e.set(0, -1, 0);
  out.e.normalize();
  if (s.off) { const O = s.off; out.off.set(curve(O, u, (k) => k.h[0]), curve(O, u, (k) => k.h[1]), curve(O, u, (k) => k.h[2])); }
  out.turn = curve(K, u, (k) => k.turn); out.lean = curve(K, u, (k) => k.lean); out.on = curve(K, u, (k) => k.on); out.dip = curve(K, u, (k) => k.dip);
  return out;
}
