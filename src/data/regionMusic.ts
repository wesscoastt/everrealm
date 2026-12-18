import type { MusicLand, ThemeId } from '../systems/music/Score';
import type { RegionId } from '../world/terrain';
import { CALLIS, COLD_HARBOUR, NORTHGATE_TOWN, SALTPENNY, TOWNS, WHITLOW } from '../world/morrow';
import { AMBRY, AMBRY_MOUTH, STAIR } from '../world/serra';
import { OSTRA } from '../world/ostra';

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
  shingle: 'shingle', sallow: 'sallow', hill: 'hill', shelves: 'shelves', cane: 'cane', pitch: 'pitch', burnt: 'burnt',
};

/**
 * A region's other pieces, played in turn with its own theme, eight minutes each on the realm clock. No piece is shared
 * between two regions, so walking from one into the next always changes the music; regions with none play their own
 * theme's three tunes in turn.
 */
export const REGION_PIECE: Partial<Record<RegionId, ThemeId[]>> = {
  greenwake: ['meadow'], crownroad: ['heartland', 'muster'], brambledeep: ['wildwood'], inkholm: ['grove'], saltwind: ['shanty'],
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
