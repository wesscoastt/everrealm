// Nobody stands on a roof: everyone whose schedule gives no floor height is put on the first thing under the sky (entities/Npc.ts
// groundAt), which indoors is the roof. Lists each spot with room to stand somewhere beneath it. Some are meant (a bridge, a wall
// walk, a deck): those are in MEANT. npm run roofs.
import { plan, planCells } from '../src/world/sites';
import { heightAt } from '../src/world/terrain';
import { NPCS } from '../src/data/npcs';
import { B, BLOCKS, isSolid, LEAF_BLOCKS } from '../src/world/blocks';

const MEANT = new Set<string>([
  'delyth', 'wynnHolm', // (up on the Weatherholm)
  'ruys_stair', 'a7_sennet', 'a7_griet', 'mara_coyle', 'vs_signe', 'n11_lead', 'n11_menA', 'n11_menB', 'n11_sela', 'rw_joan', // (a quay, a jetty, a bridge, the walks at Reedwater)
  'clara_ferrer', // (the lookout at Mirador)
]);
const P = plan(), cells = planCells(P.overrides);
const solid = isSolid;
const leafy = (id: number) => LEAF_BLOCKS.has(id);
let bad = 0, n = 0;
for (const p of NPCS) for (const s of p.schedule) {
  if (s.y !== undefined) continue;
  n++;
  const x = Math.floor(s.at[0]), z = Math.floor(s.at[1]), at = (y: number) => cells.at(x, y, z), base = heightAt(x, z);
  const down = (from: number) => { let y = from; while (y > 1 && !solid(at(y - 1))) y--; return y; };
  let y = down(x < 320 && z < 320 ? 40 : 95);
  for (let k = 0; k < 40 && y > 1; k++) { const b = at(y - 1); if (leafy(b) || (b === B.Barrier && !solid(at(y - 2)) && !solid(at(y - 3)))) y = down(y - 2); else break; }
  // the floor under that, if there's one with headroom, no deeper than a cellar
  let f = y - 1; while (f > base - 2 && solid(at(f - 1))) f--;
  const floor = f > base - 2 ? down(f) : 0;
  if (!floor || y - floor < 3 || floor < base - 2 || solid(at(floor + 1))) continue;
  const k = `${p.id}@${x},${z}`;
  if (MEANT.has(p.id)) continue;
  bad++;
  console.log(`${p.id} ${p.name} (${p.title ?? ''}) at ${k.split('@')[1]}: on ${BLOCKS[at(y - 1)]?.name ?? at(y - 1)} at ${y}, and there's a floor at ${floor}`);
}
console.log(bad ? `${bad} of ${n} spots.` : `${n} spots. Nobody's on a roof.`);
