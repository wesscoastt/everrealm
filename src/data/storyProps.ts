import { CHRONICLE_STAND } from './chronicleStand';
import { CRAKES, GOOSE, PEAT, STACK } from './farSteads';
import { MOLL, PITCH, SKELL } from './morrowSteads';
import { ACRES, LEFTS, WARM } from './serraSteads';
import { BRA, PACKET, PRINT, TOR } from './countyPeople';
import { CREEK, LOST, OUTWORK, PIER } from './morrowPeople';
import { SCALE, YARD } from './worksTime';
import type { GameApi } from '../game/api';
import type { LandId } from '../world/land';
import { ARENA } from '../world/verrum';
import { FIGHT_SCHOOL, GUILD_HOUSES, LOW_ROWS, READING_ROOM, TERN, WARM_STEP } from './guildHouses';
import { BARN, PORCH, RAIL } from './mizuholm';
import { AMBRY_SEAT, BAG, CHALK, CUL, LAN, LIST_BOARD, MIJNTJE, PER, ROPES, ROW_SCALE, SACK, SHOES, SLAB, YARD_WALL } from './serraPeople';
import { OFFICE } from './expeditions';

// What a story has changed about a place: furniture and props that are there only while something holds (game/StoryProps.ts
// draws them as you come near). What's always there belongs in the builder (world/sites.ts).

export interface StoryProp { item: string; x: number; y: number; z: number; ry?: number; tint?: number }
/** The wedding (content/nextLoad.ts, which brings its people with it, so what it's asked is asked again here), and Jem's cot. */
const wedOut = (g: GameApi) => g.stage('fmWed') === 'day' || !!g.flag('fmParty');
export interface StorySet { id: string; land?: LandId; /** Where it is, to know when you're near. */ x: number; z: number; when: (g: GameApi) => boolean; props: StoryProp[]; /** What can't be walked through: middle x and z, width, depth, and height off its floor. */ solids?: [number, number, number, number, number][]; /** The floor the solids stand on. */ floor?: number }

const AF = GUILD_HOUSES.ansFighters, AM = GUILD_HOUSES.ansMages, UP = AF.y + 4, S = WARM_STEP;
const up = (item: string, x: number, z: number, ry = 0, tint?: number): StoryProp => ({ item, x: AF.x0 + x, y: UP, z: AF.z0 + z, ry, tint });
const PI = Math.PI;
/** The height of a table's top. */
const TABLE = 0.8;
// (the two Serran stories' ends, read from their flags so as not to bring their whole casts in here)
const gtEnd = (g: GameApi) => (g.stage('gtMage') === 'done' ? String(g.flag('gtHow') ?? '') : '');
const ternTurned = (g: GameApi) => gtEnd(g) === 'pillar' || gtEnd(g) === 'told' || !!g.flag('gtHeld');
/** Her boots by the hall door, the wash in the wash-house. */
const GF_THINGS = { boots: { x: FIGHT_SCHOOL.x0 + 10.6, z: FIGHT_SCHOOL.z0 + 8.4 }, wash: { x: FIGHT_SCHOOL.x0 + 4.5, z: FIGHT_SCHOOL.z0 + 18.6 } };
const families = (g: GameApi) => g.stage('ghRent') !== 'done' || g.flag('ghHouse') !== 'out';
const lifted = (g: GameApi) => g.stage('ghStep') === 'lifted' || g.flag('ghStone') === 'hall';

// Mizuholm's barn: up as a frame till its story's done, and then a barn, with over its door what you settled on
const raised = (g: GameApi) => g.stage('mzBeam') === 'done';
const inBarn = (item: string, x = 0, y = 0, z = 0, ry = 0, tint?: number): StoryProp => ({ item, x: BARN.x + x, y: BARN.y + y, z: BARN.z + z, ry, tint });
const LINTEL: [number, number, number] = [BARN.hx - 0.08, 2.46, 0];
const jambs: StorySet['solids'] = [-1, 1].map((s) => [BARN.x + BARN.hx - 0.15, BARN.z + s * 1.4, 0.3, 0.3, 2.4]);
const posts: StorySet['solids'] = [0, 1, 2, 3].flatMap((i) => [-1, 1].map((s): [number, number, number, number, number] => [BARN.x - BARN.hx + 0.15 + i * (BARN.hx * 2 - 0.3) / 3, BARN.z + s * (BARN.hz - 0.05), 0.3, 0.3, 3]));

// Stair after the fire, and the man the Pitch gave back (data/content/serraPeople.ts)
const stairAfter = (g: GameApi) => g.stage('storyLetterCredit') === 'done';
const listEnd = (g: GameApi) => String(g.flag('srListEnd') ?? '');
const joop = (g: GameApi) => String(g.flag('pdJoopEnd') ?? '');
const atBoard = (n: number): StoryProp[] => [{ item: 'sv_board', ...LIST_BOARD, ry: -PI / 2, tint: n }];
const boardSolid: StorySet['solids'] = [[LIST_BOARD.x, LIST_BOARD.z, 0.4, 2.3, 2.4]];

// Effie Routledge's garden in Langrigg, and the Long Row's scale (data/content/serraOuter.ts)
const nephews = (g: GameApi) => String(g.flag('dbNephewEnd') ?? '');
const wallSolid = (...runs: [number, number][]): StorySet['solids'] => runs.map(([a, b]) => [LAN.wall.x + (a + b) / 2, LAN.wall.z, b - a, 0.5, 1.1]);
const trueWeight = (g: GameApi) => ['out', 'vlam'].includes(String(g.flag('cmThumbEnd') ?? ''));
const scaleSolid: StorySet['solids'] = [[ROW_SCALE.x, ROW_SCALE.z, 3.2, 0.7, 1.4]];

// Cullet's wedding, and Yarrow's boy (data/content/serraFar.ts)
const brow = (g: GameApi) => String(g.flag('cuBrowEnd') ?? ''), loan = (g: GameApi) => String(g.flag('prLoanEnd') ?? '');
const feastSolid: StorySet['solids'] = [[CUL.feast.x, CUL.feast.z, 5.6, 1.15, 0.9]];

// A hostage's desk on Saltpenny's north pier, and Lost Property on the Long Walk (data/content/saltpennyPost.ts)
const price = (g: GameApi) => { const e = String(g.flag('spPriceEnd') ?? ''), s = g.stage('spPrice'); return e === 'both' ? 2 : e === 'home' ? 3 : s === 'wife' || s === 'choose' ? 1 : s === 'him' || e ? 4 : 0; };
const D = PIER.desk, L = LOST.stall;
const ransom = (n: number): StorySet => ({ id: 'spDesk' + n, land: 'morrow', x: D.x, z: D.z, floor: D.y, when: (g) => price(g) === n, solids: [[D.x - 0.74, D.z, 0.7, 1.55, 0.8], [D.x - 0.72, D.z + 0.95, 0.5, 0.5, 0.5], ...(n === 2 ? [[D.x + 3.42, D.z, 0.7, 1.6, 0.8] as [number, number, number, number, number]] : [])], props: [{ item: 'sv_ransom', ...D, ry: -PI / 2, tint: n }] });
const lostOffice = (n: number): StorySet => ({ id: 'spLostOffice' + n, land: 'morrow', x: L.x, z: L.z, floor: L.y, when: (g) => (g.flag('spLostEnd') === 'counter' ? 1 : 0) === n, solids: [[L.x, L.z - 0.35, 4.8, 0.6, 1.05], [L.x, L.z + 1.25, 4.8, 0.5, 2.3], [L.x - 2.4, L.z + 0.4, 0.2, 1.9, 1.2], [L.x + 2.4, L.z + 0.4, 0.2, 1.9, 1.2], [L.x + 3.3, L.z - 1.8, 1.08, 0.58, 0.52], [L.x - 2.1, L.z - 0.95, 0.46, 0.46, 0.9]], props: [{ item: 'sv_lost', ...L, ry: PI, tint: n }] });
// Alfred's half of the bench, and Jack's stone (data/content/isleMoor.ts)
const part = (g: GameApi) => String(g.flag('klPartEnd') ?? ''), late = (g: GameApi) => String(g.flag('tlLateEnd') ?? '');
const stone = (n: number): StoryProp[] => [{ item: 'sv_jackstone', ...TOR.stone, ry: PI, tint: n }];
const stoneSolid: StorySet['solids'] = [[TOR.stone.x, TOR.stone.z, 0.9, 0.3, 1.3]];
const benchSolid = (b: { x: number; z: number }, k: { x: number; z: number }): StorySet['solids'] => [[b.x, b.z, 2.2, 0.5, 0.5], [k.x, k.z, 0.6, 0.6, 0.9]];

