// Four places out at the thin ends of the Counties, where there was nothing for a mile any way you looked: where each
// stands and who stands where in it. Built in world/farSteads.ts; lived in by data/content/farSteads.ts. No imports, so
// anything may use it.

/** The Goose House: an old drovers' halt out on the Wrath, with a mere, three pens, and a trough of tar. */
export const GOOSE = {
  x: -1650, z: -650, y: 19, mere: { x: -1637, z: -637, rx: 10, rz: 7 },
  trough: { x: -1650.5, z: -644.5 }, tar: { x: -1652.6, z: -644.5 }, sand: { x: -1648.6, z: -644.5 },
  hepsy: { x: -1650.5, z: -638.9 }, barty: { x: -1640.5, z: -656.5 }, ephraim: { x: -1659.5, z: -632.5 },
  bucket: { x: -1659.5, z: -651.6 }, councillor: { x: -1648.4, z: -637.5 }, corn: { x: -1666.5, z: -626.5 },
};

/** Nineteen Foot: a row of turf huts, a cut nineteen feet down, and somebody under a good coat. */
export const PEAT = {
  x: -1480, z: -1050, y: 18, floor: 12, cut: { x0: -1498, x1: -1464, z0: -1041, z1: -1029 }, bad: { x: -1470.5, z: -1042.5 },
  lean: { x: -1470, z: -1060 }, uncle: { x: -1469.5, z: -1059.6 }, rudge: { x: -1480.5, z: -1047.5 }, nan: { x: -1484.6, z: -1052 }, toby: { x: -1490.5, z: -1044.6 },
  allard: { x: -1465.4, z: -1054.6 }, fire: { x: -1481.5, z: -1054.5 }, vigil: { x: -1473.6, z: -1056.6 }, by: { x: -1469.5, z: -1055.9 }, grave: { x: -1469.5, z: -1046.2 },
};

/** The Winch House, on Gannet's last cliff, and the Stack across from it with a man on top. */
export const STACK = {
  x: 1240, z: -2092, y: 35, top: { x: 1240, z: -2150, y: 36 },
  winch: { x: 1240, z: -2107.5 }, hector: { x: 1244.6, z: -2104.2 }, wall: { x: 1237.1, z: -2094.2 }, land: { x: 1240.5, z: -2104.5 },
  far: { x: 1240.5, z: -2145.6 }, eb: { x: 1238.5, z: -2149.5 }, step: { x: 1240.5, z: -2143.9 },
  hectorFar: { x: 1236.5, z: -2149.5 }, ebNear: { x: 1237.5, z: -2096.5 }, hectorHome: { x: 1240, z: -2096.5 },
};

/** Crake's Drop: a horseshoe of cliff on Tolmen's east side, a rail to shout over, and a tea hut with its back legs in the air. */
export const CRAKES = {
  x: 1738, z: 3210, y: 47, bay: { x: 1774, z: 3210 }, hut: { x: 1759.6, z: 3200 }, newHut: { x: 1744, z: 3199 },
  jess: { x: 1754.8, z: 3200 }, jessNew: { x: 1744.5, z: 3202.4 }, dan: { x: 1733.5, z: 3215.5 }, penn: { x: 1754.4, z: 3214.8 },
  rail: { x: 1755.8, z: 3209 }, north: { x: 1754.5, z: 3193.5 }, south: { x: 1755, z: 3225.5 }, legs: { x: 1755.4, z: 3204.6 }, gate: { x: 1727, z: 3210 },
};
