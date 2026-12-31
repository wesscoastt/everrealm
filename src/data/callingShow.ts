import type { AnimState } from '../entities/humanoid';
import type { CallingId } from './classes';

// How each calling is shown to somebody choosing one (ui/Creator.ts; owner 2026-12-31: "overhaul the character
// creation screen too"): your own face in armour you can earn, the weapon it's best known for, and a few of its moves.

export interface CallingShow {
  /** A set of armour from data/armour.ts, and whether its helm's on (most hide the face you've just made). */
  armour: string; helm?: boolean;
  weapon: string; offhand?: string;
  /** What it does over and over: a pose, which blow of the chain, how long. The last is its best-known skill. */
  moves: { st: AnimState; combo?: number; secs: number; skill?: string }[];
  /** Where it fights from, how it is to learn, and what a group wants it for. */
  range: string; learn: string; group: string;
}

export const CALLING_SHOW: Record<CallingId, CallingShow> = {
  warden: {
    armour: 'charter', weapon: 'w_charter_sword', offhand: 's_hollin_heater', range: 'Up close', learn: 'Easy to pick up', group: 'Holds them off everyone else',
    moves: [{ st: 'attack', combo: 0, secs: 0.5 }, { st: 'attack', combo: 1, secs: 0.5 }, { st: 'guard', secs: 1.3 }, { st: 'cleave', secs: 0.7, skill: 'bash' }],
  },
  reaver: {
    armour: 'harbourwatch', weapon: 'w_wolfram_greataxe', range: 'Up close', learn: 'Easy to pick up', group: 'Hits hard and keeps going',
    moves: [{ st: 'attack', combo: 0, secs: 0.6 }, { st: 'attack', combo: 1, secs: 0.6 }, { st: 'attack', combo: 2, secs: 0.75 }, { st: 'cleave', secs: 0.75, skill: 'bleed' }],
  },
  ashcaller: {
    armour: 'emberweave', weapon: 'w_underhill_staff', range: 'From a distance', learn: 'Takes some timing', group: 'Burns a crowd',
    moves: [{ st: 'cast', secs: 0.6 }, { st: 'cast', secs: 0.6 }, { st: 'cast', secs: 0.8, skill: 'emberbolt' }],
  },
  pathfinder: {
    armour: 'warden', weapon: 'w_yewwood_bow', range: 'From a distance', learn: 'Easy to pick up', group: 'Never has to stop shooting',
    moves: [{ st: 'shoot', secs: 0.8 }, { st: 'shoot', secs: 0.8 }, { st: 'shoot', secs: 0.9, skill: 'volley' }],
  },
  wizard: {
    armour: 'collegium', weapon: 'w_kirkglass_staff', range: 'From a distance', learn: 'Takes some timing', group: 'Freezes them where they stand',
    moves: [{ st: 'cast', secs: 0.6 }, { st: 'cast', secs: 0.6 }, { st: 'stomp', secs: 0.8, skill: 'blizzard' }],
  },
  mender: {
    armour: 'mothsilk', weapon: 'w_burr_staff', range: 'Middle of the group', learn: 'Takes some timing', group: 'Keeps everyone standing',
    moves: [{ st: 'cast', secs: 0.6 }, { st: 'cast', secs: 0.6 }, { st: 'heal', secs: 1, skill: 'mend' }],
  },
  gravecaller: {
    armour: 'gravecloth', weapon: 'w_barrow_staff', range: 'From a distance', learn: 'Takes practice', group: 'Weakens them, and brings its own help',
    moves: [{ st: 'cast', secs: 0.6 }, { st: 'cast', secs: 0.6 }, { st: 'stomp', secs: 0.8, skill: 'siphon' }],
  },
  prowler: {
    armour: 'blackgull', weapon: 'w_blackgull_dagger', range: 'Up close, behind them', learn: 'Takes practice', group: 'Puts one foe down fast',
    moves: [{ st: 'attack', combo: 0, secs: 0.4 }, { st: 'attack', combo: 1, secs: 0.4 }, { st: 'attack', combo: 2, secs: 0.5 }, { st: 'attack', combo: 3, secs: 0.6, skill: 'twist' }],
  },
};
