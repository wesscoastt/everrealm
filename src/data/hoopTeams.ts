import type { Skill } from '../game/HoopSim';

// Who plays Basket Ball at Much Better, and how well (game/Hoops.ts). `id` is the person they are the rest of the day (data/content/betterCourt.ts,
// muchBetter.ts, betterMore.ts), which is where their face and their clothes come from.

export interface Player { id: string; name: string; k: Skill; says: string; /** They'll only play with you once you've beaten this pair. */ after?: string }
const k = (pace: number, shot: number, far: number, hands: number, jump: number, tall: number): Skill => ({ pace, shot, far, hands, jump, tall });
export const PLAYERS: Player[] = [
  { id: 'ct_sister', name: 'Sister Amphlett', k: k(0.2, 0.9, 1, 0.4, 0.05, 0.3), says: 'Seventy-one. Doesn’t run. Doesn’t miss' },
  { id: 'ct_colin', name: 'Long Colin', k: k(0.45, 0.2, 0, 0.3, 0.8, 1), says: 'Very tall. That’s the good news' },
  { id: 'ct_bee', name: 'Bee Oddy', k: k(1, 0.45, 0.35, 0.95, 0.35, 0), says: 'Eleven. She’ll have your hat off as well' },
  { id: 'mb_brick', name: 'Brick Hallam', k: k(0.5, 0.35, 0.1, 0.35, 0.6, 0.9), says: 'Runs through people. Says sorry' },
  { id: 'ct_jukes', name: 'Merriman Jukes', k: k(0.85, 0.75, 0.75, 0.7, 0.95, 0.65), says: 'It’s the boots, he says', after: 'jukes' },
  { id: 'mb_gerald', name: 'King Gerald', k: k(0.6, 0.85, 0.8, 0.6, 0.85, 0.7), says: 'He’s had nobody to play with for thirty years', after: 'castle' },
];
export interface Pair { id: string; name: string; says: string; men: [Player, Player]; /** What they say when they've lost. */ sorry: string }
export const PAIRS: Pair[] = [
  { id: 'hatch', name: 'The Hatch', says: 'On their break. It’s eleven minutes', men: [{ id: 'mb_kit', name: 'Kit Larkin', k: k(0.55, 0.3, 0.2, 0.35, 0.4, 0.35), says: '' }, { id: 'mb_pinch', name: 'Pinch Morley', k: k(0.35, 0.4, 0.25, 0.3, 0.2, 0.3), says: '' }], sorry: 'Kit: “It’s fine. We’re late anyway. We’re always late.”' },
  { id: 'office', name: 'Head Office', says: 'They’ve drawn a diagram', men: [{ id: 'mb_ivy', name: 'Ivy Tranter', k: k(0.5, 0.55, 0.5, 0.55, 0.35, 0.45), says: '' }, { id: 'mb_cattell', name: 'Mr Cattell', k: k(0.35, 0.6, 0.6, 0.3, 0.3, 0.55), says: '' }], sorry: 'Ivy: “I’ll put it in the minutes. I’ll put it near the end.”' },
  { id: 'pipe', name: 'The Pipe', says: 'They’re describing it while they do it', men: [{ id: 'mb_hal', name: 'Hal Onions', k: k(0.6, 0.55, 0.55, 0.5, 0.65, 0.6), says: '' }, { id: 'mb_bett', name: 'Bett Onions', k: k(0.7, 0.6, 0.45, 0.7, 0.5, 0.45), says: '' }], sorry: 'Hal: “And WE’VE lost.” Bett: “We have, Hal. Here’s a song about a goat.”' },
  { id: 'money', name: 'Old Money', says: 'They’ve brought somebody to do the running. He’s not allowed on', men: [{ id: 'om_pike', name: 'Sir Gawen Pike', k: k(0.5, 0.75, 0.7, 0.55, 0.6, 0.75), says: '' }, { id: 'om_dame', name: 'Dame Ottoline', k: k(0.55, 0.7, 0.85, 0.75, 0.55, 0.55), says: '' }], sorry: 'Dame Ottoline: “One will be writing to the basket.”' },
  { id: 'jukes', name: 'Jukes and Jukes', says: 'He couldn’t find anybody good enough, so he sent for his brother', men: [{ id: 'ct_jukes', name: 'Merriman Jukes', k: k(0.85, 0.75, 0.75, 0.7, 0.95, 0.65), says: '' }, { id: 'ct_jukes2', name: 'The other Jukes', k: k(0.8, 0.7, 0.55, 0.75, 0.9, 0.7), says: '' }], sorry: 'Jukes: “It was the laces.” The other Jukes: “It’s always the laces.”' },
  { id: 'castle', name: 'The Castle', says: 'Nobody’s ever been told they’re any good', men: [{ id: 'mb_gerald', name: 'King Gerald', k: k(0.85, 0.95, 0.9, 0.75, 1, 0.75), says: '' }, { id: 'mb_maureen', name: 'Queen Maureen', k: k(0.95, 0.85, 0.95, 0.95, 0.8, 0.6), says: '' }], sorry: 'The King: “That was the best afternoon I’ve had since I was nine. Same time tomorrow?”' },
];
export const playerOf = (id: string): Player | undefined => PLAYERS.find((p) => p.id === id);
