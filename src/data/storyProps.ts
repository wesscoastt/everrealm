import type { GameApi } from '../game/api';
import type { LandId } from '../world/land';
import { GUILD_HOUSES, LOW_ROWS, WARM_STEP } from './guildHouses';

// What a story has changed about a place: furniture and props that are there only while something holds (game/StoryProps.ts
// draws them as you come near). What's always there belongs in the builder (world/sites.ts).

export interface StoryProp { item: string; x: number; y: number; z: number; ry?: number; tint?: number }
export interface StorySet { id: string; land?: LandId; /** Where it is, to know when you're near. */ x: number; z: number; when: (g: GameApi) => boolean; props: StoryProp[] }

const AF = GUILD_HOUSES.ansFighters, AM = GUILD_HOUSES.ansMages, UP = AF.y + 4, S = WARM_STEP;
const up = (item: string, x: number, z: number, ry = 0, tint?: number): StoryProp => ({ item, x: AF.x0 + x, y: UP, z: AF.z0 + z, ry, tint });
const PI = Math.PI;
const families = (g: GameApi) => g.stage('ghRent') !== 'done' || g.flag('ghHouse') !== 'out';
const lifted = (g: GameApi) => g.stage('ghStep') === 'lifted' || g.flag('ghStone') === 'hall';

export const STORY_SETS: StorySet[] = [
  { id: 'ghUpFamilies', x: AF.x0 + 8, z: AF.z0 + 5, when: families, props: [
    up('bed', 1.9, 2.6), up('bed', 3.6, 2.6), up('gh_screen', 4.9, 2.4, PI / 2, 0), up('bed', 6.1, 2.6), up('f_cradle', 7.5, 1.9), up('gh_screen', 8.6, 2.4, PI / 2, 1), up('f_bunk', 10, 1.8), up('chest', 11.8, 1.7),
    up('bed', 1.9, 8.4, PI), up('gh_screen', 3.2, 8.6, PI / 2, 2), up('bed', 4.4, 8.4, PI), up('bed', 6.1, 8.4, PI), up('gh_screen', 7.4, 8.6, PI / 2, 3), up('f_cupboard', 8.8, 9.4, PI), up('f_spinning', 10.6, 9.2, PI),
    up('f_roundtable', 8, 5.5), up('stool', 6.8, 5.5), up('stool', 9.2, 5.5), up('stool', 8, 4.4), up('stool', 8, 6.6), up('f_washing', 11.6, 5.2, PI / 2), up('crate', 2, 5.5), up('crate', 3, 5.3, 0.4), up('rug', 4.6, 5.5, PI / 2),
  ] },
  { id: 'ghUpGuild', x: AF.x0 + 8, z: AF.z0 + 5, when: (g) => !families(g), props: [
    up('f_bunk', 2.4, 1.8), up('f_bunk', 5, 1.8), up('f_bunk', 7.6, 1.8), up('f_bunk', 10.2, 1.8), up('chest', 2.4, 9.3, PI), up('chest', 4, 9.3, PI), up('chest', 5.6, 9.3, PI), up('f_coatrack', 8, 9.3, PI), up('table', 6.5, 5.6), up('bench', 6.5, 4.4), up('bench', 6.5, 6.8, PI), up('f_sideboard', 10.6, 9.3, PI),
  ] },
  { id: 'ghCame', x: AF.x0 + 12, z: AF.z0 + 1, when: (g) => g.flag('ghHouse') === 'stay', props: [{ item: 'gh_came', x: AF.x0 + 12.3, y: AF.y, z: AF.z0 + 1.03 }] },
  { id: 'ghStepStone', x: S.x, z: S.z, when: (g) => !lifted(g), props: [{ item: 'gh_step', x: S.x, y: AF.y, z: S.z + 0.2 }, { item: 'gh_baby', x: S.x - 0.72, y: AF.y + 0.29, z: S.z + 0.06 }] },
  { id: 'ghStepHole', x: S.x, z: S.z, when: lifted, props: [{ item: 'gh_hole', x: S.x, y: AF.y, z: S.z + 0.2 }] },
  // The stone in the Guild's house, with the child's cradle at one end of it and a chair with arms at the other
  { id: 'ghStepHall', x: AM.x0 + 9, z: AM.z0 + 5, when: (g) => g.flag('ghStone') === 'hall', props: [{ item: 'gh_step', x: AM.x0 + 9.4, y: AM.y, z: AM.z0 + 4.4 }, { item: 'f_cradle', x: AM.x0 + 8.6, y: AM.y + 0.29, z: AM.z0 + 4.4 }, { item: 'gh_baby', x: AM.x0 + 8.6, y: AM.y + 0.62, z: AM.z0 + 4.4 }, { item: 'f_armchair', x: AM.x0 + 11.3, y: AM.y, z: AM.z0 + 4.4, ry: -PI / 2 }] },
  // Or the rota by its door, and the chairs the lane brought out
  { id: 'ghStepRota', x: S.x, z: S.z, when: (g) => g.flag('ghStone') === 'street', props: [{ item: 'gh_rota', x: S.x + 1.02, y: AF.y + 1.45, z: S.z + 0.77, ry: PI }, { item: 'stool', x: S.x + 2, y: AF.y, z: S.z - 0.5 }, { item: 'bench', x: S.x - 2.6, y: AF.y, z: S.z - 1.9, ry: PI / 2 }] },
  ...LOW_ROWS.map(([x, z], i): StorySet => ({ id: 'ghRowStone' + i, land: 'morrow', x, z, when: (g) => g.flag('ghRows') !== 'down' || g.stage('ghLunch') !== 'done', props: [{ item: 'gh_doorstone', x, y: GUILD_HOUSES.calMages.y, z, ry: i === 1 ? -PI / 2 : PI / 2, tint: [2, 6, 11][i] }] })),
  { id: 'ghOars', land: 'morrow', x: 8684.5, z: 1126.5, when: (g) => !(g.stage('ghGrey') === 'done' || g.stage('ghGrey') === 'hamon'), props: [{ item: 'gh_oarpegs', x: 8684.5, y: 22, z: 1126.5, ry: -PI / 2 }] },
  { id: 'ghXimoChair', land: 'morrow', x: 8687.5, z: 1112.5, when: (g) => ['pier', 'fight', 'after'].includes(g.stage('ghGrey') ?? ''), props: [{ item: 'gh_chair', x: 8688.2, y: 22, z: 1113.5, ry: -PI / 2 + 0.3 }] },
];
