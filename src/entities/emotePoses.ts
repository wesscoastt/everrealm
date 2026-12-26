import type * as THREE from 'three';
import type { EmoteAnim } from '../data/emotes';
import { DANCE_BEAT } from '../data/emotes';
import { realmNow } from '../world/clock';

// How the wheel's newer emotes move (data/emotes.ts). A dance goes by the realm's clock and not by when you started, so
// everyone dancing is on the same foot at the same moment, on every screen, and on the beat of the band (game/DanceBand.ts).

/** The parts of a figure that a pose turns (entities/humanoid.ts, set back to rest before each frame). */
export interface PoseParts {
  body: THREE.Object3D; hips: THREE.Object3D; torso: THREE.Object3D; head: THREE.Object3D;
  armL: THREE.Object3D; armR: THREE.Object3D; foreL: THREE.Object3D; foreR: THREE.Object3D;
  legL: THREE.Object3D; legR: THREE.Object3D; shinL: THREE.Object3D; shinR: THREE.Object3D;
}

/** The beat it is, all over the realm. */
export const beatNow = (): number => (realmNow() / 1000 / DANCE_BEAT) % 256;
const ease = (x: number): number => { const k = Math.min(1, Math.max(0, x)); return k * k * (3 - 2 * k); };
/** In at the start of a one-shot and out at the end of it. */
const inOut = (t: number, secs: number, a = 0.25, b = 0.35): number => ease(t / a) * ease((secs - t) / b);

