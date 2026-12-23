import * as THREE from 'three';
import { brandTorch, heldFamily, heldObject, isRod, isShield, offhandObject, type Appearance, type WeaponFamily } from '../entities/humanoid';
import { buildArm } from './fpArms';

// First person, your own hands (owner 2026-11-27: "work on first person"; "the crawler kit could prob help the first
// person view and also armor and weapons"). Zoomed all the way in, you used to see the world and nothing of yourself.
// Now your forearms come up into the bottom of the view, in your own sleeves, cuffs, bracers and gloves, holding what
// you hold: the weapon from your belt drawn as the world sees it, the pick, the axe, the rod, and in the left hand a
// shield, a lamp or a book.
//
// The way of it is the dark-crawler kit's (~/.claude/skills/dark-crawler-kit, p16_weapons.js), made over in our blocks:
// - The hands live in camera space and are drawn in a pass of their own over the frame, the depth cleared first, so
//   they never sink into a wall you stand against.
// - Each pose is a hand position and the direction the blade points; the forearm is solved from a shoulder below the
//   view, so it always trails out of frame and never floats.
// - Swings are keyframed (a three-blow chain, the heavy cleave, the chop, the pick, the cast), sampled by how far
//   through the blow the game's own timer is, and eased toward with a stiffness that's high in a swing and soft at rest.
// - On top: breathing at rest, a walking bob that quickens at a run, a lag behind the mouse, a ribbon of light behind
//   the blade through the cut, and a jolt when a blow lands (with the game's hitstop and camera kick, Game.ts).
//
// Lit by the sky's own two lights, copied in each frame, darker under a roof and in the ground.

/** A pose: the hand's position (camera space: x right, y up, -z ahead) and the way the blade points. */
type Pose = [number, number, number, number, number, number];
type Key = [number, ...Pose];

// (owner 2026-11-27: "arms in first person need to be more natural positioion"): the fist rests low in the right corner, a
// little way out from the eye, the blade angled forward and in over the ground ahead rather than standing up in the view
// (owner 2026-11-27, docs/briefs/first-person-arms.md: the concept's right hand low on the right, the fingers round the grip
// and the blade rising up and a little out; the left hand low on the left, open and easy, palm down)
const READY: Pose = [0.59, -0.23, -0.78, 0.22, 0.8, -0.56];
const K = (t: number, p: Pose): Key => [t, ...p];
/** The breaststroke, one hand's half of it (the other is its mirror): together out ahead, round and back, and in under the chest. */
const STROKE: Key[] = [
  [0, 0.2, -0.46, -0.52, -0.2, 0.25, -0.75], [0.3, 0.1, -0.16, -0.98, -0.1, 0.12, -0.35], [0.46, 0.13, -0.15, -1.02, -0.1, 0.0, -0.2],
  [0.72, 0.62, -0.2, -0.8, -0.15, -0.55, -0.9], [0.88, 0.66, -0.42, -0.5, -0.3, -0.35, -1.0], [1, 0.2, -0.46, -0.52, -0.2, 0.25, -0.75],
];
/** Swings, in seconds at a pace of 1 (sampled by the fraction of the blow done, so a faster pace swings faster). */
const SWINGS: Record<string, Key[]> = {
  // right to left, then left to right, then down the middle: Strike's chain (combo 0, 1, 2). Each passes point-forward
  // through the middle, so the edge crosses what's in front of you instead of flicking up past it. A key at READY is the
  // weapon's own rest (sample).
  s1: [K(0, READY), [0.13, 0.54, -0.02, -0.55, 0.85, 0.55, 0.15], [0.19, 0.32, -0.12, -0.72, 0.45, 0.35, -0.8], [0.25, 0.06, -0.2, -0.8, -0.25, 0.15, -0.95], [0.31, -0.22, -0.34, -0.66, -0.9, -0.15, -0.4], [0.39, -0.3, -0.44, -0.56, -0.85, -0.4, -0.05], K(0.6, READY)],
  s2: [K(0, READY), [0.13, -0.24, -0.06, -0.6, -0.9, 0.45, 0.1], [0.19, -0.1, -0.14, -0.72, -0.5, 0.3, -0.8], [0.25, 0.14, -0.2, -0.8, 0.25, 0.12, -0.95], [0.31, 0.42, -0.3, -0.66, 0.9, -0.1, -0.4], [0.39, 0.52, -0.4, -0.56, 0.85, -0.35, -0.05], K(0.6, READY)],
  s3: [K(0, READY), [0.2, 0.24, 0.12, -0.5, 0.05, 0.85, 0.5], [0.27, 0.16, -0.02, -0.66, 0.0, 0.6, -0.75], [0.33, 0.1, -0.22, -0.8, -0.02, 0.0, -1], [0.41, 0.08, -0.44, -0.68, -0.03, -0.6, -0.8], K(0.7, READY)],
  // Cleave: wound up high and over the shoulder, then all the way across and down
  cleave: [K(0, READY), [0.17, 0.52, 0.06, -0.5, 0.8, 0.62, 0.35], [0.24, 0.34, -0.05, -0.72, 0.5, 0.38, -0.8], [0.3, 0.02, -0.18, -0.82, -0.25, 0.15, -0.95], [0.36, -0.28, -0.36, -0.66, -0.92, -0.2, -0.35], [0.45, -0.34, -0.5, -0.54, -0.85, -0.5, 0.0], K(0.66, READY)],
  // a dagger: a straight stab, a reverse cut back across, and a stab brought down from above
  d1: [K(0, READY), [0.08, 0.58, -0.34, -0.46, -0.1, 0.4, -0.9], [0.17, 0.2, -0.3, -0.98, -0.2, 0.42, -0.88], [0.22, 0.21, -0.31, -0.95, -0.2, 0.43, -0.88], K(0.42, READY)],
  d2: [K(0, READY), [0.09, -0.2, -0.12, -0.62, -0.9, 0.3, -0.2], [0.16, 0.08, -0.18, -0.86, 0.0, 0.15, -1], [0.22, 0.44, -0.28, -0.66, 0.92, 0.0, -0.35], K(0.42, READY)],
  d3: [K(0, READY), [0.14, 0.3, 0.2, -0.5, 0.0, 0.7, -0.6], [0.23, 0.09, -0.12, -0.92, -0.04, -0.35, -0.95], [0.3, 0.08, -0.3, -0.86, 0.0, -0.55, -0.85], K(0.52, READY)],
  // a rapier: a thrust, a thrust from the low line, and the long lunge
  r1: [K(0, READY), [0.1, 0.5, -0.4, -0.48, -0.1, 0.36, -0.93], [0.19, 0.2, -0.32, -1.04, -0.14, 0.27, -0.95], [0.25, 0.21, -0.34, -1.0, -0.14, 0.29, -0.95], K(0.48, READY)],
  r2: [K(0, READY), [0.1, -0.16, -0.5, -0.56, 0.2, 0.45, -0.87], [0.19, -0.1, -0.34, -1.02, 0.1, 0.3, -0.95], [0.25, -0.1, -0.36, -0.98, 0.1, 0.32, -0.94], K(0.48, READY)],
  r3: [K(0, READY), [0.17, 0.54, -0.3, -0.36, -0.12, 0.25, -0.96], [0.27, 0.16, -0.27, -1.22, -0.11, 0.2, -0.97], [0.36, 0.17, -0.29, -1.16, -0.11, 0.22, -0.97], K(0.62, READY)],
  // an axe or a mace: chopped down across, back, and straight down
  a1: [K(0, READY), [0.16, 0.5, 0.12, -0.5, 0.5, 0.85, 0.3], [0.23, 0.3, -0.05, -0.72, 0.2, 0.5, -0.85], [0.29, 0.06, -0.26, -0.8, -0.3, -0.15, -0.92], [0.37, -0.12, -0.46, -0.64, -0.55, -0.65, -0.5], K(0.62, READY)],
  // two hands on a great weapon: the hands turn in front of you, the head goes all the way round
  g1: [K(0, READY), [0.22, 0.38, -0.04, -0.86, 0.8, 0.58, 0.22], [0.3, 0.26, -0.12, -0.98, 0.42, 0.32, -0.85], [0.37, 0.08, -0.2, -1.02, -0.3, 0.12, -0.94], [0.44, -0.12, -0.32, -0.92, -0.9, -0.18, -0.38], [0.53, -0.16, -0.4, -0.86, -0.86, -0.42, 0.0], K(0.78, READY)],
  g2: [K(0, READY), [0.22, -0.12, -0.06, -0.86, -0.84, 0.5, 0.2], [0.3, 0.0, -0.13, -0.98, -0.45, 0.3, -0.85], [0.37, 0.14, -0.2, -1.02, 0.28, 0.12, -0.94], [0.44, 0.34, -0.3, -0.92, 0.9, -0.15, -0.38], [0.53, 0.4, -0.38, -0.86, 0.86, -0.38, 0.0], K(0.78, READY)],
  g3: [K(0, READY), [0.24, 0.16, 0.12, -0.78, 0.0, 0.85, 0.55], [0.32, 0.14, 0.02, -0.92, 0.0, 0.55, -0.8], [0.39, 0.12, -0.2, -1.02, 0.0, -0.05, -1], [0.47, 0.12, -0.4, -0.92, 0.0, -0.62, -0.78], K(0.82, READY)],
  // a spear in both hands: driven at the middle, driven from above, then swept round
  p1: [K(0, READY), [0.15, 0.46, -0.44, -0.52, -0.22, 0.24, -0.94], [0.27, 0.26, -0.34, -1.02, -0.17, 0.2, -0.96], [0.34, 0.27, -0.35, -0.98, -0.17, 0.21, -0.96], K(0.6, READY)],
  p2: [K(0, READY), [0.15, 0.44, 0.06, -0.56, -0.2, -0.04, -0.98], [0.27, 0.28, -0.02, -1.02, -0.18, -0.12, -0.98], [0.34, 0.29, -0.03, -0.98, -0.18, -0.12, -0.98], K(0.6, READY)],
  p3: [K(0, READY), [0.2, 0.36, -0.14, -0.86, 0.85, 0.28, -0.35], [0.3, 0.14, -0.2, -1.02, 0.1, 0.12, -1], [0.38, -0.08, -0.28, -0.94, -0.85, 0.08, -0.45], [0.46, -0.12, -0.32, -0.88, -0.92, -0.1, -0.2], K(0.72, READY)],
  // empty hands: the right straight out, the left round after it, then the right up from below
  f1: [K(0, READY), [0.07, 0.52, -0.3, -0.46, -0.3, 1, 0.1], [0.17, 0.12, -0.14, -1.0, -0.5, 0.86, 0.0], [0.22, 0.14, -0.16, -0.96, -0.5, 0.86, 0.0], K(0.42, READY)],
  f3: [K(0, READY), [0.12, 0.3, -0.72, -0.5, -0.9, 0.2, -0.3], [0.24, 0.1, 0.02, -0.82, -0.95, 0.1, -0.2], [0.3, 0.12, 0.04, -0.8, -0.95, 0.1, -0.2], K(0.54, READY)],
  // a tool brought down on rock or a trunk (looped while you work)
  chop: [[0, 0.34, 0.06, -0.5, 0.05, 0.9, 0.42], [0.32, 0.36, 0.12, -0.46, 0.02, 0.95, 0.3], [0.46, 0.18, -0.36, -0.66, 0.02, -0.25, -0.97], [0.6, 0.2, -0.32, -0.64, 0.02, -0.15, -0.99], [0.8, 0.34, 0.06, -0.5, 0.05, 0.9, 0.42]],
  // a skill from the hand: drawn back, then pushed out
  cast: [K(0, READY), [0.14, 0.3, -0.4, -0.42, 0.0, 0.6, -0.8], [0.26, 0.16, -0.24, -0.86, 0.0, 0.3, -0.95], K(0.7, READY)],
  // the rod: back over the shoulder and out over the water
  fishCast: [[0, 0.36, -0.42, -0.5, 0.0, 0.8, -0.6], [0.3, 0.38, -0.2, -0.36, 0.0, 0.98, 0.2], [0.55, 0.34, -0.36, -0.62, 0.0, 0.5, -0.86], [1.2, 0.36, -0.42, -0.56, 0.0, 0.62, -0.78]],
  // the bow: held out and drawn, then loosed
  shoot: [[0, 0.06, -0.3, -0.62, 0.05, 0.99, -0.1], [0.3, 0.04, -0.27, -0.58, 0.05, 0.99, -0.1], [0.36, 0.06, -0.3, -0.7, 0.05, 0.99, -0.1], [0.62, 0.06, -0.3, -0.62, 0.05, 0.99, -0.1]],
  // the off hand reaching for what's in front of you (picking, opening, patting)
  reach: [[0, -0.3, -0.62, -0.5, 0.4, 0.8, -0.4], [0.35, -0.14, -0.42, -0.72, 0.2, 0.3, -0.93], [0.7, -0.14, -0.44, -0.7, 0.2, 0.35, -0.9], [1.1, -0.3, -0.62, -0.5, 0.4, 0.8, -0.4]],
};
/** The left fist's hook, the second blow with empty hands (the right stays up by the chin). */
const HOOK_L: Key[] = [[0, -0.42, -0.3, -0.62, 0.3, 1, 0], [0.09, -0.6, -0.16, -0.5, 0.4, 0.9, 0.1], [0.18, -0.1, -0.12, -0.96, 0.6, 0.8, 0.0], [0.23, 0.0, -0.14, -0.92, 0.7, 0.7, 0.0], [0.42, -0.42, -0.3, -0.62, 0.3, 1, 0]];
const GUARD_R: Pose = [0.4, -0.3, -0.62, -0.3, 1, 0], GUARD_L: Pose = [-0.42, -0.3, -0.62, 0.3, 1, 0];
/** Strike's three blows, by what's in your hand: a dagger stabs, a spear thrusts, a great blade turns in both hands. */
const CHAINS: Partial<Record<WeaponFamily, [string, string, string]>> = {
  dagger: ['d1', 'd2', 'd3'], rapier: ['r1', 'r2', 'r3'],
  axe: ['a1', 's2', 's3'], mace: ['a1', 's2', 's3'], flail: ['s1', 's2', 's3'],
  greatsword: ['g1', 'g2', 'g3'], cleaver: ['g1', 'g2', 'g3'], greataxe: ['g1', 'g2', 'g3'], hammer: ['g1', 'g2', 'g3'], scythe: ['g1', 'g2', 'g1'],
  spear: ['p1', 'p2', 'p3'], halberd: ['p1', 'g2', 'g3'], staff: ['g1', 'g2', 'p1'],
};
/**
 * A caster with a staff (owner 2026-12-23: "they shoot spells from both hands but thats what the staff is for"): both
 * hands stay on the wood and every spell leaves its head. What each of the bare-handed moves becomes.
 */
