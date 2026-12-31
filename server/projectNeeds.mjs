// What each town's project wants, stage by stage (src/data/projects.ts has the rest: where it stands, what it looks like and
// what it's for). It's here, in plain JavaScript, because the realm (server/projects.mjs) and the game both read it: the realm
// never takes a game's word for how much is still wanted.
//
// Four stages: the footings, the walls, the roof, and the fitting-out. After that it stands for good, and `stores` is what
// keeps it open for a week at a time.

/** What one of a thing counts for, on the list of who's given most. */
export const WORTH = {
  oak_logs: 1, birch_logs: 1, pine_logs: 2, ash_logs: 3, maple_logs: 3, yew_logs: 4, larch_logs: 4, cypress_logs: 5, elder_logs: 5, sallow_logs: 6,
  bronze_bar: 2, iron_bar: 3, silver_bar: 4, steel_bar: 5, cobalt_bar: 6, wolfram_bar: 8, sky_bar: 9, blue_iron_bar: 10,
  leather: 4, hart_leather: 6, elk_leather: 8, pale_leather: 10, rabbit_pelt: 2, wolf_pelt: 3, bear_pelt: 5, antler: 4, raw_venison: 2, raw_rabbit: 1,
};

export const NEEDS = {
  ford: { stages: [{ oak_logs: 60, bronze_bar: 15 }, { oak_logs: 80, birch_logs: 50, bronze_bar: 20 }, { birch_logs: 90, iron_bar: 20 }, { leather: 12, raw_venison: 25, iron_bar: 15 }], stores: { oak_logs: 40, raw_venison: 15 } },
  ansbury: { stages: [{ oak_logs: 80, iron_bar: 25 }, { ash_logs: 70, iron_bar: 35 }, { pine_logs: 90, steel_bar: 20 }, { leather: 25, silver_bar: 15, antler: 10 }], stores: { ash_logs: 30, leather: 8 } },
  gullmouth: { stages: [{ pine_logs: 70, iron_bar: 20 }, { pine_logs: 90, oak_logs: 60 }, { larch_logs: 60, steel_bar: 20 }, { leather: 20, cobalt_bar: 12 }], stores: { pine_logs: 40, iron_bar: 10 } },
  harrowgate: { stages: [{ iron_bar: 40, oak_logs: 50 }, { iron_bar: 50, pine_logs: 60 }, { steel_bar: 35, pine_logs: 50 }, { cobalt_bar: 20, hart_leather: 15 }], stores: { iron_bar: 20, pine_logs: 20 } },
  cragsby: { stages: [{ pine_logs: 60, iron_bar: 20 }, { larch_logs: 60, iron_bar: 25 }, { larch_logs: 70, steel_bar: 15 }, { hart_leather: 20, wolf_pelt: 25, antler: 12 }], stores: { larch_logs: 25, rabbit_pelt: 12 } },
  reedwater: { stages: [{ oak_logs: 70, iron_bar: 25 }, { maple_logs: 60, silver_bar: 20 }, { maple_logs: 60, steel_bar: 25 }, { cobalt_bar: 15, leather: 20 }], stores: { maple_logs: 25, silver_bar: 6 } },
  branchley: { stages: [{ pine_logs: 90, iron_bar: 30 }, { pine_logs: 110, steel_bar: 25 }, { larch_logs: 80, wolfram_bar: 15 }, { elk_leather: 15, bear_pelt: 20, antler: 20 }], stores: { pine_logs: 50, raw_venison: 20 } },
  callis: { stages: [{ cypress_logs: 40, steel_bar: 25 }, { cypress_logs: 60, cobalt_bar: 20 }, { cypress_logs: 60, wolfram_bar: 20 }, { silver_bar: 30, elk_leather: 12 }], stores: { cypress_logs: 20, steel_bar: 8 } },
};
/** How long a full store keeps a finished building open. */
export const OPEN_FOR = 7 * 24 * 3600 * 1000;
/** What's wanted now: the stage's materials, or the week's stores once it's built. */
export const wantsAt = (id, stage) => { const n = NEEDS[id]; return !n ? null : stage < n.stages.length ? n.stages[stage] : n.stores; };

/** Give to a project: what's taken (never more than's wanted), and what happens because of it. Changes `p` in place. */
export function giveTo(id, p, item, n, who, now) {
  const wants = wantsAt(id, p.stage), want = wants && Object.hasOwn(wants, item) ? wants[item] : 0;
  if (!want || !(n > 0) || (p.until ?? 0) - now > 4 * OPEN_FOR) return { took: 0, done: false }; // (a month's stores is all there's room for)
  const took = Math.min(Math.floor(n), want - (p.got[item] ?? 0));
  if (took <= 0) return { took: 0, done: false };
  p.got[item] = (p.got[item] ?? 0) + took;
  p.by[who] = (p.by[who] ?? 0) + took * (WORTH[item] ?? 1);
  const all = Object.entries(wants).every(([k, v]) => (p.got[k] ?? 0) >= v);
  if (all) { p.got = {}; if (p.stage < NEEDS[id].stages.length) p.stage++; if (p.stage >= NEEDS[id].stages.length) p.until = Math.max(now, p.until ?? 0) + OPEN_FOR; }
  return { took, done: all };
}
export const freshProject = () => ({ stage: 0, got: {}, by: {}, until: 0 });
