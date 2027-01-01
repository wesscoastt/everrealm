// Three places in the empty corners of Morrow, where there was nobody for a mile or more: where each stands and who
// stands where in it. Built in world/morrowSteads.ts; lived in by data/content/fourteenPresent.ts, strongest.ts and
// backLegs.ts. No imports, so anything may use it.

/** Skell School: one room, seven double desks and one child, in the Held Country's far west. */
export const SKELL = {
  x: 5452, z: -430, y: 42, house: { x0: 5445, z0: -442, w: 13, d: 8 },
  hild: { x: 5454.5, z: -431.5 }, una: { x: 5447.5, z: -432 }, rigg: { x: 5463.5, z: -422.5 }, stobbs: { x: 5460.5, z: -424.5 }, cart: { x: 5466, z: -424.5 },
  desks: [[5449.8, -440], [5451.5, -440], [5453.2, -440], [5454.9, -440], [5449.8, -438], [5451.5, -438], [5453.2, -438]] as [number, number][],
  slates: [{ x: 5449.4, z: -436.6 }, { x: 5452.4, z: -436.8 }, { x: 5454.8, z: -438.2 }], sit: { x: 5452.3, z: -436.7 },
  board: { x: 5446.06, z: -439 }, pegs: { x: 5456.9, z: -438.5 }, bell: { x: 5458.5, z: -431.5 }, outside: { x: 5448.4, z: -432.6 },
  /** Where they are if they went: indoors at the Gatekeepers' Archive, in Northgate. */
  north: { y: 28, una: { x: 6964.7, z: -1303.3 }, hild: { x: 6969, z: -1305.4 } },
};

/** Bru's Pitch: a stage, a painted cloth and a cliff, out on the rim of the Sunder. */
export const PITCH = {
  x: 5853, z: 262, y: 74, stage: { x: 5854, z: 252 }, drop: { x: 5824, z: 266 },
  quico: { x: 5849.5, z: 258 }, concha: { x: 5863.5, z: 251.5 }, lali: { x: 5852.5, z: 264 }, marcal: { x: 5845.5, z: 271.5 },
  weights: [{ x: 5851, z: 251.6 }, { x: 5854, z: 251.6 }, { x: 5857, z: 251.6 }], cart: { x: 5843, z: 268.5 }, edge: { x: 5837.2, z: 263.6 }, over: { x: 5833.4, z: 266 }, gran: { x: 5857.4, z: 257.2 }, hold: { x: 5841.6, z: 268.4 },
};

/** Moll's Pool: a stand, buns, and a boathouse nobody's shown, in the wet end of the Glades. */
export const MOLL = {
  x: 6350, z: 2735, y: 18, pool: { x: 6352, z: 2747, rx: 14, rz: 9 }, shed: { x0: 6325, z0: 2738, w: 12, d: 7 },
  bet: { x: 6344.5, z: 2730.5 }, posy: { x: 6341.6, z: 2733.4 }, alf: { x: 6334.5, z: 2746.6 }, berta: { x: 6363.8, z: 2739.4 }, guest: { x: 6355.5, z: 2734.6 },
  suit: { x: 6331, z: 2741.1 }, look: { x: 6331, z: 2743.7 }, slip: { x: 6338.2, z: 2747.2 }, line: { x: 6331, z: 2734.5 }, real: { x: 6354, z: 2750 }, near: { x: 6352, z: 2745 }, stand: { x: 6352, z: 2733 }, sign: { x: 6346.5, z: 2735.5 },
};