export const EMOTE_POSES: Partial<Record<EmoteAnim, (P: PoseParts, t: number, breathe: number) => void>> = {
  // Hands on the belt, up on the toes, a kick from the knee on each beat
  jig(P, t) {
    const k = ease(t / 0.3), b = beatNow() * Math.PI, s = Math.sin(b), l = Math.max(0, s), r = Math.max(0, -s);
    P.body.position.y = Math.abs(s) * 0.13 * k;
    P.legL.rotation.x = -1.05 * l * k; P.shinL.rotation.x = 1.25 * l * (1 - l * 0.75) * 2 * k;
    P.legR.rotation.x = -1.05 * r * k; P.shinR.rotation.x = 1.25 * r * (1 - r * 0.75) * 2 * k;
    P.armL.rotation.set(0.12 * k, 0, 0.62 * k); P.foreL.rotation.set(-0.45 * k, 0, -1.25 * k);
    P.armR.rotation.set(0.12 * k, 0, -0.62 * k); P.foreR.rotation.set(-0.45 * k, 0, 1.25 * k);
    P.torso.rotation.y = s * 0.12 * k; P.head.rotation.z = Math.sin(b * 0.5) * 0.1 * k; P.head.rotation.x = -0.08 * k;
  },
  // Two bars with the arms folded, heel and toe; two bars hauling on a rope
  hornpipe(P, t) {
    const k = ease(t / 0.3), beat = beatNow(), b = beat * Math.PI, s = Math.sin(b), l = Math.max(0, s), r = Math.max(0, -s);
    const bar = beat % 16, haul = ease((bar - 7.7) / 0.4) * (1 - ease((bar - 15.6) / 0.4));
    P.body.position.y = Math.abs(s) * 0.09 * k;
    P.legL.rotation.set(-0.75 * l * k, 0, 0.3 * l * k); P.shinL.rotation.x = 0.55 * l * k;
    P.legR.rotation.set(-0.75 * r * k, 0, -0.3 * r * k); P.shinR.rotation.x = 0.55 * r * k;
    const pull = Math.sin(b), f = (1 - haul) * k, h = haul * k;
    P.armL.rotation.set(-0.95 * f + (-2.05 + pull * 0.75) * h, 0, 0.1 * f - 0.12 * h); P.foreL.rotation.set(-0.5 * f + (-0.7 - pull * 0.5) * h, 0, -1.35 * f);
    P.armR.rotation.set(-0.8 * f + (-2.05 - pull * 0.75) * h, 0, -0.1 * f + 0.12 * h); P.foreR.rotation.set(-0.5 * f + (-0.7 + pull * 0.5) * h, 0, 1.35 * f);
    P.torso.rotation.x = 0.05 * f - 0.06 * h; P.torso.rotation.y = s * 0.08 * k + pull * 0.12 * h; P.head.rotation.x = -0.25 * h;
  },
  // A toy that's been wound up: every joint goes to its place, stops dead, and goes to the next
  clockwork(P, t) {
    const k = ease(t / 0.2), beat = beatNow(), n = Math.floor(beat), snap = ease(((beat % 1) - 0) / 0.28);
    const at = (a: number[]): number => { const i = n % a.length, j = (i + a.length - 1) % a.length; return (a[j] + (a[i] - a[j]) * snap) * k; };
    const shake = (beat % 1) < 0.36 && (beat % 1) > 0.26 ? 0.02 : 0;
    P.armL.rotation.set(at([-1.5, -1.5, 0, 0]), 0, at([0.1, 0.1, 0.5, 0.1])); P.foreL.rotation.x = at([0, -1.55, -1.55, 0]);
    P.armR.rotation.set(at([0, 0, -1.5, -1.5]), 0, at([-0.1, -0.5, -0.1, -0.1])); P.foreR.rotation.x = at([-1.55, 0, 0, -1.55]);
    P.torso.rotation.y = at([0.5, 0.5, -0.5, -0.5]) + shake; P.head.rotation.y = at([-0.6, 0.6, 0.6, -0.6]);
    P.body.rotation.z = at([0.07, -0.07, 0.07, -0.07]);
    P.legL.rotation.x = at([-0.5, 0, 0, 0]); P.shinL.rotation.x = at([0.7, 0, 0, 0]);
    P.legR.rotation.x = at([0, 0, -0.5, 0]); P.shinR.rotation.x = at([0, 0, 0.7, 0]);
  },
  // Arms up and round you go, once in four beats, on the ball of one foot
  twirl(P, t) {
    const k = ease(t / 0.4), beat = beatNow(), q = (beat % 8) / 4, turn = q < 1 ? ease(q) : 1 + ease(q - 1), up = Math.sin(((beat % 4) / 4) * Math.PI);
    P.body.rotation.y = turn * Math.PI * 2 * k; P.body.position.y = up * 0.05 * k;
    P.armL.rotation.set(-0.3 * k, 0, (1.1 + up * 1.45) * k); P.armR.rotation.set(-0.3 * k, 0, -(1.1 + up * 1.45) * k);
    P.foreL.rotation.set(-0.2 * k, 0, up * 0.55 * k); P.foreR.rotation.set(-0.2 * k, 0, -up * 0.55 * k);
    P.legR.rotation.set(-0.35 * up * k, 0, 0); P.shinR.rotation.x = 1.15 * up * k;
    P.torso.rotation.z = Math.sin(beat * Math.PI * 0.5) * 0.07 * k; P.head.rotation.x = -0.18 * k;
  },
  // Feet wide, a stamp to every beat, and the hands together over your head on the fourth
  stamp(P, t) {
    const k = ease(t / 0.3), beat = beatNow(), n = Math.floor(beat) % 4, f = beat % 1, lift = Math.sin(Math.PI * Math.min(1, f / 0.75)), l = n === 0 || n === 2 ? lift : 0, r = n === 1 ? lift : 0, clap = n === 3 ? Math.sin(Math.PI * f) : 0;
    P.legL.rotation.set(-0.85 * l * k, 0, 0.24 * k); P.shinL.rotation.x = 1.1 * l * k;
    P.legR.rotation.set(-0.85 * r * k, 0, -0.24 * k); P.shinR.rotation.x = 1.1 * r * k;
    P.body.position.y = (-0.05 + 0.05 * (l + r)) * k; P.body.rotation.z = (l - r) * -0.08 * k;
    P.armL.rotation.set((-0.35 - 2.4 * clap) * k, 0, (0.75 - 0.75 * clap) * k); P.armR.rotation.set((-0.35 - 2.4 * clap) * k, 0, (-0.75 + 0.75 * clap) * k);
    P.foreL.rotation.set(-0.9 * (1 - clap) * k, 0, 0); P.foreR.rotation.set(-0.9 * (1 - clap) * k, 0, 0);
    P.torso.rotation.y = (l - r) * 0.18 * k; P.head.rotation.x = (0.12 * (l + r) - 0.25 * clap) * k;
  },
  // Slow, side to side, arms up like corn in a wind
  sway(P, t) {
    const k = ease(t / 0.6), b = beatNow() * Math.PI * 0.5, s = Math.sin(b), d = Math.sin(b - 0.6);
    P.hips.rotation.z = s * 0.11 * k; P.torso.rotation.z = s * 0.13 * k; P.body.position.x = s * 0.07 * k;
    P.armL.rotation.set(-2.7 * k, 0, (0.28 + d * 0.38) * k); P.armR.rotation.set(-2.7 * k, 0, (-0.28 + d * 0.38) * k);
    P.foreL.rotation.set(-0.15 * k, 0, d * 0.35 * k); P.foreR.rotation.set(-0.15 * k, 0, d * 0.35 * k);
    P.legL.rotation.z = -s * 0.08 * k; P.legR.rotation.z = -s * 0.08 * k; P.shinL.rotation.x = Math.max(0, s) * 0.2 * k; P.shinR.rotation.x = Math.max(0, -s) * 0.2 * k;
    P.head.rotation.z = d * 0.16 * k; P.head.rotation.x = -0.1 * k;
  },
  // Thumbs in the armpits, elbows going, a peck forward on the beat, and high careful feet
  cockerel(P, t) {
    const k = ease(t / 0.3), beat = beatNow(), b = beat * Math.PI, s = Math.sin(b * 0.5), l = Math.max(0, s), r = Math.max(0, -s), flap = Math.abs(Math.sin(b)), peck = Math.pow(Math.max(0, Math.sin(beat * Math.PI * 2)), 2);
    P.torso.rotation.x = 0.3 * k; P.head.rotation.x = (-0.3 + peck * 0.42) * k;
    P.armL.rotation.set(0.25 * k, 0, (0.55 + flap * 0.65) * k); P.foreL.rotation.set(-0.5 * k, 0, -2.0 * k);
    P.armR.rotation.set(0.25 * k, 0, -(0.55 + flap * 0.65) * k); P.foreR.rotation.set(-0.5 * k, 0, 2.0 * k);
    P.legL.rotation.x = (0.05 - 1.15 * l) * k; P.shinL.rotation.x = (0.2 + 1.2 * l) * k;
    P.legR.rotation.x = (0.05 - 1.15 * r) * k; P.shinR.rotation.x = (0.2 + 1.2 * r) * k;
    P.body.position.y = (-0.05 + Math.abs(s) * 0.04) * k; P.body.rotation.y = Math.sin(beat * Math.PI * 0.25) * 0.4 * k;
  },
  // A hand to the chin, the other holding that elbow
  think(P, t, breathe) {
    const k = inOut(t, 3.4, 0.4, 0.4), nod = Math.sin(t * 2.6) * 0.05;
    P.armR.rotation.set(-0.95 * k, 0, 0.28 * k); P.foreR.rotation.set(-1.75 * k, 0, 0.35 * k);
    P.armL.rotation.set(-0.72 * k, 0, -0.1 * k); P.foreL.rotation.set(-0.75 * k, 0, -1.2 * k);
    P.head.rotation.set((0.12 + nod) * k, 0.22 * Math.sin(t * 1.1) * k, 0.12 * k);
    P.torso.position.y = 0.06 + breathe; P.legR.rotation.z = -0.07 * k;
  },
  // One arm up, then the other, then both
  flex(P, t) {
    const k = inOut(t, 3, 0.25, 0.3), a = ease((t - 0.1) / 0.25), b = ease((t - 1) / 0.25), both = ease((t - 1.9) / 0.25), sq = Math.sin(t * 13) * 0.05;
    const R = Math.max(a * (1 - b), both), L = Math.max(b, both);
    P.armR.rotation.set(0, 0, -(0.3 + 1.3 * R) * k); P.foreR.rotation.set(0, 0, (-2.1 * R + sq) * k);
    P.armL.rotation.set(0, 0, (0.3 + 1.3 * L) * k); P.foreL.rotation.set(0, 0, (2.1 * L - sq) * k);
    P.torso.rotation.set(-0.08 * k, (L - R) * 0.35 * (1 - both) * k, 0); P.head.rotation.y = (L - R) * 0.6 * (1 - both) * k;
    P.legL.rotation.z = 0.14 * k; P.legR.rotation.z = -0.14 * k; P.body.position.y = -0.02 * k;
  },
  // Head down into one hand, and shaken
  facepalm(P, t) {
    const k = inOut(t, 2.6, 0.3, 0.4), no = Math.sin(t * 6) * 0.16 * ease((t - 0.5) / 0.3);
    P.head.rotation.set(0.42 * k, no * k, 0); P.torso.rotation.x = 0.14 * k;
    P.armR.rotation.set(-1.8 * k, 0, 0.32 * k); P.foreR.rotation.set(-1.25 * k, 0, 0.55 * k);
    P.armL.rotation.set(0.1 * k, 0, 0.4 * k); P.foreL.rotation.set(-0.5 * k, 0, -1.0 * k);
  },
  // Both hands to the eyes, and the shoulders going
  weep(P, t) {
    const k = inOut(t, 3.2, 0.35, 0.45), sob = Math.max(0, Math.sin(t * 7)) * 0.05;
    P.head.rotation.x = (0.36 + sob) * k; P.torso.rotation.x = (0.24 + sob) * k; P.torso.position.y = 0.06 + sob * 0.6 * k;
    P.armL.rotation.set(-1.9 * k, 0, -0.3 * k); P.armR.rotation.set(-1.9 * k, 0, 0.3 * k);
    P.foreL.rotation.set((-1.3 + sob * 3) * k, 0, -0.62 * k); P.foreR.rotation.set((-1.3 - sob * 3) * k, 0, 0.62 * k);
    P.body.position.y = -0.03 * k; P.shinL.rotation.x = 0.12 * k; P.shinR.rotation.x = 0.12 * k; P.legL.rotation.x = -0.08 * k; P.legR.rotation.x = -0.08 * k;
  },
  // A big arm: over here, all of you
  beckon(P, t) {
    const k = inOut(t, 2.4), w = Math.sin(t * 8.5);
    P.armR.rotation.set(-1.7 * k, 0, -0.35 * k); P.foreR.rotation.set((-1.05 - w * 0.95) * k, 0, 0);
    P.torso.rotation.set(-0.05 * k, -0.2 * k, 0); P.body.rotation.z = 0.03 * w * k; P.head.rotation.set(-0.06 * k, 0.15 * k, 0);
    P.armL.rotation.z = 0.25 * k; P.legL.rotation.x = 0.12 * k; P.legR.rotation.x = -0.16 * k;
  },
};
/** Fists for these. */
export const EMOTE_FISTS: EmoteAnim[] = ['hornpipe', 'jig', 'flex', 'cockerel'];
