import { B } from '../world/blocks';
import type { RegionId } from '../world/terrain';
import type { SkillId } from './items';
import type { FrontId, PropDesc } from '../world/sites';
import { NEEDS, type ProjectState } from '../../server/projectNeeds.mjs';

// Town projects (owner 2026-12-31, "Build it"): eight towns are each putting up a building, and everybody brings the timber,
// the metal and the leather. It goes up in front of you, in four stages, for everyone at once: the realm keeps the count
// (server/projects.mjs, and what each stage wants is in server/projectNeeds.mjs). Once it's up it stands for good, and a
// week's stores at a time keep it open: while it is, everybody learns a tenth faster at its trade in that country, and the
// foreman has something for you once a day. The building itself is raised by game/Projects.ts.

export interface ProjectDef {
  id: string; town: string; region: RegionId; name: string;
  /** What it's for, in a line, on the window. */
  blurb: string;
  /** The ground: its corner, its floor, and which side the door's on. The plot's 15 by 13. */
  x0: number; z0: number; base: number; door: 'n' | 's' | 'e' | 'w';
  build: { w: number; d: number; floors: 1 | 2; wall: number; roof: PropDesc['mat']; front: FrontId; role: 'store' | 'workshop' | 'inn' };
  /** What stands about it once it's done: from the plot's middle, with x along the front and z out of the door. */
  dress: { t: PropDesc['t']; at: [number, number]; ry?: number; len?: number; color?: string; tint?: number }[];
  /** What each stage is called while it's being gathered for, and what's said when it's done. */
  stages: [string, string][];
  skill: SkillId; daily: [string, number];
  foreman: { id: string; name: string; title: string };
}

export const PLOT_W = 15, PLOT_D = 13;

