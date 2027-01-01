import type { DialogueTree, GameApi } from '../../game/api';
import type { ItemDef } from '../items';
import type { NpcDef } from '../npcs';
import type { QuestSpawn, WorldThing } from '../places_regional';
import type { QuestDef } from '../quests';
import type { ShopDef } from '../shops';

// Side content is written region by region, one module per region (src/data/content/<region>.ts).
// Each module only declares data; the base files (items, npcs, dialogue, quests, places, shops)
// merge every module in. Content modules import types only, so the merge has no import cycles.

export interface Readable {
  title: string;
  body: string | ((g: GameApi) => string);
  effect?: (g: GameApi) => void;
}

/** A job pinned to a notice board. Taking it starts the quest at `stage`. */
export interface Posting {
  quest: string;
  stage: string;
  /** Short heading shown in the list, as written on the paper. */
  title: string;
  /** The notice in full, in the voice of whoever pinned it up. */
  text: string;
  when?: (g: GameApi) => boolean;
}

export interface Board {
  /** The land it's in (world/land.ts); none given, the Counties. */
  land?: import('../../world/land').LandId;
  id: string;
  name: string;
  x: number;
  z: number;
  y?: number;
  /** Attach to an existing authored interactable of this kind instead of adding a new one. */
  interactable?: string;
  /** Notices that aren't jobs: shown above the list. */
  header?: (g: GameApi) => string;
  postings: Posting[];
}

/** Something that stands in the world only while a chapter needs it (game/SetPieces.ts builds it). */
export interface SetPiece {
  id: string;
  kind: 'wagon' | 'barrels' | 'campfire' | 'bedroll' | 'tent' | 'rope' | 'goose'
    /** A looking glass on its stand, with a stool and a little table of combs and pots (data/content/lookingGlass.ts). */
    | 'glass'
    /** `off`: a part of a town that's gone (its name in `tint`; world/filmSets.ts). Stair's chapel tower, while it's up. */
    /** The Big Water at Hollin Ford (Act X, actTen*.ts; world/bigWater.ts): the flood, as high as `level` says; the river with its water stopped; people with
     *  lanterns coming along `pts`, `n` of them; the spoil across the river; a wall of sacks; the stone by the bell. */
    | 'off' | 'chapeltower' | 'bigwater' | 'lowriver' | 'lanterns' | 'slipdam' | 'sacks' | 'namestone'
    /** Old Man Hargrove's (data/content/hargrove.ts): a painted sign on a post (words, a crossed-out fish; small for a stake by a
     *  puddle; fallen, lying in the reeds), his lean-to with its maps, a landing on posts, a duck on the water, a puddle. */
    | 'sign' | 'hut' | 'jetty' | 'duck' | 'puddle'
    /** A town on fire (Act VII at Stair, data/content/actSeven.ts): a fire on the ground with its smoke going up, `len`
     *  blocks across; a heap of fallen stone and burnt timber; a roof beam down across a doorway, burning at one end. */
    | 'blaze' | 'rubble' | 'beam'
    /** (A chain with `small` is a further length joined on, with no ring.) */
    /** One of the Long Quiet's ribs fallen across a hall's floor, on the shell it broke out of (Act VII, actSevenB.ts). */
    | 'rib'
    /** The Old Mother lying on the Hill, and one of the wardens' chains run over her from a ring in the rock (Act VII,
     *  actSevenD.ts): the chain goes `len` forward and `rise` up. */
    | 'mother' | 'mothersleep' | 'redstake' | 'littlewillow' | 'willowcoffin' | 'tallystick' | 'oldshoes' | 'isleflags' | 'blanketline' | 'sheep' | 'ewe' | 'cairn' | 'saltman' | 'saltflood' | 'bigram' | 'fistpearl' | 'president' | 'chain'
    /** Steam off a hot pool `len` across; and the lines of light in the hull under the carved oak, lit by Ammet's hand
     *  (Act VII, actSevenF.ts). */
    | 'steam' | 'shiplight'
    /** One of the Old Mother's hatchlings, asleep, the size of a calf (Act VII, actSevenH.ts). */
    | 'pup'
    /** The divers' windlass on the Lift at Pitch Landing, its rope away down the hole; and the length of the Corvo's pipe that
     *  comes up on it, black with tar but for the end somebody's wiped (`small`: not wiped yet) (Act VIII, actEight.ts). */
    | 'windlass' | 'castpipe'
    /** A small table with papers, a pen and a branch of candles on it (Act VIII, actEightC.ts). */
    /** Act IX (actNine*.ts): bricks left to warm against the Old Mother and the barrow they go in; the heart of the Long Quiet,
     *  in its cradle; a winch on the lip of the Drop, chained; and a cutting off the Moot Oak, in leaf. */
    /** The soup table in Cellar Row: a trestle, a copper pot, bowls and a bench each side; an iron collar on the Corvo's
     *  pipe with its short bar; and Joan's plumb line hung on a bolt (Act VIII, actEightF.ts and actEightG.ts). */
    | 'soup' | 'collar' | 'plumb' | 'hotbrick' | 'barrow' | 'shipheart' | 'lipwinch' | 'cutting'
    | 'desk'
    /** The Far Folk's warm glass clamped round the Corvo pipe in the crypt, both the drop and the run in from the east wall; and
     *  an old oak bench with leaves coming out of it (Act VIII, actEightD.ts). */
    | 'warmglass' | 'leafbench';
  x: number;
  z: number;
  /** Floor height; otherwise the ground under (x, z). */
  y?: number;
  ry?: number;
  /** A sign's painted lines, a crossed-out fish under them, small (a stake), or fallen flat; a small puddle. */
  words?: string[];
  /** ...or what they are for this player. */
  wordsOf?: (g: GameApi) => string[];
  /** The flood's height (bigwater), the road they come along and how many of them (lanterns). */
  level?: (g: GameApi) => number;
  pts?: [number, number][];
  n?: number;
  fish?: boolean;
  small?: boolean;
  fallen?: boolean;
  /** A rope's length, hanging down from y. */
  len?: number;
  /** How far a chain climbs over its length. */
  rise?: number;
  /** A colour: the wagon's paint, the blanket, the tent's canvas. */
  tint?: string;
  when: (g: GameApi) => boolean;
}

