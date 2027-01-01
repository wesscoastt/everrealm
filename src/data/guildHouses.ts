// The Mages Guild's and the Fighters Guild's houses away from Verandah (owner 2026-11-06: "add mages and fighters
// guilds to main cities and give questlines for each later on"): one of each on Ansbury's avenue in the Guild Ward, and
// one of each on Guild Row in Callis. Where they stand, for the builder (world/sites.ts) and for the people and the
// stories in them (data/content/guildHouses.ts). The Gullmouth chapter house is the Fighters' old one on the quay.

export interface GuildHouse { x0: number; z0: number; w: number; d: number; door: 'e' | 'w'; /** Its floor. */ y: number }

export const GUILD_HOUSES = {
  ansFighters: { x0: 829, z0: 138, w: 16, d: 11, door: 'w', y: 24 },
  ansMages: { x0: 829, z0: 152, w: 15, d: 10, door: 'w', y: 24 },
  calFighters: { x0: 8399, z0: 1053, w: 16, d: 11, door: 'e', y: 22 },
  calMages: { x0: 8400, z0: 1070, w: 15, d: 11, door: 'e', y: 22 },
} as const satisfies Record<string, GuildHouse>;

/** The warm doorstep, in the lane behind the Ansbury house (data/content/guildHouses.ts, "The Warm Step"). */
export const WARM_STEP = { x: 872.5, z: 171.2 };
/** Three of Peder's eleven doorstones, on the Low Rows by Callis's south docks: [x, z]. */
export const LOW_ROWS: [number, number][] = [[8640.1, 1207.5], [8643.9, 1228.5], [8640.1, 1264.5]];