const STAFF_MOVE: Record<string, string> = {
  flick: 'stFlick', cast: 'stCast', castBoth: 'stRaise', channel: 'stChannel', heal: 'stHeal', ward: 'stWard', warcry: 'stRaise',
  throw: 'stCast', slash: 'stCast', backhand: 'stCast', overhead: 'stRaise', slam: 'stRaise', stomp: 'stRaise', thrust: 'stCast', shoot: 'stCast', volley: 'stRaise', leap: 'stRaise', whistle: 'stHeal',
};
/** The staff held to gather a spell: brought in and tipped toward the mark, the light growing at its head. */
const STAFF_HOLD: Pose = [0.4, -0.2, -0.88, -0.02, 0.84, -0.54];
// ---------------------------------------------------------------------------------------------------------------
// The skills (owner 2026-11-27: "first person needs work, lots of skills have no animation need stuff like eso first
// person level triple a"). Every skill on the bar has a move of its own, both hands keyframed: what it is comes from
// the skill (its name and what it does), so a thrust stabs, a spin sweeps the blade all the way across, a slam brings
// both hands down to the ground, a ward puts a palm up behind a disc of light, a heal opens the off hand palm up in a
// gold glow, a cast pushes the open off hand out with the calling's own colour gathered in it.
// (the off hand rests low in the left corner, above the bar, knuckles forward and a little in)
const LIDLE: Pose = [-0.46, -0.27, -0.72, 0.12, -0.92, -0.36];
/** Gathering a spell: the off hand up in front, palm toward the target; an empty right hand beside it. */
const CAST_HOLD_L: Pose = [-0.16, -0.17, -0.78, 0.15, 0.15, -1];
const CAST_HOLD_R: Pose = [0.16, -0.17, -0.78, -0.15, 0.2, -0.95];
/** A move: keys for the right hand, the left, how long it lasts, which hands glow (and from when), and its kick. */
export interface Move { /** the staff's head lights (from, to), and how brightly */ tip?: [number, number, number]; R?: Key[]; L?: Key[]; dur: number; open?: boolean; glow?: 'L' | 'R' | 'both'; glowAt?: [number, number]; ward?: boolean; kickAt?: number; kick?: number; trail?: [number, number] }
const MOVES: Record<string, Move> = {
  slash: { R: SWINGS.s1, L: [K(0, LIDLE), [0.2, -0.56, -0.62, -0.5, 0.4, 0.2, -0.9], K(0.6, LIDLE)], dur: 0.6, trail: [0.12, 0.36] },
  backhand: { R: SWINGS.s2, dur: 0.6, trail: [0.12, 0.34] },
  overhead: { R: SWINGS.s3, dur: 0.7, trail: [0.18, 0.4], kickAt: 0.36, kick: 0.05 },
  thrust: { R: [K(0, READY), [0.12, 0.38, -0.32, -0.4, -0.05, 0.2, -0.98], [0.2, 0.08, -0.2, -0.95, -0.02, 0.08, -1], [0.3, 0.1, -0.22, -0.9, -0.02, 0.1, -1], K(0.5, READY)], dur: 0.5, trail: [0.12, 0.26] },
  flurry: { R: [K(0, READY), [0.08, 0.08, -0.2, -0.92, 0, 0.08, -1], [0.14, 0.35, -0.3, -0.5, 0, 0.2, -1], [0.22, -0.05, -0.15, -0.92, 0, 0.1, -1], [0.28, 0.35, -0.3, -0.5, 0, 0.2, -1], [0.36, 0.15, -0.25, -0.95, 0, 0.05, -1], K(0.6, READY)], dur: 0.6, trail: [0.04, 0.4] },
  spin: { R: [K(0, READY), [0.12, 0.75, -0.15, -0.35, 0.95, 0.15, 0.2], [0.26, 0.1, -0.2, -0.75, 0.2, 0.1, -1], [0.38, -0.75, -0.2, -0.4, -0.95, 0.1, 0.15], K(0.7, READY)], L: [K(0, LIDLE), [0.2, -0.72, -0.5, -0.3, 0.3, 0.3, -0.9], K(0.7, LIDLE)], dur: 0.7, trail: [0.1, 0.42], kickAt: 0.26, kick: 0.04 },
  slam: { R: [K(0, READY), [0.22, 0.2, 0.25, -0.45, 0.05, 0.95, 0.3], [0.34, 0.08, -0.36, -0.72, 0.02, -0.6, -0.8], [0.5, 0.08, -0.34, -0.7, 0.02, -0.55, -0.8], K(0.8, READY)], L: [K(0, LIDLE), [0.22, -0.15, 0.2, -0.45, 0, 0.9, -0.3], [0.34, -0.08, -0.36, -0.72, 0, -0.5, -0.9], [0.5, -0.08, -0.34, -0.7, 0, -0.5, -0.9], K(0.8, LIDLE)], dur: 0.8, trail: [0.24, 0.38], kickAt: 0.34, kick: 0.16 },
  leap: { R: [K(0, READY), [0.3, 0.25, 0.3, -0.4, 0.05, 0.95, 0.3], [0.44, 0.08, -0.38, -0.72, 0.02, -0.6, -0.8], [0.6, 0.08, -0.34, -0.7, 0.02, -0.55, -0.8], K(0.9, READY)], L: [K(0, LIDLE), [0.3, -0.25, 0.1, -0.4, 0, 0.9, -0.3], [0.44, -0.2, -0.38, -0.6, 0, -0.5, -0.9], K(0.9, LIDLE)], dur: 0.9, trail: [0.32, 0.48], kickAt: 0.44, kick: 0.2 },
  bash: { L: [K(0, LIDLE), [0.1, -0.42, -0.45, -0.4, 0.3, 0.1, -0.9], [0.2, -0.1, -0.25, -0.88, 0.05, 0, -1], [0.32, -0.12, -0.27, -0.85, 0.05, 0, -1], K(0.55, LIDLE)], R: [K(0, READY), [0.15, 0.62, -0.45, -0.45, 0.1, 0.6, -0.6], K(0.55, READY)], dur: 0.55, kickAt: 0.2, kick: 0.08 },
  uppercut: { R: [K(0, READY), [0.14, 0.2, -0.6, -0.5, 0.1, -0.4, -0.9], [0.26, 0.05, 0.1, -0.75, 0, 0.95, -0.3], K(0.55, READY)], dur: 0.55, trail: [0.14, 0.3], kickAt: 0.26, kick: 0.05 },
  warcry: { R: [K(0, READY), [0.15, 0.45, 0.15, -0.55, 0, 1, 0.1], [0.55, 0.45, 0.18, -0.55, 0, 1, 0.1], K(0.8, READY)], L: [K(0, LIDLE), [0.15, -0.4, 0.12, -0.55, 0, 1, 0.1], [0.55, -0.4, 0.15, -0.55, 0, 1, 0.1], K(0.8, LIDLE)], dur: 0.8, kickAt: 0.15, kick: 0.1 },
  // A caster's light attack: the off hand snaps forward past the staff and lets a small bolt go, quick enough to keep up
  flick: { L: [K(0, LIDLE), [0.07, -0.24, -0.24, -0.6, -0.2, 0.4, -0.9], [0.15, -0.1, -0.15, -0.9, 0, 0.1, -1], K(0.4, LIDLE)], R: [K(0, READY), [0.12, 0.56, -0.24, -0.84, 0.1, 0.8, -0.5], K(0.4, READY)], dur: 0.4, open: true, glow: 'L', glowAt: [0.02, 0.22], kickAt: 0.14, kick: 0.025 },
  cast: { L: [K(0, LIDLE), [0.14, -0.3, -0.35, -0.4, 0.1, 0.5, -0.85], [0.26, -0.08, -0.15, -0.88, 0, 0.1, -1], [0.4, -0.08, -0.15, -0.85, 0, 0.1, -1], K(0.65, LIDLE)], R: [K(0, READY), [0.2, 0.62, -0.5, -0.55, -0.1, 0.5, -0.85], K(0.65, READY)], dur: 0.65, open: true, glow: 'L', glowAt: [0.05, 0.45] },
  castBoth: { L: [K(0, LIDLE), [0.14, -0.3, -0.35, -0.4, 0.1, 0.5, -0.85], [0.26, -0.1, -0.15, -0.88, 0.2, 0.1, -1], [0.4, -0.1, -0.15, -0.85, 0.2, 0.1, -1], K(0.65, LIDLE)], R: [K(0, READY), [0.14, 0.3, -0.3, -0.45, -0.3, 0.5, -0.8], [0.26, 0.12, -0.15, -0.85, -0.2, 0.2, -0.95], [0.4, 0.12, -0.15, -0.82, -0.2, 0.2, -0.95], K(0.65, READY)], dur: 0.65, open: true, glow: 'both', glowAt: [0.05, 0.45], kickAt: 0.26, kick: 0.05 },
  channel: { L: [K(0, LIDLE), [0.18, -0.12, -0.18, -0.8, 0.15, 0.15, -1], [0.85, -0.12, -0.16, -0.8, 0.15, 0.15, -1], K(1.05, LIDLE)], R: [K(0, READY), [0.18, 0.14, -0.18, -0.8, -0.15, 0.2, -0.95], [0.85, 0.14, -0.16, -0.8, -0.15, 0.2, -0.95], K(1.05, READY)], dur: 1.05, open: true, glow: 'both', glowAt: [0.1, 0.9] },
  heal: { L: [K(0, LIDLE), [0.2, -0.25, -0.35, -0.55, 0.1, 0.9, -0.3], [0.45, -0.2, -0.22, -0.6, 0.05, 0.95, -0.2], K(0.8, LIDLE)], R: [K(0, READY), [0.3, 0.55, -0.3, -0.6, -0.1, 0.6, -0.8], K(0.8, READY)], dur: 0.8, open: true, glow: 'L', glowAt: [0.15, 0.7] },
  ward: { L: [K(0, LIDLE), [0.15, -0.2, -0.15, -0.55, 0, 0.1, -1], [0.6, -0.2, -0.12, -0.55, 0, 0.1, -1], K(0.85, LIDLE)], dur: 0.85, open: true, glow: 'L', glowAt: [0.1, 0.7], ward: true },
  throw: { R: [K(0, READY), [0.16, 0.45, 0.2, -0.2, 0, 0.9, 0.4], [0.28, 0.1, -0.1, -0.95, 0, 0.2, -1], K(0.55, READY)], L: [K(0, LIDLE), [0.16, -0.2, -0.2, -0.8, 0.2, 0.2, -1], K(0.55, LIDLE)], dur: 0.55, trail: [0.16, 0.3] },
  dash: { R: [K(0, READY), [0.1, 0.55, -0.62, -0.3, 0, 0.4, -0.9], [0.3, 0.55, -0.62, -0.35, 0, 0.4, -0.9], K(0.45, READY)], L: [K(0, LIDLE), [0.1, -0.55, -0.62, -0.3, 0.3, 0.4, -0.9], [0.3, -0.55, -0.62, -0.35, 0.3, 0.4, -0.9], K(0.45, LIDLE)], dur: 0.45, kickAt: 0.05, kick: 0.06 },
  stomp: { R: [K(0, READY), [0.18, 0.4, 0.0, -0.5, 0.05, 0.9, 0.2], [0.3, 0.3, -0.4, -0.6, 0.02, -0.3, -0.9], K(0.6, READY)], L: [K(0, LIDLE), [0.18, -0.35, 0.0, -0.5, 0, 0.9, -0.2], [0.3, -0.3, -0.4, -0.6, 0, -0.3, -0.9], K(0.6, LIDLE)], dur: 0.6, kickAt: 0.3, kick: 0.14 },
  whistle: { L: [K(0, LIDLE), [0.2, -0.05, -0.15, -0.25, 0, 0.3, -1], [0.65, -0.05, -0.15, -0.25, 0, 0.3, -1], K(0.85, LIDLE)], dur: 0.85 },
  crouch: { R: [K(0, READY), [0.2, 0.5, -0.58, -0.6, -0.16, 0.5, -0.85], K(0.65, READY)], L: [K(0, LIDLE), [0.2, -0.5, -0.62, -0.6, 0.35, 0.35, -0.85], K(0.65, LIDLE)], dur: 0.65 },
  // ---- a caster's staff: the head drawn back, then thrown at the mark, and the spell gone from it
  stFlick: { R: [K(0, READY), [0.05, 0.5, -0.2, -0.76, 0.14, 0.95, -0.12], [0.12, 0.3, -0.18, -0.98, -0.16, 0.6, -0.8], [0.2, 0.31, -0.2, -0.96, -0.14, 0.62, -0.78], K(0.44, READY)], dur: 0.44, tip: [0, 0.24, 0.8], kickAt: 0.1, kick: 0.02 },
  stFlickB: { R: [K(0, READY), [0.05, 0.34, -0.24, -0.84, -0.4, 0.88, -0.1], [0.12, 0.38, -0.18, -0.98, 0.02, 0.56, -0.83], [0.2, 0.38, -0.2, -0.96, 0.02, 0.6, -0.8], K(0.44, READY)], dur: 0.44, tip: [0, 0.24, 0.8], kickAt: 0.1, kick: 0.02 },
  stCast: { R: [K(0, READY), [0.07, 0.46, -0.1, -0.7, 0.12, 0.95, 0.15], [0.14, 0.24, -0.16, -1.1, -0.14, 0.48, -0.88], [0.32, 0.25, -0.18, -1.06, -0.13, 0.5, -0.86], K(0.65, READY)], dur: 0.65, tip: [0, 0.36, 1.3], kickAt: 0.13, kick: 0.05 },
  // called down or sent out along the ground: the staff lifted, then its foot struck on the earth
  stRaise: { R: [K(0, READY), [0.16, 0.34, 0.1, -0.86, -0.02, 0.95, -0.3], [0.28, 0.34, -0.42, -0.88, -0.02, 0.93, -0.36], [0.48, 0.34, -0.38, -0.88, -0.02, 0.93, -0.36], K(0.78, READY)], dur: 0.78, tip: [0.04, 0.6, 1.5], kickAt: 0.28, kick: 0.09 },
  stChannel: { R: [K(0, READY), [0.16, 0.26, -0.2, -1.02, -0.13, 0.5, -0.86], [0.85, 0.26, -0.18, -1.02, -0.13, 0.5, -0.86], K(1.05, READY)], dur: 1.05, tip: [0.05, 0.95, 1.2] },
  stHeal: { R: [K(0, READY), [0.22, 0.3, -0.28, -0.92, -0.05, 0.9, -0.42], [0.55, 0.3, -0.22, -0.92, -0.05, 0.9, -0.42], K(0.85, READY)], dur: 0.85, tip: [0.08, 0.75, 1.2] },
  stWard: { R: [K(0, READY), [0.15, 0.34, -0.3, -0.86, -0.78, 0.5, -0.35], [0.6, 0.34, -0.27, -0.86, -0.78, 0.5, -0.35], K(0.85, READY)], dur: 0.85, tip: [0.08, 0.7, 1], glowAt: [0.1, 0.7], ward: true },
  shoot: { R: SWINGS.shoot, dur: 0.62 },
  volley: { R: [[0, 0.06, -0.3, -0.62, 0.05, 0.99, -0.1], [0.25, 0.1, 0.05, -0.55, 0.05, 0.9, 0.4], [0.35, 0.1, 0.08, -0.6, 0.05, 0.9, 0.4], [0.6, 0.06, -0.3, -0.62, 0.05, 0.99, -0.1]], dur: 0.6, kickAt: 0.35, kick: 0.04 },
};
/** The move a skill makes, from the animation it asks of the body and what it is (its name and what it does). */
export function moveFor(anim: string, name: string, desc: string, bow: boolean, caster = false): string {
  // (a caster's spells ask the body for a plain blow, from before the staff threw them: the staff never swings for a spell)
  if (caster && (anim === 'attack' || anim === 'cast')) return /channel|beam|stream|drain|siphon/i.test(name + desc) ? 'channel' : 'cast';
  const t = (name + ' ' + desc).toLowerCase(), has = (...w: string[]) => w.some((x) => t.includes(x));
  if (bow && (anim === 'shoot' || anim === 'attack')) return has('volley', 'rain', 'hail of', 'barrage') ? 'volley' : 'shoot';
  const elemental = has('fire', 'frost', 'ice', 'lightning', 'storm', 'bolt', 'flame', 'spark', 'smoulder', 'ember', 'cinder', 'element', 'curse', 'hex', 'spirit', 'shadow', 'grave');
  switch (anim) {
    case 'shoot': return has('volley', 'rain', 'hail of', 'barrage') ? 'volley' : 'shoot';
    case 'heal':
      if (has('ward', 'barrier', 'aegis', 'shield of', 'bulwark', 'guard', 'cover')) return 'ward';
      if (has(' cry', 'shout', 'roar', 'rally', 'war ', 'horn', 'banner', 'howl', 'bellow', 'blade', 'poison', 'hold fast')) return 'warcry';
      if (elemental || has('ring of', 'wall')) return 'castBoth';
      return 'heal';
    case 'cast': return has('channel', 'beam', 'stream', 'drain', 'siphon') ? 'channel' : 'castBoth';
    case 'cleave':
      if (has('spin', 'whirl', 'sweep', 'circle', 'cyclone', 'around you', 'all round')) return 'spin';
      if (has('leap', 'jump', 'pounce', 'vault')) return 'leap';
      if (has('slam', 'smash', 'quake', 'crush', 'hammer', 'ground', 'shatter', 'grip')) return 'slam';
      if (has('challenge', 'taunt', 'dread', 'fear', 'terror', 'rebuke')) return 'warcry';
      if (elemental) return 'castBoth';
      return 'overhead';
    case 'attack':
      if (has('bash', 'shove', 'shield', 'buffet', 'knock back', 'knocks back')) return 'bash';
      if (has('flurry', 'rapid', 'twin', 'quick', 'thousand', 'flurries', 'three blows', 'two blows', 'backstab')) return 'flurry';
      if (has('thrust', 'stab', 'pierce', 'lunge', 'sting', 'fang', 'impale', 'skewer', 'spear', 'riposte')) return 'thrust';
      if (has('uppercut', 'rising', 'launch', 'upward', 'bell')) return 'uppercut';
      if (has('sand', 'snare', 'net', 'caltrop', 'dust', 'toss')) return 'throw';
      if (has('tumble', 'roll', 'step')) return 'dash';
      if (has('finish', 'execute', 'cleave', 'chop')) return 'overhead';
      if (elemental) return 'cast';
      // the rest alternate, by name, between the forehand and the backhand, so a bar of them doesn't look the same
      return [...name].reduce((n, c) => n + c.charCodeAt(0), 0) % 2 ? 'backhand' : 'slash';
    case 'stomp': return 'stomp';
    case 'dash': return 'dash';
    case 'throw': return 'throw';
    case 'whistle': return 'whistle';
    case 'crouch': return 'crouch';
    default: return 'slash';
  }
}