/** One beat of a staged scene (game/Scenes.ts): who, where they go, what they do and say there. */
export interface SceneBeat {
  /** An NPC's id, 'comp' for whoever travels with you, or 'you'. */
  who: string;
  /** Walk here first. */
  to?: [number, number];
  /** Turn to a point, to 'you', or to another NPC by id. */
  face?: [number, number] | string;
  anim?: import('../../entities/humanoid').AnimState;
  say?: string | ((g: GameApi) => string);
  /** How long the beat holds after the line (otherwise from the line's length). */
  wait?: number;
  effect?: (g: GameApi) => void;
  /** Hold here until this is true (a fight won, a thing picked up). */
  until?: (g: GameApi) => boolean;
  /** How it's framed, in a scene with `shots` (otherwise over the shoulder of whoever it's said to), and who it's said to. */
  shot?: import('../../game/SceneCam').Shot;
  with?: string;
}

/** The sky a chapter wants while it's on and you're there: its hour, and how hard it's raining (0 to 1). Yours alone, as a story is. */
export interface StorySky { at: [number, number]; r: number; when: (g: GameApi) => boolean; hour?: number; rain?: number; name?: string }

/** A staged scene: played in the world, once a character, when `when` holds and you're within `r` of `at`. */
export interface SceneDef {
  id: string;
  land?: import('../../world/land').LandId;
  at: [number, number];
  r?: number;
  when: (g: GameApi) => boolean;
  beats: SceneBeat[];
  /** The camera goes to whoever's speaking, with the lines along the bottom (game/SceneCam.ts); walk off and it's yours again. */
  shots?: boolean;
  /** Leave the actors where the last beat put them, rather than sending them back to their day. */
  stay?: boolean;
  done?: (g: GameApi) => void;
}

export interface RegionContent {
  id: string;
  items?: ItemDef[];
  npcs?: NpcDef[];
  dialogue?: Record<string, DialogueTree>;
  quests?: Record<string, QuestDef>;
  readables?: Record<string, Readable>;
  things?: WorldThing[];
  spawns?: QuestSpawn[];
  shops?: Record<string, ShopDef>;
  boards?: Board[];
  /** Story set pieces. */
  pieces?: SetPiece[];
  /** Staged scenes (game/Scenes.ts). */
  scenes?: SceneDef[];
  /** The sky over a chapter (see StorySky). */
  skies?: StorySky[];
  /** Additions to existing people's conversations (new options, new opening lines). */
  hooks?: (D: Record<string, DialogueTree>) => void;
}