/** What Amos Hollis has got on his stall: ballads, the Hero, the Hero with his sign turned round, what Ned wrote, or the Boy Comes Back. */
const onStall = (g: GameApi) => { const e = String(g.flag('anPennyEnd') ?? ''); return e === 'ghost' ? 2 : e === 'plain' ? 3 : e === 'back' ? 4 : g.stage('anPenny') || (g.flag('comp:ned:joined') && Number(g.flag('comp:ned:rapport') ?? 0) >= 20) ? 1 : 0; };

/** Digory Nankivell still waiting for the boat, and how the end of it went (data/content/nextBoat.ts). */
const nbEnd = (g: GameApi) => String(g.flag('nbEnd') ?? ''), nbGone = (g: GameApi) => nbEnd(g) === 'went' || nbEnd(g) === 'quiet';
const nbCoiled = (g: GameApi, n: 1 | 2) => !!g.flag('nbL' + n);

export const STORY_SETS: StorySet[] = [
  // The Dunlin's jetties: Digory's bag and the breakfast on Gullmouth's beach, and Keren's lines at Verandah
  { id: 'nbBag', x: PACKET.bag.x, z: PACKET.bag.z, when: (g) => !nbGone(g), props: [{ item: 'sv_bag', ...PACKET.bag, ry: 0.9 }] },
  ...[2, 3, 1].map((n): StorySet => ({ id: 'nbEggs' + n, x: PACKET.breakfast.x, z: PACKET.breakfast.z, floor: PACKET.breakfast.y, when: (g) => (nbEnd(g) === 'took' ? 3 : nbGone(g) ? 1 : 2) === n, solids: [[PACKET.breakfast.x, PACKET.breakfast.z, 0.9, 0.6, 0.5]], props: [{ item: 'sv_eggs', ...PACKET.breakfast, ry: PI / 2, tint: n }] })),
  // Ostra's Tern: looking in at the reading room all winter; out to sea; or where Anthe's got it to (data/content/goodTern.ts)
  ...([['gtIn', -PI / 2, (g: GameApi) => !ternTurned(g) && gtEnd(g) !== 'taught'], ['gtSea', PI / 2, ternTurned], ['gtOdd', 2.75, (g: GameApi) => gtEnd(g) === 'taught']] as const).map(([id, ry, when]): StorySet => ({ id, land: 'serra', x: TERN.x, z: TERN.z, when, props: [{ item: 'sv_tern', x: TERN.x, y: TERN.y + 2, z: TERN.z, ry }] })),
  { id: 'gtTeo', land: 'serra', x: READING_ROOM.x0 + 9.5, z: READING_ROOM.z0 + 3, when: () => true, props: [{ item: 'sv_teo', x: READING_ROOM.x0 + 10.2, y: READING_ROOM.y + TABLE, z: READING_ROOM.z0 + 3, ry: 0.15 }] },
  { id: 'gtReaders', land: 'serra', x: TERN.pillar.x, z: TERN.pillar.z, when: (g) => gtEnd(g) === 'told', props: [{ item: 'sv_readers', x: TERN.pillar.x, y: TERN.y + 1.2, z: TERN.pillar.z - 0.53, ry: PI }] },
  // The Guild's school in Verrum: what Tulla Brask left lying about, and what's pinned up after (data/content/theHare.ts)
  { id: 'gfBootsOut', land: 'serra', x: GF_THINGS.boots.x, z: GF_THINGS.boots.z, when: () => true, props: [{ item: 'sv_boots', x: GF_THINGS.boots.x, y: FIGHT_SCHOOL.y, z: GF_THINGS.boots.z, ry: PI / 2 }] },
  ...[0, 1].map((n): StorySet => ({ id: 'gfHamper' + n, land: 'serra', x: GF_THINGS.wash.x, z: GF_THINGS.wash.z, floor: FIGHT_SCHOOL.y, when: (g) => (n === 1) === (g.stage('gfHare') !== 'done' && !g.flag('gfWash')), solids: [[GF_THINGS.wash.x, GF_THINGS.wash.z, 0.6, 0.6, 0.5]], props: [{ item: 'sv_hamper', x: GF_THINGS.wash.x, y: FIGHT_SCHOOL.y, z: GF_THINGS.wash.z, tint: n }] })),
  { id: 'gfBucket', land: 'serra', x: ARENA.x + 10.5, z: ARENA.z + 4, when: (g) => g.stage('gfHare') === 'show', props: [{ item: 'sv_harebucket', x: ARENA.x + 10.5, y: ARENA.floorY, z: ARENA.z + 4 }] },
  { id: 'gfDrawing', land: 'serra', x: FIGHT_SCHOOL.x0 + 19.5, z: FIGHT_SCHOOL.z0 + FIGHT_SCHOOL.d - 1, when: (g) => g.stage('gfHare') === 'done' && g.flag('gfHow') === 'front', props: [{ item: 'sv_haredrawing', x: FIGHT_SCHOOL.x0 + 17.5, y: FIGHT_SCHOOL.y + 1.7, z: FIGHT_SCHOOL.z0 + FIGHT_SCHOOL.d - 1.03, ry: PI }] },
  ...([1, 2] as const).flatMap((n) => [0, 1].map((c): StorySet => { const L = n === 1 ? PACKET.line1 : PACKET.line2; return { id: 'nbLine' + n + c, x: L.x, z: L.z, when: (g) => nbCoiled(g, n) === !!c, props: [{ item: 'sv_linecoil', ...L, ry: n * 2, tint: c * 2 + (n - 1) }] }; })),
  // The Goose House, Nineteen Foot, the Stack and Crake's Drop (data/farSteads.ts; data/content/sameGeese.ts, uncle.ts, doubleOrQuits.ts, saysItFirst.ts)
  { id: 'gsBucketSet', x: GOOSE.bucket.x, z: GOOSE.bucket.z, when: (g) => !['done', 'tell'].includes(g.stage('gsGeese') ?? '') || g.flag('gsHow') === 'company', props: [{ item: 'fs_bucket', x: GOOSE.bucket.x, y: GOOSE.y, z: GOOSE.bucket.z, ry: 0.3 }] },
  { id: 'gsBoardSet', x: GOOSE.x - 9, z: GOOSE.z + 12, floor: GOOSE.y, when: (g) => g.stage('gsGeese') === 'done' && g.flag('gsHow') === 'let', solids: [[GOOSE.x - 11.5, GOOSE.z + 14, 0.3, 0.3, 1.6]], props: [{ item: 'fs_board', x: GOOSE.x - 11.5, y: GOOSE.y, z: GOOSE.z + 14, ry: -0.9 }] },
  ...[0, 1].map((n): StorySet => ({ id: 'ptUncleSet' + n, x: PEAT.uncle.x, z: PEAT.uncle.z, floor: PEAT.y, when: (g) => { const e = g.stage('ptUncle') === 'done' ? g.flag('ptHow') : ''; return n ? e === 'gone' : e !== 'gone' && e !== 'back'; }, solids: [[PEAT.uncle.x, PEAT.uncle.z, 2.3, 1, 0.9]], props: [{ item: 'fs_uncle', x: PEAT.uncle.x, y: PEAT.y, z: PEAT.uncle.z, tint: n }] })),
  { id: 'ptGraveSet', x: PEAT.grave.x, z: PEAT.grave.z, when: (g) => g.stage('ptUncle') === 'done' && g.flag('ptHow') === 'back', props: [{ item: 'fs_grave', x: PEAT.grave.x, y: PEAT.y, z: PEAT.grave.z }] },
  { id: 'ptSlipSet', x: PEAT.bad.x, z: PEAT.bad.z, when: (g) => g.stage('ptUncle') === 'done' && g.flag('ptHow') === 'stay', props: [{ item: 'fs_slip', x: PEAT.bad.x, y: PEAT.floor, z: PEAT.bad.z + 6.5 }] },
  ...[0, 1, 2].map((n): StorySet => ({ id: 'gnWireSet' + n, x: STACK.winch.x, z: STACK.winch.z - 12, floor: STACK.y, when: (g) => { const s = g.stage('gnBet') ?? ''; return n === (s === 'done' ? (g.flag('gnHow') === 'join' ? 2 : g.flag('gnHow') === 'again' ? 1 : 0) : ['terms', 'back', 'choose'].includes(s) ? 1 : 0); }, solids: [[STACK.winch.x, STACK.winch.z + 1.5, 1.3, 1, 1.3]], props: [{ item: 'fs_wire', x: STACK.winch.x, y: STACK.y, z: STACK.winch.z, tint: n }] })),
  { id: 'gnTermsSet', x: STACK.wall.x, z: STACK.wall.z, when: () => true, props: [{ item: 'fs_terms', x: STACK.wall.x, y: STACK.y + 1.75, z: STACK.wall.z + 0.13, ry: PI }] },
  ...[0, 1, 2].map((n): StorySet => ({ id: 'ecHutSet' + n, x: CRAKES.hut.x, z: CRAKES.hut.z, floor: CRAKES.y, when: (g) => (g.flag('ecFell') ? 2 : g.flag('ecHow') === 'dan' ? 1 : 0) === n, solids: n < 2 ? [[CRAKES.hut.x, CRAKES.hut.z, 3.6, 4.3, 2.8]] : [[CRAKES.hut.x - 1.9, CRAKES.hut.z, 0.3, 4.2, 1.2]], props: [{ item: 'fs_teahut', x: CRAKES.hut.x, y: CRAKES.y, z: CRAKES.hut.z, tint: n }] })),
  { id: 'ecNewSet', x: CRAKES.newHut.x, z: CRAKES.newHut.z, floor: CRAKES.y, when: (g) => g.stage('ecEcho') === 'done' && g.flag('ecHow') === 'clear', solids: [[CRAKES.newHut.x, CRAKES.newHut.z, 4.3, 3.6, 2.8], [CRAKES.newHut.x + 4, CRAKES.newHut.z + 2.5, 0.3, 0.3, 1.6]], props: [{ item: 'fs_teahut', x: CRAKES.newHut.x, y: CRAKES.y, z: CRAKES.newHut.z, ry: PI / 2, tint: 3 }, { item: 'fs_board', x: CRAKES.newHut.x + 4, y: CRAKES.y, z: CRAKES.newHut.z + 2.5, tint: 1 }] },
  { id: 'ecShutSet', x: CRAKES.gate.x + 4, z: CRAKES.gate.z, floor: CRAKES.y, when: (g) => g.flag('ecHow') === 'dan', solids: [[CRAKES.x + 10, CRAKES.z - 1, 0.3, 0.3, 1.6]], props: [{ item: 'fs_board', x: CRAKES.x + 10, y: CRAKES.y, z: CRAKES.z - 1, ry: -PI / 2, tint: 2 }] },
  // The Warm Sand: what there is of him, and who's been sent down (data/content/gettingReady.ts). A mound till it's dug, and after they've covered him up again
  ...([['sxE', WARM.elbow], ['sxK', WARM.knee], ['sxT', WARM.toe]] as const).flatMap(([f, p], i): StorySet[] => [
    { id: f + 'Mound', land: 'serra', x: p.x, z: p.z, when: (g) => (g.stage('sxHead') === 'done' ? g.flag('sxHow') !== 'go' : !g.flag(f)), props: [{ item: 'wr_limb', x: p.x, y: WARM.y, z: p.z, ry: i * 0.7, tint: i }] },
    { id: f + 'Dug', land: 'serra', x: p.x, z: p.z, when: (g) => g.stage('sxHead') !== 'done' && !!g.flag(f), solids: [[p.x, p.z, 1.9, 1.4, 1]], props: [{ item: 'wr_limb', x: p.x, y: WARM.y, z: p.z, ry: i * 0.7, tint: i + 3 }] }]),
  { id: 'sxLate', land: 'serra', x: WARM.sign.x, z: WARM.sign.z, when: (g) => g.stage('sxHead') === 'done' && g.flag('sxHow') === 'late', props: [{ item: 'wr_sign', x: WARM.sign.x, y: WARM.y, z: WARM.sign.z, ry: 0.25, tint: 1 }] },
  { id: 'sxSmall', land: 'serra', x: WARM.little.x, z: WARM.little.z, when: (g) => g.stage('sxHead') === 'done' && g.flag('sxHow') === 'small', solids: [[WARM.little.x, WARM.little.z, 1.2, 1.2, 0.8]], props: [{ item: 'wr_little', x: WARM.little.x, y: WARM.y, z: WARM.little.z }, { item: 'wr_sign', x: WARM.sign.x + 2.4, y: WARM.y, z: WARM.sign.z, ry: 0.25, tint: 2 }] },
  { id: 'sxGone', land: 'serra', x: WARM.sixth.x, z: WARM.sixth.z, when: (g) => g.stage('sxHead') === 'done' && g.flag('sxHow') === 'go', solids: [[WARM.kettle.x, WARM.kettle.z + 11.5, 7, 6, 9]], props: [{ item: 'wr_hole', x: WARM.sixth.x, y: WARM.y, z: WARM.sixth.z }, { item: 'wr_giant', x: WARM.kettle.x, y: WARM.y, z: WARM.kettle.z + 11, ry: 0 }] },
  // Twenty Acres: where the owner is, which side her spot's on, and whose name's on the gate (data/content/soundMind.ts)
  ...[...ACRES.runs, { x: ACRES.crumb.x + 1.9, z: ACRES.crumb.z + 1 }, { x: ACRES.sty.x, z: ACRES.sty.z - 2.4 }].map((p, i): StorySet => ({ id: 'pzPig' + i, land: 'serra', x: p.x, z: p.z, solids: [[p.x, p.z, 1.6, 0.9, 1.1]],
    when: (g) => { const s = g.stage('pzWill') ?? '', r = Number(g.flag('pzRun') ?? 0); return i === (s === '' ? 0 : s === 'catch' ? Math.min(2, r) : s === 'serve' ? 3 : 4); }, props: i < 4 ? [{ item: 'wr_pig', x: p.x, y: ACRES.y, z: p.z, ry: [0.6, -0.8, 2.4, PI - 0.3][i] }] : [] })),
  ...[1, 2, 3].map((n): StorySet => ({ id: 'pzSty' + n, land: 'serra', x: ACRES.sty.x, z: ACRES.sty.z - 2.3, when: (g) => { const s = g.stage('pzWill') ?? ''; return !['', 'catch', 'serve'].includes(s) && n === (s !== 'done' ? 1 : g.flag('pzHow') === 'same' ? 2 : 3); }, props: [{ item: 'wr_pig', x: ACRES.sty.x, y: ACRES.y, z: ACRES.sty.z - 2.4, ry: n === 2 ? 0.45 : PI - 0.45, tint: n }] /* (her spot to the gate, whichever side it's on) */ })),
  ...(['same', 'bond', 'kin'] as const).map((e, i): StorySet => ({ id: 'pzSign' + i, land: 'serra', x: ACRES.sign.x, z: ACRES.sign.z, when: (g) => g.stage('pzWill') === 'done' && g.flag('pzHow') === e, props: [{ item: 'wr_sign', x: ACRES.sign.x, y: ACRES.y, z: ACRES.sign.z, ry: 0.3, tint: 3 + i }] })),
  // Left Beach: what's in his window, what's on the table, and what's on the bank (data/content/allLefts.ts)
  ...[0, 1].map((n): StorySet => ({ id: 'lbPane' + n, land: 'serra', x: LEFTS.pane.x, z: LEFTS.pane.z, when: (g) => (g.stage('lbBoots') === 'done') === !!n, props: [{ item: 'wr_window', x: LEFTS.pane.x + 0.02, y: LEFTS.y + 1.45, z: LEFTS.pane.z, tint: n }] })),
  { id: 'lbLefts', land: 'serra', x: LEFTS.sign.x, z: LEFTS.sign.z, when: (g) => g.stage('lbBoots') !== 'done' || g.flag('lbHow') === 'sea', props: [{ item: 'wr_sign', x: LEFTS.sign.x, y: LEFTS.y, z: LEFTS.sign.z, ry: PI - 0.3, tint: 6 }] },
  { id: 'lbPairs', land: 'serra', x: LEFTS.table.x, z: LEFTS.table.z, when: (g) => g.stage('lbBoots') === 'done' && g.flag('lbHow') !== 'sea', solids: [[LEFTS.table.x, LEFTS.table.z, 2.4, 1, 0.85]], props: [{ item: 'wr_pairs', x: LEFTS.table.x, y: LEFTS.y, z: LEFTS.table.z, ry: PI }, { item: 'wr_sign', x: LEFTS.sign.x, y: LEFTS.y, z: LEFTS.sign.z, ry: PI - 0.3, tint: 8 }] },
  { id: 'lbGrave', land: 'serra', x: LEFTS.bank.x, z: LEFTS.bank.z, when: (g) => g.stage('lbBoots') === 'done', props: [{ item: 'wr_boots', x: LEFTS.bank.x, y: LEFTS.y, z: LEFTS.bank.z - 2.6 }] },
  // Skell School: who's at the desks, what's on the pegs and the board (data/content/fourteenPresent.ts). 0 fourteen of them; 1 they've gone; 2 a dozen grown ones
  ...[0, 1, 2].map((n): StorySet => ({ id: 'fqClass' + n, land: 'morrow', x: SKELL.desks[1][0], z: SKELL.desks[1][1], floor: SKELL.y, when: (g) => { const e = g.stage('fqFourteen') === 'done' ? g.flag('fqHow') : ''; return n === (e === 'go' ? 1 : e === 'grown' ? 2 : 0); },
    solids: [...SKELL.desks.map(([x, z]): [number, number, number, number, number] => [x + 0.05, z, 1, 1.4, 0.8]), [5448.2, -439.4, 0.8, 1.5, 0.9], [5447.1, -435.9, 0.7, 0.7, 1]],
    props: [...SKELL.desks.map(([x, z], i) => ({ item: 'mw_desk', x, y: SKELL.y, z, tint: n ? 0 : [3, 1, 3, 2, 1, 3, 3][i] + 4 * i })), { item: 'mw_board', x: SKELL.board.x, y: SKELL.y, z: SKELL.board.z, tint: n }, { item: 'mw_pegs', x: SKELL.pegs.x, y: SKELL.y, z: SKELL.pegs.z, tint: n }] })),
  // Bru's Pitch: what's on the stage, and where the slate cart's got to (data/content/strongest.ts)
  ...[0, 1, 2].map((n): StorySet => ({ id: 'bpStage' + n, land: 'morrow', x: PITCH.stage.x, z: PITCH.stage.z, floor: PITCH.y + 1, when: (g) => { const e = g.stage('bpStrong') === 'done' ? g.flag('bpHow') : ''; return n === (e === 'real' ? 1 : e === 'down' ? 2 : 0); },
    solids: PITCH.weights.map((w): [number, number, number, number, number] => [w.x, w.z, 0.9, 0.9, 1]), props: [{ item: 'mw_weights', x: PITCH.stage.x, y: PITCH.y + 1, z: PITCH.weights[0].z, tint: n }, ...(n === 2 ? [{ item: 'mw_cloth', x: PITCH.stage.x, y: PITCH.y + 1, z: 249.5, tint: 1 }] : [])] })),
  { id: 'bpCartSafe', land: 'morrow', x: PITCH.cart.x, z: PITCH.cart.z, floor: PITCH.y, when: (g) => g.stage('bpStrong') !== 'cart', solids: [[PITCH.cart.x, PITCH.cart.z, 1.7, 3.2, 1.5], [PITCH.cart.x, PITCH.cart.z + 3.4, 0.7, 1.6, 1.5]], props: [{ item: 'mw_cart', x: PITCH.cart.x, y: PITCH.y, z: PITCH.cart.z, ry: PI / 2 }, { item: 'mw_mule', x: PITCH.cart.x, y: PITCH.y, z: PITCH.cart.z + 3.4, ry: PI / 2 }] },
  { id: 'bpCartOver', land: 'morrow', x: PITCH.over.x + 3, z: PITCH.over.z, floor: PITCH.y, when: (g) => g.stage('bpStrong') === 'cart', solids: [[PITCH.over.x + 0.5, PITCH.over.z, 2.6, 1.7, 1.8]], props: [{ item: 'mw_cart', x: PITCH.over.x, y: PITCH.y, z: PITCH.over.z, ry: PI, tint: 1 }, { item: 'mw_mule', x: PITCH.over.x + 5.3, y: PITCH.y, z: PITCH.over.z, ry: PI, tint: 1 }] },
  { id: 'bpEdgeSign', land: 'morrow', x: PITCH.edge.x, z: PITCH.edge.z, when: (g) => g.stage('bpStrong') === 'done', props: [{ item: 'mw_notice', x: PITCH.edge.x - 0.6, y: PITCH.y, z: PITCH.edge.z + 1, ry: PI / 2, tint: 3 }] },
  // Moll's Pool: where the suit is, what it says by the path, and what's in the water (data/content/backLegs.ts)
  { id: 'mpSuitIn', land: 'morrow', x: MOLL.suit.x, z: MOLL.suit.z, floor: MOLL.y, when: (g) => { const s = g.stage('mpLegs') ?? ''; return ['', 'suit', 'alf', 'show'].includes(s) || (s === 'done' && g.flag('mpHow') === 'book'); }, solids: [[MOLL.suit.x, MOLL.suit.z, 8.6, 1.3, 1.4]], props: [{ item: 'mw_moll', x: MOLL.suit.x, y: MOLL.y, z: MOLL.suit.z, tint: 0 }] },
  { id: 'mpSuitOut', land: 'morrow', x: MOLL.line.x, z: MOLL.line.z, when: (g) => { const s = g.stage('mpLegs') ?? ''; return ['berta', 'choose'].includes(s) || (s === 'done' && g.flag('mpHow') === 'legs'); }, props: [{ item: 'mw_moll', x: MOLL.line.x, y: MOLL.y, z: MOLL.line.z, tint: 1 }] },
  // (herself: while they're all still looking; and after that when she likes, which is a bit before dark, or before anybody's up if there's a crowd)
  { id: 'mpMoll', land: 'morrow', x: MOLL.real.x, z: MOLL.real.z, when: (g) => { const s = g.stage('mpLegs') ?? '', h = g.hour?.() ?? 12; return ['berta', 'choose'].includes(s) || (s === 'done' && (g.flag('mpHow') === 'her' ? h > 17.6 && h < 20.4 : h > 4.5 && h < 6.3)); }, props: [{ item: 'mw_moll', x: MOLL.real.x, y: 15.85, z: MOLL.real.z, ry: 0.12, tint: 2 }] },
  ...[0, 1].map((n): StorySet => ({ id: 'mpBuns' + n, land: 'morrow', x: MOLL.bet.x, z: MOLL.bet.z, floor: MOLL.y, when: (g) => (g.stage('mpLegs') === 'done' && g.flag('mpHow') === 'her') === !!n, solids: [[MOLL.bet.x, MOLL.bet.z - 1.1, 2.3, 0.9, 0.9]], props: [{ item: 'mw_buns', x: MOLL.bet.x, y: MOLL.y, z: MOLL.bet.z - 1.1, tint: n }] })),
  ...[0, 1].map((n): StorySet => ({ id: 'mpSign' + n, land: 'morrow', x: 6341.2, z: 2724, when: (g) => g.stage('mpLegs') === 'done' && g.flag('mpHow') === (n ? 'book' : 'her'), props: [{ item: 'mw_notice', x: 6341.2, y: MOLL.y, z: 2724, ry: PI - 0.3, tint: n }] })),
  // Branchley's notices, after the forty-one hands (data/content/handsUp.ts): by the long seat, or on the finding post
  { id: 'fmScale', x: 822, z: 326.7, floor: 24, when: (g) => wedOut(g) && g.flag('fmHow') !== 'hob', solids: [[822, 326.8, 3.4, 0.9, 1.4]], props: [{ item: 'sv_scale', x: 822, y: 24, z: 326.7, tint: 2 }, { item: 'sv_wedscale', x: 822, y: 24, z: 326.7 }] },
  { id: 'fmPlank', x: 486.5, z: 258, floor: 20, when: (g) => wedOut(g) && g.flag('fmHow') === 'hob', solids: [[486.5, 258, 4.1, 1.3, 1]], props: [{ item: 'sv_wedplank', x: 486.5, y: 20, z: 258 }, { item: 'sv_feast', x: 486.3, y: 20, z: 262.9, tint: 1 }] },
  { id: 'fmCot', x: 1708.6, z: 494, when: (g) => !!g.flag('fmBorn'), props: [{ item: 'sv_ropecot', x: 1708.6, y: 23, z: 494, ry: 0 }] },
  // Oake & Tripp's front door (content/oakeAndTripp.ts), and the office that isn't round it
  ...([0, 1] as const).map((n): StorySet => ({ id: 'exOffice' + n, x: OFFICE.x, z: OFFICE.z, floor: OFFICE.y, when: (g) => (g.stage('exOake') === 'done') === (n === 1), solids: [n ? [OFFICE.x + 0.66, OFFICE.z, 0.2, 0.3, 2.5] : [OFFICE.x, OFFICE.z, 1.6, 0.3, 2.5], [OFFICE.x - 0.9, OFFICE.z + 2.2, 1.9, 0.8, 0.9], ...(n ? [] : [[OFFICE.x - 1.9, OFFICE.z - 3.5, 1.1, 0.7, 0.8] as [number, number, number, number, number]])], props: [{ item: 'sv_ex_office', x: OFFICE.x, y: OFFICE.y, z: OFFICE.z, ry: PI, tint: n }] })),
  { id: 'exLogs', x: OFFICE.x, z: OFFICE.z - 8, floor: OFFICE.y, when: () => true, props: [[741.4, 626.35], [741.4, 622.25], [750.6, 626.35], [750.6, 622.25]].map(([x, z], i) => ({ item: 'sv_ex_log', x, y: OFFICE.y, z, ry: x < OFFICE.x ? PI / 2 : -PI / 2, tint: i })) },
  ...(['again', 'read', 'round'] as const).map((e, i): StorySet => { const p = e === 'read' ? { x: 7126.9, z: 1636.2 } : { x: 7103.4, z: 1624.6 }; return { id: 'bwHands' + i, land: 'morrow', ...p, when: (g) => g.stage('bwHands') === 'done' && g.flag('bwHandsEnd') === e, props: [{ item: 'mw_notice', x: p.x, y: 22, z: p.z, ry: e === 'read' ? 0.2 : 0.25, tint: 4 + i }] }; }),
  // Amos Hollis's stall in Ansbury, and page nineteen (data/content/pennyPlain.ts)
  ...[0, 1, 2, 3, 4].map((n): StorySet => ({ id: 'anStall' + n, x: PRINT.stall.x, z: PRINT.stall.z, floor: PRINT.stall.y, when: (g) => onStall(g) === n, solids: [[PRINT.stall.x, PRINT.stall.z, 2.3, 0.74, 1]], props: [{ item: 'sv_amosstall', ...PRINT.stall, ry: PI, tint: n }] })),
  ...[0, 1].map((n): StorySet => ({ id: 'anFlowers' + n, x: PRINT.flowers.x, z: PRINT.flowers.z, when: (g) => (n ? g.flag('anPennyEnd') === 'ghost' : ['well', 'mam', 'choose', 'ned'].includes(g.stage('anPenny') ?? '')), props: [{ item: 'sv_pageflowers', ...PRINT.flowers, tint: n }] })),
  { id: 'anPies', x: PRINT.pies.x, z: PRINT.pies.z, when: (g) => ['ned', 'well', 'mam', 'choose'].includes(g.stage('anPenny') ?? ''), props: [{ item: 'sv_pies', ...PRINT.pies, ry: 0.4 }] },
  { id: 'anWell', x: PRINT.hero.x, z: PRINT.hero.z, when: (g) => g.flag('anPennyEnd') === 'back', props: [{ item: 'sv_chalkwell', ...PRINT.hero, ry: PI }] },
  // Harrowgate Works' hooter (and what its yard clock stands on: the clock itself is always there, world/sites.ts), and Feliu's stones at Liftwick (data/content/tenToSix.ts)
  { id: 'rdHooter', land: 'counties', x: YARD.hooter.x, z: YARD.hooter.z, floor: YARD.hooter.y, when: () => true, solids: [[YARD.hooter.x, YARD.hooter.z, 1.15, 1.15, 2.2], [YARD.hooter.x, YARD.hooter.z, 1.7, 1.5, 0.12]], props: [{ item: 'sv_hooter', ...YARD.hooter, ry: PI }] },
  { id: 'rdYardClock', land: 'counties', x: YARD.clock.x, z: YARD.clock.z, floor: YARD.clock.y, when: () => true, solids: [[YARD.clock.x, YARD.clock.z, 0.5, 0.5, 4]], props: [] },
  { id: 'snScale', land: 'morrow', x: SCALE.plate.x, z: SCALE.plate.z, floor: SCALE.plate.y, when: () => true, solids: [[SCALE.plate.x, SCALE.plate.z + 0.82, 0.3, 0.3, 2.2], [SCALE.plate.x - 2.3, SCALE.plate.z - 0.3, 0.86, 0.5, 1.02]], props: [{ item: 'sv_weigh', ...SCALE.plate, ry: PI }] },
  { id: 'snSeat', land: 'morrow', x: SCALE.seat.x, z: SCALE.seat.z, floor: SCALE.seat.y, when: () => true, solids: [[SCALE.seat.x, SCALE.seat.z + 0.15, 1.5, 0.42, 0.5], [SCALE.cradle.x, SCALE.cradle.z, 0.8, 0.5, 0.6]], props: [{ item: 'sv_wallseat', ...SCALE.seat, z: SCALE.seat.z + 0.1, ry: PI }] },
  { id: 'snCradle', land: 'morrow', x: SCALE.cradle.x, z: SCALE.cradle.z, when: (g) => g.flag('snStonesEnd') !== 'stay', props: [{ item: 'sv_cradle', ...SCALE.cradle, ry: PI }] },
  { id: 'snCradleOut', land: 'morrow', x: SCALE.cradle.x, z: SCALE.cradle.z, when: (g) => g.flag('snStonesEnd') === 'stay', props: [{ item: 'sv_cradle', ...SCALE.cradle, ry: PI, tint: 1 }] },
  ...[11, 9].map((n): StorySet => ({ id: 'snHeap' + n, land: 'morrow', x: SCALE.stones.x, z: SCALE.stones.z, floor: SCALE.stones.y, when: (g) => (g.flag('snStonesEnd') === 'keep' ? 9 : 11) === n && g.flag('snStonesEnd') !== 'told', solids: [[SCALE.stones.x, SCALE.stones.z, 1.9, 0.4, 0.6]], props: [{ item: 'sv_heap', ...SCALE.stones, ry: PI, tint: n }] })),
  // The Chronicle on the Charter Green (data/content/alsoPresent.ts)
  { id: 'chronicle', land: 'counties', x: CHRONICLE_STAND.x, z: CHRONICLE_STAND.z, floor: CHRONICLE_STAND.y, when: () => true, solids: [[CHRONICLE_STAND.x, CHRONICLE_STAND.z, 1.3, 0.8, 1.3]], props: [{ item: 'sv_chronicle', ...CHRONICLE_STAND }] },
  // Northgate's outwork, and the creek under Reedwater (data/content/nightShift.ts)
  { id: 'owOld', land: 'morrow', x: OUTWORK.old.x, z: OUTWORK.old.z, floor: 40, when: () => true, solids: [[OUTWORK.old.x + 1, OUTWORK.old.z, 4.8, 0.9, 1.5]], props: [{ item: 'sv_oldwall', ...OUTWORK.old }] },
  ...[0, 1].map((n): StorySet => ({ id: 'owWall' + n, land: 'morrow', x: OUTWORK.wall.x, z: OUTWORK.wall.z, floor: 40, when: (g) => (['last', 'both'].includes(String(g.flag('hdShiftEnd') ?? '')) ? 1 : 0) === n, solids: [[OUTWORK.wall.x, OUTWORK.wall.z, 14, 0.9, 2.3]], props: [{ item: 'sv_newwall', ...OUTWORK.wall, tint: n }, ...(n ? [{ item: 'sv_gellgrave', ...OUTWORK.grave }] : [{ item: 'sv_sorted', ...OUTWORK.heap }])] })),
  { id: 'owMore', land: 'morrow', x: OUTWORK.more.x, z: OUTWORK.more.z, floor: 40, when: (g) => g.flag('hdShiftEnd') === 'on', solids: [[OUTWORK.more.x - 1.4, OUTWORK.more.z, 4.8, 0.9, 1.6]], props: [{ item: 'sv_newwall', ...OUTWORK.more, tint: 2 }] },
  { id: 'owHob', land: 'morrow', x: OUTWORK.own.x, z: OUTWORK.own.z, floor: 41, when: (g) => g.flag('hdShiftEnd') === 'both', solids: [[OUTWORK.own.x, OUTWORK.own.z, 3.9, 0.6, 0.5]], props: [{ item: 'sv_hobwall', ...OUTWORK.own }] },
  ...[0, 1].map((n): StorySet => ({ id: 'owCart' + n, land: 'morrow', x: OUTWORK.cart.x, z: OUTWORK.cart.z, floor: 40, when: (g) => (['last', 'both'].includes(String(g.flag('hdShiftEnd') ?? '')) ? 1 : 0) === n, solids: [[OUTWORK.cart.x, OUTWORK.cart.z, 1.3, 0.9, 0.8]], props: [{ item: 'sv_handcart', ...OUTWORK.cart, ry: PI + 0.25, tint: n }] })),
  { id: 'rcPunt', land: 'morrow', x: CREEK.school.x, z: CREEK.school.z, floor: 15, when: () => true, solids: [[CREEK.punter.x, CREEK.punter.z, 1.3, 1.7, 1.07], [CREEK.school.x, CREEK.school.z, 1.3, 1.6, 1.07], [CREEK.front.x, CREEK.front.z, 1.3, 1.6, 1.07], [CREEK.steps.x + 0.22, CREEK.steps.z, 0.45, 1.2, 2.45], [CREEK.steps.x - 0.24, CREEK.steps.z, 0.45, 1.2, 1.8]], props: [{ item: 'sv_schoolpunt', ...CREEK.school }, { item: 'sv_steps', ...CREEK.steps }, { item: 'sv_mooring', ...CREEK.post }, { item: 'sv_mooring', x: CREEK.corner.x, y: CREEK.corner.y - 0.3, z: CREEK.corner.z, ry: -0.6, tint: 1 }] },
  ...[0, 1].map((n): StorySet => ({ id: 'rcString' + n, land: 'morrow', x: CREEK.string.x, z: CREEK.string.z, when: (g) => (g.flag('gdCoughEnd') === 'said' ? 1 : 0) === n, props: [{ item: 'sv_handstring', ...CREEK.string, tint: n }] })),
  { id: 'rcDuel', land: 'morrow', x: CREEK.puntE.x, z: CREEK.puntE.z, floor: 15, when: (g) => g.stage('gdCough') === 'duel', solids: [[CREEK.puntE.x, CREEK.puntE.z, 1.9, 1.6, 1.07], [CREEK.puntB.x, CREEK.puntB.z, 1.9, 1.6, 1.07]], props: [{ item: 'sv_duelpunt', ...CREEK.puntE }, { item: 'sv_duelpunt', ...CREEK.puntB, tint: 1 }] },
  { id: 'rcChair', land: 'morrow', x: CREEK.chair.x, z: CREEK.chair.z, when: (g) => g.flag('gdCoughEnd') === 'lost', props: [{ item: 'sv_wallseat', ...CREEK.chair, x: CREEK.chair.x + 0.1, ry: -PI / 2 }] },
  ransom(0), ransom(1), ransom(2), ransom(3), ransom(4), lostOffice(0), lostOffice(1),
  { id: 'spBench', land: 'morrow', x: PIER.bench.x, z: PIER.bench.z, floor: PIER.bench.y, when: (g) => g.flag('spPriceEnd') === 'home', solids: [[PIER.bench.x, PIER.bench.z, 3.2, 0.5, 0.5]], props: [{ item: 'sv_pierbench', ...PIER.bench }] },
  { id: 'spLamp', land: 'morrow', x: LOST.pier.x, z: LOST.pier.z, when: (g) => g.flag('spLostEnd') === 'ship', props: [{ item: 'sv_pierlamp', x: LOST.pier.x - 0.3, y: LOST.pier.y, z: LOST.pier.z + 1.1 }] },
  { id: 'klBench', land: 'counties', x: BRA.bench.x, z: BRA.bench.z, floor: BRA.bench.y, when: (g) => !['coat', 'bench'].includes(part(g)), solids: benchSolid(BRA.bench, BRA.kettle), props: [{ item: 'sv_kbench', ...BRA.bench, ry: PI }] },
  { id: 'klBenchTwo', land: 'counties', x: BRA.bench.x, z: BRA.bench.z, floor: BRA.bench.y, when: (g) => part(g) === 'coat', solids: benchSolid(BRA.bench, BRA.kettle), props: [{ item: 'sv_kbench', ...BRA.bench, ry: PI, tint: 1 }] },
  { id: 'klKettle', land: 'counties', x: BRA.kettle.x, z: BRA.kettle.z, when: (g) => !part(g), props: [{ item: 'sv_kettle', ...BRA.kettle, ry: PI }] },
  { id: 'klKettleOn', land: 'counties', x: BRA.kettle.x, z: BRA.kettle.z, when: (g) => ['coat', 'whistle'].includes(part(g)), props: [{ item: 'sv_kettle', ...BRA.kettle, ry: PI, tint: 1 }] },
  { id: 'klBenchQuay', land: 'counties', x: BRA.quayBench.x, z: BRA.quayBench.z, floor: BRA.quayBench.y, when: (g) => part(g) === 'bench', solids: benchSolid(BRA.quayBench, BRA.quayKettle), props: [{ item: 'sv_kbench', ...BRA.quayBench, ry: PI, tint: 1 }, { item: 'sv_kettle', ...BRA.quayKettle, ry: PI, tint: 1 }] },
  { id: 'klBook', land: 'counties', x: BRA.book.x, z: BRA.book.z, floor: BRA.book.y, when: () => true, solids: [[BRA.book.x, BRA.book.z, 0.7, 0.6, 1.1]], props: [{ item: 'sv_boatbook', ...BRA.book, ry: PI / 2 }] },
  { id: 'klCoat', land: 'counties', x: BRA.coat.x, z: BRA.coat.z, when: (g) => part(g) !== 'coat', props: [{ item: 'sv_goodcoat', ...BRA.coat, ry: PI }] },
  { id: 'tlStone', land: 'counties', x: TOR.stone.x, z: TOR.stone.z, floor: TOR.stone.y, when: (g) => !late(g), solids: stoneSolid, props: stone(0) },
  { id: 'tlStoneDead', land: 'counties', x: TOR.stone.x, z: TOR.stone.z, floor: TOR.stone.y, when: (g) => late(g) === 'dead', solids: stoneSolid, props: stone(1) },
  { id: 'tlStoneAlive', land: 'counties', x: TOR.stone.x, z: TOR.stone.z, floor: TOR.stone.y, when: (g) => late(g) === 'alive', solids: stoneSolid, props: stone(2) },
  { id: 'tlStoneTea', land: 'counties', x: TOR.stone.x, z: TOR.stone.z, floor: TOR.stone.y, when: (g) => late(g) === 'tea', solids: [...stoneSolid!, [TOR.tea.x, TOR.tea.z, 3.4, 1, 0.9]], props: [...stone(3), { item: 'sv_teatable', ...TOR.tea }] },
  { id: 'tlCoal', land: 'counties', x: TOR.coal.x, z: TOR.coal.z, when: () => true, props: [{ item: 'sv_scuttle', ...TOR.coal, ry: 0.5 }] },
  { id: 'cuBarrow', x: CUL.barrow.x, z: CUL.barrow.z, floor: CUL.barrow.y, when: () => true, solids: [[CUL.barrow.x, CUL.barrow.z, 1.1, 1.8, 1.6]], props: [{ item: 'sv_barrow', ...CUL.barrow, ry: PI / 2 }, { item: 'sv_dog', ...CUL.dog, ry: 0.5 }] },
  { id: 'cuScratch', x: CUL.ninth.x, z: CUL.ninth.z, when: () => true, props: [{ item: 'sv_scratch', ...CUL.ninth }] },
  { id: 'cuFeast', x: CUL.feast.x, z: CUL.feast.z, floor: CUL.feast.y, when: (g) => ['bare', 'plate'].includes(brow(g)), solids: feastSolid, props: [{ item: 'sv_feast', ...CUL.feast }] },
  { id: 'cuFeastWhite', x: CUL.feast.x, z: CUL.feast.z, floor: CUL.feast.y, when: (g) => brow(g) === 'kept', solids: feastSolid, props: [{ item: 'sv_feast', ...CUL.feast, tint: 1 }] },
  { id: 'cuPlate', x: CUL.plate.x, z: CUL.plate.z, floor: CUL.plate.y, when: (g) => brow(g) === 'plate', solids: [[CUL.plate.x, CUL.plate.z, 0.9, 0.8, 0.8]], props: [{ item: 'sv_plate', ...CUL.plate }] },
  { id: 'prNumber', x: PER.number.x, z: PER.number.z, when: (g) => !['back', 'tag'].includes(loan(g)), props: [{ item: 'sv_number', ...PER.number, ry: PI / 2 }] },
  { id: 'prNumberOff', x: PER.number.x, z: PER.number.z, when: (g) => ['back', 'tag'].includes(loan(g)), props: [{ item: 'sv_number', ...PER.number, ry: PI / 2, tint: 1 }] },
  { id: 'prTreeOld', x: PER.tree.x, z: PER.tree.z, when: (g) => loan(g) !== 'tag', props: [{ item: 'sv_loantree', ...PER.tree, ry: PI }] },
  { id: 'prTreeTag', x: PER.tree.x, z: PER.tree.z, when: (g) => loan(g) === 'tag', props: [{ item: 'sv_loantree', ...PER.tree, ry: PI, tint: 1 }] },
  { id: 'prRibs', x: PER.ribs.x, z: PER.ribs.z, floor: PER.ribs.y, when: () => true, solids: [[PER.ribs.x, PER.ribs.z, 1.1, 1.1, 0.9]], props: [{ item: 'sv_ribs', ...PER.ribs }] },
  { id: 'lnWall', x: LAN.wall.x, z: LAN.wall.z, floor: LAN.wall.y, when: (g) => !nephews(g), solids: wallSolid([-5.5, -1.7], [2, 5.5]), props: [{ item: 'sv_wall', ...LAN.wall }] },
  { id: 'lnWallDone', x: LAN.wall.x, z: LAN.wall.z, floor: LAN.wall.y, when: (g) => ['told', 'quiet'].includes(nephews(g)), solids: wallSolid([-5.5, 5.5]), props: [{ item: 'sv_wall', ...LAN.wall, tint: 1 }] },
  { id: 'lnWallLeft', x: LAN.wall.x, z: LAN.wall.z, floor: LAN.wall.y, when: (g) => nephews(g) === 'home', solids: wallSolid([-5.5, -1.6], [0.2, 5.5]), props: [{ item: 'sv_wall', ...LAN.wall, tint: 2 }] },
  { id: 'lnGarden', x: LAN.garden.x, z: LAN.garden.z, when: () => true, props: [{ item: 'sv_garden', ...LAN.garden }] },
  { id: 'lnSupper', x: LAN.supper.x, z: LAN.supper.z, floor: LAN.supper.y, when: (g) => nephews(g) === 'told', solids: [[LAN.supper.x, LAN.supper.z, 3, 0.9, 0.8]], props: [{ item: 'sv_supper', ...LAN.supper }, { item: 'stool', x: LAN.effieT.x + 0.6, y: 23, z: LAN.effieT.z }] },
  { id: 'lrScaleOld', x: ROW_SCALE.x, z: ROW_SCALE.z, floor: ROW_SCALE.y, when: (g) => !trueWeight(g), solids: scaleSolid, props: [{ item: 'sv_scale', ...ROW_SCALE }, { item: 'stool', x: ROW_SCALE.x + 4.6, y: ROW_SCALE.y, z: ROW_SCALE.z + 0.4 }] },
  { id: 'lrScaleNew', x: ROW_SCALE.x, z: ROW_SCALE.z, floor: ROW_SCALE.y, when: trueWeight, solids: scaleSolid, props: [{ item: 'sv_scale', ...ROW_SCALE, tint: 1 }, { item: 'stool', x: ROW_SCALE.x + 4.6, y: ROW_SCALE.y, z: ROW_SCALE.z + 0.4 }] },
  { id: 'lrSack', x: SACK.x, z: SACK.z, when: (g) => !g.stage('cmThumb') || g.stage('cmThumb') === 'sack', props: [{ item: 'sv_sack', ...SACK, ry: PI / 2 }] },
  { id: 'srGraves', x: YARD_WALL.x, z: (YARD_WALL.z0 + YARD_WALL.z1) / 2, floor: YARD_WALL.y, when: stairAfter, solids: [[YARD_WALL.x, (YARD_WALL.z0 + YARD_WALL.z1) / 2, 0.5, YARD_WALL.z1 - YARD_WALL.z0, 0.9]], props: [{ item: 'sv_graves', x: YARD_WALL.x, y: YARD_WALL.y, z: (YARD_WALL.z0 + YARD_WALL.z1) / 2 }] },
  { id: 'srListFind', x: LIST_BOARD.x, z: LIST_BOARD.z, floor: LIST_BOARD.y, when: (g) => stairAfter(g) && !listEnd(g), solids: boardSolid, props: atBoard(0) },
  { id: 'srListAll', x: LIST_BOARD.x, z: LIST_BOARD.z, floor: LIST_BOARD.y, when: (g) => ['all', 'you'].includes(listEnd(g)), solids: boardSolid, props: atBoard(1) },
  { id: 'srListOne', x: LIST_BOARD.x, z: LIST_BOARD.z, floor: LIST_BOARD.y, when: (g) => listEnd(g) === 'one', solids: boardSolid, props: atBoard(2) },
  // the shoes stay till the list's closed, and then somebody comes for them
  { id: 'srShoes', x: SHOES.x, z: SHOES.z, when: (g) => stairAfter(g) && g.stage('srList') !== 'done', props: [{ item: 'sv_shoes', ...SHOES }] },
  { id: 'srChalk', x: CHALK.x, z: CHALK.z, when: stairAfter, props: [{ item: 'sv_chalk', ...CHALK }] },
  { id: 'srRopes', x: ROPES.x, z: ROPES.z, when: stairAfter, props: [{ item: 'sv_ropes', ...ROPES }] },
  { id: 'pdMan', x: SLAB.x, z: SLAB.z, floor: SLAB.y, when: (g) => !joop(g) || joop(g) === 'bag', solids: [[SLAB.x, SLAB.z, 2, 0.6, 0.8]], props: [{ item: 'sv_man', ...SLAB }] },
  { id: 'pdManSewn', x: SLAB.x, z: SLAB.z, floor: SLAB.y, when: (g) => joop(g) === 'kept', solids: [[SLAB.x, SLAB.z, 2, 0.6, 0.8]], props: [{ item: 'sv_man', ...SLAB, tint: 1 }] },
  { id: 'pdBag', x: BAG.x, z: BAG.z, when: (g) => !joop(g), props: [{ item: 'sv_bag', ...BAG, ry: 0.5 }] },
  { id: 'pdBagKept', x: MIJNTJE.x, z: MIJNTJE.z, when: (g) => joop(g) === 'bag', props: [{ item: 'stool', x: MIJNTJE.x + 1.15, y: MIJNTJE.y, z: MIJNTJE.z + 0.12 }, { item: 'sv_bag', x: MIJNTJE.x + 1.15, y: MIJNTJE.y + 0.52, z: MIJNTJE.z + 0.12, ry: PI }] },
  { id: 'pdHoliday', x: AMBRY_SEAT.x, z: AMBRY_SEAT.z, when: (g) => joop(g) === 'told', props: [{ item: 'bench', x: AMBRY_SEAT.x - 0.2, y: AMBRY_SEAT.y, z: AMBRY_SEAT.z - 1.3 }, { item: 'sv_bag', x: AMBRY_SEAT.x - 0.7, y: AMBRY_SEAT.y + 0.5, z: AMBRY_SEAT.z - 1.3, ry: 0.2 }] },
  { id: 'mzFrame', x: BARN.x, z: BARN.z, floor: BARN.y, when: (g) => !raised(g), solids: [...posts, ...jambs], props: [inBarn('vx_frame'), inBarn('vx_pegs', BARN.hx + 0.02, 0.28, -1.75), inBarn('vx_work', 0.4, 0.05, 0.3, 0.1)] },
  { id: 'mzRuts', x: BARN.x, z: BARN.z, when: (g) => !raised(g), props: [{ item: 'vx_ruts', x: BARN.x - 8.1, y: BARN.y, z: 2726.3 }] },
  { id: 'mzBarn', x: BARN.x, z: BARN.z, floor: BARN.y, when: raised, props: [inBarn('vx_barn')], solids: [
    ...jambs, [BARN.x - BARN.hx, BARN.z, 0.3, BARN.hz * 2 + 0.3, 3], ...[-1, 1].flatMap((s): [number, number, number, number, number][] => [[BARN.x, BARN.z + s * (BARN.hz + 0.05), BARN.hx * 2 + 0.2, 0.3, 3], [BARN.x + BARN.hx, BARN.z + s * 1.85, 0.3, 0.8, 3]])] },
  { id: 'mzThree', x: BARN.x, z: BARN.z, when: (g) => raised(g) && g.flag('mzEnd') !== 'quiet', props: [inBarn('vx_lintel', ...LINTEL, 0, 1)] },
  { id: 'mzTwo', x: BARN.x, z: BARN.z, when: (g) => raised(g) && g.flag('mzEnd') === 'quiet', props: [inBarn('vx_lintel', ...LINTEL, 0, 2)] },
  { id: 'mzBoards', x: PORCH.x, z: PORCH.z, when: (g) => !g.stage('mzBeam') || g.stage('mzBeam') === 'look', props: [{ item: 'vx_boards', ...PORCH, ry: PI }] },
  { id: 'mzTurned', x: PORCH.x, z: PORCH.z, when: (g) => ['talan', 'tell'].includes(g.stage('mzBeam') ?? ''), props: [{ item: 'vx_boards', ...PORCH, ry: PI, tint: 1 }] },
  // Lamps 112 and 113, on the Lamp House's north rail
  { id: 'lhLit', x: RAIL.x, z: RAIL.z, when: (g) => !['out', 'walk'].includes(String(g.flag('lhEnd') ?? '')), props: [{ item: 'vx_lamps', ...RAIL }] },
  { id: 'lhOut', x: RAIL.x, z: RAIL.z, when: (g) => ['out', 'walk'].includes(String(g.flag('lhEnd') ?? '')), props: [{ item: 'vx_lamps', ...RAIL, tint: 1 }] },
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
