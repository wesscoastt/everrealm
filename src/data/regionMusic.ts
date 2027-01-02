import type { MusicLand, ThemeId } from '../systems/music/Score';
import type { RegionId } from '../world/terrain';
import { CALLIS, COLD_HARBOUR, NORTHGATE_TOWN, SALTPENNY, TOWNS, WHITLOW } from '../world/morrow';
import { AMBRY, AMBRY_MOUTH, STAIR } from '../world/serra';
import { OSTRA } from '../world/ostra';
import { VERRUM } from '../world/verrum';
import { PERCH } from '../world/perch';
import { LANDING_FLAT } from '../world/pitchLanding';
import { CULLET } from '../world/cullet';
import { KLEFT } from '../world/kleft';
import { LAZARET } from '../world/lazaret';
import { MURRA } from '../world/murra';
import { MB, OVER } from '../world/betterLand';
import { BELL_ROCKS } from '../world/bellRocks';
import { SALT_HOLM } from '../world/saltHolm';
import { CORRIE } from '../world/corrieLand';
import { BROTHER } from '../world/brotherLand';
import { TOR_AMA } from '../world/torAmaLand';
import { ROW_FLAT } from '../world/longRow';

// Which music plays where (Game.musicTheme). Every land and region has a soundtrack of its own (owner 2026-12-18:
// "different areas or continents have their own music soundtracks to fit the areas ... variants of music not all
// sounding the same"): the Counties', Morrow's and Serra's regions, their towns, their nights, Gammer and the open sea.
// The themes themselves are in systems/music/Score.ts.

/** Each region's own theme: no two regions share one. */
export const REGION_THEME: Record<RegionId, ThemeId> = {
  // The Counties and their isles
  greenwake: 'greenwake', crownroad: 'crownroad', brambledeep: 'brambledeep', saltwind: 'saltwind', redstone: 'redstone', starfall: 'starfall',
  gannet: 'cliffs', wrath: 'fen', tolmen: 'moor', inkholm: 'inkholm', kell: 'tinkers', sickle: 'rime', verandah: 'verandah',
  // Morrow
  keys: 'keys', glades: 'glades', amberwold: 'amberwold', bright: 'bright', sunder: 'sunder', glassflats: 'glassflats', greywaste: 'greywaste',
  held: 'held', vikings: 'vikings',
  // Serra
  shingle: 'shingle', sallow: 'sallow', hill: 'hill', shelves: 'shelves', cane: 'cane', pitch: 'pitch', burnt: 'burnt', debatable: 'debatable',
};

/**
 * A region's other pieces, played in turn with its own theme, eight minutes each on the realm clock. No piece is shared
 * between two regions, so walking from one into the next always changes the music; regions with none play their own
 * theme's three tunes in turn.
 */
export const REGION_PIECE: Partial<Record<RegionId, ThemeId[]>> = {
  greenwake: ['meadow'], crownroad: ['everrealm', 'heartland', 'muster'], brambledeep: ['wildwood'], inkholm: ['grove'], saltwind: ['shanty'],
  starfall: ['highlands', 'weather', 'fells'], keys: ['crossing'], amberwold: ['amber'], sunder: ['rift'], glassflats: ['caravan'],
};

/**
 * Towns with music of their own, away from the Counties (the Counties' towns are in Game.musicTheme): [x, z, radius, pieces].
 * Serra's towns go here as they're built.
 */
export const PLACE_MUSIC: { x: number; z: number; r: number; themes: ThemeId[] }[] = [
  // Morrow: Callis in the sun, Cold Harbour and Whitlow in the cold, Northgate at the pass, the Keys' towns, Tenwells' caravans
  { x: CALLIS.x, z: CALLIS.z, r: 150, themes: ['whitecity', 'crossing'] },
  { x: COLD_HARBOUR.x, z: COLD_HARBOUR.z, r: 60, themes: ['coldharbour'] },
  { x: WHITLOW.x, z: WHITLOW.z, r: 50, themes: ['coldharbour'] },
  { x: NORTHGATE_TOWN.x, z: NORTHGATE_TOWN.z, r: 120, themes: ['northgate'] },
  { x: SALTPENNY.x, z: SALTPENNY.z, r: 110, themes: ['tidewater', 'shanty'] },
  { x: TOWNS.conch.x, z: TOWNS.conch.z, r: 55, themes: ['tidewater'] },
  { x: TOWNS.tenwells.x, z: TOWNS.tenwells.z, r: 70, themes: ['caravan'] },
  // Serra: Stair where the packet comes in, Ambry on the Hill, Ostra on the Shelves, Ambry Mouth at the Lisse's mouth
  { x: STAIR.x, z: STAIR.z, r: 120, themes: ['stair'] },
  { x: AMBRY.x, z: AMBRY.z, r: 240, themes: ['ambry'] },
  { x: OSTRA.x, z: OSTRA.z, r: 160, themes: ['ostra'] },
  { x: AMBRY_MOUTH.x, z: AMBRY_MOUTH.z, r: 110, themes: ['stair'] },
  // Verrum on its seven hills, the Sallows' Perch, the tar-boilers' Landing, the free cutters' Row, Cullet's glass, Kleft in its cliff
  { x: VERRUM.x, z: VERRUM.z, r: 190, themes: ['verrum'] },
  { x: PERCH.x, z: PERCH.z, r: 90, themes: ['perch'] },
  { x: LANDING_FLAT.x, z: LANDING_FLAT.z, r: 70, themes: ['landing'] },
  { x: ROW_FLAT.x, z: ROW_FLAT.z, r: 75, themes: ['longrow'] },
  { x: CULLET.x, z: CULLET.z, r: 80, themes: ['cullet'] },
  { x: KLEFT.x, z: KLEFT.z, r: 90, themes: ['kleft'] },
  // The seven isles, each the whole island over
  { x: LAZARET.x, z: LAZARET.z, r: 150, themes: ['lazaret'] },
  { x: MB.x + OVER.u, z: MB.z + OVER.v, r: 100, themes: ['overmuch'] },
  { x: MB.x - 232, z: MB.z + 10, r: 118, themes: ['oldmoney'] },
  { x: MB.x, z: MB.z + 20, r: 150, themes: ['better'] },
  { x: MURRA.x, z: MURRA.z, r: 230, themes: ['murra'] },
  { x: BELL_ROCKS.x, z: BELL_ROCKS.z, r: 130, themes: ['bellrocks'] },
  { x: SALT_HOLM.x, z: SALT_HOLM.z, r: 190, themes: ['saltholm'] },
  { x: CORRIE.x, z: CORRIE.z, r: 210, themes: ['corrie'] },
  { x: BROTHER.x, z: BROTHER.z, r: 150, themes: ['brother'] },
  { x: TOR_AMA.x, z: TOR_AMA.z, r: 210, themes: ['torama'] },
];

/** After dark, each land its own night (the Counties' two take turns). */
export const NIGHT_MUSIC: Record<MusicLand, ThemeId[]> = {
  counties: ['night', 'rainfall'],
  morrow: ['warmnight'],
  serra: ['serranight'],
};

/** Out of sight of land, and aboard Gammer. */
export const SEA_MUSIC: ThemeId[] = ['opensea', 'crossing'];
export const GAMMER_MUSIC: ThemeId[] = ['gammer'];