const ROD_HOLD: Pose = [0.36, -0.42, -0.56, 0.0, 0.62, -0.78];
const BOW_HOLD: Pose = [0.06, -0.32, -0.62, 0.05, 0.99, -0.1];
/** A crossbow: the hand round the stock under the tiller, low and right; the crossbow itself is turned to the crosshair (aimCrossbow). */
const CROSSBOW_HOLD: Pose = [0.26, -0.44, -0.6, 0.1, 0.98, -0.15];
/** Polearms: the off hand goes up the shaft ahead of the right (a sword's goes below it, on the pommel). */
const POLEARMS = new Set<WeaponFamily>(['spear', 'halberd', 'scythe']);
// (the left hand's way is where its knuckles face: a shield's face, a lamp's front, a book's cover)
const LEFT_READY: Pose = [-0.46, -0.27, -0.72, 0.12, -0.92, -0.36];
/** How each kind of weapon rests in the hand: a dagger low and pointing ahead, a two-hander up across the body with the
 *  other hand below on the grip, a spear levelled, a staff upright. (Swords, axes and maces take READY.) */
const REST: Partial<Record<WeaponFamily, Pose>> = {
  dagger: [0.52, -0.3, -0.66, -0.16, 0.74, -0.65],
  // (two-handers further out and nearer the middle, so the off hand on the grip below shows and the blade doesn't fill the view)
  greatsword: [0.24, -0.2, -1.05, -0.36, 0.78, -0.5],
  greataxe: [0.26, -0.22, -1.05, -0.38, 0.76, -0.52],
  hammer: [0.26, -0.22, -1.05, -0.38, 0.76, -0.52],
  spear: [0.44, -0.46, -0.72, -0.26, 0.34, -0.9],
  // (tipped forward, so the head that does the casting stands in the view and not above it)
  staff: [0.5, -0.32, -0.86, 0.06, 0.9, -0.43],
  cleaver: [0.24, -0.2, -1.05, -0.36, 0.78, -0.5],
  halberd: [0.26, -0.22, -1.05, -0.38, 0.76, -0.52],
  scythe: [0.26, -0.24, -1.05, -0.3, 0.8, -0.52],
  // (a rapier is held point-first, out toward what it's meant for)
  rapier: [0.52, -0.34, -0.72, -0.16, 0.6, -0.78],
};
/** Two-handed: the off hand takes the grip below the right. */
const TWO_HANDED = new Set<WeaponFamily>(['staff', 'cleaver', 'greatsword', 'greataxe', 'hammer', 'spear', 'halberd', 'scythe']);
const LEFT_SHIELD: Pose = [-0.56, -0.3, -0.72, 0.25, 0.12, -0.96];
const LEFT_BLOCK: Pose = [-0.14, -0.3, -0.5, 0.05, 0.05, -1];
/** A shield's guard: up and turned face-on, left of the middle so the crosshair stays clear (the plain guard held it edge-on, out of sight). */
const LEFT_SHIELD_BLOCK: Pose = [-0.35, -0.2, -0.65, 1, 0.3, -0.3];
/** A torch after dark (owner 2026-12-18: "need to see torch you hold when in first"): up on the left, the brand upright and
 *  leaning a little out, the flame high enough to see by without filling the view. */
