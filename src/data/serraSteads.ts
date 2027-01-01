// Three places in the empty corners of Serra, where there was nobody for half a mile or more: where each stands and who
// stands where in it. Built in world/serraSteads.ts; lived in by data/content/gettingReady.ts, soundMind.ts and
// allLefts.ts. No imports, so anything may use it.

/** The Warm Sand: a cure, on the Burnt Reach's west end. You're put in up to the neck. Five of them are; and there's a sixth. */
export const WARM = {
  x: -1500, z: 10020, y: 27,
  jacoba: { x: -1507.5, z: 10027.5 },
  /** The row, looking south over the sea: who's in it is the story's. */
  heads: [{ x: -1508, z: 10034 }, { x: -1504.5, z: 10034 }, { x: -1502.6, z: 10034 }, { x: -1499, z: 10034 }, { x: -1495.5, z: 10034 }] as { x: number; z: number }[],
  sixth: { x: -1489.5, z: 10034 },
  elbow: { x: -1499.5, z: 10024.5 }, knee: { x: -1512.5, z: 10040 }, toe: { x: -1517.5, z: 10046.5 },
  hut: { x0: -1515, z0: 10012, w: 9, d: 7 }, kettle: { x: -1478, z: 10002, r: 7, h: 15 }, stove: { x: -1493.5, z: 10020.5 }, little: { x: -1487.2, z: 10035.6 }, sign: { x: -1487.6, z: 10032.2 },
};

/** Twenty Acres: a house, a yard and a sty, in the Cane Coast's empty west. It belongs to the pig. */
export const ACRES = {
  x: -1560, z: 9352, y: 19,
  house: { x0: -1584, z0: 9340, w: 11, d: 8 }, sty: { x: -1566.5, z: 9352 },
  eulalie: { x: -1569.5, z: 9349.5 }, crumb: { x: -1573.5, z: 9352.5 }, fabrice: { x: -1579.5, z: 9353.5 }, zeph: { x: -1577.5, z: 9354.5 },
  portrait: { x: -1578, z: 9341.2 }, grave: { x: -1583, z: 9359.5 },
  /** Where she's got to. */
  runs: [{ x: -1549.5, z: 9341.5 }, { x: -1571.5, z: 9364.5 }, { x: -1586.5, z: 9351.5 }] as { x: number; z: number }[],
  sign: { x: -1562.5, z: 9357 },
};

/** Left Beach: two huts, either side of a creek mouth. What comes in on the one side's all lefts, and on the other it's all rights. */
export const LEFTS = {
  x: -634, z: 4768, y: 19, creek: { x: -634, w: 5 }, boards: { z: 4770 },
  jhut: { x0: -674, z0: 4770, w: 8, d: 7 }, whut: { x0: -604, z0: 4770, w: 7, d: 7 },
  jetske: { x: -664.5, z: 4766.5 }, wobbe: { x: -606.5, z: 4767.5 }, pelle: { x: -655.5, z: 4771.5 }, over: { x: -661, z: 4765 },
  /** On the side he thinks you can't see from. */
  window: { x: -595.2, z: 4773.5 }, pane: { x: -597, z: 4773.5 }, bank: { x: -672, z: 4760.5 }, table: { x: -658.5, z: 4767.5 }, sign: { x: -653.5, z: 4774.5 },
};
