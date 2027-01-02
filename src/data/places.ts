import { REGIONS } from './gameplay';
import { DUNGEON_BY_ID } from './dungeons';
import { MORROW_OX, MORROW_REGIONS } from '../world/morrow';
import { plan } from '../world/sites';
import { REGION_INFO, RegionId } from '../world/terrain';

// Everything that can be discovered and labelled on the map: Hollindale's authored places,
// the named settlements and landmarks across the continent, and the regions themselves.

export interface Place { id: string; name: string; sub: string; x: number; z: number; r: number; y?: [number, number]; kind: 'place' | 'region'; /** What it's for, or whose it is: picks its drawing on the maps (ui/mapIcons.ts). */ what?: string }

const REGION_LABELS: Record<RegionId, [number, number]> = {
  greenwake: [150, 140], crownroad: [700, 210], brambledeep: [270, 760], verandah: [-2980, 2050], saltwind: [1560, 470],
  redstone: [1060, 1120], starfall: [760, 1820],
  gannet: [500, -1100], wrath: [-1250, 900], tolmen: [700, 3050], inkholm: [2760, 1520], kell: [2700, -760], sickle: [3000, -2000],
  vikings: [3600, 1250], keys: [-500, 3480], glades: [900, 2560], amberwold: [300, 1700], bright: [1800, 1150], sunder: [700, 430], glassflats: [1000, -280], greywaste: [900, -1000], held: [700, -1720],
  shingle: [900, 5150], sallow: [-850, 6700], hill: [1450, 7250], shelves: [2500, 6300], cane: [400, 9200], pitch: [2000, 9560], burnt: [800, 10500], debatable: [-2330, 5450],
};

let cache: Place[] | null = null;

/** What each region is, for its label on the map (no levels: everything meets you at yours). */
const REGION_SUB: Record<RegionId, string> = {
  greenwake: 'Farms and the Pit along the Wend', crownroad: 'Ansbury and the toll road', brambledeep: 'Giant trees and the fellers',
  verandah: 'A port town on its island, its farms, and the snow country beyond', saltwind: 'Gullmouth and the fishing coast', redstone: 'Harrowgate Works and red rock', starfall: 'High pasture and the Kettle',
  gannet: 'Seabird cliffs in the north', wrath: 'Fens and sluices in the west', tolmen: 'Stones and moorland in the south',
  inkholm: 'The mushroom isle off Gullmouth', kell: 'The Kilnfolk\'s volcano, north-east of the Fleet Coast', sickle: 'The frozen crescent in the far north sea',
  vikings: 'Neon, longhalls and the beach', keys: 'Low islands, causeways and wrecks', glades: 'Sawgrass and slow rivers', amberwold: 'The autumn forest', bright: 'Callis and the vineyards', sunder: 'The rift, and the stone that floats', glassflats: 'Salt and black glass', greywaste: 'Where the black was dug out', held: 'Snowfields and the barrows of the old kingdom',
  shingle: 'Chalk, herring, and Stair', sallow: 'The wood that never stops growing', hill: 'Ambry, the Hill and the vineyards', shelves: 'Limestone steps and cave towns',
  cane: 'Cane fields, mangroves and stilt towns', pitch: 'The tar lake and Pitch Landing', burnt: 'Lava, steam and the dragon’s oldest bones',
  debatable: 'Three armies, sixteen holds and the people who live there',
};

/** Islands that go by their own names, not the nearest country's: what's said under each, and how far it reaches. */
export const OWN_NAME: Record<string, [sub: string, r: number]> = { better: ['It used to be called Worse', 330], oldmoney: ['Homes from 640,000 marks', 116], overmuch: ['Visitors to the left', 108] };

export function places(): Place[] {
  if (cache) return cache;
  let isle: Place | null = null;
  const out: Place[] = REGIONS.map((r) => ({ id: r.id, name: r.name, sub: r.sub, x: r.x, z: r.z, r: r.r, y: r.y, kind: 'place' as const }))
    .filter((p) => p.id !== 'hollin' || true);
  for (const s of plan().sites) {
    // a ring of standing stones, where rubbings for enchanting come from: on the map once you've found it (owner 2026-11-27)
    if (s.ring) { out.push({ id: s.id, name: 'Standing stones', sub: `${REGION_INFO[s.region].name} · rubbings for enchanting`, x: s.x, z: s.z, r: 12, kind: 'place', what: 'ring' }); continue; }
    if (!s.named || !s.name) continue; // (a site with no name of its own, the furniture of the owner's buildings and the like, isn't a place: owner 2026-11-06, "all the yellow stars say Verandah")
    const door = s.act?.kind === 'group' ? DUNGEON_BY_ID[s.id]?.door : undefined;
    if (door) { out.push({ id: s.id, name: s.name, sub: 'Group dungeon', x: door[0], z: door[2], r: 8, kind: 'place', what: 'group' }); continue; }
    if (s.id === 'nether-quarrel') { out.push({ id: s.id, name: s.name, sub: 'The Quarrel: five a side, over a cow', x: s.x, z: s.z - 20, r: 44, kind: 'place', what: 'arena' }); continue; }
    // (the Forgotten Kingdom is its own isle: its name over all of it, not the nearest region's)
    // (Much Better's the same: its own name over the whole island, and the estate's and the castle's over theirs, which is why it goes in last)
    if (OWN_NAME[s.id]) { const [sub, r] = OWN_NAME[s.id], p: Place = { id: s.id, name: s.name, sub, x: s.x, z: s.z, r, kind: 'place' }; if (s.id === 'better') isle = p; else out.push(p); continue; }
    if (s.id === 'fk-isle') { out.push({ id: s.id, name: s.name, sub: 'The Survival Games', x: s.x, z: s.z, r: 130, kind: 'place' }); continue; }
    out.push({ id: s.id, name: s.name, sub: REGION_INFO[s.region].name, x: s.x, z: s.z, r: s.id === 'aldermere' ? 80 : s.id === 'skyisles' ? 70 : 34, kind: 'place', what: s.act?.kind ?? s.id.split('-')[0] });
  }
  if (isle) out.push(isle);
  for (const id of Object.keys(REGION_LABELS) as RegionId[]) {
    // (Morrow's labels are where they were drawn: set down east with it)
    const [lx, z] = REGION_LABELS[id], x = lx + ((MORROW_REGIONS as string[]).includes(id) ? MORROW_OX : 0);
    out.push({ id: 'region:' + id, name: REGION_INFO[id].name, sub: REGION_SUB[id], x, z, r: 0, kind: 'region' });
  }
  cache = out;
  return out;
}
