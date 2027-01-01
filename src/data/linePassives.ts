import { LINES, lineSkill } from './skillLines';

// What each of the realm's skill lines leaves in you besides its skills: two passives a line, twenty in all.
// The first is for the road (riding, swimming, falling, a trade) and always works. The second is for a fight,
// and works only while you carry one of that line's skills in key 6 or 7: so it's two of the ten at most, and
// which two is part of how you've set yourself up.
//
// A line opens them as you use it, the way ESO's do: add up the ranks of its skills that you've learned (I is
// one, IV is four). Each costs a skill point and goes back at a temple with everything else ('skun:' flags).
// The fighting ones are small on purpose: scripts/classbalance.ts plays each line's skills with its passive
// learned, and holds the pair to the same mark as a skill alone.

export type LinePassiveId =
  | 'pw_roadlegs' | 'pw_keepon' | 'pw_seat' | 'pw_ridedown' | 'pw_steeped' | 'pw_sap' | 'pw_gearing' | 'pw_oiled'
  | 'pw_saynothing' | 'pw_salted' | 'pw_tenth' | 'pw_belowbelt' | 'pw_bornwet' | 'pw_itholds' | 'pw_banked' | 'pw_slowburn'
  | 'pw_struck' | 'pw_forked' | 'pw_downrope' | 'pw_lightline';

export interface LinePassive {
  id: LinePassiveId;
  line: string;
  name: string;
  desc: string;
  icon: string;
  /** How much of it: what the game's sums use. */
  n: number;
  /** Only while one of the line's skills is in key 6 or 7. */
  carried: boolean;
  /** The line's ranks added together before it opens. */
  ranks: number;
}

const FIRST = 2, SECOND = 5;
const road = (line: string, id: LinePassiveId, name: string, icon: string, n: number, desc: string): LinePassive => ({ id, line, name, desc, icon, n, carried: false, ranks: FIRST });
const fight = (line: string, id: LinePassiveId, name: string, icon: string, n: number, desc: string): LinePassive => ({ id, line, name, desc, icon, n, carried: true, ranks: SECOND });

export const LINE_PASSIVES: LinePassive[] = [
  road('wayfare', 'pw_roadlegs', 'Road Legs', 'quickstep', 1 / 6, 'Running takes a sixth less out of you, on your own feet or something else’s.'),
  fight('wayfare', 'pw_keepon', 'Keep On', 'rally', 0.1, 'Your stamina comes back a tenth faster.'),
  road('muster', 'pw_seat', 'An Old Hand’s Seat', 'leap', 0.05, 'Whatever you’re riding goes a twentieth faster.'),
  fight('muster', 'pw_ridedown', 'Ride Them Down', 'hamstring', 0.05, 'Anything slowed or stunned takes a twentieth more from your blows.'),
  road('hedge', 'pw_steeped', 'Long Steeped', 'dressing', 1 / 6, 'What you eat and drink does you good for a sixth longer.'),
  fight('hedge', 'pw_sap', 'Good Sap', 'mend', 1 / 12, 'Everything that heals you heals a twelfth more.'),
  road('wheel', 'pw_gearing', 'Gearing', 'sunder', 0.1, 'You craft a tenth faster.'),
  fight('wheel', 'pw_oiled', 'Well Oiled', 'rush', 0.1, 'The Wheel’s own skills come round a tenth sooner.'),
  road('gate', 'pw_saynothing', 'Say Nothing', 'step', 1 / 6, 'Beasts and outlaws have to be a sixth nearer before they notice you.'),
  fight('gate', 'pw_salted', 'Salt on the Step', 'ward', 0.2, 'Whatever harm is laid on you wears off a fifth sooner.'),
  road('brethren', 'pw_tenth', 'The Ship’s Share', 'hook', 0.05, 'A twentieth more marks off everything you kill.'),
  fight('brethren', 'pw_belowbelt', 'Below the Belt', 'twist', 0.02, 'Two more blows in a hundred land as critical strikes.'),
  road('mire', 'pw_bornwet', 'Born Wet', 'wind', 1 / 8, 'You swim an eighth faster.'),
  fight('mire', 'pw_itholds', 'The Mud Holds', 'snare', 1 / 3, 'Anything slowed near you stays slow half as long again.'),
  road('reek', 'pw_banked', 'Banked Fire', 'kindle', 2, 'Out of a fight, you start to mend two seconds sooner.'),
  fight('reek', 'pw_slowburn', 'Slow Burn', 'smoulder', 0.07, 'Bleeding, burning and bad ground of your making hurt a fourteenth more.'),
  road('storm', 'pw_struck', 'Where It Struck', 'bolt', 0.1, 'One seam or tree in ten gives you one more.'),
  fight('storm', 'pw_forked', 'Forked', 'shatter', 0.1, 'Your critical strikes land a tenth harder.'),
  road('lift', 'pw_downrope', 'Down the Rope', 'vanish', 0.5, 'Falls hurt you half as much.'),
  fight('lift', 'pw_lightline', 'Light on the Line', 'roll', 0.2, 'The dodge costs you a fifth less stamina.'),
];
export const LINE_PASSIVE = new Map<string, LinePassive>(LINE_PASSIVES.map((p) => [p.id, p]));
export const passivesOfLine = (line: string): LinePassive[] => LINE_PASSIVES.filter((p) => p.line === line);
export const lineName = (id: string): string => LINES.find((l) => l.id === id)?.name ?? id;
/** Is a passive doing anything with these skills in the keys? */
export const passiveLive = (p: LinePassive, bar: readonly { id: string }[]): boolean => !p.carried || bar.some((s) => lineSkill(s.id)?.line === p.line);
