import { EYRIE, type SkyRound } from './flight';

// THE ISLAND POST's rounds (docs/CONTINENT3.md "Flying mounts"): rings in the air against the clock, flown on anything with wings.
// The first's the one you learn on, off the end of the eyrie's ledge. Each ring is x, z, and how high over the ground or the sea.
// Heights are kept over whatever's built there: scripts/sitecheck.ts reads these.

const X = EYRIE.x, Z = EYRIE.z;
export const SKY_ROUNDS: SkyRound[] = [
  { id: 'shoals', name: 'The Shoals', where: 'the eyrie, Stair', at: [X, Z - 20],
    rings: [[X, Z - 52, 24], [X + 24, Z - 110, 16], [X + 78, Z - 150, 9], [X + 140, Z - 158, 14], [X + 196, Z - 130, 24], [X + 150, Z - 84, 30], [X + 84, Z - 96, 18], [X + 30, Z - 66, 26], [X - 40, Z - 60, 34]],
    gold: 44, silver: 58, bronze: 80 },
  { id: 'wet', name: 'The Wet Round', where: 'Ambry Mouth', at: [2908, 7412],
    rings: [[2864, 7732, 22], [2743, 7966, 13], [2578, 8052, 19], [2413, 7966, 13], [2292, 7732, 22], [2248, 7412, 13], [2292, 7092, 9], [2413, 6858, 13], [2578, 6772, 22], [2743, 6858, 13], [2864, 7092, 8], [2908, 7412, 12]],
    gold: 167, silver: 196, bronze: 258 },
  { id: 'canopy', name: 'The Treetops', where: 'Perch', at: [-643, 7025],
    rings: [[-493, 7190, 33], [-383, 7190, 21], [-343, 7025, 27], [-383, 6860, 33], [-493, 6860, 21], [-643, 7025, 27], [-793, 7190, 33], [-903, 7190, 21], [-943, 7025, 27], [-903, 6860, 33], [-848, 6843, 21], [-643, 7025, 12]],
    gold: 108, silver: 128, bronze: 168 },
  { id: 'vines', name: 'The Vine Round', where: 'Ambry', at: [876, 6916],
    rings: [[773, 7041, 10], [646, 7072, 14], [556, 7166, 26], [396, 7193, 9], [339, 7041, 17], [376, 6916, 9], [339, 6791, 17], [396, 6639, 8], [556, 6666, 11], [646, 6760, 14], [773, 6791, 8], [876, 6916, 12]],
    gold: 95, silver: 111, bronze: 147 },
  { id: 'terraces', name: 'The Terraces', where: 'Kleft', at: [2565, 6598],
    rings: [[2524, 6714, 14], [2410, 6688, 19], [2248, 6724, 17], [2077, 6788, 9], [1936, 6686, 33], [1855, 6593, 9], [1855, 6603, 10], [1936, 6510, 15], [2077, 6408, 19], [2248, 6472, 9], [2410, 6508, 16], [2524, 6482, 10], [2565, 6598, 12]],
    gold: 97, silver: 114, bronze: 151 },
  { id: 'cane', name: 'The Long Round', where: 'the Long Row', at: [1328, 8898],
    rings: [[1272, 8958, 10], [1118, 9002, 8], [908, 9018, 12], [698, 9002, 8], [544, 8958, 10], [488, 8898, 8], [544, 8838, 9], [698, 8794, 11], [908, 8778, 9], [1118, 8794, 11], [1272, 8838, 9], [1328, 8898, 12]],
    gold: 97, silver: 115, bronze: 151 },
  { id: 'tar', name: 'The Black Round', where: 'Pitch Landing', at: [1704, 9256],
    rings: [[1600, 9407, 16], [1518, 9511, 8], [1423, 9533, 9], [1228, 9468, 13], [1210, 9335, 15], [1210, 9177, 9], [1228, 9044, 8], [1423, 8979, 15], [1518, 9001, 12], [1600, 9105, 8], [1704, 9256, 12]],
    gold: 90, silver: 105, bronze: 139 },
  { id: 'smoke', name: 'The Smoke Round', where: 'Cullet', at: [1054, 10716],
    rings: [[1184, 10914, 14], [1284, 10940, 8], [1332, 10773, 10], [1316, 10557, 20], [1240, 10478, 18], [1121, 10604, 9], [987, 10828, 11], [868, 10954, 18], [792, 10875, 20], [776, 10659, 13], [824, 10492, 8], [924, 10518, 14], [1054, 10716, 12]],
    gold: 123, silver: 145, bronze: 191 },
];
