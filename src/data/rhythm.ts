import type { CallingId } from './classes';

// Rhythm: what each calling builds up to, and what happens when it gets there (owner 2026-12-31: "EACH CLASS SHOULD
// feel unique and fun to play in their own ways like every mmo"). Every calling has a moment of its own:
//   Warden       takes the blows (and turns them) until Resolve is full, and gives them back in one: the Answer
//   Reaver       fills with Fury, spends it, and is in a Frenzy; a kill puts it straight back in the air
//   Kindler      three bolts to a burst, and the burst leaves its hands hot: the next bolt is instant
//   Wizard       icicles gather round it with every Frost Bolt; a foe freezes, and they all go at it
//   Pathfinder   rolls, and comes up with the bow drawn: a dodge readies Volley
//   Mender       three Lantern Lights and the wick burns bright: the next Mend is instant
//   Gravecaller  withers a foe through, and Siphon harvests it: a heavy pull, and the curse gets into the next ones
//   Prowler      five Openings into one Twist, and it's out of sight again
// The numbers are in TUNE (data/classes.ts); the playing of them in game/ClassKit.ts; the balance check plays them too.

/** What can set a talent's effect off. 'moment' is the calling's own payoff, above. */
export type Cue = 'crit' | 'dodge' | 'perfect' | 'kill' | 'moment' | 'third' | `use:${string}`;

/** Something a talent does when its cue comes. Shares are of your health; dmg and ring in multiples of a swing. */
export interface Proc {
  on: Cue;
  /** The words that come up as it happens. */
  name: string;
  /** No more than once in so many seconds. */
  icd?: number;
  /** A skill made ready at once: off its cooldown, free, and with no cast, for eight seconds. */
  light?: string;
  heal?: number;
  /** A ward: a share of your health, for so many seconds. */
  shield?: [number, number];
  stamina?: number;
  magicka?: number;
  /** Points on the calling's own gauge. */
  gauge?: number;
  /** Harder blows: the multiple, for so many seconds. */
  dealt?: [number, number];
  /** A burst round the foe it happened to: how far, how hard. */
  ring?: [number, number];
  /** Seconds off a skill's cooldown. */
  cool?: [string, number];
}

/** How long a skill stays lit. */
export const LIT_SECS = 8;

/** What the payoff's called when it comes, and the skill it lights (if it does). */
export const MOMENT: Record<CallingId, { name: string; light?: string }> = {
  warden: { name: 'The Answer', light: 'bash' },
  reaver: { name: 'Frenzy' },
  ashcaller: { name: 'Hot Hands', light: 'bolt' },
  wizard: { name: 'Icefall' },
  pathfinder: { name: 'On the String', light: 'volley' },
  mender: { name: 'Bright Wick', light: 'mend' },
  gravecaller: { name: 'Harvest' },
  prowler: { name: 'Slipped' },
};