const LEFT_TORCH: Pose = [-0.52, -0.26, -0.8, -0.14, 0.95, -0.28];
/** The bow, out in the left hand, canted a little; and lowered while the right hand is busy with something else. */
const BOW_L: Pose = [-0.24, -0.2, -0.98, -0.1, 0.98, -0.1], BOW_LOW: Pose = [-0.4, -0.85, -0.8, 0.35, 0.9, -0.1];
/** How long from the shot starting to the string let go, and to the next arrow on it at full draw. */
const LOOSE_AT = 0.09, DRAWN_AT = 0.58;
/** How far up a staff the hand sits from the model's own grip (so its head stands inside the view), in the model's units. */
const STAFF_SLIDE = 0.24;
/** The shoulders the forearms are solved from: below and to the side of the view, a little behind the eyes. */
// Where each elbow is: out of the view below and to the side, a little ahead of the eye. Every forearm is aimed straight
// at its elbow, so the arm always runs off the bottom corner to the body it belongs to, and the elbow follows the hand a
// little as it moves (a swing across the body pulls it in). (The V the owner saw came from aiming at points behind the eye.)
const ELBOW_R = new THREE.Vector3(0.66, -0.55, -0.26), ELBOW_L = new THREE.Vector3(-0.66, -0.55, -0.26);
/** How big the hands are drawn against the figure they belong to. */
const SCALE = 0.62;
/** Where the wrist is, up the forearm from the grip (in the hand's own units). */
const WRIST = 0.15;

/** What the game tells the view each frame. */
export interface FirstPersonState {
  look: Appearance;
  /** What's in the right hand (a weapon or tool id), and the left (an offhand item id). */
  held: string;
  offhand: string | null;
  /** The figure's animation, and how long it has been in it. */
  anim: string;
  animT: number;
  /** A blow in progress: how far through (0..1), which of the chain, or the cleave. */
  swing: { u: number; combo: number; cleave: boolean } | null;
  blocking: boolean;
  /** Ground speed (blocks a second), and whether you're sprinting. */
  speed: number;
  sprint: boolean;
  /** In the water: empty hands take a stroke, or tread. */
  swim?: boolean;
  /** The camera's turn since last frame (radians), for the hands to lag behind it. */
  dYaw: number;
  dPitch: number;
  /** The sky's lights, and how much of them reaches you (a roof, the ground over you). */
  hemi: THREE.HemisphereLight;
  sun: THREE.DirectionalLight;
  shade: number;
  /** A skill being used: its move (moveFor), how long since it went off, and its colour (the calling's element, or gold). */
  skill: { move: string; t: number; color: string } | null;
  /** A torch lit in the left hand (Humanoid.torchLit): it takes the off hand's place. */
  torch?: boolean;
  /** A caster's staff in hand: spells come off its head (STAFF_MOVE); and the colour of its magic. */
  caster?: boolean;
  spellColor?: string;
  /** Fighting, or just been: an arrow stays on the string, a staff's head keeps its glimmer. */
  ready?: boolean;
  /** Sheathed (H): the weapon carried down to the side and out of the view, the off hand lowered too; drawn again by H or a blow. */
  sheathed?: boolean;
  /** A spell being cast (docs/COMBAT.md, stage I): how far through (0..1) and its colour. The off hand comes up and gathers it. */
  casting?: { u: number; color: string } | null;
}

class Hand {
  readonly root = new THREE.Group();
  /** The fist: its +Z is the way what it holds points, +Y back up the forearm. */
  readonly fist = new THREE.Group();
  /** The hand closed round what it holds, and open (a spell, a heal, a ward): one shown at a time. */
  readonly closed = new THREE.Group();
  readonly open = new THREE.Group();
  /** What gathers in the palm while a skill is cast: a bright core and a soft halo. */
  readonly glow = new THREE.Group();
  held: THREE.Object3D | null = null;
  /** How far out along +Z the blade's tip is (fist space), for the trail. */
  tip = 0.9;
  pose: Pose;
  /** The forearm, a piece of its own from the wrist to the elbow: it aims at the elbow while the hand turns at the wrist
   *  to hold the blade where it should point (one rigid piece forced the blade back at the eye). Its blocks hang in
   *  foreInner, shifted so the joint is its origin. */
  readonly fore = new THREE.Group();
  readonly foreInner = new THREE.Group();
  constructor(pose: Pose) { this.pose = [...pose] as Pose; this.root.add(this.fist); this.fist.add(this.closed, this.open, this.glow); this.fore.add(this.foreInner); this.foreInner.position.y = -WRIST; }
}
const GLOW_CORE = new THREE.SphereGeometry(0.065, 12, 9), GLOW_HALO = new THREE.SphereGeometry(0.14, 12, 9), WARD_DISC = new THREE.CircleGeometry(0.46, 40);
/** A ward's light: a bright rim, two thinner rings inside it, next to nothing in the middle to look through. */
let wardTex: THREE.Texture | null = null;
function wardLight(): THREE.Texture {
  if (wardTex) return wardTex;
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d')!, r = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  for (const [at, a] of [[0, 0.1], [0.5, 0.12], [0.6, 0.16], [0.62, 0.5], [0.64, 0.16], [0.84, 0.3], [0.93, 1], [0.965, 0.8], [1, 0]] as const) r.addColorStop(at, `rgba(255,255,255,${a})`);
  g.fillStyle = r; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = 'rgba(255,255,255,0.55)'; g.lineWidth = 3;
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; g.beginPath(); g.moveTo(128 + Math.cos(a) * 82, 128 + Math.sin(a) * 82); g.lineTo(128 + Math.cos(a) * 104, 128 + Math.sin(a) * 104); g.stroke(); }
  wardTex = new THREE.CanvasTexture(c);
  return wardTex;
}

/** A soft round light, bright in the middle and gone at the edge: what every glow is drawn with (a sprite with no picture is a plain square). */
let softTex: THREE.Texture | null = null;
export function softLight(): THREE.Texture {
  if (softTex) return softTex;
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d')!, r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.25, 'rgba(255,255,255,0.55)'); r.addColorStop(0.6, 'rgba(255,255,255,0.13)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, 64, 64);
  softTex = new THREE.CanvasTexture(c);
  return softTex;
}
const sprite = (color: string, opacity: number, size: number): THREE.Sprite => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: softLight(), color, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending })); s.scale.setScalar(size); return s; };
const BOX1 = new THREE.BoxGeometry(1, 1, 1);
const MOTE = new THREE.BoxGeometry(1, 1, 1);
const mats = new Map<string, THREE.MeshLambertMaterial>();
const lam = (c: string) => { let m = mats.get(c); if (!m) { m = new THREE.MeshLambertMaterial({ color: c }); mats.set(c, m); } return m; };
const box = (w: number, h: number, d: number, c: string, x: number, y: number, z: number) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), lam(c)); m.position.set(x, y, z); return m; };

const COL = new THREE.Color(), WHITE = new THREE.Color('#ffffff');

