// Where things stand in the side stories of Kell and Tolmen Moor (data/content/isleMoor.ts): the people, the things you
// look at, and what shows for it after (data/storyProps.ts). No imports, so anything may use it.

/** Brasswick: the bench by the Lamp & Spanner and the kettle beside it; the quay, its boat book, and the man who sweeps it. */
export const BRA = {
  street: { x: 2391, z: -556 }, bench: { x: 2390.6, y: 22, z: -549.6 }, meraud: { x: 2392.5, y: 22, z: -550.4 }, seat: { x: 2391.1, y: 22, z: -549.7 }, seat2: { x: 2390.1, y: 22, z: -549.7 }, kettle: { x: 2393.6, y: 22, z: -549.5 },
  book: { x: 2358.5, y: 22, z: -558.5 }, alf: { x: 2356.8, y: 22, z: -555.6 }, sea: { x: 2350, z: -555.6 }, coat: { x: 2359.9, y: 22, z: -552.4 },
  quayBench: { x: 2357.2, y: 22, z: -553.3 }, quaySeat: { x: 2357.7, y: 22, z: -553.4 }, quaySeat2: { x: 2356.7, y: 22, z: -553.4 }, quayKettle: { x: 2358.9, y: 22, z: -553.3 },
};
/** Scarrow Tor: Jack's stone, the man washing it, the woman from the burial club, and the only coal on the moor. */
export const TOR = {
  stone: { x: 325.5, y: 47, z: 2966.4 }, jack: { x: 326.9, y: 47, z: 2965.1 }, club: { x: 324.5, y: 47, z: 2958.9 }, inn: { x: 326, z: 2964 },
  zillah: { x: 321.6, y: 47, z: 2973.2 }, coal: { x: 325.1, y: 47, z: 2974.35 }, tea: { x: 329.8, y: 47, z: 2967.2 }, clubTea: { x: 330.6, y: 47, z: 2965.7 }, zillahTea: { x: 329, y: 47, z: 2965.7 },
};
/** Ansbury's market: Amos Hollis's stall, the flowers by the well, the third bench from it, and where two children play at being Ned and you. */
export const PRINT = {
  stall: { x: 812.5, y: 24, z: 340.3 }, reader: { x: 814.1, z: 339.3 }, flowers: { x: 806.3, y: 24, z: 335.55 }, mam: { x: 825.6, z: 336.5 }, pies: { x: 824.5, y: 24, z: 336.5 },
  hero: { x: 820, y: 24, z: 341.4 }, ivy: { x: 820, z: 339.9 },
};
/**
 * The Dunlin's two jetties (data/ferries.ts, data/content/nextBoat.ts): the beach north of Gullmouth's quay, with Sheba Sleeman, Digory Nankivell, his bag and their
 * breakfast at the foot of hers; and the seaward end of Verandah's boardwalk, with Keren and her two lines.
 */
export const PACKET = {
  sheba: { x: 1812.6, z: 523.7 }, gullSea: { x: 1830, z: 526 }, dig: { x: 1812.4, z: 528.6 }, bag: { x: 1812.5, y: 17, z: 529.5 }, breakfast: { x: 1810.9, y: 17, z: 526 },
  tide: { x: 1814.8, z: 536.5 }, tideSea: { x: 1830, z: 537.5 }, kerenGull: { x: 1811.4, z: 530.6 },
  keren: { x: -2826.5, y: 16, z: 1899.5 }, verSea: { x: -2810, z: 1900 }, digVer: { x: -2829.5, y: 16, z: 1901.5 },
  line1: { x: -2823.6, y: 17, z: 1901.2 }, line2: { x: -2820.4, y: 17, z: 1899.3 },
};
