// The floor each of these people stands on. A person with no floor given is put on the first thing under the sky
// (entities/Npc.ts groundAt), and for anyone under an upper storey, an arcade, an awning or a canopy that's the top of it: the
// inns' regulars spent a month in the bedrooms, and the clerk of the Assembly's bonds on its roof. scripts/roofcheck.ts
// (npm run roofs) finds them; put the floor here, or `y` on their own schedule.
export const FLOORS: Record<string, number> = {
  // the inns' regulars, at their tables in the common room
  ivo: 20, abel: 20, ruthv: 20, morwen: 30, watkemp: 30, jennyt: 30, simfen: 19, rafe: 19, tilly: 19, kerensa: 47, josstre: 47, marypol: 47,
  // Gullmouth's storekeepers, and the looking-glass shop in Viking City
  gs_lowdy: 19, gs_walter: 19, gs_ann: 19, gs_peter: 19, lg_dagny: 19,
  // under an arcade, a porch or a dome
  pn_fenna: 45, pn_piet: 45, pn_battista: 45, tp_hilde: 61, sh_baart: 29, sh_griet: 28, delia_callis: 22, tower_crowle: 30, ruth_ashdown: 34, agnes_lusty: 22,
  // at home
  nina_vidal: 45, a20_school: 49, a20_chapel: 50, a20_widow: 46,
  // the deck in Martha's tree, and under Wend's willow
  bw_martha: 36, comp_wend: 29,
};
/** The souling children knock at a door in Ansbury under a jettied house. */
export const floorOf = (id: string): number | undefined => FLOORS[id] ?? (id.startsWith('soul_ansbury') ? 24 : undefined);