export const PROJECTS: ProjectDef[] = [
  {
    id: 'ford', town: 'Hollin Ford', region: 'greenwake', name: 'The Smokehouse', blurb: 'Oak smoke, and somewhere to hang what the hunters bring in.',
    x0: 219, z0: 198, base: 20, door: 's', build: { w: 9, d: 7, floors: 1, wall: B.Planks, roof: 'thatch', front: 'boarded', role: 'store' },
    dress: [{ t: 'smokeRack', at: [-6, 3], len: 3 }, { t: 'meatRail', at: [5.6, 4], len: 3 }, { t: 'woodpile', at: [-5.5, -1], len: 2, ry: 1.57 }, { t: 'barrel', at: [3, 4.6] }],
    stages: [['The footings', 'The footings are in'], ['The walls', 'The walls are up'], ['The roof', 'The thatch is on'], ['The racks', 'The Smokehouse is lit']],
    skill: 'hunting', daily: ['venison_steak', 2], foreman: { id: 'pj_wyn', name: 'Wyn Farthing', title: 'Building the Smokehouse' },
  },
  {
    id: 'ansbury', town: 'Ansbury', region: 'crownroad', name: 'The Carters’ Hall', blurb: 'A roof for the men and women who bring the city its firewood.',
    x0: 606, z0: 266, base: 24, door: 's', build: { w: 11, d: 8, floors: 2, wall: B.RedBrick, roof: 'slate', front: 'quoined', role: 'inn' },
    dress: [{ t: 'coveredWagon', at: [5.4, 5.2], ry: 1.57 }, { t: 'trough', at: [-5.2, 5] }, { t: 'planter', at: [-2.6, 5.2] }, { t: 'planter', at: [2.6, 5.2] }],
    stages: [['The cellar', 'The cellar’s dug and walled'], ['The brickwork', 'The brickwork’s done'], ['The slates', 'The slates are on'], ['The long room', 'The Carters’ Hall is open']],
    skill: 'woodcutting', daily: ['venison_pie', 2], foreman: { id: 'pj_clem', name: 'Clem Oddy', title: 'Building the Carters’ Hall' },
  },
  {
    id: 'gullmouth', town: 'Gullmouth', region: 'saltwind', name: 'The Net Loft', blurb: 'Dry nets, dry lines, and a stove. Half the fleet’s never had all three.',
    // (inside the town wall's south-west corner, gullmouthWall)
    x0: 1600, z0: 630, base: 25, door: 's', build: { w: 9, d: 7, floors: 2, wall: B.Planks, roof: 'shingle', front: 'tarred', role: 'workshop' },
    dress: [{ t: 'netRack', at: [-6, 3], len: 4 }, { t: 'boat', at: [5.4, 4.6], ry: 0.3 }, { t: 'lobsterPots', at: [2.6, 4.8] }, { t: 'barrel', at: [-3.4, 4.8] }],
    stages: [['The piles', 'The piles are driven'], ['The boards', 'The boards are on'], ['The shingles', 'The roof’s tight'], ['The loft', 'The Net Loft is open']],
    skill: 'fishing', daily: ['crab_bisque', 2], foreman: { id: 'pj_bram', name: 'Bram Sill', title: 'Building the Net Loft' },
  },
  {
    id: 'harrowgate', town: 'Harrowgate Works', region: 'redstone', name: 'The Pithead Baths', blurb: 'Hot water at the end of a shift. They’ve been asking for forty years.',
    x0: 1106, z0: 978, base: 23, door: 'n', build: { w: 11, d: 7, floors: 1, wall: B.RedBrick, roof: 'slate', front: 'quoined', role: 'store' },
    dress: [{ t: 'pump', at: [-5.6, 4.4] }, { t: 'washLine', at: [5, 4.4], len: 4 }, { t: 'bench', at: [-2.8, 4.8] }, { t: 'bench', at: [2.8, 4.8] }],
    stages: [['The drains', 'The drains are laid'], ['The brickwork', 'The brickwork’s done'], ['The boiler', 'The boiler’s in, and the roof over it'], ['The tubs', 'The Pithead Baths are hot']],
    skill: 'mining', daily: ['iron_bar', 4], foreman: { id: 'pj_ezra', name: 'Ezra Tulliver', title: 'Building the Pithead Baths' },
  },
  {
    id: 'cragsby', town: 'Cragsby', region: 'gannet', name: 'The Tannery', blurb: 'Downwind of the town. That was the first thing anybody agreed on.',
    x0: 248, z0: -910, base: 35, door: 'w', build: { w: 9, d: 7, floors: 1, wall: B.Cobble, roof: 'turf', front: 'quoined', role: 'workshop' },
    dress: [{ t: 'tanVat', at: [-5.8, 4] }, { t: 'tanVat', at: [-5.8, 1.4] }, { t: 'hideFrame', at: [4.6, 4.8] }, { t: 'hideFrame', at: [6, 2], ry: 1.2 }],
    stages: [['The pits', 'The pits are dug'], ['The walls', 'The walls are up'], ['The turf', 'The turf’s on'], ['The frames', 'The Tannery is working']],
    skill: 'hunting', daily: ['leather', 2], foreman: { id: 'pj_hob', name: 'Hob Lintott', title: 'Building the Tannery' },
  },
  {
    id: 'reedwater', town: 'Reedwater', region: 'glades', name: 'The Orchard House', blurb: 'Lemons all winter, if somebody will pay for the stove.',
    x0: 7555, z0: 2565, base: 18, door: 'n', build: { w: 11, d: 7, floors: 1, wall: B.Whitestone, roof: 'copper', front: 'limed', role: 'store' },
    dress: [{ t: 'citrusTub', at: [-4.8, 4.8] }, { t: 'citrusTub', at: [4.8, 4.8] }, { t: 'glassBed', at: [-5.6, 1], len: 4, ry: 1.57 }, { t: 'planter', at: [2.6, 4.9] }, { t: 'planter', at: [-2.6, 4.9] }],
    stages: [['The beds', 'The beds are dug'], ['The walls', 'The walls are up'], ['The copper', 'The copper’s on'], ['The stove', 'The Orchard House is warm']],
    skill: 'farming', daily: ['lamp_cordial', 1], foreman: { id: 'pj_dot', name: 'Dot Merriman', title: 'Building the Orchard House' },
  },
  {
    id: 'branchley', town: 'Branchley', region: 'amberwold', name: 'The Long Table', blurb: 'One table, one roof, and a pot that’s never been let go cold.',
    x0: 7200, z0: 1590, base: 18, door: 's', build: { w: 11, d: 8, floors: 1, wall: B.PineLog, roof: 'turf', front: 'log', role: 'inn' },
    dress: [{ t: 'dragonHead', at: [-3.4, 5.2], ry: 0 }, { t: 'dragonHead', at: [3.4, 5.2], ry: 0 }, { t: 'cresset', at: [-1.9, 5.4] }, { t: 'cresset', at: [1.9, 5.4] }, { t: 'woodpile', at: [6.4, 0], len: 3, ry: 1.57 }],
    stages: [['The posts', 'The posts are set'], ['The logs', 'The logs are up'], ['The turf', 'The turf’s on'], ['The table', 'The Long Table is laid']],
    skill: 'cooking', daily: ['hunters_pot', 1], foreman: { id: 'pj_greta', name: 'Greta Skaar', title: 'Building the Long Table' },
  },
  {
    id: 'callis', town: 'Callis', region: 'bright', name: 'The Bell Foundry', blurb: 'Callis has a tower with no bell in it. People have stopped mentioning it.',
    x0: 8436, z0: 1346, base: 22, door: 'w', build: { w: 9, d: 8, floors: 2, wall: B.Sandstone, roof: 'red', front: 'quoined', role: 'workshop' },
    dress: [{ t: 'bellows', at: [-5.6, 4] }, { t: 'anvil', at: [-3.6, 4.9] }, { t: 'crate', at: [4.6, 4.8] }, { t: 'crate', at: [5.5, 4.3] }, { t: 'planter', at: [2.6, 5.2], tint: 1 }],
    stages: [['The casting pit', 'The casting pit’s lined'], ['The walls', 'The walls are up'], ['The tiles', 'The tiles are on'], ['The furnace', 'The Bell Foundry is lit']],
    skill: 'smithing', daily: ['steel_bar', 2], foreman: { id: 'pj_nuria', name: 'Nuria Batlle', title: 'Building the Bell Foundry' },
  },
];
export const PROJECT_BY_ID = Object.fromEntries(PROJECTS.map((p) => [p.id, p])) as Record<string, ProjectDef>;

/** How many stages there are to build. */
export const LAST_STAGE = NEEDS.ford.stages.length;
/** Built, and with stores enough to be open. */
export const isOpen = (p: ProjectState, now: number) => p.stage >= LAST_STAGE && p.until > now;
/** What everybody learns faster by while one's open, in its own country. */
export const PROJECT_XP = 0.1;

/** A place on the plot (x along the front, z out of the door, from the building's middle), in the world. */
export function onPlot(d: ProjectDef, x: number, z: number): { x: number; z: number; ry: number } {
  const cx = d.x0 + PLOT_W / 2, cz = d.z0 + PLOT_D / 2;
  if (d.door === 's') return { x: cx + x, z: cz + z, ry: 0 };
  if (d.door === 'n') return { x: cx - x, z: cz - z, ry: Math.PI };
  if (d.door === 'e') return { x: cx + z, z: cz - x, ry: Math.PI / 2 };
  return { x: cx - z, z: cz + x, ry: -Math.PI / 2 };
}
/** Where the foreman stands, and the board: at the front, either side of the way in. */
export const foremanAt = (d: ProjectDef) => onPlot(d, 1.6, 5.9);
export const boardAt = (d: ProjectDef) => onPlot(d, -1.7, 6);