/** A tree's turning point: one talent, halfway down, that changes how you play rather than how hard you hit. */
export interface TurnDef { id: string; name: string; icon: string; desc: string; procs: Proc[] }
export const TURNS: Record<string, TurnDef> = {
  // Warden
  w_line: { id: 'w_t_wall', name: 'Shoulder to It', icon: 'shield', desc: 'A perfect block leaves you warded: a twelfth of your health, for five seconds.', procs: [{ on: 'perfect', name: 'Shoulder to It', shield: [0.08, 5] }] },
  w_toll: { id: 'w_t_second', name: 'Second Bell', icon: 'shieldthrow', desc: 'The Answer readies Shield Throw: it\'s off its cooldown, and the next one is free.', procs: [{ on: 'moment', name: 'Second Bell', light: 'shieldthrow' }] },
  w_watch: { id: 'w_t_fire', name: 'Night Fire', icon: 'oath', desc: 'The Answer heals you for a twentieth of your health.', procs: [{ on: 'moment', name: 'Night Fire', heal: 0.05 }] },
  // Reaver
  r_blood: { id: 'r_t_fresh', name: 'Fresh Wound', icon: 'bleed', desc: 'A critical hit readies Bloodletting, free. No more than once in twenty seconds.', procs: [{ on: 'crit', name: 'Fresh Wound', light: 'bleed', icd: 20 }] },
  r_fury: { id: 'r_t_third', name: 'Third Time', icon: 'rush', desc: 'The third blow of a chain gives you ten more Fury.', procs: [{ on: 'third', name: '', gauge: 10 }] },
  r_leap: { id: 'r_t_run', name: 'Running Start', icon: 'leap', desc: 'You come out of a Leaping Cut swinging: a tenth more damage for four seconds.', procs: [{ on: 'use:leap', name: 'Running Start', dealt: [1.1, 4] }] },
  // Kindler
  a_embers: { id: 'a_t_draught', name: 'Draught', icon: 'bolt', desc: 'A critical hit leaves you with Hot Hands too. No more than once in seven seconds.', procs: [{ on: 'crit', name: 'Hot Hands', light: 'bolt', icd: 7 }] },
  a_stars: { id: 'a_t_sky', name: 'Loose Sky', icon: 'star', desc: 'Every burst of Kindling takes two seconds off Starfall\'s cooldown.', procs: [{ on: 'moment', name: '', cool: ['starfall', 2] }] },
  a_cinders: { id: 'a_t_glow', name: 'Afterglow', icon: 'ward', desc: 'Every burst of Kindling wards you: a thirtieth of your health, for four seconds.', procs: [{ on: 'moment', name: '', shield: [0.033, 4] }] },
  // Wizard
  z_frost: { id: 'z_t_splinter', name: 'Splinters', icon: 'icelance', desc: 'Whatever you freeze throws off splinters, and they cut everything within four blocks of it.', procs: [{ on: 'moment', name: '', ring: [4, 0.35] }] },
  z_storm: { id: 'z_t_front', name: 'Cold Front', icon: 'blizzard', desc: 'Every foe you freeze takes three seconds off Blizzard\'s cooldown. No more than once in six seconds.', procs: [{ on: 'moment', name: '', cool: ['blizzard', 3], icd: 6 }] },
  z_ward: { id: 'z_t_glaze', name: 'Thin Ice', icon: 'icebarrier', desc: 'Every foe you freeze glazes you over: a ward of a twentieth of your health, for five seconds.', procs: [{ on: 'moment', name: '', shield: [0.05, 5] }] },
  // Pathfinder
  p_arrows: { id: 'p_t_nock', name: 'Two Fingers', icon: 'volley', desc: 'A critical hit readies Volley, free. No more than once in fifteen seconds.', procs: [{ on: 'crit', name: 'On the String', light: 'volley', icd: 15 }] },
  p_shadow: { id: 'p_t_gap', name: 'Into the Gap', icon: 'step', desc: 'A dodge in a fight takes three seconds off Shadowstep\'s cooldown.', procs: [{ on: 'dodge', name: '', cool: ['shadowstep', 3], icd: 3 }] },
  p_field: { id: 'p_t_breath', name: 'Catch Your Breath', icon: 'dressing', desc: 'A dodge in a fight heals you for a fortieth of your health. No more than once in four seconds.', procs: [{ on: 'dodge', name: 'Catch Your Breath', heal: 0.025, icd: 4 }] },
  // Mender
  m_lamp: { id: 'm_t_steady', name: 'Steady Flame', icon: 'mend', desc: 'A Bright Wick gives you back fifteen magicka.', procs: [{ on: 'moment', name: '', magicka: 15 }] },
  m_shelter: { id: 'm_t_kept', name: 'Kept Light', icon: 'lampward', desc: 'A Bright Wick readies Lamp Ward too, free. No more than once in fifteen seconds.', procs: [{ on: 'moment', name: 'Kept Light', light: 'lampward', icd: 15 }] },
  m_rebuke: { id: 'm_t_flare', name: 'Flare', icon: 'lanternlight', desc: 'The Lantern Light that brightens the wick flares as it strikes, and burns everything within three blocks.', procs: [{ on: 'moment', name: '', ring: [3, 0.6] }] },
  // Gravecaller
  g_blood: { id: 'g_t_over', name: 'Second Helping', icon: 'siphon', desc: 'A Harvest heals you for a further thirtieth of your health.', procs: [{ on: 'moment', name: '', heal: 0.033 }] },
  g_rot: { id: 'g_t_boil', name: 'Burst', icon: 'graverot', desc: 'What you Harvest bursts, and everything within four blocks of it takes a blow.', procs: [{ on: 'moment', name: '', ring: [4, 0.6] }] },
  g_fallen: { id: 'g_t_dig', name: 'Short Shovel', icon: 'raise', desc: 'A Harvest takes four seconds off Raise the Fallen\'s cooldown.', procs: [{ on: 'moment', name: '', cool: ['raise', 4] }] },
  // Prowler
  k_shadow: { id: 'k_t_trick', name: 'Not There Either', icon: 'vanish', desc: 'Twisting the Knife with five Openings takes three seconds off Vanish\'s cooldown.', procs: [{ on: 'moment', name: '', cool: ['vanish', 3] }] },
  k_knife: { id: 'k_t_again', name: 'And Again', icon: 'twist', desc: 'A critical hit is worth another Opening. No more than once in two seconds.', procs: [{ on: 'crit', name: '', gauge: 1, icd: 2 }] },
  k_dirty: { id: 'k_t_heel', name: 'Heel and Eye', icon: 'pocketsand', desc: 'A dodge in a fight gives you two Openings. No more than once in five seconds.', procs: [{ on: 'dodge', name: 'Heel and Eye', gauge: 2, icd: 5 }] },
};