export class FirstPerson {
  readonly scene = new THREE.Scene();
  readonly camera = new THREE.PerspectiveCamera(66, 1, 0.01, 10);
  private readonly hemi = new THREE.HemisphereLight('#ffffff', '#444444', 1);
  private readonly sun = new THREE.DirectionalLight('#ffffff', 2);
  private readonly right = new Hand(READY);
  private readonly left = new Hand(LEFT_READY);
  private key = '';
  private bob = 0;
  private bobA = 0;
  private lagX = 0;
  private lagY = 0;
  /** A jolt from a blow landing: decays to nothing. */
  private jolt = 0;
  private t = 0;
  private bow = false;
  /** What family of weapon is in the right hand, and whether it takes both hands. */
  private fam: WeaponFamily | null = null;
  private twoH = false;
  /** The torch's three tongues of flame, licking on their own beats, and the warm light it throws on your hands. */
  private flames: THREE.Object3D[] = [];
  private readonly torchGlow = new THREE.PointLight('#ffa040', 0, 2.6, 1);
  private torchHeld = false;
  /** A light that's always with you, so your own arms never go black at night or in a cellar (the sky's lights on top). */
  private readonly fill = new THREE.AmbientLight('#fff2e0', 0.5);
  private trail: THREE.Mesh;
  /** The light at a staff's head: a core, a soft halo, sparks turning round it, and what it throws on your hands. */
  private readonly focus = new THREE.Group();
  private readonly focusLight = new THREE.PointLight('#ffffff', 0, 2.4, 1);
  private focusK = 0;
  /** Where a spell or an arrow leaves from, in the hands' own camera space, and whether there's anything there to leave from. */
  private readonly tipAt = new THREE.Vector3();
  private hasTip = false;
  /** The bow: held in the left hand, strung to the right. How far it's drawn, when the last arrow went, and its moving parts. */
  private bowL = false;
  private draw = 0;
  private shotAt = -99;
  private shots = 0;
  private lastShotT = 99;
  private bowParts: { mesh: THREE.Object3D; up: THREE.Mesh; down: THREE.Mesh; arrow: THREE.Object3D } | null = null;
  /** What each hand goes back to: a swing's first and last keys (READY, LIDLE) mean these. */
  private restR: Pose = READY;
  private restL: Pose = LIDLE;
  private trailPts: { a: THREE.Vector3; b: THREE.Vector3; age: number }[] = [];
  /** Whether it was drawn this frame (Game.ts draws its pass only then). */
  visible = false;

