// Where things stand in Stair's story and Pitch Landing's (data/content/serraPeople.ts). No imports: the props, the plants and the story read it.

type V = { x: number; y: number; z: number };

/** Stair's graveyard, east of the chapel: the chalk wall down its east side, and the boards in from it, four to a row. */
export const YARD_WALL = { x: 729.4, y: 28, z0: 4917, z1: 4926 };
export const GRAVE_ROWS = [4918.6, 4921.2, 4923.8];
export const graveX = (n: number): number => YARD_WALL.x - 1.5 - n * 1.45;
/** Third from the wall, in the middle row. */
export const GRAVE: V = { x: graveX(2), y: 28, z: GRAVE_ROWS[1] + 0.7 };
/** The list, on its board by the chapel's corner, facing the street. */
export const LIST_BOARD: V = { x: 706.6, y: 28, z: 4928.5 };
export const STAIR_PEOPLE = { lijn: { x: 708.8, z: 4931.4 }, anke: { x: 719.5, z: 4928.4 }, yard: { x: 712, z: 4929 } };

/** The eleven pairs of shoes, along the Cran's front from its door. */
export const CRAN_DOOR: V = { x: 694.9, y: 20, z: 4859.6 };
export const SHOES: V = { x: 694.36, y: 20, z: 4859.2 };
/** What's chalked by the middle smokehouse's door. */
export const SMOKE_DOOR: V = { x: 659.2, y: 20, z: 4854.9 };
export const CHALK: V = { x: 659.5, y: 21.5, z: 4855.96 };
/** The ropes at the head of the herring jetty. */
export const JETTY_END: V = { x: 666.5, y: 20, z: 4828.6 };
export const ROPES: V = { x: 666.5, y: 20, z: 4828.4 };

/** The man the Pitch gave back, outside the clinic, past its door; and his bag, by the Lift. */
export const SLAB: V = { x: 1912.9, y: 19, z: 9336.5 };
export const BAG: V = { x: 1926.6, y: 19, z: 9327.4 };
/** Mijntje Lam, on the chandler's porch; and where she is after, on Ambry's cathedral square. */
export const MIJNTJE: V = { x: 1890.4, y: 19, z: 9336.5 };
export const AMBRY_SEAT: V = { x: 889, y: 61, z: 7478 };


// ---------------------------------------------------------------- Langrigg and the Long Row (data/content/serraOuter.ts)

/** Langrigg's street, in its own frame: u along it (east), v across it (south). */
const lan = (u: number, v: number): V => ({ x: -2329.5 + u, y: 23, z: 4920.5 + v });
/** Effie Routledge's garden, past the last house: the wall along its front, from both ends at once. */
export const LAN = {
  wall: lan(39, 6.6), garden: lan(39, 10.6), supper: lan(39, 8.9),
  effie: lan(31.9, 4.6), dod: lan(34.9, 5.4), wat: lan(43.3, 5.4), sim: lan(36.2, 9), serjeant: lan(43.6, -1.6),
  // round the table, once they’ve been told
  effieT: lan(36.4, 8.9), dodT: lan(38, 10), watT: lan(40, 10), simT: lan(41.7, 8.9), street: lan(39, 0),
};
/** The Long Row's scale, in the yard before the boiling house; its weigher; and the sack at the cookhouse. */
export const ROW_SCALE: V = { x: 1169.6, y: 22, z: 8863.4 };
export const PLACIDE: V = { x: 1171.9, y: 22, z: 8862.6 };
export const SACK: V = { x: 1172.2, y: 22, z: 8810.6 };
/** Clement Tubb at home, in Scarrow (the Counties), on the square. */
export const CLEMENT_HOME: { x: number; z: number } = { x: 335.5, z: 2961.5 };