  constructor() {
    this.scene.add(this.hemi, this.sun, this.sun.target, this.fill, this.right.root, this.left.root, this.right.fore, this.left.fore, this.torchGlow);
    this.focus.add(sprite('#ffffff', 0.95, 0.16), sprite('#ffd080', 0.8, 0.5));
    // (the halo laid over what's behind it, not added to it: added, every colour goes white against a bright sky)
    (this.focus.children[1] as THREE.Sprite).material.blending = THREE.NormalBlending; this.focus.children[0].renderOrder = 2; this.focus.children[1].renderOrder = 1;
    for (let i = 0; i < 7; i++) this.focus.add(new THREE.Mesh(MOTE, new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })));
    this.focus.visible = false;
    this.scene.add(this.focus, this.focusLight);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(16 * 2 * 3), 3));
    geo.setAttribute('alpha', new THREE.BufferAttribute(new Float32Array(16 * 2), 1));
    const idx: number[] = [];
    for (let i = 0; i < 15; i++) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
    geo.setIndex(idx);
    this.trail = new THREE.Mesh(geo, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
      vertexShader: 'attribute float alpha; varying float vA; void main() { vA = alpha; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'varying float vA; void main() { gl_FragColor = vec4(vec3(1.0, 0.93, 0.78) * vA * 0.55, vA * 0.55); }',
    }));
    this.trail.frustumCulled = false;
    this.trail.visible = false;
    this.scene.add(this.trail);
  }

  /** A blow landed: the hands jolt back (harder for a critical). */
  hit(crit: boolean): void { this.jolt = Math.min(1.4, this.jolt + (crit ? 1.2 : 0.8)); }

  /**
   * Where a spell or an arrow leaves from, in the world: the staff's head, the arrow on the string or the open hand, just
   * where it's drawn on the screen (the hands have a camera of their own), a little way out. False with nothing to go by.
   */
  muzzle(world: THREE.PerspectiveCamera, out: THREE.Vector3): boolean {
    if (!this.visible || !this.hasTip) return false;
    out.copy(this.tipAt).project(this.camera);
    out.x = THREE.MathUtils.clamp(out.x, -0.9, 0.9); out.y = THREE.MathUtils.clamp(out.y, -0.9, 0.9);
    out.z = 0.5; out.unproject(world);
    const eye = new THREE.Vector3().setFromMatrixPosition(world.matrixWorld);
    out.sub(eye).normalize().multiplyScalar(1.25).add(eye);
    return true;
  }

  /** Build the forearms and what's in the hands again when the look or the gear changes. */
  private rebuild(s: FirstPersonState): void {
    this.fam = heldFamily(s.held);
    this.torchHeld = !!s.torch;
    this.flames = [];
    this.twoH = !!this.fam && TWO_HANDED.has(this.fam) && !s.offhand && !this.torchHeld;
    this.bowL = this.fam === 'bow' && !this.torchHeld;
    this.bowParts = null;
    for (const [h, side, item] of [[this.right, 1, this.bowL ? 'none' : s.held], [this.left, -1, this.bowL ? null : s.offhand]] as const) {
      for (const g of [h.fist, h.closed, h.open, h.glow, h.foreInner]) g.clear();
      h.fist.add(h.closed, h.open, h.glow);
      // The arm as the figure is dressed (game/fpArms.ts): forearm, wrist, sleeve or bracer or vambrace, the hand round the
      // grip and the hand open
      const parts = buildArm(s.look, side);
      h.foreInner.add(parts.arm);
      h.closed.add(...parts.closed.children);
      h.open.add(...parts.open.children);
      h.open.visible = false;
      // an elf's: a slimmer forearm, the hand narrower and longer in the finger (data/peoples.ts)
      const elf = s.look.race === 'elf';
      parts.arm.scale.set(elf ? 0.88 : 1, 1, elf ? 0.88 : 1);
      for (const g of [h.closed, h.open]) g.scale.set(elf ? 0.92 : 1, elf ? 1.07 : 1, elf ? 0.92 : 1);
      // the glow in the palm, and (the left) a ward's disc of light in front of it
      const core = new THREE.Mesh(GLOW_CORE, new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.95, depthWrite: false, blending: THREE.AdditiveBlending }));
      const halo = new THREE.Mesh(GLOW_HALO, new THREE.MeshBasicMaterial({ color: '#ffd080', transparent: true, opacity: 0.35, depthWrite: false, blending: THREE.AdditiveBlending }));
      core.position.set(0, -0.08, 0.14); halo.position.copy(core.position);
      h.glow.add(core, halo);
      if (side < 0) { const disc = new THREE.Mesh(WARD_DISC, new THREE.MeshBasicMaterial({ map: wardLight(), color: '#ffe08a', transparent: true, opacity: 0.2, side: THREE.DoubleSide, depthWrite: false })); disc.position.set(0, -0.12, 0.42); disc.name = 'ward'; h.glow.add(disc); }
      h.glow.visible = false;
      h.held = null;
      const o = side > 0 ? heldObject(item ?? 'none') : { mesh: this.torchHeld ? this.torchMesh() : offhandObject(item), bow: false };
      if (side > 0) this.bow = o.bow;
      if (o.mesh) {
        // as the figure holds it (Humanoid.setHeld: laid along the hand's +Z), so the same model and the same grip
        o.mesh.rotation.x = Math.PI / 2;
        if (side > 0 && this.fam === 'staff') o.mesh.position.z -= STAFF_SLIDE;
        if (side < 0 && !this.torchHeld) o.mesh.rotation.set(0, 0, 0); // (an offhand sits in the hand as it's built: its face along +Z, ahead)
        // a shield turned to face what you're facing: you see its straps and its boards, and they see what's painted on it
        if (side < 0 && !this.torchHeld && isShield(item)) o.mesh.rotation.y = Math.PI;
        h.closed.add(o.mesh);
        h.held = o.mesh;
        const b = new THREE.Box3().setFromObject(o.mesh);
        h.tip = Math.max(0.3, b.max.z);
      }
      h.root.visible = true; // (both hands, as ESO shows them: the off hand low and ready when it holds nothing)
      h.fore.visible = true;
    }
    if (this.bowL) this.stringBow(s.held);
    for (const h of [this.right, this.left]) { h.root.scale.setScalar(SCALE); h.fore.scale.setScalar(SCALE); }
  }

  /** The bow in the left hand: the model's own straight string put away for one in two halves that bends to the fingers, and an arrow on it. */
  private stringBow(held: string): void {
    const m = heldObject(held).mesh;
    if (!m) { this.bowL = false; return; }
    m.traverse((o) => { const g = (o as THREE.Mesh).geometry as THREE.CylinderGeometry | undefined; if (g?.type === 'CylinderGeometry' && g.parameters.height > 1.4) o.visible = false; });
    const str = () => { const q = new THREE.Mesh(BOX1, lam('#efe8d4')); m.add(q); return q; };
    const arrow = new THREE.Group();
    // (its nock at the origin, the point along +Z: a shaft, a head of iron, three fletchings)
    arrow.add(box(0.014, 0.014, 0.74, '#c9a874', 0, 0, 0.37), box(0.03, 0.03, 0.06, '#9aa0a8', 0, 0, 0.76), box(0.016, 0.016, 0.04, '#c8ccd2', 0, 0, 0.8));
    arrow.add(box(0.05, 0.006, 0.11, '#e8e0d0', 0, 0, 0.09), box(0.006, 0.05, 0.11, '#b8483a', 0, 0, 0.09));
    m.add(arrow);
    this.left.closed.add(m);
    this.left.held = m;
    this.bowParts = { mesh: m, up: str(), down: str(), arrow };
  }

  /** The torch the figure carries (humanoid.ts brandTorch), gripped a hand's width up the brand, with a soft glow round its fire. */
  private torchMesh(): THREE.Object3D {
    const g = brandTorch();
    // (built standing on +Y; laid along +Z with the weapons, then slid down so the fist closes a little way up the stick)
    g.children.forEach((c) => (c.position.y -= 0.16));
    this.flames = g.children.slice(-3);
    const halo = sprite('#ffb060', 0.55, 0.85);
    halo.position.y = 0.66; g.add(halo);
    return g;
  }

  private sample(keys: Key[], t: number): Pose {
    const pose = (k: Key): Pose => {
      if (READY.every((v, i) => v === k[i + 1])) return [...this.restR] as Pose;
      if (LIDLE.every((v, i) => v === k[i + 1])) return [...this.restL] as Pose;
      return k.slice(1) as Pose;
    };
    if (t <= keys[0][0]) return pose(keys[0]);
    for (let i = 1; i < keys.length; i++) {
      if (t <= keys[i][0]) {
        const a = pose(keys[i - 1]), b = pose(keys[i]), k = (t - keys[i - 1][0]) / (keys[i][0] - keys[i - 1][0]);
        // (out of rest and back to it eased; from key to key through the cut at an even pace, so the edge never stalls mid-swing)
        const e = i === 1 || i === keys.length - 1 ? k * k * (3 - 2 * k) : k;
        return a.map((v, j) => v + (b[j] - v) * e) as Pose;
      }
    }
    return pose(keys[keys.length - 1]);
  }

    /** Set the hand where the pose says: its forearm aimed at its elbow, the blade's way kept as near as the wrist allows. */
  private place(h: Hand, p: Pose, elbow: THREE.Vector3): void {
    // (the poses are written for a wider view than ours: drawn in nearer the middle and a little higher)
    this.orient(h, new THREE.Vector3(p[0] * 0.8, p[1] * 0.6 - 0.04, p[2]), new THREE.Vector3(p[3], p[4], p[5]), elbow);
  }

  /** Put a hand at a point (camera space), the forearm running straight to its elbow (which follows the hand a little), and
   *  turn it about the forearm so what it holds points as near the way asked as it can. The forearm is never bent to suit
   *  the blade: it's what keeps the arm joined to the body. */
  private orient(h: Hand, at: THREE.Vector3, way: THREE.Vector3, elbow: THREE.Vector3): void {
    const E = elbow.clone().addScaledVector(at, 0.3);
    // The hand: what it holds points the way asked; its back up toward the elbow as near as that allows (the wrist bends)
    const z = way.clone().normalize();
    const toE = E.clone().sub(at).normalize();
    const y = toE.clone().addScaledVector(z, -toE.dot(z));
    if (y.lengthSq() < 1e-4) y.set(0, 1, 0).addScaledVector(z, -z.y);
    y.normalize();
    const x = new THREE.Vector3().crossVectors(y, z).normalize();
    h.root.position.copy(at);
    h.root.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));
    // The forearm: from the wrist straight to the elbow, turned with the hand about its own length
    const wrist = at.clone().add(y.clone().multiplyScalar(WRIST * SCALE));
    const fy = E.sub(wrist).normalize();
    const fz = z.clone().addScaledVector(fy, -z.dot(fy));
    if (fz.lengthSq() < 1e-4) fz.copy(x).cross(fy);
    fz.normalize();
    const fx = new THREE.Vector3().crossVectors(fy, fz).normalize();
    h.fore.position.copy(wrist);
    h.fore.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(fx, fy, fz));
  }

  /** A two-hander: the off hand takes the grip below the right (on a polearm, up the shaft ahead of it), the same way along
   *  the handle, its own forearm to its own elbow. */
  private gripBelow(): void {
    this.right.root.updateMatrixWorld(true);
    const at = this.right.fist.localToWorld(new THREE.Vector3(0, 0, this.fam && POLEARMS.has(this.fam) ? 0.34 : -0.21));
    const way = new THREE.Vector3(0, 0, 1).transformDirection(this.right.fist.matrixWorld);
    this.orient(this.left, at, way, ELBOW_L);
  }

  /** A crossbow's off hand, under the front of the tiller; after a shot it runs back along it to span the string again. */
  private gripTiller(): void {
    const m = this.right.held; if (!m) return;
    m.updateWorldMatrix(true, false);
    const t = this.t - this.shotAt, back = t > 0.12 && t < 0.5 ? Math.sin(((t - 0.12) / 0.38) * Math.PI) : 0;
    const at = m.localToWorld(new THREE.Vector3(0, -0.05 + back * 0.05, 0.34 - back * 0.3)), way = new THREE.Vector3(0, 0, 1).transformDirection(m.matrixWorld);
    this.orient(this.left, at, way, ELBOW_L);
  }

  /** The bow turned to the crosshair and canted, its string run through the drawing hand's fingers, and that hand put on it. */
  private stringTo(lift: number, onString: boolean): void {
    const B = this.bowParts!, m = B.mesh;
    m.parent!.updateWorldMatrix(true, false);
    const at = new THREE.Vector3().setFromMatrixPosition(this.left.fist.matrixWorld);
    const F = new THREE.Vector3(-0.95, 0.16 + lift * 1.4, -2.3).sub(at).normalize(), up = new THREE.Vector3(-0.1, 1, 0).normalize();
    const X = up.clone().cross(F).normalize(), U = F.clone().cross(X);
    const parent = new THREE.Quaternion(); m.parent!.getWorldQuaternion(parent);
    m.quaternion.copy(parent.invert().multiply(new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, U, F))));
    // the string: from each nock to where it's held, humming for a moment after it's let go
    const since = this.t - this.shotAt - LOOSE_AT, hum = since > 0 && since < 0.3 ? Math.sin(since * 150) * 0.035 * Math.exp(-since * 14) : 0;
    const nock = new THREE.Vector3(0, 0.1, -0.2 - (onString ? this.draw * 0.46 : 0) + hum);
    for (const [q, y] of [[B.up, 0.765], [B.down, -0.765]] as const) {
      const a = new THREE.Vector3(0, y, -0.2), d = nock.clone().sub(a), l = d.length();
      q.scale.set(0.007, l, 0.007); q.position.copy(a).addScaledVector(d, 0.5); q.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
    }
    B.arrow.position.copy(nock);
    B.arrow.visible = onString;
    m.updateWorldMatrix(false, true);
    this.tipAt.copy(B.arrow.localToWorld(new THREE.Vector3(0, 0, 0.8))); this.hasTip = true;
    if (onString) this.orient(this.right, m.localToWorld(nock.clone().add(new THREE.Vector3(0.02, -0.09, -0.02))), U, ELBOW_R);
  }

  /** The crossbow in the hand, turned so the tiller runs from the hand to the crosshair and the bolt rides on top. */
  private aimCrossbow(): void {
    const m = this.right.held;
    if (!m || !m.parent) return;
    m.parent.updateMatrixWorld(true);
    const at = new THREE.Vector3().setFromMatrixPosition(this.right.fist.matrixWorld);
    const F = new THREE.Vector3(0, 0, -5).sub(at).normalize(), X = new THREE.Vector3(0, 1, 0).cross(F).normalize(), U = F.clone().cross(X);
    const want = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, U, F));
    const parent = new THREE.Quaternion(); m.parent.getWorldQuaternion(parent);
    m.quaternion.copy(parent.invert().multiply(want));
  }

  private ease(h: Hand, want: Pose, k: number, dt: number): void {
    const a = 1 - Math.exp(-k * dt);
    for (let i = 0; i < 6; i++) h.pose[i] += (want[i] - h.pose[i]) * a;
  }

  update(dt: number, s: FirstPersonState, aspect: number): void {
    this.t += dt;
    this.camera.aspect = aspect;
    this.camera.updateProjectionMatrix();
    // (a bow takes both hands: the torch is put by while you're shooting, and comes up again after)
    const bowNow = heldFamily(s.held) === 'bow';
    if (s.anim === 'shoot' && s.animT < this.lastShotT) { this.shotAt = this.t - s.animT; this.shots++; }
    this.lastShotT = s.anim === 'shoot' ? s.animT : 99;
    if (s.torch && bowNow && this.t - this.shotAt < 5) s = { ...s, torch: false };
    const key = JSON.stringify([s.look, s.held, s.offhand, !!s.torch]);
    if (key !== this.key) { this.key = key; this.rebuild(s); }
    this.hasTip = false;

    // The lights: the sky's own, as much as reaches you
    this.hemi.color.copy(s.hemi.color); this.hemi.groundColor.copy(s.hemi.groundColor);
    this.hemi.intensity = s.hemi.intensity * s.shade;
    this.sun.color.copy(s.sun.color);
    this.sun.intensity = s.sun.intensity * s.shade * s.shade;
    this.sun.position.set(0.5, 1, 0.6); // (from over the shoulder: the sun's own way would light the backs of the hands half the day)
    // ...and never less than enough to see your own hands by: the darker it is, the more the fill makes up
    const lit = this.hemi.intensity + this.sun.intensity * 0.4;
    this.fill.intensity = THREE.MathUtils.clamp(1.25 - lit, 0.3, 1.0);

    // Where each hand wants to be
    const A = s.anim;
    const bare = !this.fam && !this.right.held && !this.bowL;
    this.restR = this.fam === 'crossbow' ? CROSSBOW_HOLD : this.bowL ? READY : this.bow ? BOW_HOLD : this.fam && REST[this.fam] ? REST[this.fam]! : READY;
    this.restL = this.torchHeld ? LEFT_TORCH : this.bowL ? BOW_L : this.left.held ? LEFT_SHIELD : LIDLE;
    let R = [...this.restR] as Pose, kR = 14;
    let L = [...this.restL] as Pose, kL = 12;
    // A skill's own move, both hands, over its own length
    const staff = !!s.caster && this.fam === 'staff';
    let mk = s.skill && !s.swing ? s.skill.move : '';
    if (mk && staff && !s.blocking) { mk = STAFF_MOVE[mk] ?? mk; if (mk === 'stFlick' && this.flicks % 2) mk = 'stFlickB'; }
    // (one hand full: a spell for both hands goes from the free one)
    else if (mk === 'castBoth' && this.right.held && !this.bowL) mk = 'cast';
    const mt = s.skill?.t ?? 0, mv = mk ? MOVES[mk] ?? null : null;
    if (s.skill && mt < this.lastMoveT) this.flicks++;
    let glowR = 0, glowL = 0, ward = 0, trailOn = false, tip = staff && !s.sheathed ? (s.ready ? 0.22 : 0.08) : 0;
    if (mv && mt < mv.dur) {
      if (mv.R) { R = this.sample(mv.R, mt); kR = 50; }
      if (mv.L) { L = this.sample(mv.L, mt); kL = 45; }
      if (mv.tip) { const [a, b, k] = mv.tip; if (mt >= a && mt < b) tip = Math.max(tip, k * Math.min(1, (mt - a) / 0.05 + 0.35, (b - mt) / 0.12)); }
      const [g0, g1] = mv.glowAt ?? [0, 0], up = mt > g0 && mt < g1 ? Math.min(1, (mt - g0) / 0.08, (g1 - mt) / 0.12) : 0;
      if (mv.glow === 'L' || mv.glow === 'both') glowL = up;
      if ((mv.glow === 'R' || mv.glow === 'both') && !this.right.held) glowR = up;
      if (mv.ward) ward = up;
      if (mv.trail && mt > mv.trail[0] && mt < mv.trail[1]) trailOn = true;
      if (mv.kickAt !== undefined && this.lastMoveT < mv.kickAt && mt >= mv.kickAt) { this.jolt = Math.min(1.4, this.jolt + 0.6); this.kick += mv.kick ?? 0.05; }
    }
    this.lastMoveT = mt;
    // Swimming with nothing in hand: a stroke while you're under way, and a slow sculling to keep your place
    const stroke = !!s.swim && bare && !s.swing && !s.casting && !s.blocking && !(mv && mt < mv.dur);
    if (stroke) {
      const go = Math.min(1, s.speed / 2.2); this.strokeT += dt * (0.32 + go * (s.sprint ? 0.55 : 0.36));
      const p = this.sample(STROKE, this.strokeT % 1), w = this.t * 2.1, c: Pose = [0.44 + Math.sin(w) * 0.1, -0.36 + Math.cos(w * 2) * 0.025, -0.72 + Math.cos(w) * 0.05, -0.25, -0.2 + Math.sin(w) * 0.25, -1.25 + Math.cos(w) * 0.25];
      R = p.map((v, k) => c[k] + (v - c[k]) * go) as Pose; L = [-R[0], R[1], R[2], R[3], -R[4], -R[5]]; kR = kL = 16;
    }
    // A cast in progress: the off hand comes up in front and the light gathers in it as the bar fills, trembling a
    // little at the end; an empty right hand comes up beside it. The cast's own move plays when it goes off.
    const gathering = !!s.casting && !s.swing && !(mv && mt < mv.dur);
    if (gathering && staff) {
      // At the staff's head: both hands draw it in and tip it at the mark, the light and its sparks closing in as it fills
      const u = s.casting!.u, e = 1 - Math.pow(1 - Math.min(1, u * 2.2), 3), shake = u > 0.7 ? Math.sin(this.t * 47) * 0.007 * (u - 0.7) * 3.3 : 0;
      R = this.restR.map((v, k) => v + (STAFF_HOLD[k] - v) * e) as Pose; R[0] += shake; R[1] += shake * 0.6; kR = 26;
      tip = Math.max(tip, 0.3 + 1.0 * u);
    } else if (gathering) {
      const u = s.casting!.u, e = 1 - Math.pow(1 - Math.min(1, u * 2.5), 3), shake = u > 0.75 ? Math.sin(this.t * 47) * 0.006 * (u - 0.75) * 4 : 0;
      L = LIDLE.map((v, k) => v + (CAST_HOLD_L[k] - v) * e) as Pose; L[0] += shake; L[1] += shake * 0.6; kL = 30;
      if (!this.right.held) { R = READY.map((v, k) => v + (CAST_HOLD_R[k] - v) * e) as Pose; kR = 30; glowR = 0.25 + 0.75 * u; }
      glowL = 0.25 + 0.75 * u;
    }
    // the off hand opens for a spell, a heal or a ward (and the right too, when it holds nothing)
    const openNow = (!!mv && !!mv.open && mt < mv.dur) || (gathering && !staff);
    // An empty hand rests open and easy, as the concept's left does; it closes round a grip, or to strike with nothing in it.
    // A two-hander's off hand is closed on the grip unless a spell takes it away.
    const twoGrip = this.twoH && !openNow && !(s.sheathed && !s.swing);
    this.left.open.visible = !this.left.held && !twoGrip; this.left.closed.visible = !this.left.open.visible;
    if (s.swing && bare) { this.left.open.visible = false; this.left.closed.visible = true; }
    this.right.open.visible = !this.right.held && !this.bowL && (openNow || !s.swing); this.right.closed.visible = !this.right.open.visible;
    this.setGlow(this.left, glowL, gathering ? s.casting!.color : s.skill?.color, ward);
    this.setGlow(this.right, glowR, gathering ? s.casting!.color : s.skill?.color, 0);
    if (s.swing) {
      const n = s.swing.combo % 3, chain = (this.fam && CHAINS[this.fam]) ?? (bare ? (['f1', 'f1', 'f3'] as const) : (['s1', 's2', 's3'] as const));
      const keys = s.swing.cleave ? (this.twoH ? SWINGS.g1 : SWINGS.cleave) : SWINGS[chain[n]];
      const st = s.swing.u * keys[keys.length - 1][0];
      if (bare) {
        // Bare hands: both fists up, the right, the left round after it, the right from below
        R = !s.swing.cleave && n === 1 ? [...GUARD_R] as Pose : this.sample(keys, st);
        L = !s.swing.cleave && n === 1 ? this.sample(HOOK_L, s.swing.u * 0.42) : [...GUARD_L] as Pose; kL = 60;
      } else R = this.sample(keys, st);
      kR = 80;
    } else if (mv && mt < mv.dur) { /* (the skill's move, above) */ }
    else if (gathering) { /* (the cast, above) */ }
    else if (A === 'shoot' && this.fam === 'crossbow') { const k = Math.max(0, 1 - s.animT / 0.3); R[2] += 0.07 * k; R[1] += 0.03 * k; kR = 60; } // (the kick of the prod)
    else if (A === 'shoot' && !this.bowL) { R = this.sample(SWINGS.shoot, s.animT); kR = 40; }
    else if (A === 'mine' || A === 'chop' || A === 'hammer' || A === 'dig') { R = this.sample(SWINGS.chop, s.animT % 0.8); kR = 40; }
    else if (staff && (A === 'cast' || A === 'heal')) { /* (at rest: the staff's own moves are above) */ }
    else if (A === 'cast' || A === 'heal' || A === 'throw' || A === 'stomp') { R = this.sample(SWINGS.cast, Math.min(s.animT, 0.7)); kR = 40; }
    else if (A === 'fishCast') { R = this.sample(SWINGS.fishCast, s.animT); kR = 30; }
    else if (A === 'fishWait' || isRod(s.held)) { R = [...ROD_HOLD] as Pose; R[1] += Math.sin(this.t * 1.3) * 0.01; }
    if (A === 'gather' || A === 'open' || A === 'petting' || A === 'water' || A === 'cook' || A === 'read') { L = this.sample(SWINGS.reach, Math.min(s.animT, 1.1)); kL = 22; }
    if (s.blocking) {
      // a two-hander is held across the body to take the blow; a shield comes up; an empty off hand comes up with the blade
      if (this.twoH) { R = [0.18, -0.22, -0.62, -0.95, 0.28, -0.1]; kR = 24; }
      else { L = [...(this.left.held && !this.torchHeld ? LEFT_SHIELD_BLOCK : LEFT_BLOCK)] as Pose; kL = 24; if (!this.left.held) { R = [0.2, -0.3, -0.5, -0.9, 0.4, -0.2]; kR = 24; } }
      // A bash out of the guard: the shield (or the blade held across) driven out at the foe and drawn back
      if (s.skill?.move === 'guardbash' && mt < 0.42) {
        const b = Math.sin(Math.min(1, mt / 0.3) * Math.PI) * (mt < 0.3 ? 1 : 0);
        const P = this.twoH || !this.left.held ? R : L;
        P[2] -= 0.24 * b; P[1] += 0.04 * b; P[0] += (P === L ? 0.07 : -0.05) * b;
        if (P === L) kL = 60; else kR = 60;
      }
    }
    // A bow: drawn and loosed from the string, the next arrow taken and drawn after it; the right hand free does what the
    // left does for everyone else (a heal, a reach), the bow lowered out of its way
    let onString = false, lift = 0;
    if (this.bowL) {
      const since = this.t - this.shotAt, mirror = (p: Pose): Pose => [-p[0], p[1], p[2], -p[3], p[4], p[5]];
      const busy = (!!mv && !!mv.L && mt < mv.dur && mk !== 'shoot' && mk !== 'volley') || A === 'gather' || A === 'open' || A === 'petting' || A === 'water' || A === 'cook' || A === 'read';
      if (busy) { R = mirror(L); kR = kL; L = [...BOW_LOW] as Pose; kL = 14; glowR = glowL; glowL = 0; this.draw = 0; }
      else {
        L = [...BOW_L] as Pose; kL = 16;
        if (mk === 'volley' && mt < 0.6) lift = Math.sin(Math.min(1, mt / 0.45) * Math.PI) * 0.45;
        const calm = !s.ready && since > 2.5;
        // since the shot: up to full and let go; the hand back for an arrow; onto the string; drawn again, and eased down
        const want = since < LOOSE_AT ? 1 : since < 0.34 ? 0 : since < DRAWN_AT + 0.7 ? Math.min(1, (since - 0.34) / (DRAWN_AT - 0.34)) : calm ? 0.04 : 0.3;
        this.draw += (want - this.draw) * (1 - Math.exp(-(since < LOOSE_AT ? 45 : since < 0.34 ? 200 : 22) * dt));
        onString = since < LOOSE_AT || since >= 0.3;
        if (!onString) {
          const k = (since - LOOSE_AT) / (0.3 - LOOSE_AT);
          R = k < 0.35 ? [0.62, -0.2, -0.5, 0.1, 0.9, -0.3] : [0.5 - k * 0.2, -0.75 + k * 0.4, -0.55 - k * 0.15, 0.1, 0.9, -0.3]; kR = 30;
        }
        if (since >= 0 && since < LOOSE_AT + dt && since >= LOOSE_AT) this.jolt = Math.min(1.4, this.jolt + 0.35);
        if (s.sheathed) { L[1] = -1.2; onString = false; R = [0.78, -1.15, -0.5, 0.15, -0.35, 0.92]; }
      }
      this.right.closed.visible = !busy; this.right.open.visible = busy; this.left.open.visible = false; this.left.closed.visible = true;
      this.setGlow(this.right, glowR, s.skill?.color, 0); this.setGlow(this.left, 0, undefined, 0);
    }
    if (A === 'roll' || A === 'dash' || A === 'jump') { R[1] -= 0.12; L[1] -= 0.12; }
    if (A === 'hit') { R[1] -= 0.05; R[0] += 0.04; }

    // Breathing, the walk, the run (the blade lowered at a sprint), the lag behind the mouse, a blow's jolt
    const moving = s.swim ? 0 : Math.min(1, s.speed / 4.5);
    this.bobA += (moving - this.bobA) * (1 - Math.exp(-6 * dt));
    this.bob += dt * (s.sprint ? 13 : 8.5) * Math.max(0.2, this.bobA);
    const by = Math.sin(this.bob * 2) * 0.016 * this.bobA, bx = Math.cos(this.bob) * 0.014 * this.bobA, br = Math.sin(this.t * 1.6) * 0.005;
    this.lagX += (THREE.MathUtils.clamp(s.dYaw * 0.9, -0.07, 0.07) - this.lagX) * (1 - Math.exp(-10 * dt));
    this.lagY += (THREE.MathUtils.clamp(-s.dPitch * 0.9, -0.06, 0.06) - this.lagY) * (1 - Math.exp(-10 * dt));
    this.jolt *= Math.exp(-dt * 9);
    const sprintDrop = s.sprint && !s.swing ? 0.1 : 0;
    for (const [p, w] of [[R, 1], [L, 0.8]] as const) {
      p[0] += (bx + this.lagX) * w; p[1] += (by + br + this.lagY - sprintDrop) * w + this.jolt * 0.035; p[2] += this.jolt * 0.06;
      p[3] += this.lagX * 0.8 * w;
    }
    // The off hand only when it has work (owner 2026-11-27: "i dont think the left arms necessary for one handed weapons
    // swinging dagger went thru left hand"): a two-hander's grip, a shield or lamp or book in it, a skill that uses it, a
    // reach for something, a block with nothing in it, or nothing in either hand. Otherwise it drops below the view (easing
    // down, and up again when it's wanted), as ESO shows only the weapon hand.
    const reaching = A === 'gather' || A === 'open' || A === 'petting' || A === 'water' || A === 'cook' || A === 'read';
    const sheathe = !!s.sheathed && !s.swing && !(mv && mt < mv.dur);
    // While the left hand reaches for something (petting, picking, opening), the right drops out of the view (owner
    // 2026-12-03: "when interacting the right hand doesnt need to be there when the left reaches down")
    const stepAside = reaching && !s.swing && !(mv && mt < mv.dur) && !s.blocking;
    if ((sheathe || stepAside) && !this.bowL) {
      // down past the hip, the blade turned back along the leg, out of the view; up again into READY when it's drawn
      R = [0.78, -1.15, -0.5, 0.15, -0.35, 0.92]; kR = stepAside ? 10 : 7;
    }
    this.ease(this.right, R, kR, dt);
    this.right.root.visible = this.right.fore.visible = !(sheathe || (stepAside && !this.bowL)) || this.right.pose[1] > -0.85;
    const offWork = this.bowL || !sheathe && (gathering || twoGrip || !!this.left.held || !this.right.held || reaching || (!!mv && !!mv.L && mt < mv.dur && (!!mv.open || !!mv.glow || !!mv.ward || !!mv.kick)) || (s.blocking && !this.twoH));
    if (!offWork) { L = [...LIDLE] as Pose; L[1] = -0.95; kL = 14; }
    this.ease(this.left, L, kL, dt);
    this.left.root.visible = this.left.fore.visible = (twoGrip && !sheathe) || this.left.pose[1] > -0.8;
    this.place(this.right, this.right.pose, ELBOW_R);
    if (this.fam === 'crossbow') this.aimCrossbow();
    if (twoGrip) this.gripBelow(); else this.place(this.left, this.left.pose, ELBOW_L);
    if (this.fam === 'crossbow' && !this.torchHeld && !this.left.held && !openNow && !reaching && !sheathe) { this.gripTiller(); this.left.root.visible = this.left.fore.visible = true; this.left.open.visible = false; this.left.closed.visible = true; }
    if (this.bowL) this.stringTo(lift, onString);
    if (ward > 0.01) this.faceWard();
    this.lightHead(dt, staff ? tip : 0, gathering ? s.casting!.u : -1, gathering ? s.casting!.color : tip > 0.3 && s.skill ? s.skill.color : s.spellColor ?? '#ffd080');
    this.burn();
    this.updateTrail(dt, ((!!s.swing && s.swing.u > 0.15 && s.swing.u < 0.62) || trailOn) && !!this.right.held && !this.bow);
    this.visible = true;
  }

  /** A ward's disc, stood up in front of you: face-on, whichever way the hand behind it is turned (and before a staff held across). */
  private faceWard(): void {
    const disc = this.left.glow.children[2]; if (!disc) return;
    this.left.glow.updateWorldMatrix(true, false);
    if (this.fam === 'staff') { this.left.glow.worldToLocal(disc.position.set(0.05, -0.08, -1.2)); }
    const q = new THREE.Quaternion(); this.left.glow.getWorldQuaternion(q); disc.quaternion.copy(q.invert());
  }

  /** The light at the staff's head (k), its sparks drawn in as a spell gathers (u 0..1, -1 when none is). Finds where a spell leaves from, too. */
  private lightHead(dt: number, k: number, u: number, color: string): void {
    const m = this.right.held;
    if (this.fam === 'staff' && m) { m.updateWorldMatrix(true, false); m.localToWorld(this.tipAt.set(0, 1.45, 0.02)); this.hasTip = this.right.root.visible; }
    else if (this.fam === 'crossbow' && m) { m.updateWorldMatrix(true, false); m.localToWorld(this.tipAt.set(0, 0.045, 0.5)); this.hasTip = true; }
    else if (!this.bowL && this.left.open.visible && this.left.root.visible) { this.left.root.updateMatrixWorld(true); this.left.fist.localToWorld(this.tipAt.set(0, -0.08, 0.14)); this.hasTip = true; }
    this.focusK += (k - this.focusK) * (1 - Math.exp(-(k > this.focusK ? 30 : 9) * dt));
    const K1 = this.focusK, on = K1 > 0.02 && this.fam === 'staff' && this.right.root.visible;
    this.focus.visible = on; this.focusLight.intensity = 0;
    if (!on) return;
    const [core, halo, ...motes] = this.focus.children, pulse = 1 + Math.sin(this.t * 17) * 0.07;
    this.focus.position.copy(this.tipAt);
    (core as THREE.Sprite).material.color.set('#ffffff').lerp(COL.set(color), 0.45); core.scale.setScalar((0.1 + 0.16 * K1) * pulse); (core as THREE.Sprite).material.opacity = Math.min(1, K1 * 1.6);
    (halo as THREE.Sprite).material.color.set(color); halo.scale.setScalar((0.3 + 0.62 * K1) * pulse); (halo as THREE.Sprite).material.opacity = Math.min(0.9, 0.25 + K1 * 0.5);
    motes.forEach((o, i) => {
      const q = o as THREE.Mesh, mat = q.material as THREE.MeshBasicMaterial;
      // (a slow turn at rest; while a spell gathers each one falls in from further out, over and over, faster as it fills)
      const f = u >= 0 ? (this.t * (1.1 + u * 1.6) + i * 0.37) % 1 : 0, r = u >= 0 ? 0.3 * (1 - f) + 0.02 : 0.085 + 0.02 * Math.sin(this.t * 2 + i), a = this.t * (u >= 0 ? 5 : 1.6) + i * 2.4 + f * 3;
      q.position.set(Math.cos(a) * r, Math.sin(this.t * 1.3 + i * 1.9) * r * 0.8, Math.sin(a) * r);
      q.rotation.set(a, a * 0.7, 0); q.scale.setScalar((u >= 0 ? 0.008 + 0.014 * f : 0.008) * (0.6 + Math.min(1, K1)));
      mat.color.set(color).lerp(WHITE, 0.35); mat.opacity = Math.min(1, u >= 0 ? f * 1.4 : K1 * 1.4);
    });
    this.focusLight.color.set(color); this.focusLight.position.copy(this.tipAt); this.focusLight.intensity = 1.5 * Math.min(1.4, K1) * pulse;
  }
  private flicks = 0;
  private strokeT = 0;

  /** The torch's fire on the move, as the figure's own (Humanoid.burn), and the warm light it throws back on your hands. */
  private burn(): void {
    const on = this.torchHeld && this.left.root.visible && this.flames.length > 0;
    this.torchGlow.intensity = 0;
    if (!on) return;
    const now = performance.now() * 0.001;
    this.flames.forEach((m, i) => {
      const k = now * (7 + i * 3.1) + i * 1.7;
      const lick = 0.88 + Math.sin(k) * 0.08 + Math.sin(k * 2.3 + 1) * 0.06 + Math.sin(k * 5.1) * 0.03;
      m.scale.set(1 - (lick - 0.9) * 0.6, lick, 1 - (lick - 0.9) * 0.6);
      m.rotation.set(Math.sin(k * 0.7 + 2) * 0.12, k * 0.2, Math.sin(k * 0.9) * 0.12);
    });
    this.flames[0].getWorldPosition(this.torchGlow.position);
    this.torchGlow.intensity = 2.2 + Math.sin(now * 20) * 0.18 + Math.sin(now * 47) * 0.12;
  }

  /** How far through the current move it was last frame (for its kick), and the kick owed to the camera. */
  private lastMoveT = 0;
  private kick = 0;
  /** The camera shake owed by a move landing (slam, leap, bash): taken once by Game.ts. */
  takeKick(): number { const k = this.kick; this.kick = 0; return k; }

  /** Light the palm (k 0..1) in the skill's colour, pulsing; and the ward's disc in front of the left hand. */
  private setGlow(h: Hand, k: number, color: string | undefined, ward: number): void {
    h.glow.visible = k > 0.01 || ward > 0.01;
    if (!h.glow.visible) return;
    const pulse = 1 + Math.sin(this.t * 18) * 0.12;
    const [core, halo, disc] = h.glow.children as THREE.Mesh[];
    (core.material as THREE.MeshBasicMaterial).color.set('#ffffff').lerp(new THREE.Color(color ?? '#ffd080'), 0.35);
    (halo.material as THREE.MeshBasicMaterial).color.set(color ?? '#ffd080');
    core.scale.setScalar(k * pulse); halo.scale.setScalar(k * (1.1 + Math.sin(this.t * 7) * 0.15));
    (halo.material as THREE.MeshBasicMaterial).opacity = 0.35 * k;
    if (disc) {
      disc.visible = ward > 0.01;
      (disc.material as THREE.MeshBasicMaterial).color.set(color ?? '#ffe08a');
      (disc.material as THREE.MeshBasicMaterial).opacity = 0.85 * ward * (0.85 + Math.sin(this.t * 9) * 0.15);
      disc.scale.setScalar(0.4 + 0.6 * ward);
    }
  }

  /** The ribbon behind the blade through the cut: the last few frames of its edge, fading. */
  private updateTrail(dt: number, on: boolean): void {
    for (const p of this.trailPts) p.age += dt;
    this.trailPts = this.trailPts.filter((p) => p.age < 0.12);
    if (on) {
      this.right.root.updateMatrixWorld(true);
      const f = this.right.fist.matrixWorld;
      this.trailPts.unshift({ a: new THREE.Vector3(0, 0, this.right.tip * 0.35).applyMatrix4(f), b: new THREE.Vector3(0, 0, this.right.tip).applyMatrix4(f), age: 0 });
      if (this.trailPts.length > 16) this.trailPts.length = 16;
    }
    const n = this.trailPts.length;
    this.trail.visible = n >= 2;
    if (n < 2) return;
    const pos = this.trail.geometry.getAttribute('position') as THREE.BufferAttribute, al = this.trail.geometry.getAttribute('alpha') as THREE.BufferAttribute;
    for (let i = 0; i < 16; i++) {
      const p = this.trailPts[Math.min(i, n - 1)], k = i < n ? 1 - p.age / 0.12 : 0;
      pos.setXYZ(i * 2, p.a.x, p.a.y, p.a.z); pos.setXYZ(i * 2 + 1, p.b.x, p.b.y, p.b.z);
      al.setX(i * 2, k * 0.25); al.setX(i * 2 + 1, k);
    }
    pos.needsUpdate = true; al.needsUpdate = true;
    this.trail.geometry.setDrawRange(0, (n - 1) * 6);
  }

  /** Drawn over the frame just rendered: the depth cleared, so the hands are always in front. */
  render(renderer: THREE.WebGLRenderer): void {
    if (!this.visible) return;
    const was = renderer.autoClear;
    renderer.autoClear = false;
    renderer.clearDepth();
    renderer.render(this.scene, this.camera);
    renderer.autoClear = was;
  }
}
