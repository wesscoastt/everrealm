import * as THREE from 'three';
import { wearing } from '../data/costumes';
import { capeTexture } from './capes';
import type { EmoteAnim } from '../data/emotes';
import { EMOTE_FISTS, EMOTE_POSES, beatNow, type PoseParts } from './emotePoses';
import type { Voice as InstrumentVoice } from '../data/tunes';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { handMeshes } from './hands';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { shade as voxShade, Vox } from './vox';
import { moment, readSwing, readyOf, styleOf, type Moment } from './swings';

// ---------------------------------------------------------------------------------------------
// A torch's fire, in cubes half the world's pixel: three tongues of flame one inside another (deep
// orange, amber, a white-yellow heart), each a teardrop that licks up and leans on its own beat,
// sparks that climb off the top and go out, and a soft glow round it all. Unlit, so it shows at
// night. Built once and shared by every torch.
const FS = 1 / 32;
const RV = new THREE.Vector3(), RA = new THREE.Vector3(), RB = new THREE.Vector3(), RC = new THREE.Vector3(), RQ = new THREE.Quaternion(), RQ2 = new THREE.Quaternion(), RQ3 = new THREE.Quaternion(), RE = new THREE.Euler(), RD = new THREE.Vector3(), RB2 = new THREE.Vector3(), RC2 = new THREE.Vector3();
/** Held across you in both hands to block with, and what counts as a shield. */
const LONG_ARMS = new Set(['greatsword', 'greataxe', 'hammer', 'spear', 'staff', 'cleaver', 'halberd', 'scythe']), SHIELDS = new Set(['heater', 'kite', 'tower', 'round', 'buckler']);
/** How long a bash out of the guard takes, start to drawn back (Humanoid.bashLeft). */
export const BASH_POSE = 0.34;
let flameKit: { layers: THREE.BufferGeometry[]; spark: THREE.BufferGeometry; glow: THREE.Texture } | null = null;
const FLAME_MAT = new THREE.MeshBasicMaterial({ vertexColors: true });
function flameParts() {
  if (flameKit) return flameKit;
  // A teardrop r wide at its belly, h tall, its tip pulled to a point; ragged at the edge
  // Hot at the root and cooling to the tip: white-yellow, amber, orange, red at the very top
  const heat = (t: number, n: number) => (t < 0.22 ? voxShade('#fff4c8', 0.96 + n * 0.06) : t < 0.5 ? voxShade('#ffc038', 0.94 + n * 0.1) : t < 0.8 ? voxShade('#ff7a1a', 0.92 + n * 0.12) : voxShade('#d83a14', 0.9 + n * 0.14));
  const drop = (r: number, h: number) => new Vox(FS, true).fill([-r, 0, -r], [r, h, r], (x, y, z) => {
    const t = y / h, w = r * Math.sin(Math.PI * Math.min(1, 0.25 + t * 0.95)) * (1 - t * 0.35);
    return x * x + z * z <= w * w;
  }, (_x, y, _z, n) => heat(y / h + n * 0.08, n)).mesh().geometry;
  // The body of the fire, and two tongues that lick up beside it
  const layers = [drop(0.1, 0.3), drop(0.065, 0.21), drop(0.06, 0.18)];
  const spark = new THREE.BoxGeometry(FS, FS, FS);
  // The glow: a soft round warm light, brightest in the middle
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const x = c.getContext('2d')!, gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,200,110,0.55)'); gr.addColorStop(0.4, 'rgba(255,140,50,0.22)'); gr.addColorStop(1, 'rgba(255,100,30,0)');
  x.fillStyle = gr; x.fillRect(0, 0, 64, 64);
  const glow = new THREE.CanvasTexture(c); glow.colorSpace = THREE.SRGBColorSpace;
  return (flameKit = { layers, spark, glow });
}
/** Where each part of the fire stands on the torch head: the body in the middle, the tongues off to two sides. */
const TONGUES: [number, number][] = [[0, 0], [0.045, 0.02], [-0.035, -0.035]];
const SPARK_MATS = ['#ffd070', '#ff9a30', '#ffe8a0'].map((c) => new THREE.MeshBasicMaterial({ color: c }));
const BRAND_MATS = { wood: new THREE.MeshLambertMaterial({ color: '#5a3a22' }), wrap: new THREE.MeshLambertMaterial({ color: '#2a2018' }), cord: new THREE.MeshLambertMaterial({ color: '#7a5a32' }), char: new THREE.MeshBasicMaterial({ color: '#c84a14' }) };
/**
 * The torch, standing on its own: the same pitch-wrapped brand and three-tongued fire a traveller carries
 * (setTorch), still, its foot at the origin; for the torches set about a place (world/props.ts mcTorch).
 */
export function brandTorch(): THREE.Group {
  const g = new THREE.Group();
  const at = (geo: THREE.BufferGeometry, m: THREE.Material, y: number) => { const o = new THREE.Mesh(geo, m); o.position.y = y; g.add(o); return o; };
  at(new THREE.BoxGeometry(0.06, 0.62, 0.06), BRAND_MATS.wood, 0.31);
  at(new THREE.BoxGeometry(0.1, 0.14, 0.1), BRAND_MATS.wrap, 0.63);
  for (const y of [0.58, 0.66]) at(new THREE.BoxGeometry(0.115, 0.022, 0.115), BRAND_MATS.cord, y);
  at(new THREE.BoxGeometry(0.11, 0.03, 0.11), BRAND_MATS.char, 0.71);
  flameParts().layers.forEach((geo, i) => { const m = new THREE.Mesh(geo, FLAME_MAT); m.position.set(TONGUES[i][0], 0.71, TONGUES[i][1]); g.add(m); });
  return g;
}


/**
 * Everyone's overall scale. A figure at height 1 stands about 1.85 blocks to the top of the hair,
 * under the lintel of a two-high door (the player's collider is 1.8 blocks).
 */
export const FIGURE = 0.82;

export interface Appearance {
  /** Jewellery worn (data/jewellery.ts jewelsWorn): each "shape,metal,stone", or "metal,stone" for the rings on the right and left hands. */
  jewels?: { neck?: string; ear?: string; r?: string; l?: string };
  skin: string;
  hair: string;
  /** Bright roots (hair style 13): the colour of the top, over the rest of the hair. */
  hairRoots?: string;
  hairStyle: number; // 0 short, 1 long, 2 topknot, 3 shaved, 4 braids ... 14 long curls to the waist, 15 curls to the shoulders
  /** Bare bone: a skull's sockets and teeth on the face, ribs over a dark chest (a Gravecaller's raised dead). */
  bones?: boolean;
  eyes: string;
  tunic: string;
  trim: string;
  trousers: string;
  boots: string;
  cape?: string | null;
  /** A design worked on the cloak in the trim colour (data/capes.ts), collected into the wardrobe. */
  capeDesign?: string | null;
  beard?: boolean;
  apron?: boolean;
  hat?: 'none' | 'hood' | 'cap' | 'kerchief' | 'wide' | 'straw' | 'beret' | 'circlet' | 'coif' | 'band'
    /** Festival hats (data/seasons.ts), unlocked into the wardrobe. */
    | 'fool' | 'garland' | 'antlers' | 'sheaf' | 'turnip' | 'feathered' | 'bobble' | 'pumpkin' | 'horned'
    /** Costume headwear (data/costumes.ts): the witch's hat, the skull, the scarecrow's sack, the ghost's sheet, the crow mask. */
    | 'witch' | 'skull' | 'sack' | 'sheet' | 'crow'
    /** The corsair's (data/costumes.ts): three sides of the brim turned up, a plume over one. */
    | 'tricorn'
    /** The store's outfits (data/costumes.ts): a star-reader's tall hat, an archer's cowl and scarf, a
     *  gravecaller's skull and bone crown, a sabre cat's pelt worn as a hood. */
    | 'magus' | 'cowl' | 'gravecrown' | 'sabrehood'
    /** Everyday dark dress: a tall hat with a narrow brim, and a little hat pinned with a veil over the eyes. */
    | 'tophat' | 'veil'
    /** The jumping puzzles' (data/content/jumpPuzzles.ts): a fox-spirit's mask, and a selkie's sealskin hood. */
    | 'foxmask' | 'sealhood'
    /** A pilgrim's hat: a wide brim, a tall crown, a buckled band, a feather and a fish-hook (Fisherman Dave's Magical Pilgrim Hat). */
    | 'pilgrim'
    /** A flat cap with a short peak (Fisherman Dave's own), and a cattleman's hat with the brim curled up at the sides. */
    | 'flatcap' | 'cowboy'
    /** The Frostfair's (data/costumes.ts): Father Christmas's cap, a toy soldier's bearskin, a whole snowman's head. */
    | 'santa' | 'bearskin' | 'snowhead'
    /** New Year's (game/NewYear.ts): a crown out of coloured paper, a size too big. */
    | 'papercrown' | 'quarrel'
    /** The clown's at Verrum's Arena (data/content/theHare.ts): a hare's whole head in patched fur, one ear bent. */
    | 'harehead';
  hatColor?: string;
  /** A black patch over the left eye, on a band. */
  patch?: boolean;
  /** Square-framed spectacles, in this colour. */
  glasses?: string | null;
  /** A broad grin in place of the resting mouth. */
  smile?: boolean;
  /** Braces: two straps down the front and back with a band across, in this colour. */
  braces?: string | null;
  /** Streaks through long hair, in these colours, taken in turn. */
  hairStreaks?: string[];
  /** A ghost: see-through, glowing this colour, drifting on wisps where the legs were, motes coming off her. */
  ghost?: string | null;
  /** A costume worn over all of it (data/costumes.ts), or none. */
  costume?: string | null;
  /** The pack on their back (data/items.ts pack looks), as everyone sees it: 0 none. */
  pack?: number;
  /** The pet at their heels (data/pets.ts), or none. Not drawn on the figure: game/Game.ts and net/Online.ts walk it beside them. */
  pet?: string | null;
  /** The pet's name, what it wears and whether it's low in spirits (data/petCare.ts), so others see it as you do. */
  petDress?: { name?: string; collar?: string; neck?: string; head?: string; back?: string; neckCol?: string; headCol?: string; backCol?: string; low?: boolean } | null;
  /** Body shape: the broader-shouldered frame, or the narrower one with a fuller chest and hips. */
  frame?: 'm' | 'f';
  /** The race (data/races.ts): an elf is taller and longer in the leg, long-eared, high in the cheek, with eyes that
   *  catch the light. None is human. */
  race?: 'human' | 'elf';
  /** An elf's ship-marks: fine lines at the temples, in this colour, or none. */
  marks?: string | null;
  /** 0 none, 1 full beard, 2 stubble, 3 moustache, 4 goatee, 5 chinstrap, 6 long beard, 7 mutton chops, 8 forked beard. Old saves use `beard`. */
  facial?: number;
  /** 0 plain, 1 heavy, 2 arched, 3 thin; and for people in stories, 4 none, 5 a false pair, 6 one of a false pair, 7 drawn on too high. */
  brows?: number;
  /** The brows' own colour (dark brows under bright dyed hair); by default the hair's, a shade darker. */
  browColor?: string;
  /** 0 almond, 1 round, 2 narrow, 3 hooded. */
  eyeShape?: number;
  /** Colour on the lips, or none (the skin's own). */
  lips?: string | null;
  /** A dark line round the eyes, winged at the corner. */
  kohl?: boolean;
  /** A high collar standing up behind the head, in this colour (everyday dress; a costume can have its own). */
  collar?: string | null;
  /** A band close round the neck with a drop at the front, in this colour. */
  choker?: string | null;
  freckles?: boolean;
  scar?: boolean;
  /** A black eye: the one (1), or the pair (2). */
  bruise?: 1 | 2;
  /** Face paint colour (a band across the eyes), or none. */
  paint?: string | null;
  /** Earring metal, or none. */
  earring?: string | null;
  /** 0 tunic, 1 doublet, 2 robe, 3 vest over a shirt, 4 gambeson, 5 gown, 6 jerkin, 7 long coat. */
  top?: number;
  /** The second cloth: sleeves, the shirt under a vest, a gown's bodice. */
  shirt?: string;
  /** Sleeves of their own colour, whatever the cut (Fisherman Dave's green under his smock); puffed at the shoulder; short to the elbow. */
  sleeves?: string;
  /** The right sleeve's colour, when it's only got the one (Keren Nankivell's knit-frock: the shirt shows on the other arm). */
  oddSleeve?: string;
  puff?: boolean;
  shortSleeves?: boolean;
  /** A gown's corset, laced up the front in the shirt's colour, the shirt showing above it (Becky White's). */
  bodice?: string;
  /** A gown open down the front over a skirt of this colour, the edges trimmed. */
  underskirt?: string;
  /** A shirt laced open at the neck, the chest showing (Walter White's). */
  openNeck?: boolean;
  /** 0 trousers, 1 breeches and hose, 2 kilt, 3 wide trousers, 4 a short skirt over bare legs or hose. */
  legs?: number;
  hose?: string;
  /** Fishnet stockings in this colour over the bare legs (a short skirt's, or the hose under breeches and kilts). */
  fishnet?: string | null;
  /** 0 boots, 1 tall boots, 2 shoes. */
  shoes?: number;
  gloves?: string | null;
  belt?: string;
  build?: number; // 0.9 slim .. 1.15 broad
  height?: number;
  shoulderPads?: string | null;
  lashes?: boolean;
  age?: number; // 0 young .. 1 old (greys brows, adds lines)
  // Armour worn over the clothes (data/armour.ts). Each slot's piece sets its own, so a breastplate
  // from one set and greaves from another sit together.
  /** On the body: a breastplate, scales, a riveted brigandine, a leather cuirass, or mail. */
  chestArmour?: { style: 'plate' | 'scale' | 'brigandine' | 'cuirass' | 'mail'; color: string; trim?: string };
  /** On the shoulders: rounded or layered plate, plate with spikes, fur, leather, or a cloth mantle. */
  shoulders?: { style: 'round' | 'layered' | 'spiked' | 'fur' | 'leather' | 'mantle' | TrophyShoulder; color: string; trim?: string; glow?: string };
  /** A tabard over it all, front and back, with an emblem on the chest. */
  tabard?: { color: string; trim: string; emblem?: string };
  /** On the forearms: plate with a cop at the elbow, or laced leather. */
  bracers?: { style: 'plate' | 'leather'; color: string; trim?: string };
  /** On the legs: plate (cuisses, knee cops, greaves), leather guards, or plates hanging from the hips. */
  legArmour?: { style: 'plate' | 'leather' | 'tassets'; color: string; trim?: string };
  /** Plate over the boots. */
  sabatons?: { color: string };
  /** A helm, which covers the hair (and any hat): nasal, kettle, sallet, barbute, great helm or horned. */
  helm?: { style: 'nasal' | 'kettle' | 'sallet' | 'barbute' | 'great' | 'horned' | TrophyHelm; color: string; trim?: string; plume?: string; glow?: string };
  /** A costume's own pieces (data/costumes.ts), which the everyday wardrobe doesn't have. */
  gear?: {
    /** A colour that glows: runes down the chest and round the hem, and eyes behind a mask or a visor. */
    glow?: string;
    /** Torn strips round the hem and along the bottom of the cloak. */
    tatters?: string;
    /** A tall collar standing up round the back of the neck. */
    collar?: string;
    /** A strap from the shoulder across to the hip, with its loops. */
    bandolier?: string;
    /** Carried on the back or at the belt: a full quiver, a chained book, a lantern. */
    back?: 'quiver' | 'tome' | 'lantern';
    /** Over the shoulders: a skull on each, or a ruff of crow feathers. */
    pauldron?: 'skulls' | 'feathers';
  };
}

/** The trophy sets' own shoulders and helms (data/trophies.ts): each made from what it was cut from. */
export type TrophyShoulder = 'shell' | 'crystal' | 'coil' | 'regal' | 'stair' | 'pelt' | 'strongbox' | 'crabclaw' | 'streetlamp' | 'ribwing' | 'rootknot';
export type TrophyHelm = 'carapace' | 'shardcrown' | 'clockwork' | 'kingly' | 'stepped' | 'wolfpelt' | 'vaultdoor' | 'bellhelm' | 'reevehat' | 'dragonface' | 'rootcrown';
const TROPHY_SHOULDERS = new Set<string>(['shell', 'crystal', 'coil', 'regal', 'stair', 'pelt', 'strongbox', 'crabclaw', 'streetlamp', 'ribwing', 'rootknot']);

export type HeldItem = 'none' | 'sword' | 'bronzeSword' | 'pickaxe' | 'hatchet' | 'rod' | 'forbiddenRod' | 'hammer' | 'tongs' | 'cards' | 'broom' | 'hat' | 'quill' | 'baby' | 'pole' | 'span' | 'book' | 'club';
/** Either fishing rod: the plain one, or the Forbidden Rod (data/content/hargrove.ts). */
export const isRod = (k: string | null | undefined) => k === 'rod' || k === 'forbiddenRod';

/** Length of a dodge roll in seconds (the player's movement uses the same figure). */
export const ROLL_TIME = 0.55;
/** Roll keyframes: `at` is the fraction of the roll; `lift` is the pivot's height above the feet. */
interface RollPose { at: number; leg: number; shin: number; split: number; curl: number; nod: number; arm: number; wide: number; fore: number; lift: number }
const ROLL_KEYS: RollPose[] = [
  { at: 0, leg: 0, shin: 0, split: 0, curl: 0, nod: 0, arm: 0, wide: 0.08, fore: -0.15, lift: 1.0 },
  // dive: lean in, push off the back foot, arms reaching
  { at: 0.14, leg: -0.7, shin: 0.5, split: 0.9, curl: 0.55, nod: 0.25, arm: -2.0, wide: 0.15, fore: -0.1, lift: 0.86 },
  // tucked ball
  { at: 0.3, leg: -2.2, shin: 2.4, split: 0, curl: 1.0, nod: 0.6, arm: -0.9, wide: -0.25, fore: -1.5, lift: 0.7 },
  { at: 0.68, leg: -2.2, shin: 2.4, split: 0, curl: 1.0, nod: 0.6, arm: -0.9, wide: -0.25, fore: -1.5, lift: 0.7 },
  // coming up into a crouch, arms out for balance
  { at: 0.86, leg: -1.1, shin: 1.7, split: 0.2, curl: 0.5, nod: 0.1, arm: -0.6, wide: 0.45, fore: -0.4, lift: 0.8 },
  { at: 1, leg: 0, shin: 0, split: 0, curl: 0.1, nod: 0, arm: 0, wide: 0.08, fore: -0.15, lift: 1.0 },
];

export type AnimState = 'sneak' | 'guard' | 'idle' | 'ride' | 'walk' | 'run' | 'swim' | 'tread' | 'attack' | 'shoot' | 'cleave' | 'mine' | 'chop' | 'fishCast' | 'fishWait' | 'hit' | 'dead' | 'roll' | 'talk' | 'hammer' | 'bellows' | 'jump' | 'heal' | 'cook' | 'perform' | 'seated' | 'cast' | 'stomp' | 'dash' | 'throw' | 'yank' | 'whistle' | 'crouch' | 'gather' | 'dig' | 'sweep' | 'open' | 'water' | 'read' | 'cards' | 'petting' | 'helm' | 'tiller' | 'golf' | HoopAnim | EmoteAnim;
/** On the court at Much Better (game/Hoops.ts). 'climb': up a ladder. */
export type HoopAnim = 'dribble' | 'hoopShot' | 'hoopDunk' | 'hoopGuard' | 'hoopReach' | 'hoopPass' | 'hoopUp' | 'hoopFall' | 'climb';

const geoCache = new Map<string, THREE.BufferGeometry>();
function rbox(w: number, h: number, d: number, r = 0.04): THREE.BufferGeometry {
  const key = `${w.toFixed(3)}:${h.toFixed(3)}:${d.toFixed(3)}:${r}`;
  let g = geoCache.get(key);
  if (!g) {
    g = new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2 - 0.001, h / 2 - 0.001, d / 2 - 0.001));
    geoCache.set(key, g);
  }
  return g;
}

/** Hair: one vertex-coloured mesh per head (buildHair). */
/** The hands, a little larger than life as the heads are; what closes both of them, what brings the free one to the weapon, and what's done with the palms. */
const HAND_SIZE = 1.12;
const FISTS = new Set<AnimState>(['ride', 'helm', 'tiller', 'mine', 'chop', 'hammer', 'fishCast', 'bellows', 'cheer', 'stomp', 'dig', 'sweep', 'shoot', 'golf', ...EMOTE_FISTS]);
const TWO_HANDS = new Set<AnimState>(['attack', 'cleave', 'fishWait', 'guard']);
const PALMS_OUT = new Set<AnimState>(['cast', 'heal']);
const HAIR_MAT = new THREE.MeshLambertMaterial({ vertexColors: true });
const matCache = new Map<string, THREE.MeshLambertMaterial>();
function lam(color: string): THREE.MeshLambertMaterial {
  let m = matCache.get(color);
  if (!m) { m = new THREE.MeshLambertMaterial({ color }); matCache.set(color, m); }
  return m;
}
/** Fishnet: a diamond lattice with the skin showing through its holes (shared by colour). */
const netCache = new Map<string, THREE.MeshLambertMaterial>();
let netTex: THREE.CanvasTexture | null = null;
function fishnet(color: string): THREE.MeshLambertMaterial {
  let m = netCache.get(color);
  if (m) return m;
  if (!netTex) {
    const cv = document.createElement('canvas');
    cv.width = cv.height = 32;
    const c = cv.getContext('2d')!;
    c.strokeStyle = '#fff';
    c.lineWidth = 3;
    for (const o of [-32, 0, 32]) {
      c.beginPath(); c.moveTo(o, 0); c.lineTo(o + 32, 32); c.stroke();
      c.beginPath(); c.moveTo(o + 32, 0); c.lineTo(o, 32); c.stroke();
    }
    netTex = new THREE.CanvasTexture(cv);
    netTex.wrapS = netTex.wrapT = THREE.RepeatWrapping;
    netTex.repeat.set(3, 5);
    netTex.colorSpace = THREE.SRGBColorSpace;
  }
  m = new THREE.MeshLambertMaterial({ color, map: netTex, alphaTest: 0.45, transparent: false });
  netCache.set(color, m);
  return m;
}
/** Worked metal: a little shine, so a blade catches the light as it turns (shared like lam()'s). */
const steelCache = new Map<string, THREE.MeshPhongMaterial>();
export function steel(color: string, shine = 70): THREE.MeshPhongMaterial {
  const key = color + '@' + shine;
  let m = steelCache.get(key);
  if (!m) { m = new THREE.MeshPhongMaterial({ color, shininess: shine, specular: new THREE.Color('#9a9a9a') }); steelCache.set(key, m); }
  return m;
}
/**
 * A blade's shape, extruded: `half` gives its half-width at each point along it (0 at the shoulders, 1 at
 * the point's root), `point` how far the point runs past that. Lies along +y from 0, the edge along +z
 * (and -z, it's two-edged), `thick` through x, with bevelled edges that take the light.
 */
const bladeCache = new Map<string, THREE.BufferGeometry>();
export function bladeGeometry(len: number, half: (t: number) => number, point: number, thick: number, key: string): THREE.BufferGeometry {
  const k = key + ':' + len.toFixed(3) + ':' + point.toFixed(3) + ':' + thick.toFixed(3);
  let geo = bladeCache.get(k);
  if (geo) return geo;
  const s = new THREE.Shape(), n = 10, bev = Math.min(thick * 0.45, 0.012);
  s.moveTo(-half(0) + bev, 0);
  for (let i = 1; i <= n; i++) { const t = i / n; s.lineTo(-half(t) + bev, t * len); }
  s.lineTo(0, len + point);
  for (let i = n; i >= 0; i--) { const t = i / n; s.lineTo(half(t) - bev, t * len); }
  s.closePath();
  geo = new THREE.ExtrudeGeometry(s, { depth: thick - bev * 2, bevelEnabled: true, bevelThickness: bev, bevelSize: bev * 0.9, bevelSegments: 2, curveSegments: 4 });
  geo.translate(0, 0, -(thick - bev * 2) / 2);
  geo.rotateY(Math.PI / 2);
  geo.computeVertexNormals();
  bladeCache.set(k, geo);
  return geo;
}
/** Any flat outline ([edge-ward z, up y] points), extruded `thick` through x and bevelled: a sabre's curve, a cleaver's slab, an axe's bit. */
export function outlineGeometry(pts: [number, number][], thick: number, key: string): THREE.BufferGeometry {
  const k = 'o:' + key + ':' + thick.toFixed(3);
  let geo = bladeCache.get(k);
  if (geo) return geo;
  const bev = Math.min(thick * 0.45, 0.012), s = new THREE.Shape();
  pts.forEach(([z, y], i) => (i ? s.lineTo(-z, y) : s.moveTo(-z, y)));
  s.closePath();
  geo = new THREE.ExtrudeGeometry(s, { depth: thick - bev * 2, bevelEnabled: true, bevelThickness: bev, bevelSize: bev * 0.85, bevelSegments: 2, curveSegments: 4 });
  geo.translate(0, 0, -(thick - bev * 2) / 2);
  geo.rotateY(Math.PI / 2);
  geo.computeVertexNormals();
  bladeCache.set(k, geo);
  return geo;
}
type Part = (p: THREE.Object3D, g: THREE.BufferGeometry, c: string | THREE.Material, x: number, y: number, z: number) => THREE.Mesh;
const TROPHY_HELMS = new Set<string>(['carapace', 'shardcrown', 'clockwork', 'kingly', 'stepped', 'wolfpelt', 'vaultdoor', 'bellhelm', 'reevehat', 'dragonface', 'rootcrown']);
/** A colour that gives its own light (a costume's runes and eyes), shared like lam()'s. */
function glowMat(color: string, k = 1.3): THREE.MeshLambertMaterial {
  const key = color + '*' + k;
  let m = matCache.get(key);
  if (!m) { m = new THREE.MeshLambertMaterial({ color, emissive: new THREE.Color(color), emissiveIntensity: k }); matCache.set(key, m); }
  return m;
}

function shade(hex: string, f: number): string {
  const c = new THREE.Color(hex);
  c.multiplyScalar(f);
  return '#' + c.getHexString();
}

/**
 * The face, painted on a 64-pixel square over the front of the head (the nose and any beard are
 * built on top in 3D). Rows: brows 18-22, eyes 24-31, nose shadow 39-41, mouth 46-49.
 */
/** Faces already painted, by what shows on them: everyone who looks the same shares one (owner 2026-11-06: faces
 *  went black after a long session in a busy town, every passer-by having painted a canvas of their own until the
 *  browser had no more to give). */
const FACES = new Map<string, THREE.CanvasTexture>();
function faceTexture(a: Appearance): THREE.CanvasTexture {
  const key = [a.skin, a.hair, a.eyes, a.frame, a.age ?? 0, a.brows ?? 0, a.browColor ?? '', a.eyeShape ?? 0, a.paint ?? '', a.kohl ? 1 : 0, a.lashes ? 1 : 0, a.lips ?? '', a.freckles ? 1 : 0, a.scar ? 1 : 0, a.patch ? 1 : 0, facialOf(a), a.glasses ?? '', a.smile ? 1 : 0, a.race ?? '', a.marks ?? '', a.bruise ?? 0].join('|');
  const had = FACES.get(key);
  if (had) return had;
  const t = paintFace(a);
  FACES.set(key, t);
  return t;
}
/** An elf's eyes catch the light: the irises alone, for the face's emissive map, so they show in the dark. */
const GLOWS = new Map<string, THREE.CanvasTexture>();
function eyeGlowTexture(a: Appearance): THREE.CanvasTexture {
  const es = a.eyeShape ?? 0, key = `${a.eyes}|${es}`;
  const had = GLOWS.get(key);
  if (had) return had;
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const x = c.getContext('2d')!;
  x.fillStyle = '#000'; x.fillRect(0, 0, 64, 64);
  const top = es === 1 ? 24 : es === 2 ? 26 : 25, ih = es === 1 ? 7 : es === 2 ? 4 : 6;
  for (const cx of [19, 45]) {
    x.fillStyle = shade(a.eyes, 1.15); x.fillRect(cx - 2, top + 1, 5, ih - 1);
    x.fillStyle = '#000'; x.fillRect(cx - 1, top + 1, 3, es === 2 ? 2 : 3);
    x.fillStyle = '#fff'; x.fillRect(cx + 1, top + 1, 1, 1);
  }
  const t = new THREE.CanvasTexture(c);
  t.magFilter = THREE.NearestFilter;
  t.colorSpace = THREE.SRGBColorSpace;
  GLOWS.set(key, t);
  return t;
}
function paintFace(a: Appearance): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const x = c.getContext('2d')!;
  const px = (col: string, X: number, Y: number, w = 1, h = 1) => { x.fillStyle = col; x.fillRect(X, Y, w, h); };
  const fem = a.frame === 'f', age = a.age ?? 0;
  px(a.skin, 0, 0, 64, 64);
  // Light falls from above: a lit brow, shadowed jaw and temples
  px(shade(a.skin, 1.04), 6, 6, 52, 10);
  px(shade(a.skin, 0.95), 0, 50, 64, 14);
  px(shade(a.skin, 0.93), 0, 0, 4, 64); px(shade(a.skin, 0.93), 60, 0, 4, 64);
  // Cheeks
  x.fillStyle = fem ? 'rgba(214,96,96,0.22)' : 'rgba(200,100,90,0.13)';
  x.fillRect(9, 36, 9, 5); x.fillRect(46, 36, 9, 5);
  const elf = a.race === 'elf';
  if (elf) {
    // High cheekbones: lit along the top, a hollow under them running in toward the mouth
    for (const [cx, d] of [[12, 1], [52, -1]] as const) {
      px(shade(a.skin, 1.07), cx - 4, 32, 9, 2);
      for (let k = 0; k < 6; k++) px(shade(a.skin, 0.88), cx + d * k - (d < 0 ? 1 : 0), 37 + Math.floor(k / 2), 2, 1);
    }
  }
  // Brows, in four shapes
  const brow = a.browColor ?? (age > 0.6 ? '#cfcac0' : shade(a.hair, 0.78));
  switch (a.brows ?? 0) {
    case 1: px(brow, 11, 18, 15, 4); px(brow, 38, 18, 15, 4); px(brow, 24, 20, 2, 2); px(brow, 38, 20, 2, 2); break;
    case 2: px(brow, 12, 21, 3, 2); px(brow, 15, 19, 7, 2); px(brow, 22, 20, 3, 2); px(brow, 39, 20, 3, 2); px(brow, 42, 19, 7, 2); px(brow, 49, 21, 3, 2); break;
    case 3: px(brow, 14, 20, 10, 1); px(brow, 40, 20, 10, 1); break;
    case 4: break; // (none at all: a glassblower's)
    case 7: for (const [l, d] of [[12, 1], [51, -1]] as const) { px(brow, l, 17, 3, 2); px(brow, l + d * 3 - (d < 0 ? 5 : 0), 14, 8, 2); px(brow, l + d * 10, 16, 3, 2); } break; // (drawn on with a cork, and a bit too high)
    case 5: px(brow, 8, 13, 18, 6); px(brow, 6, 17, 4, 4); px(shade(brow, 1.25), 11, 13, 10, 2); px(shade(brow, 0.8), 13, 17, 9, 2); px(brow, 38, 16, 18, 6); px(brow, 54, 20, 4, 4); px(shade(brow, 1.25), 42, 16, 10, 2); px(shade(brow, 0.8), 43, 20, 9, 2); break; // (a false pair, one higher than the other)
    case 6: px(brow, 38, 15, 18, 6); px(brow, 54, 19, 4, 4); px(shade(brow, 1.25), 42, 15, 10, 2); px(shade(brow, 0.8), 43, 19, 9, 2); break; // (half a false pair)
    default: px(brow, 12, 19, 13, 3); px(brow, 39, 19, 13, 3); px(brow, 12, 21, 2, 1); px(brow, 50, 21, 2, 1);
  }
  if (a.paint) { x.fillStyle = a.paint; x.fillRect(5, 23, 54, 11); }
  // Eyes: almond whites, a coloured iris with a dark pupil and a catch of light, a lid line above
  // (in four shapes: almond, round, narrow and hooded; kohl rims them dark and wings the outer corner)
  const es = a.eyeShape ?? 0;
  for (const cx of [19, 45]) {
    const out = cx < 32 ? -1 : 1;
    if (es === 1) { px('#f4efe6', cx - 5, 25, 10, 5); px('#f4efe6', cx - 4, 24, 8, 1); px('#f4efe6', cx - 4, 30, 8, 1); }
    else if (es === 2) { px('#f4efe6', cx - 5, 26, 10, 3); px('#f4efe6', cx - 3, 29, 6, 1); }
    else { px('#f4efe6', cx - 5, 26, 10, 4); px('#f4efe6', cx - 4, 25, 8, 1); px('#f4efe6', cx - 3, 30, 6, 1); }
    const top = es === 1 ? 24 : es === 2 ? 26 : 25, ih = es === 1 ? 7 : es === 2 ? 4 : 6;
    px(a.eyes, cx - 2, top, 5, ih);
    px(shade(a.eyes, 0.6), cx - 2, top, 5, 1);
    px('#120c08', cx - 1, top + 1, 3, es === 2 ? 2 : 3);
    px('#ffffff', cx + 1, top + 1, 1, 1);
    // an elf's eyes: a pale ring round the iris, and a second catch of light low on the other side
    if (elf) { px(shade(a.eyes, 1.35), cx - 2, top + ih - 1, 5, 1); px('#ffffff', cx - 2, top + ih - 2, 1, 1); }
    px(shade(a.skin, 0.55), cx - 5, top - 1, 10, 1); px(shade(a.skin, 0.55), cx - 6, top, 1, 1);
    // hooded: the lid comes down over the top of the eye
    if (es === 3) { px(shade(a.skin, 0.9), cx - 5, 24, 10, 2); px(shade(a.skin, 0.62), cx - 5, 26, 10, 1); }
    px(shade(a.skin, 0.86), cx - 4, es === 1 ? 31 : 31, 8, 1);
    if (a.kohl) { px('#120a0c', cx - 5, top - 1, 10, 1); px('#120a0c', cx - 4, es === 1 ? 30 : es === 2 ? 29 : 30, 8, 1); px('#120a0c', cx + out * 5, top - 1, 1, 2); px('#120a0c', cx + out * 6, top - 2, 1, 1); }
    if (a.lashes) { px('#1a120c', cx - 6, top - 1, 12, 1); px('#1a120c', cx + (cx < 32 ? -7 : 6), top - 2, 1, 1); }
  }
  // Under the nose (the nose itself stands out in 3D), and the mouth
  px(shade(a.skin, 0.78), 28, 40, 2, 1); px(shade(a.skin, 0.78), 34, 40, 2, 1);
  px(shade(a.skin, 0.88), 27, 41, 10, 1);
  const lip = a.lips ? a.lips : fem ? shade(a.skin, 0.72) : shade(a.skin, 0.78);
  px(lip, 26, 46, 12, 1);
  px(a.lips ? shade(a.lips, 0.6) : shade(a.skin, 0.5), 25, 47, 14, 1); px(shade(a.skin, 0.62), 24, 46, 1, 1); px(shade(a.skin, 0.62), 39, 46, 1, 1);
  px(a.lips ? shade(a.lips, 1.08) : fem ? 'rgba(190,80,80,0.45)' : shade(a.skin, 0.82), 27, 48, 10, 2);
  if (a.smile) {
    // a broad grin: the corners up, teeth showing
    px(shade(a.skin, 0.45), 24, 45, 2, 1); px(shade(a.skin, 0.45), 38, 45, 2, 1);
    px('#f4efe6', 27, 47, 10, 2); px(shade(a.skin, 0.4), 26, 49, 12, 1);
  }
  if (a.patch) { // (a leather patch, and the band across the brow)
    px('#16120f', 38, 21, 15, 11); px('#16120f', 40, 32, 11, 2); px('#2c241d', 40, 23, 9, 1);
    for (let i = 0; i < 64; i++) if (i < 38 || i > 52) px('#1c1713', i, 12 + Math.round(i * 0.24), 1, 2);
  }
  if (a.glasses) {
    // square frames round both eyes, a bridge between, arms back to the ears
    const g = a.glasses;
    for (const cx of [19, 45]) { px(g, cx - 7, 22, 14, 2); px(g, cx - 7, 32, 14, 2); px(g, cx - 7, 22, 2, 12); px(g, cx + 5, 22, 2, 12); x.fillStyle = 'rgba(255,255,255,0.12)'; x.fillRect(cx - 5, 24, 10, 8); }
    px(g, 26, 25, 12, 2); px(g, 0, 25, 12, 2); px(g, 52, 25, 12, 2);
  }
  px(shade(a.skin, 0.9), 28, 52, 8, 1);
  // Age: lines at the eyes, across the brow and down from the nose
  if (age > 0.45) { px(shade(a.skin, 0.84), 9, 27, 2, 1); px(shade(a.skin, 0.84), 53, 27, 2, 1); px(shade(a.skin, 0.84), 22, 42, 1, 4); px(shade(a.skin, 0.84), 41, 42, 1, 4); }
  if (age > 0.65) { px(shade(a.skin, 0.86), 16, 13, 32, 1); px(shade(a.skin, 0.86), 20, 15, 24, 1); px(shade(a.skin, 0.84), 9, 29, 2, 1); px(shade(a.skin, 0.84), 53, 29, 2, 1); }
  if (a.freckles) for (const [fx, fy] of [[14, 35], [17, 37], [21, 35], [12, 38], [43, 35], [46, 37], [50, 35], [52, 38], [29, 36], [34, 36]]) px(shade(a.skin, 0.76), fx, fy, 1, 1);
  if (a.scar) { for (let i = 0; i < 9; i++) px(shade(a.skin, 0.66), 47 - Math.floor(i / 3), 15 + i * 2, 1, 2); }
  for (let i = 0; i < (a.bruise ?? 0); i++) { const c = i ? 19 : 45; x.fillStyle = 'rgba(74,38,92,0.5)'; x.fillRect(c - 7, 31, 14, 4); x.fillRect(c - 5, 35, 10, 2); x.fillStyle = 'rgba(74,38,92,0.34)'; x.fillRect(c - 7, 20, 14, 3); x.fillRect(c + (i ? -9 : 7), 22, 2, 11); x.fillStyle = 'rgba(150,140,40,0.3)'; x.fillRect(c - 6, 37, 12, 2); }
  // Facial hair is mostly built in 3D; stubble and the shadow under a full beard are painted
  const fh = facialOf(a), hc = shade(a.hair, 0.9);
  if (fh === 2) { x.fillStyle = 'rgba(40,28,20,0.3)'; x.fillRect(6, 43, 52, 21); x.fillRect(22, 41, 20, 3); }
  if (fh === 1 || fh === 6 || fh === 8 || fh === 5 || fh === 7) { px(hc, 4, 52, 56, 12); }
  // An elf's ship-marks: three fine lines at each temple, from beside the brow back toward the ear, the middle longest
  if (elf && a.marks) for (const d of [1, -1]) {
    const ox = d > 0 ? 1 : 62;
    for (const [y, n] of [[16, 3], [19, 5], [22, 3]] as const) for (let k = 0; k < n; k++) px(a.marks, ox + d * k, y + Math.floor(k / 2), 1, 1);
    px(a.marks, d > 0 ? 6 : 57, 18, 1, 1);
  }
  const t = new THREE.CanvasTexture(c);
  t.magFilter = THREE.NearestFilter;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Facial hair, reading old saves that only had a beard on or off. */
function facialOf(a: Appearance): number {
  return a.facial ?? (a.beard ? 1 : 0);
}

/** How a weapon looks in the hand (data/weapons.ts gives each its own). */
export type WeaponFamily = 'sword' | 'sabre' | 'longsword' | 'greatsword' | 'dagger' | 'falchion' | 'cleaver' | 'axe' | 'greataxe' | 'mace' | 'hammer' | 'spear' | 'staff' | 'bow'
  | 'halberd' | 'scythe' | 'flail' | 'rapier' | 'crossbow';
/** A maker's shapes: the guard, the pommel, and the head (a blade's profile, an axe's bit, a mace's head, a staff's top). */
export type WeaponGuard = 'bar' | 'crescent' | 'disc' | 'swept' | 'none';
export type WeaponPommel = 'cube' | 'wheel' | 'fishtail' | 'gem' | 'ring' | 'cap';
export type WeaponHead = 'fuller' | 'leaf' | 'tapered' | 'wavy' | 'bearded' | 'broad' | 'crescent' | 'hatchet' | 'pick' | 'flanged' | 'studded' | 'star' | 'knob' | 'maul' | 'lucerne' | 'crook' | 'orb' | 'gnarled' | 'forked' | 'ringed' | 'winged' | 'harpoon' | 'glaive' | 'gig';
export interface WeaponModel { family: WeaponFamily; metal: string; hilt: string; grip: string; accent?: string; glow?: string; guard?: WeaponGuard; pommel?: WeaponPommel; head?: WeaponHead }
/** What can be held off the right hand: a shield, a lantern, a tome, a horn, a focus (data/offhand.ts). */
export type OffhandFamily = 'heater' | 'round' | 'kite' | 'buckler' | 'tower' | 'lantern' | 'tome' | 'horn' | 'focus';
export interface OffhandModel { family: OffhandFamily; face: string; rim: string; boss?: string; emblem?: string; glow?: string }

/** Items to models: set once by the game, so anyone holding an item by its id is drawn with it. */
let weaponModelOf: (id: string) => WeaponModel | null = () => null;
let offhandModelOf: (id: string) => OffhandModel | null = () => null;
let instrumentOf: (id: string) => InstrumentVoice | null = () => null;
export function setGearModels(weapon: (id: string) => WeaponModel | null, offhand: (id: string) => OffhandModel | null, instrument?: (id: string) => InstrumentVoice | null): void {
  weaponModelOf = weapon; offhandModelOf = offhand;
  if (instrument) instrumentOf = instrument;
}

/** A weapon in the right hand. Its +y runs from the grip out along the blade or the haft; the edge
 *  (and an axe's bit) faces +z, the flat of the blade faces x. Each maker has its own guard, pommel
 *  and head (data/weapons.ts), so a Charter sword and a Barrow sword differ in shape, not just colour. */
/** A leather quiver slung on the back, its arrows' fletchings over the right shoulder. A costume's is
 *  its own leather, tooled and fuller, its fletchings all one dark feather. */
function quiverMesh(body = '#6a4a2a', band = '#3a2a1a', fletch?: string): THREE.Group {
  const g = new THREE.Group();
  const add = (geo: THREE.BufferGeometry, color: string, x: number, y: number, z: number) => { const m = new THREE.Mesh(geo, lam(color)); m.position.set(x, y, z); m.castShadow = true; g.add(m); return m; };
  add(rbox(0.17, 0.56, 0.15, 0.04), body, 0, 0, 0);
  add(rbox(0.19, 0.05, 0.17, 0.015), band, 0, 0.26, 0);
  add(rbox(0.19, 0.05, 0.17, 0.015), band, 0, -0.2, 0);
  if (fletch) { add(rbox(0.12, 0.3, 0.012, 0.004), band, 0, 0.03, 0.078); add(rbox(0.06, 0.06, 0.014, 0.004), '#a89a7a', 0, 0.06, 0.08); }
  const arrows = fletch
    ? [[-0.05, -0.03], [0.04, 0.02], [0, 0.04], [0.05, -0.04], [-0.05, 0.03], [0.0, -0.02], [-0.02, 0.0], [0.03, -0.01]].map(([x, z], i) => [x, z, i % 3 ? fletch : shade(fletch, 1.5)] as const)
    : ([[-0.04, -0.03, '#f0ece0'], [0.04, 0.02, '#c8402a'], [0, 0.04, '#f0ece0'], [0.05, -0.04, '#2a4a7a'], [-0.05, 0.03, '#c8402a']] as const);
  for (const [x, z, c] of arrows) {
    add(rbox(0.012, 0.16, 0.012, 0.003), '#8a6a3a', x, 0.34, z);
    add(rbox(0.035, 0.08, 0.008, 0.002), c, x, 0.4, z);
  }
  g.position.set(-0.16, 0.24, -0.34); // over a cape, if there is one
  g.rotation.z = -0.35;
  return g;
}

export function weaponMesh(w: WeaponModel): THREE.Group {
  const g = new THREE.Group();
  const add = (geo: THREE.BufferGeometry, color: string | THREE.Material, x: number, y: number, z: number, rx = 0, rz = 0) => {
    const m = new THREE.Mesh(geo, typeof color === 'string' ? lam(color) : color);
    m.position.set(x, y, z);
    m.rotation.set(rx, 0, rz);
    m.castShadow = true;
    g.add(m);
    return m;
  };
  const M = w.metal, H = w.hilt, G = w.grip, A = w.accent ?? w.hilt;
  const edge = shade(M, 1.2), dark = shade(M, 0.75);
  const glow = w.glow ? new THREE.MeshLambertMaterial({ color: w.glow, emissive: new THREE.Color(w.glow).multiplyScalar(0.7) }) : null;
  const cone = (r: number, h: number) => new THREE.ConeGeometry(r, h, 4);

  /** The guard across the top of the grip, `span` long. */
  const guard = (y: number, span: number) => {
    switch (w.guard ?? 'bar') {
      case 'bar': add(rbox(0.09, 0.06, span, 0.02), H, 0, y, 0); break;
      case 'crescent': // quillons turned up toward the blade
        add(rbox(0.09, 0.06, span * 0.62, 0.02), H, 0, y, 0);
        for (const s of [1, -1]) { add(rbox(0.08, 0.07, 0.08, 0.02), H, 0, y + 0.025, s * span * 0.36); add(rbox(0.07, 0.08, 0.05, 0.02), A, 0, y + 0.075, s * span * 0.42); }
        break;
      case 'disc': add(rbox(span * 0.42, 0.045, span * 0.5, 0.06), H, 0, y, 0); add(rbox(span * 0.3, 0.05, span * 0.36, 0.04), A, 0, y - 0.01, 0); break;
      case 'swept': // a knuckle bow down to the pommel, and a side ring
        add(rbox(0.08, 0.05, span * 0.8, 0.02), H, 0, y, 0);
        add(rbox(0.03, 0.26, 0.03, 0.01), H, 0, y - 0.12, span * 0.36);
        add(rbox(0.03, 0.03, span * 0.36, 0.01), H, 0, y - 0.24, span * 0.18);
        add(rbox(0.1, 0.03, 0.03, 0.01), H, 0.04, y - 0.02, -span * 0.12);
        break;
      case 'none': add(rbox(0.08, 0.04, 0.09, 0.02), H, 0, y, 0); break;
    }
  };
  /** The pommel at the foot of the grip. */
  const pommel = (y: number, s = 0.065) => {
    const P = glow ?? A;
    switch (w.pommel ?? 'cube') {
      case 'cube': add(rbox(s, s, s, 0.02), P, 0, y, 0); break;
      case 'wheel': add(rbox(s * 0.7, s * 1.5, s * 1.5, s * 0.5), P, 0, y - s * 0.2, 0); break;
      case 'fishtail': for (const k of [1, -1]) add(rbox(s * 0.8, s * 0.9, s * 0.5, 0.015), P, 0, y - s * 0.15, k * s * 0.42, k * 0.45); break;
      case 'gem': add(rbox(s * 0.9, s * 0.4, s * 0.9, 0.015), H, 0, y + s * 0.2, 0); add(rbox(s * 0.8, s * 0.8, s * 0.8, 0.02), P, 0, y - s * 0.3, 0).rotation.set(Math.PI / 4, 0, Math.PI / 4); break;
      case 'ring': for (const [dy, dz, hh, dd] of [[0, s * 0.55, s * 1.2, s * 0.3], [0, -s * 0.55, s * 1.2, s * 0.3], [s * 0.45, 0, s * 0.3, s * 1.4], [-s * 0.45, 0, s * 0.3, s * 1.4]]) add(rbox(s * 0.45, hh, dd, 0.01), P, 0, y - s * 0.4 + dy, dz); break;
      case 'cap': add(rbox(s * 1.25, s * 0.6, s * 1.25, 0.02), P, 0, y, 0); add(rbox(s * 0.5, s * 0.45, s * 0.5, 0.015), P, 0, y - s * 0.45, 0); break;
    }
  };
  /**
   * A straight blade from y0, len long, wide across, shaped by the maker's head: an extruded profile with
   * bevelled edges (fuller: straight then a long point; tapered: narrowing all the way; leaf: old bronze,
   * swelling past the middle), a fuller sunk in each face, and a squared ricasso at the shoulders.
   */
  const blade = (y0: number, len: number, wide: number) => {
    const head = w.head ?? 'fuller';
    const sm = glow ?? steel(M, head === 'leaf' ? 45 : 75);
    const hw = wide / 2, thick = head === 'leaf' ? 0.038 : 0.032;
    if (head === 'fuller' || head === 'leaf' || head === 'tapered') {
      const shape = head === 'leaf' ? (t: number) => hw * (0.78 + 0.42 * Math.sin(Math.min(1, t * 1.25) * Math.PI * 0.85))
        : head === 'tapered' ? (t: number) => hw * (1.05 - 0.55 * t)
        : (t: number) => hw * (1 - 0.12 * t);
      const point = head === 'leaf' ? wide * 1.3 : head === 'tapered' ? wide * 1.6 : wide * 1.1;
      const ric = Math.min(0.08, len * 0.08);
      // The ricasso: a short squared flat at the shoulders, before the edge begins
      add(rbox(thick + 0.004, ric, wide * 0.92, 0.008), sm, 0, y0 + ric / 2, 0);
      const m = new THREE.Mesh(bladeGeometry(len - ric, shape, point, thick, head), sm);
      m.position.set(0, y0 + ric, 0); m.castShadow = true; g.add(m);
      // The fuller, sunk in each face: a dark groove two-thirds of the way up
      if (head !== 'tapered') for (const sx of [1, -1]) add(rbox(0.006, (len - ric) * 0.66, wide * 0.16, 0.003), steel(shade(M, 0.55), 30), sx * (thick / 2 - 0.001), y0 + ric + (len - ric) * 0.35, 0);
      // A fine bright line down each edge bevel
      for (const sz of [1, -1]) add(rbox(0.004, (len - ric) * 0.8, 0.006, 0.002), steel(shade(M, 1.35), 120), 0, y0 + ric + (len - ric) * 0.42, sz * (shape(0.42) - 0.006));
    } else if (head === 'wavy') {
      const n = 7;
      for (let i = 0; i < n; i++) add(rbox(0.05, len / n + 0.01, wide, 0.012), i % 2 ? edge : M, 0, y0 + (i + 0.5) * (len / n), (i % 2 ? 1 : -1) * wide * 0.12);
      add(cone(wide / 2, 0.16), M, 0, y0 + len + 0.07, 0);
    } else {
      add(rbox(0.05, len, wide, 0.015), M, 0, y0 + len / 2, 0);
      add(rbox(0.052, len * 0.8, 0.02, 0.005), edge, 0, y0 + len * 0.45, 0); // the fuller
      add(cone(wide / 2, 0.14), M, 0, y0 + len + 0.07, 0);
    }
  };
  /** An axe's bit at height `top` on the haft, scaled by s; `twin` adds a second bit behind. */
  const axeHead = (top: number, s: number, twin: boolean) => {
    add(rbox(0.085, 0.13 * s, 0.11, 0.02), H, 0, top, 0); // the eye
    /** A bit as one bevelled outline ([out, up] from the eye, scaled), mirrored for the back bit; a bright line along its edge. */
    const outlineBit = (dir: number, pts: [number, number][], edgeAt: [number, number, number], key: string) => {
      const m = new THREE.Mesh(outlineGeometry(pts.map(([z, y]) => [z * s, y * s] as [number, number]), 0.045, key + s.toFixed(2)), steel(M, 60));
      m.position.set(0, top, 0); m.scale.z = dir; m.castShadow = true; g.add(m);
      add(rbox(0.004, edgeAt[2] * s, 0.01, 0.002), steel(shade(M, 1.35), 120), 0, top + edgeAt[1] * s, dir * edgeAt[0] * s);
    };
    const bit = (dir: number) => {
      const kind = w.head ?? 'bearded';
      if (kind === 'broad') return outlineBit(dir, [[0.04, -0.06], [0.04, 0.06], [0.3, 0.18], [0.33, 0.1], [0.33, -0.1], [0.3, -0.18]], [0.325, 0, 0.32], 'broad');
      if (kind === 'crescent') return outlineBit(dir, [[0.04, -0.05], [0.04, 0.05], [0.2, 0.12], [0.26, 0.26], [0.32, 0.18], [0.34, 0], [0.32, -0.18], [0.26, -0.26], [0.2, -0.12]], [0.335, 0, 0.36], 'crescent');
      if (kind === 'bearded') return outlineBit(dir, [[0.04, -0.04], [0.04, 0.07], [0.22, 0.09], [0.25, 0.05], [0.24, -0.16], [0.18, -0.26], [0.12, -0.2], [0.1, -0.06]], [0.245, -0.05, 0.28], 'bearded');
      switch (kind as string) { // (the box-built bits below are kept for the pick and the hatchet)
        case 'broad': // flares evenly toward the edge
          [[0.08, 0.14], [0.15, 0.24], [0.22, 0.34]].forEach(([z, h]) => add(rbox(0.05, h * s, 0.08 * s, 0.012), M, 0, top, dir * z * s));
          add(rbox(0.054, 0.36 * s, 0.03, 0.006), edge, 0, top, dir * 0.27 * s);
          break;
        case 'crescent': // the edge curves round, horns up and down
          [[0.08, 0.14, 0], [0.15, 0.24, 0], [0.21, 0.36, 0]].forEach(([z, h, dy]) => add(rbox(0.05, h * s, 0.08 * s, 0.012), M, 0, top + dy, dir * z * s));
          for (const v of [1, -1]) add(rbox(0.05, 0.1 * s, 0.07 * s, 0.012), M, 0, top + v * 0.2 * s, dir * 0.27 * s);
          add(rbox(0.054, 0.3 * s, 0.03, 0.006), edge, 0, top, dir * 0.27 * s);
          for (const v of [1, -1]) add(rbox(0.054, 0.1 * s, 0.03, 0.006), edge, 0, top + v * 0.2 * s, dir * 0.31 * s);
          break;
        case 'hatchet': // a small bit, a hammer poll behind
          add(rbox(0.05, 0.12 * s, 0.1 * s, 0.012), M, 0, top, dir * 0.1 * s);
          add(rbox(0.05, 0.18 * s, 0.06 * s, 0.012), M, 0, top, dir * 0.17 * s);
          add(rbox(0.054, 0.2 * s, 0.025, 0.006), edge, 0, top, dir * 0.205 * s);
          break;
        case 'pick': // a miner's pick: a spike each way, curving down
          for (const d of [1, -1]) {
            add(rbox(0.05, 0.07 * s, 0.12 * s, 0.015), M, 0, top, d * 0.1 * s);
            add(rbox(0.045, 0.06 * s, 0.1 * s, 0.012), M, 0, top - 0.025 * s, d * 0.2 * s);
            add(cone(0.03 * s, 0.12 * s), dark, 0, top - 0.06 * s, d * 0.27 * s, d * 2.2);
          }
          break;
        default: // bearded: the bit hangs down below the eye, to hook a shield's rim
          add(rbox(0.05, 0.16 * s, 0.1 * s, 0.012), M, 0, top + 0.01 * s, dir * 0.1 * s);
          add(rbox(0.05, 0.26 * s, 0.08 * s, 0.012), M, 0, top - 0.04 * s, dir * 0.18 * s);
          add(rbox(0.05, 0.14 * s, 0.06 * s, 0.012), M, 0, top - 0.17 * s, dir * 0.16 * s);
          add(rbox(0.054, 0.36 * s, 0.03, 0.006), edge, 0, top - 0.06 * s, dir * 0.225 * s);
      }
    };
    bit(1);
    if (twin && (w.head ?? 'bearded') !== 'pick' && (w.head ?? 'bearded') !== 'hatchet') bit(-1);
    else if (!twin && (w.head ?? 'bearded') !== 'pick' && (w.head ?? 'bearded') !== 'hatchet') add(cone(0.03, 0.12), dark, 0, top, -0.1, -Math.PI / 2); // the back spike
  };

  switch (w.family) {
    case 'sword':
    case 'longsword':
    case 'greatsword': {
      const long = w.family === 'longsword', great = w.family === 'greatsword';
      const grip = great ? 0.3 : long ? 0.24 : 0.16, len = great ? 1.25 : long ? 1.0 : 0.8, wide = great ? 0.16 : long ? 0.11 : 0.12;
      add(new THREE.CylinderGeometry(0.034, 0.038, grip, 10), G, 0, -0.02 - (grip - 0.16) / 2, 0);
      // the wrap: a leather cord wound round it, a turn every few fingers
      for (let k = 1; k < grip / 0.045; k++) { const t = add(new THREE.TorusGeometry(0.037, 0.006, 4, 12), shade(G, 0.68), 0, 0.06 - grip * (k / (grip / 0.045)), 0, Math.PI / 2); t.rotation.z = 0.25; }
      guard(0.08, great ? 0.5 : long ? 0.38 : 0.32);
      blade(0.1, len, wide);
      if (great) add(rbox(0.07, 0.08, 0.06, 0.02), H, 0, 0.2, 0.09); // the lugs of a two-hander
      pommel(-0.1 - (grip - 0.16));
      break;
    }
    case 'sabre': {
      add(rbox(0.07, 0.16, 0.07, 0.02), G, 0, -0.02, 0);
      if ((w.guard ?? 'swept') === 'disc') guard(0.08, 0.3);
      else {
        add(rbox(0.09, 0.05, 0.22, 0.02), H, 0, 0.08, 0);
        add(rbox(0.03, 0.26, 0.03, 0.01), H, 0, -0.01, 0.1); // the knuckle guard
      }
      // One curved blade: the back and the edge bend forward together to the point, the edge a hair thinner than the back
      {
        const n = 12, L = 0.82, pts: [number, number][] = [], back: [number, number][] = [];
        for (let i = 0; i <= n; i++) {
          const t = i / n, bow = 0.16 * t * t, hw = 0.055 * (1 - 0.35 * t);
          pts.push([bow + hw, 0.1 + t * L]); back.push([bow - hw * 0.9, 0.1 + t * L]);
        }
        const tip: [number, number] = [0.16 + 0.07, 0.1 + L + 0.1];
        const m = new THREE.Mesh(outlineGeometry([...back, tip, ...pts.reverse()], 0.03, 'sabre'), steel(M, 80));
        m.castShadow = true; g.add(m);
      }
      pommel(-0.11, 0.055);
      break;
    }
    case 'dagger': {
      add(rbox(0.06, 0.12, 0.06, 0.02), G, 0, -0.01, 0);
      guard(0.06, 0.18);
      // (every dagger's blade the swords' kind now: an extruded profile, bevelled, to a point)
      blade(0.08, 0.34, 0.085);
      pommel(-0.08, 0.05);
      break;
    }
    case 'falchion':
    case 'cleaver': {
      const cl = w.family === 'cleaver';
      add(rbox(0.07, 0.18, 0.07, 0.02), G, 0, -0.03, 0);
      guard(0.08, 0.24);
      // A falchion widens toward a clipped point; a cleaver is a deep slab with a squared end that hooks forward
      const pts: [number, number][] = cl
        ? [[-0.05, 0.1], [0.07, 0.1], [0.17, 0.2], [0.19, 0.82], [0.13, 0.88], [-0.06, 0.86], [-0.06, 0.12]]
        : [[-0.055, 0.1], [0.06, 0.1], [0.1, 0.45], [0.12, 0.72], [0.06, 0.94], [-0.035, 0.82], [-0.05, 0.6], [-0.05, 0.12]];
      const m = new THREE.Mesh(outlineGeometry(pts, cl ? 0.036 : 0.03, w.family), steel(M, cl ? 50 : 75));
      m.castShadow = true; g.add(m);
      // the bright line of the edge
      add(rbox(0.004, cl ? 0.6 : 0.5, 0.008, 0.002), steel(shade(M, 1.35), 120), 0, cl ? 0.5 : 0.45, cl ? 0.18 : 0.1);
      pommel(-0.13, 0.06);
      break;
    }
    case 'axe':
    case 'greataxe': {
      const great = w.family === 'greataxe', haft = great ? 1.25 : 0.82;
      add(rbox(0.06, haft, 0.06, 0.02), G, 0, haft / 2 - 0.15, 0);
      for (const y of great ? [-0.05, 0.35] : [-0.05]) add(rbox(0.07, 0.14, 0.07, 0.02), H, 0, y, 0); // grip wraps
      axeHead(haft - 0.2, great ? 1.45 : 1, great);
      add(rbox(0.07, 0.08, 0.07, 0.02), A, 0, -0.16, 0);
      break;
    }
    case 'mace':
    case 'hammer': {
      const ham = w.family === 'hammer', haft = ham ? 0.86 : 0.7;
      add(rbox(0.06, haft, 0.06, 0.02), G, 0, haft / 2 - 0.12, 0);
      add(rbox(0.075, 0.18, 0.075, 0.02), H, 0, -0.02, 0); // the wrapped grip
      const top = haft - 0.12;
      if (ham) {
        const head = w.head ?? 'maul';
        if (head === 'pick') {
          add(rbox(0.12, 0.12, 0.14, 0.025), M, 0, top, 0.06);
          add(rbox(0.13, 0.03, 0.15, 0.01), edge, 0, top + 0.05, 0.06);
          add(rbox(0.05, 0.06, 0.16, 0.015), M, 0, top, -0.1);
          add(cone(0.04, 0.2), dark, 0, top - 0.02, -0.26, -1.87);
          add(cone(0.03, 0.14), dark, 0, top + 0.12, 0);
        } else if (head === 'lucerne') {
          add(rbox(0.12, 0.13, 0.12, 0.025), M, 0, top, 0.05);
          for (const [dy, dx] of [[0.04, 0.035], [0.04, -0.035], [-0.04, 0]]) add(rbox(0.03, 0.03, 0.06, 0.008), edge, dx, top + dy, 0.13);
          add(cone(0.035, 0.22), dark, 0, top, -0.18, -Math.PI / 2);
          add(rbox(0.04, 0.24, 0.04, 0.012), M, 0, top + 0.16, 0);
          add(cone(0.03, 0.12), dark, 0, top + 0.33, 0);
        } else {
          add(rbox(0.16, 0.16, 0.3, 0.03), M, 0, top, 0.04);
          add(rbox(0.17, 0.04, 0.31, 0.01), edge, 0, top + 0.06, 0.04);
          for (const z of [0.12, -0.04]) add(rbox(0.17, 0.17, 0.025, 0.006), A, 0, top, z); // bands
          add(cone(0.05, 0.18), dark, 0, top, -0.2, -Math.PI / 2);
        }
      } else {
        const head = w.head ?? 'flanged';
        if (head === 'studded') {
          add(rbox(0.15, 0.17, 0.15, 0.06), M, 0, top, 0);
          for (const [x, y, z] of [[0.08, 0, 0], [-0.08, 0, 0], [0, 0, 0.08], [0, 0, -0.08], [0, 0.09, 0], [0.055, 0.05, 0.055], [-0.055, 0.05, -0.055], [0.055, -0.05, -0.055], [-0.055, -0.05, 0.055]]) add(rbox(0.04, 0.04, 0.04, 0.01), dark, x, top + y, z);
        } else if (head === 'star') {
          add(rbox(0.14, 0.14, 0.14, 0.05), M, 0, top, 0);
          for (const [x, y, z, rx, rz] of [[0.09, 0, 0, 0, -Math.PI / 2], [-0.09, 0, 0, 0, Math.PI / 2], [0, 0, 0.09, Math.PI / 2, 0], [0, 0, -0.09, -Math.PI / 2, 0], [0, 0.09, 0, 0, 0], [0.06, 0.06, 0, 0, -0.8], [-0.06, 0.06, 0, 0, 0.8], [0, 0.06, 0.06, 0.8, 0], [0, 0.06, -0.06, -0.8, 0]]) add(cone(0.022, 0.09), edge, x, top + y, z, rx, rz);
        } else if (head === 'knob') {
          add(rbox(0.14, 0.2, 0.14, 0.06), M, 0, top, 0);
          for (const y of [-0.05, 0.05]) add(rbox(0.15, 0.025, 0.15, 0.008), A, 0, top + y, 0);
          add(rbox(0.06, 0.05, 0.06, 0.02), dark, 0, top + 0.12, 0);
        } else {
          add(rbox(0.13, 0.2, 0.13, 0.04), M, 0, top, 0);
          for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2; add(rbox(0.03, 0.22, 0.09, 0.01), k % 2 ? edge : M, Math.cos(a) * 0.08, top, Math.sin(a) * 0.08).rotation.y = -a; } // flanges
          add(cone(0.035, 0.08), dark, 0, top + 0.14, 0);
        }
      }
      add(rbox(0.07, 0.06, 0.07, 0.02), glow ?? A, 0, -0.14, 0);
      break;
    }
    case 'bow': {
      // Two limbs bending back toward the archer from a wrapped grip, horn nocks at the tips, and the
      // string straight across behind them (local +Z is toward the mark)
      const wood = shade(G, 1.25), dark2 = shade(G, 0.8);
      add(new THREE.CylinderGeometry(0.032, 0.032, 0.18, 9), H, 0, 0, 0);
      for (const y of [0.06, 0, -0.06]) add(new THREE.TorusGeometry(0.034, 0.007, 4, 12), dark2, 0, y, 0, Math.PI / 2); // the grip's wrap
      for (const sgn of [1, -1]) {
        // each limb one smooth curve, thinning toward the tip, bending back toward the archer
        const pts = [0, 0.2, 0.4, 0.6, 0.8, 1].map((t) => new THREE.Vector3(0, sgn * (0.08 + t * 0.66), -0.2 * t * t));
        const curve = new THREE.CatmullRomCurve3(pts);
        const tube = new THREE.TubeGeometry(curve, 20, 0.024, 7, false);
        const pos = tube.attributes.position as THREE.BufferAttribute;
        for (let i = 0; i < pos.count; i++) { const y = Math.abs(pos.getY(i)), t = Math.min(1, Math.max(0, (y - 0.08) / 0.66)), c = curve.getPoint(t), f = 1 - 0.45 * t; pos.setX(i, c.x + (pos.getX(i) - c.x) * f); pos.setZ(i, c.z + (pos.getZ(i) - c.z) * f); }
        tube.computeVertexNormals();
        const limb = new THREE.Mesh(tube, lam(wood)); limb.castShadow = true; g.add(limb);
        add(new THREE.ConeGeometry(0.02, 0.07, 6), A, 0, sgn * 0.765, -0.2, sgn > 0 ? 0 : Math.PI); // the horn nock
      }
      add(new THREE.CylinderGeometry(0.004, 0.004, 1.52, 4), '#e8e0cc', 0, 0, -0.2); // the string
      add(rbox(0.02, 0.03, 0.06, 0.006), M, 0, 0.1, 0.03); // the arrow rest
      break;
    }
    case 'spear': {
      add(rbox(0.05, 1.9, 0.05, 0.015), G, 0, 0.35, 0);
      add(rbox(0.07, 0.1, 0.07, 0.02), H, 0, 1.3, 0); // the socket
      const head = w.head ?? 'leaf';
      if (head === 'harpoon') {
        add(rbox(0.035, 0.3, 0.06, 0.01), M, 0, 1.5, 0);
        add(cone(0.05, 0.16), M, 0, 1.73, 0);
        for (const d of [1, -1]) add(rbox(0.03, 0.12, 0.03, 0.008), edge, 0, 1.6, d * 0.06, 0, 0).rotation.x = d * 0.6; // barbs
      } else if (head === 'glaive') {
        add(rbox(0.04, 0.5, 0.12, 0.012), M, 0, 1.6, 0.03);
        add(rbox(0.04, 0.16, 0.08, 0.012), M, 0, 1.88, 0.06);
        add(rbox(0.042, 0.6, 0.02, 0.005), edge, 0, 1.66, 0.095);
        add(rbox(0.04, 0.06, 0.06, 0.01), M, 0, 1.42, -0.06); // the back spur
      } else if (head === 'gig') {
        add(rbox(0.04, 0.05, 0.24, 0.012), M, 0, 1.38, 0);
        for (const z of [-0.1, 0, 0.1]) { add(rbox(0.03, 0.3, 0.03, 0.008), M, 0, 1.55, z); add(cone(0.028, 0.1), edge, 0, 1.74, z); }
      } else {
        add(rbox(0.04, 0.36, 0.11, 0.012), M, 0, 1.52, 0);
        add(cone(0.06, 0.18), M, 0, 1.79, 0);
        add(rbox(0.042, 0.4, 0.02, 0.005), edge, 0, 1.56, 0);
        if (head === 'winged') add(rbox(0.04, 0.04, 0.26, 0.01), H, 0, 1.34, 0); // lugs, to stop a boar on the shaft
      }
      add(rbox(0.06, 0.08, 0.06, 0.02), A, 0, -0.58, 0); // the butt cap
      if (w.accent) add(rbox(0.02, 0.18, 0.08, 0.005), w.accent, 0.04, 1.22, 0); // a pennant ribbon
      break;
    }
    case 'halberd': {
      // An axe blade and a spike on a long ash pole, a hook behind the blade for pulling riders down
      add(rbox(0.05, 1.95, 0.05, 0.015), G, 0, 0.36, 0);
      for (const y of [0.0, 0.55]) add(rbox(0.065, 0.12, 0.065, 0.02), H, 0, y, 0); // grip wraps
      const top = 1.36;
      add(rbox(0.075, 0.2, 0.075, 0.02), H, 0, top - 0.02, 0); // the socket, riveted to the pole
      for (const d of [1, -1]) add(rbox(0.012, 0.3, 0.02, 0.004), dark, d * 0.04, top - 0.16, 0); // the langets down the pole
      const bladeM = new THREE.Mesh(outlineGeometry([[0.03, -0.12], [0.03, 0.12], [0.16, 0.16], [0.26, 0.2], [0.3, 0.12], [0.3, -0.16], [0.24, -0.24], [0.14, -0.16]], 0.04, 'halberd'), steel(M, 70));
      bladeM.position.set(0, top, 0); bladeM.castShadow = true; g.add(bladeM);
      add(rbox(0.004, 0.36, 0.01, 0.002), steel(shade(M, 1.35), 120), 0, top - 0.02, 0.302); // the bright edge
      const hookM = new THREE.Mesh(outlineGeometry([[0.03, -0.03], [0.03, 0.04], [0.12, 0.02], [0.19, -0.06], [0.16, -0.08], [0.1, -0.03]], 0.035, 'halberdhook'), steel(dark, 50));
      hookM.position.set(0, top + 0.02, 0); hookM.scale.z = -1; hookM.castShadow = true; g.add(hookM);
      add(rbox(0.035, 0.3, 0.05, 0.01), M, 0, top + 0.27, 0);
      add(cone(0.035, 0.16), M, 0, top + 0.5, 0); // the spike
      add(rbox(0.06, 0.08, 0.06, 0.02), A, 0, -0.6, 0); // the butt cap
      if (w.accent) add(rbox(0.02, 0.2, 0.1, 0.005), w.accent, 0.04, top - 0.3, 0.06); // a tassel of the maker's colour
      break;
    }
    case 'scythe': {
      // A long snath with two grips, and a curved blade out at right angles from the top, its point turned down
      add(new THREE.CylinderGeometry(0.028, 0.033, 1.75, 9), G, 0, 0.32, 0);
      add(rbox(0.12, 0.05, 0.05, 0.015), H, 0.06, 0.35, 0); // the second grip, a peg off the snath
      for (const y of [-0.05]) add(rbox(0.07, 0.14, 0.07, 0.02), H, 0, y, 0);
      const top = 1.18;
      add(rbox(0.07, 0.1, 0.07, 0.02), H, 0, top, 0); // the collar
      const sc = new THREE.Mesh(outlineGeometry([[0.0, 0.05], [0.18, 0.08], [0.38, 0.05], [0.56, -0.04], [0.68, -0.18], [0.64, -0.19], [0.5, -0.08], [0.32, -0.02], [0.14, -0.01], [0.0, -0.03]], 0.03, 'scythe'), glow ?? steel(M, 80));
      sc.position.set(0, top + 0.02, 0); sc.castShadow = true; g.add(sc);
      // the edge along the underside, bright
      const ed = new THREE.Mesh(outlineGeometry([[0.12, -0.015], [0.32, -0.03], [0.5, -0.09], [0.64, -0.2], [0.62, -0.2], [0.48, -0.1], [0.3, -0.045], [0.12, -0.03]], 0.034, 'scytheedge'), steel(shade(M, 1.35), 120));
      ed.position.set(0, top + 0.02, 0); g.add(ed);
      add(rbox(0.06, 0.06, 0.06, 0.02), A, 0, -0.56, 0);
      break;
    }
    case 'flail': {
      // A short haft, a ring at its head, three links of chain and a spiked ball hanging off them
      add(rbox(0.055, 0.5, 0.055, 0.02), G, 0, 0.13, 0);
      add(rbox(0.07, 0.16, 0.07, 0.02), H, 0, -0.02, 0); // the wrapped grip
      add(rbox(0.07, 0.06, 0.07, 0.02), A, 0, 0.4, 0);
      add(new THREE.TorusGeometry(0.03, 0.009, 5, 10), steel(dark, 50), 0, 0.46, 0);
      const links: [number, number][] = [[0.53, 0.03], [0.58, 0.09], [0.6, 0.16]];
      links.forEach(([y, z], k) => add(new THREE.TorusGeometry(0.026, 0.008, 5, 10), steel(dark, 50), 0, y, z, 0, k % 2 ? Math.PI / 2 : 0));
      const by = 0.58, bz = 0.25;
      add(new THREE.IcosahedronGeometry(0.075, 0), glow ?? steel(M, 60), 0, by, bz);
      for (const [x, y, z] of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0.6, 0.6, 0.5], [-0.6, -0.6, 0.5], [0.6, -0.6, -0.5], [-0.6, 0.6, -0.5]]) {
        const s = add(cone(0.022, 0.08), dark, x * 0.085, by + y * 0.085, bz + z * 0.085);
        s.lookAt(new THREE.Vector3(x * 2, by + y * 2, bz + z * 2)); s.rotateX(Math.PI / 2);
      }
      add(rbox(0.07, 0.06, 0.07, 0.02), glow ?? A, 0, -0.13, 0);
      break;
    }
    case 'rapier': {
      // A long, narrow blade made for the point, and a cage of bars round the hand
      add(new THREE.CylinderGeometry(0.03, 0.034, 0.15, 10), G, 0, -0.02, 0);
      for (let k = 1; k < 4; k++) add(new THREE.TorusGeometry(0.033, 0.005, 4, 12), shade(G, 0.68), 0, 0.06 - 0.045 * k, 0, Math.PI / 2);
      add(rbox(0.06, 0.04, 0.24, 0.012), H, 0, 0.07, 0); // the quillons
      for (const s of [1, -1]) { add(cone(0.016, 0.05), H, 0, 0.07, s * 0.14, s * Math.PI / 2); }
      // the knuckle bow down to the pommel, and two side rings
      add(rbox(0.018, 0.2, 0.018, 0.006), H, 0, -0.03, 0.09);
      add(rbox(0.018, 0.018, 0.09, 0.006), H, 0, -0.13, 0.045);
      for (const s of [1, -1]) add(new THREE.TorusGeometry(0.05, 0.008, 5, 14), H, s * 0.03, 0.1, 0, 0, Math.PI / 2);
      add(new THREE.TorusGeometry(0.04, 0.008, 5, 14), A, 0, 0.11, 0, Math.PI / 2);
      const bm = new THREE.Mesh(bladeGeometry(0.95, (t: number) => 0.02 * (1 - 0.55 * t), 0.05, 0.02, 'rapier'), glow ?? steel(M, 90));
      bm.position.set(0, 0.11, 0); bm.castShadow = true; g.add(bm);
      pommel(-0.13, 0.055);
      break;
    }
    case 'crossbow': {
      // Drawn along +Z toward the mark like a bow: the tiller, a steel prod across its nose, the string spanned
      // back to the nut, a bolt in the groove; the stirrup at the front for spanning it with a foot
      const wood = shade(G, 1.2);
      add(rbox(0.07, 0.07, 0.62, 0.02), wood, 0, 0, 0.12); // the tiller
      add(rbox(0.075, 0.12, 0.2, 0.02), shade(G, 0.9), 0, -0.04, -0.24); // the butt
      add(rbox(0.04, 0.1, 0.05, 0.01), H, 0, -0.08, 0.0); // the trigger lever
      const prod = new THREE.CatmullRomCurve3([-1, -0.5, 0, 0.5, 1].map((t) => new THREE.Vector3(t * 0.3, 0, 0.42 - 0.08 * t * t)));
      const pm = new THREE.Mesh(new THREE.TubeGeometry(prod, 16, 0.018, 6, false), steel(M, 80)); pm.castShadow = true; g.add(pm);
      // the string, spanned from each tip of the prod back to the nut
      for (const s of [1, -1]) {
        const a = new THREE.Vector3(s * 0.3, 0, 0.34), b = new THREE.Vector3(0, 0.03, 0.18), d = b.clone().sub(a);
        const str = add(new THREE.CylinderGeometry(0.003, 0.003, d.length(), 4), '#e8e0cc', (a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
        str.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
      }
      add(rbox(0.05, 0.05, 0.04, 0.01), A, 0, 0.04, 0.18); // the nut
      add(new THREE.TorusGeometry(0.05, 0.008, 5, 12), steel(dark, 50), 0, 0, 0.5, 0, 0); // the stirrup
      add(rbox(0.012, 0.012, 0.3, 0.004), '#5a4a32', 0, 0.045, 0.32); // the bolt
      add(cone(0.016, 0.05), steel(M), 0, 0.045, 0.49, Math.PI / 2, 0);
      break;
    }
    case 'staff': {
      add(new THREE.CylinderGeometry(0.026, 0.032, 1.85, 9), G, 0, 0.38, 0);
      for (const y of [0.2, -0.2]) add(new THREE.TorusGeometry(0.033, 0.009, 5, 12), H, 0, y, 0, Math.PI / 2); // grip bindings
      /** A bent piece of wood or metal along a curve (a crook, a claw, a knot), r thick. */
      const bend = (pts: [number, number, number][], r: number, c: string | THREE.Material) => {
        const curve = new THREE.CatmullRomCurve3(pts.map(([x, y, z]) => new THREE.Vector3(x, y, z)));
        const m = new THREE.Mesh(new THREE.TubeGeometry(curve, 16, r, 7, false), typeof c === 'string' ? lam(c) : c);
        m.castShadow = true; g.add(m); return m;
      };
      const head = w.head ?? (glow ? 'orb' : 'crook');
      const stone = glow ?? M;
      if (head === 'orb') {
        add(new THREE.CylinderGeometry(0.05, 0.035, 0.06, 9), H, 0, 1.3, 0);
        // a faceted stone held in four claws curling up and over it
        for (let k = 0; k < 4; k++) { const a = (k / 4) * Math.PI * 2 + Math.PI / 4, cx = Math.cos(a), cz = Math.sin(a); bend([[cx * 0.03, 1.32, cz * 0.03], [cx * 0.075, 1.4, cz * 0.075], [cx * 0.06, 1.5, cz * 0.06], [cx * 0.025, 1.53, cz * 0.025]], 0.011, H); }
        add(new THREE.IcosahedronGeometry(0.065, 0), stone, 0, 1.43, 0);
      } else if (head === 'gnarled') {
        // the wood twists up into a knot round a stone
        bend([[0, 1.28, 0], [0.04, 1.38, 0.02], [-0.03, 1.48, 0.04], [0.02, 1.58, -0.02], [-0.04, 1.62, -0.05]], 0.03, G);
        bend([[0.01, 1.4, 0], [0.06, 1.47, -0.03], [0.05, 1.55, 0.03]], 0.018, G);
        add(new THREE.IcosahedronGeometry(0.04, 0), stone, 0.0, 1.5, 0.05);
      } else if (head === 'forked') {
        for (const d of [1, -1]) { add(rbox(0.045, 0.2, 0.045, 0.012), G, 0, 1.4, d * 0.05, d * -0.3); add(rbox(0.04, 0.16, 0.04, 0.012), G, 0, 1.56, d * 0.09); }
        add(rbox(0.07, 0.06, 0.07, 0.02), H, 0, 1.3, 0);
      } else if (head === 'ringed') {
        add(new THREE.TorusGeometry(0.11, 0.016, 8, 24), steel(M), 0, 1.46, 0, 0, 0).rotation.y = Math.PI / 2;
        for (const z of [0.06, -0.06]) add(new THREE.TorusGeometry(0.03, 0.007, 6, 14), steel(A), 0, 1.36, z).rotation.y = Math.PI / 2; // rings that chime
        add(rbox(0.08, 0.06, 0.08, 0.02), H, 0, 1.3, 0);
      } else {
        add(new THREE.CylinderGeometry(0.04, 0.034, 0.08, 9), H, 0, 1.3, 0);
        // a shepherd's crook: up, over and down in one bend
        bend([[0, 1.3, 0], [0, 1.46, 0.01], [0, 1.56, 0.07], [0, 1.54, 0.15], [0, 1.45, 0.17], [0, 1.39, 0.14]], 0.026, G);
      }
      add(rbox(0.06, 0.06, 0.06, 0.02), A, 0, -0.54, 0);
      break;
    }
  }
  // Its metal parts (head, blade, edge, the dark of a pick's spike) take the light as metal does, not as paint
  const metals = new Map<THREE.Material, THREE.Material>([[lam(M), steel(M)], [lam(edge), steel(edge, 110)], [lam(dark), steel(dark, 40)]]);
  g.traverse((o) => { const mm = o as THREE.Mesh; if (mm.isMesh && metals.has(mm.material as THREE.Material)) mm.material = metals.get(mm.material as THREE.Material)!; });
  return g;
}

/** Something in the left hand. Shields face out from the forearm; the rest hang or are carried. */
export function offhandMesh(o: OffhandModel): THREE.Group {
  const g = new THREE.Group();
  const add = (geo: THREE.BufferGeometry, color: string | THREE.Material, x: number, y: number, z: number, rx = 0, ry = 0, rz = 0) => {
    const m = new THREE.Mesh(geo, typeof color === 'string' ? lam(color) : color);
    m.position.set(x, y, z);
    m.rotation.set(rx, ry, rz);
    m.castShadow = true;
    g.add(m);
    return m;
  };
  const glow = o.glow ? new THREE.MeshLambertMaterial({ color: o.glow, emissive: new THREE.Color(o.glow).multiplyScalar(0.8) }) : null;
  switch (o.family) {
    case 'heater':
    case 'kite':
    case 'tower':
    case 'round':
    case 'buckler': {
      // The shield stands off the outside of the forearm, its face outward (+x)
      const dims = { heater: [0.56, 0.62], kite: [0.5, 0.86], tower: [0.66, 1.0], round: [0.66, 0.66], buckler: [0.34, 0.34] }[o.family];
      const [w, h] = dims;
      add(rbox(0.06, h, w, o.family === 'round' || o.family === 'buckler' ? 0.2 : 0.06), o.face, 0.1, -0.06, 0);
      add(rbox(0.07, h + 0.04, 0.04, 0.01), o.rim, 0.1, -0.06, w / 2);
      add(rbox(0.07, h + 0.04, 0.04, 0.01), o.rim, 0.1, -0.06, -w / 2);
      add(rbox(0.07, 0.04, w + 0.04, 0.01), o.rim, 0.1, -0.06 + h / 2, 0);
      // The back of it: three boards, and the two straps the arm goes through
      for (const k of [-1, 0, 1]) add(rbox(0.014, h * 0.92, w * 0.27, 0.006), k ? '#6e4e30' : '#7a5836', 0.066, -0.06, k * w * 0.29);
      for (const y of [0.1, -0.16]) add(rbox(0.018, 0.05, w * 0.56, 0.006), '#3a281a', 0.054, y * (h / 0.62), 0);
      if (o.family === 'heater' || o.family === 'kite') {
        // The point at the bottom
        add(rbox(0.06, h * 0.32, w * 0.55, 0.04), o.face, 0.1, -0.06 - h / 2 - h * 0.1, 0);
        add(rbox(0.06, h * 0.18, w * 0.25, 0.03), o.face, 0.1, -0.06 - h / 2 - h * 0.28, 0);
      } else add(rbox(0.07, 0.04, w + 0.04, 0.01), o.rim, 0.1, -0.06 - h / 2, 0);
      if (o.boss) add(rbox(0.06, 0.14, 0.14, 0.05), o.boss, 0.14, -0.04, 0);
      if (o.emblem) {
        add(rbox(0.01, h * 0.6, 0.06, 0.01), o.emblem, 0.135, -0.06, 0);
        add(rbox(0.01, 0.06, w * 0.6, 0.01), o.emblem, 0.135, 0.02, 0);
      }
      if (glow) add(rbox(0.02, 0.08, 0.08, 0.02), glow, 0.15, 0.12, 0);
      break;
    }
    case 'lantern': {
      add(rbox(0.02, 0.18, 0.02, 0.005), o.rim, 0, -0.1, 0); // the bail
      add(rbox(0.16, 0.04, 0.16, 0.01), o.rim, 0, -0.2, 0);
      add(rbox(0.13, 0.18, 0.13, 0.02), glow ?? o.face, 0, -0.31, 0);
      for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) add(rbox(0.02, 0.2, 0.02, 0.005), o.rim, x * 0.07, -0.31, z * 0.07);
      add(rbox(0.16, 0.04, 0.16, 0.01), o.rim, 0, -0.42, 0);
      break;
    }
    case 'tome': {
      add(rbox(0.08, 0.3, 0.24, 0.02), o.face, 0.04, -0.12, 0.06);
      add(rbox(0.06, 0.28, 0.22, 0.01), '#e8dcc0', 0.04, -0.12, 0.07); // pages
      add(rbox(0.09, 0.3, 0.03, 0.01), o.rim, 0.04, -0.12, -0.06); // the spine
      if (o.emblem) add(rbox(0.01, 0.08, 0.08, 0.01), o.emblem, 0.085, -0.1, 0.06);
      if (glow) add(rbox(0.01, 0.05, 0.05, 0.01), glow, 0.086, -0.2, 0.06);
      break;
    }
    case 'horn': {
      for (let i = 0; i < 4; i++) add(rbox(0.07 + i * 0.02, 0.12, 0.07 + i * 0.02, 0.03), i === 3 ? o.rim : o.face, 0, -0.06 - i * 0.1, i * i * 0.02, i * 0.12);
      add(rbox(0.02, 0.3, 0.02, 0.005), o.rim, -0.06, -0.15, 0.05); // the baldric strap
      break;
    }
    case 'focus': {
      add(rbox(0.04, 0.16, 0.04, 0.01), o.rim, 0, -0.06, 0);
      add(rbox(0.12, 0.16, 0.12, 0.04), glow ?? o.face, 0, -0.2, 0).rotation.y = Math.PI / 4;
      add(rbox(0.06, 0.06, 0.06, 0.02), o.rim, 0, -0.32, 0);
      break;
    }
  }
  return g;
}

/**
 * An instrument being played: the body is carried on the torso where it's played from (a whistle at
 * the mouth, a lute across the belly, the pipes' bag under the left arm), and anything worked by the
 * right hand (a bow, a beater, the gurdy's crank) goes in the hand. The torso faces +z.
 */
function instrumentMesh(v: InstrumentVoice): { body: THREE.Group; hand: THREE.Group | null } {
  const body = new THREE.Group(), hand = new THREE.Group();
  const put = (gr: THREE.Group, geo: THREE.BufferGeometry, color: string, x: number, y: number, z: number, rx = 0, ry = 0, rz = 0) => {
    const m = new THREE.Mesh(geo, lam(color));
    m.position.set(x, y, z);
    m.rotation.set(rx, ry, rz);
    m.castShadow = true;
    gr.add(m);
    return m;
  };
  const wood = '#8a4a22', dark = '#3a2414', brass = '#d8a84a', gut = '#e8dcb0';
  switch (v) {
    case 'whistle':
    case 'bone': {
      // From the lips, down and forward, with the finger holes on top
      const pipe = new THREE.Group();
      pipe.position.set(0, 0.95, 0.27);
      pipe.rotation.x = 1.05;
      body.add(pipe);
      const c = v === 'bone' ? '#e8dcc0' : '#c8ccd0';
      put(pipe, rbox(0.035, 0.36, 0.035, 0.01), c, 0, -0.18, 0);
      put(pipe, rbox(0.042, 0.06, 0.042, 0.01), v === 'bone' ? '#b8a888' : '#3a3d42', 0, -0.01, 0);
      for (let i = 0; i < 6; i++) put(pipe, rbox(0.012, 0.012, 0.01, 0.003), '#2a2622', 0, -0.12 - i * 0.035, 0.018);
      if (v === 'bone') for (const y of [-0.1, -0.3]) put(pipe, rbox(0.04, 0.012, 0.04, 0.004), '#8a7a5a', 0, y, 0); // carved bands
      return { body, hand: null };
    }
    case 'fiddle': {
      // Under the chin on the left shoulder, the neck out along the left arm
      const f = new THREE.Group();
      f.position.set(0.14, 0.66, 0.2);
      f.rotation.set(0, -0.5, Math.PI / 2 - 0.25);
      body.add(f);
      put(f, rbox(0.17, 0.13, 0.07, 0.03), wood, 0, 0.07, 0);
      put(f, rbox(0.13, 0.05, 0.068, 0.015), shade(wood, 0.85), 0, 0, 0); // the waist
      put(f, rbox(0.19, 0.15, 0.07, 0.035), wood, 0, -0.08, 0);
      put(f, rbox(0.03, 0.04, 0.012, 0.005), dark, 0, -0.04, 0.036); // the bridge
      put(f, rbox(0.04, 0.26, 0.03, 0.01), dark, 0, 0.27, 0.01); // the neck
      put(f, rbox(0.045, 0.06, 0.05, 0.02), dark, 0, 0.42, 0); // the scroll
      put(f, rbox(0.04, 0.12, 0.01, 0.004), '#1a1410', 0, -0.13, 0.036); // the chin rest
      // The bow, in the right hand, across the strings
      put(hand, rbox(0.012, 0.6, 0.012, 0.004), dark, 0, -0.04, 0.24, Math.PI / 2 - 0.15);
      put(hand, rbox(0.006, 0.54, 0.02, 0.002), gut, 0, -0.07, 0.25, Math.PI / 2 - 0.15);
      return { body, hand };
    }
    case 'lute':
    case 'gurdy': {
      // Across the belly, the neck up and out to the left
      const l = new THREE.Group();
      l.position.set(-0.02, 0.32, 0.24);
      l.rotation.set(0.15, 0, v === 'lute' ? -0.85 : -1.45);
      body.add(l);
      if (v === 'lute') {
        put(l, rbox(0.3, 0.34, 0.16, 0.12), '#a0602a', 0, -0.04, 0);
        put(l, rbox(0.07, 0.07, 0.01, 0.03), '#2a1810', 0, 0, 0.081); // the rose
        put(l, rbox(0.05, 0.36, 0.035, 0.01), dark, 0, 0.3, 0.02);
        put(l, rbox(0.06, 0.12, 0.03, 0.01), dark, 0, 0.5, -0.03, -0.6); // the pegbox, bent back
        for (const x of [-0.015, 0, 0.015]) put(l, rbox(0.003, 0.5, 0.003, 0.001), gut, x, 0.15, 0.045);
      } else {
        // Hurdy-gurdy: a deep box, the key-box on top, the wheel's cover, and the crank
        put(l, rbox(0.24, 0.42, 0.16, 0.06), '#7a4a26', 0, 0, 0);
        put(l, rbox(0.1, 0.3, 0.05, 0.015), dark, 0, 0.04, 0.09);
        for (let i = 0; i < 6; i++) put(l, rbox(0.02, 0.02, 0.03, 0.005), '#e8dcc0', 0.06, -0.06 + i * 0.04, 0.1);
        put(l, rbox(0.2, 0.08, 0.17, 0.04), shade('#7a4a26', 0.8), 0, -0.22, 0);
        put(hand, rbox(0.03, 0.03, 0.1, 0.008), brass, 0, -0.02, 0.05); // the crank handle
      }
      return { body, hand: v === 'gurdy' ? hand : null };
    }
    case 'harp': {
      // A small harp on the chest: soundbox, neck and pillar, strings between
      const h = new THREE.Group();
      h.position.set(0.04, 0.42, 0.28);
      h.rotation.set(0, 0.25, 0);
      body.add(h);
      put(h, rbox(0.06, 0.46, 0.09, 0.02), wood, 0.12, 0, 0, 0, 0, 0.2); // soundbox, leaning
      put(h, rbox(0.3, 0.05, 0.05, 0.02), wood, 0.0, 0.24, 0, 0, 0, -0.15); // neck
      put(h, rbox(0.04, 0.44, 0.04, 0.015), dark, -0.14, 0.02, 0); // pillar
      put(h, rbox(0.05, 0.05, 0.05, 0.02), brass, -0.14, 0.26, 0);
      for (let i = 0; i < 6; i++) put(h, rbox(0.004, 0.36 - i * 0.04, 0.004, 0.001), brass, 0.08 - i * 0.04, 0.02 + i * 0.02, 0);
      return { body, hand: null };
    }
    case 'drum': {
      // A frame drum held up in the left hand, struck with a beater in the right
      const d = new THREE.Group();
      d.position.set(0.22, 0.52, 0.3);
      d.rotation.set(0, -0.6, 0);
      body.add(d);
      put(d, new THREE.CylinderGeometry(0.2, 0.2, 0.06, 18), '#6a4a2a', 0, 0, 0, Math.PI / 2);
      put(d, new THREE.CylinderGeometry(0.186, 0.186, 0.066, 18), '#e0cfa0', 0, 0, 0.002, Math.PI / 2); // the skin
      put(d, rbox(0.04, 0.2, 0.02, 0.008), dark, 0, 0, -0.04); // the cross-brace behind
      put(hand, rbox(0.02, 0.26, 0.02, 0.006), dark, 0, -0.02, 0.1, Math.PI / 2);
      put(hand, rbox(0.045, 0.06, 0.045, 0.02), '#c8b088', 0, -0.02, 0.24);
      return { body, hand };
    }
    case 'horn': {
      // A coiled post horn at the mouth, the bell forward
      const h = new THREE.Group();
      h.position.set(0, 0.9, 0.28);
      body.add(h);
      put(h, rbox(0.03, 0.03, 0.12, 0.01), brass, 0, 0, 0);
      for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; put(h, rbox(0.035, 0.035, 0.07, 0.012), brass, Math.cos(a) * 0.09, -0.06 + Math.sin(a) * 0.09, 0.12, 0, a, 0); }
      put(h, new THREE.ConeGeometry(0.08, 0.14, 10, 1, true), brass, 0, -0.06, 0.28, Math.PI / 2);
      return { body, hand: null };
    }
    case 'pipes': {
      // The bag under the left arm, three drones over the shoulder, the chanter down in front
      put(body, rbox(0.2, 0.2, 0.26, 0.08), '#4a2a3a', 0.3, 0.42, 0.04);
      for (let i = 0; i < 3; i++) {
        const len = [0.62, 0.48, 0.48][i];
        put(body, rbox(0.035, len, 0.035, 0.01), dark, 0.3 + i * 0.03 - 0.03, 0.5 + len / 2, -0.06 - i * 0.06, -0.35, 0, -0.25);
        put(body, rbox(0.05, 0.04, 0.05, 0.015), '#e8dcc0', 0.3 + i * 0.03 - 0.03 - Math.sin(0.25) * len, 0.5 + len - 0.02, -0.06 - i * 0.06 - Math.sin(0.35) * len * 0.5);
      }
      put(body, rbox(0.035, 0.4, 0.035, 0.01), dark, 0.04, 0.6, 0.3, 0.35);
      put(body, rbox(0.05, 0.05, 0.05, 0.015), '#e8dcc0', 0.04, 0.42, 0.37);
      put(body, rbox(0.02, 0.14, 0.02, 0.006), dark, 0.0, 0.9, 0.24, 0.9); // the blowpipe
      return { body, hand: null };
    }
  }
  return { body, hand: null };
}

const TOOLS = new Set<string>(['sword', 'bronzeSword', 'pickaxe', 'hatchet', 'rod', 'forbiddenRod', 'hammer', 'tongs', 'cards', 'broom', 'hat', 'quill', 'baby', 'pole', 'span', 'book', 'club']);

function heldMesh(kind: HeldItem): THREE.Group {
  // The plain swords the watch and the townsfolk carry: the same make as anyone's, steel or bronze
  if (kind === 'sword') return weaponMesh({ family: 'sword', metal: '#b4bcc6', hilt: '#3a3d42', grip: '#4a2e1c', guard: 'bar', pommel: 'wheel', head: 'fuller' });
  if (kind === 'bronzeSword') return weaponMesh({ family: 'sword', metal: '#d6a052', hilt: '#c08a42', grip: '#4a2e1c', guard: 'bar', pommel: 'cap', head: 'leaf' });
  const g = new THREE.Group();
  const add = (geo: THREE.BufferGeometry, color: string, x: number, y: number, z: number, rx = 0, rz = 0) => {
    const m = new THREE.Mesh(geo, lam(color));
    m.position.set(x, y, z);
    m.rotation.set(rx, 0, rz);
    m.castShadow = true;
    g.add(m);
  };
  const wood = '#6e4a2c', iron = '#8e959e', dark = '#3a3d42', bronze = '#c08a42';
  switch (kind) {
    case 'pickaxe':
      add(rbox(0.06, 0.95, 0.06, 0.02), wood, 0, 0.3, 0);
      add(rbox(0.08, 0.1, 0.62, 0.02), iron, 0, 0.74, 0.0);
      add(new THREE.ConeGeometry(0.045, 0.16, 4), iron, 0, 0.74, 0.38, Math.PI / 2);
      add(new THREE.ConeGeometry(0.045, 0.16, 4), iron, 0, 0.74, -0.38, -Math.PI / 2);
      break;
    case 'hatchet':
      add(rbox(0.06, 0.75, 0.06, 0.02), wood, 0, 0.25, 0);
      add(rbox(0.06, 0.24, 0.26, 0.02), iron, 0, 0.56, 0.12);
      break;
    case 'rod':
      add(new THREE.CylinderGeometry(0.018, 0.03, 2.2, 5), '#8a6a3a', 0, 1.0, 0);
      add(new THREE.CylinderGeometry(0.06, 0.06, 0.08, 8), dark, 0, 0.1, 0.06, 0, Math.PI / 2);
      break;
    case 'forbiddenRod': {
      // The Forbidden Fishing Rod (data/content/hargrove.ts): tarred black, banded red and white like a toll bar, a brass
      // padlock hung off the reel and a paper tag on a string. The same length as any rod, so the line leaves its tip.
      add(new THREE.CylinderGeometry(0.018, 0.03, 2.2, 6), '#1e1a18', 0, 1.0, 0);
      for (let i = 0; i < 6; i++) add(new THREE.CylinderGeometry(0.026 - i * 0.0018, 0.027 - i * 0.0018, 0.1, 6), i % 2 ? '#f2ece0' : '#c41e1a', 0, 0.45 + i * 0.26, 0);
      add(new THREE.CylinderGeometry(0.065, 0.065, 0.08, 10), '#3a3430', 0, 0.1, 0.06, 0, Math.PI / 2);
      add(rbox(0.07, 0.07, 0.03, 0.01), '#d8b04a', 0, 0.0, 0.13);
      add(new THREE.TorusGeometry(0.022, 0.007, 4, 8, Math.PI), '#c8c4bc', 0, 0.045, 0.13);
      add(rbox(0.07, 0.04, 0.004, 0.002), '#efe6d0', 0.05, 0.28, 0.03, 0, 0.3);
      break;
    }
    case 'club': {
      // a golf club, lent (game/Golf.ts): the shaft carries on down the line of the arms, and out a bit
      const b = new THREE.Group(), put = (geo: THREE.BufferGeometry, color: string, y: number, z: number) => { const m = new THREE.Mesh(geo, lam(color)); m.position.set(0, y, z); m.castShadow = true; b.add(m); return m; };
      put(new THREE.CylinderGeometry(0.02, 0.022, 0.3, 7), '#3a2416', 0, 0.02).rotation.x = Math.PI / 2; put(new THREE.CylinderGeometry(0.012, 0.014, 0.9, 7), '#c8ccd2', 0, 0.5).rotation.x = Math.PI / 2; put(rbox(0.13, 0.09, 0.07, 0.02), '#5a3418', 0, 0.97).position.x = 0.05; put(rbox(0.13, 0.07, 0.016, 0.005), '#d0a040', 0.012, 1.008).position.x = 0.05;
      b.rotation.x = -0.42; g.add(b);
      break;
    }
    case 'broom': {
      // a besom, held for sweeping: the stick runs down and a bit forward from the hand, and the twigs are on the floor (the 'sweep' pose)
      const b = new THREE.Group(), put = (geo: THREE.BufferGeometry, color: string, x: number, y: number, z: number, rz = 0) => { const m = new THREE.Mesh(geo, lam(color)); m.position.set(x, y, z); m.rotation.z = rz; m.castShadow = true; b.add(m); };
      put(new THREE.CylinderGeometry(0.02, 0.022, 1.2, 6), '#8a6a42', 0, -0.05, 0);
      for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2; put(rbox(0.045, 0.34, 0.045, 0.01), i % 2 ? '#7a5a34' : '#63482a', Math.sin(a) * 0.055, -0.74, Math.cos(a) * 0.045, Math.sin(a) * 0.16); }
      put(new THREE.CylinderGeometry(0.06, 0.07, 0.035, 8), '#b89a5a', 0, -0.6, 0); put(new THREE.CylinderGeometry(0.066, 0.076, 0.035, 8), '#b89a5a', 0, -0.68, 0);
      b.rotation.set(-1.03, 0, -0.42); g.add(b);
      break;
    }
    case 'hat': {
      // his hat, off, held in front of him by the brim in both hands (the standing pose looks for it)
      const felt = '#26304a', put = (geo: THREE.BufferGeometry, color: string, y: number) => { const m = new THREE.Mesh(geo, lam(color)); m.position.set(0.2, y, 0.02); m.castShadow = true; g.add(m); };
      put(new THREE.CylinderGeometry(0.215, 0.215, 0.022, 16), felt, -0.05); put(new THREE.CylinderGeometry(0.135, 0.115, 0.15, 14), felt, -0.13); put(new THREE.CylinderGeometry(0.139, 0.137, 0.035, 14), '#8a7a52', -0.075);
      break;
    }
    case 'span': break; // (nothing: he's holding his hands out to show how wide it is, and the standing pose looks for it)
    case 'pole': // a punt's pole, stood on its end in the hand
      add(new THREE.CylinderGeometry(0.024, 0.028, 3.3, 7), '#b8935a', 0, 0.75, 0); add(new THREE.CylinderGeometry(0.034, 0.026, 0.16, 7), dark, 0, -0.86, 0); add(new THREE.CylinderGeometry(0.032, 0.032, 0.05, 7), '#efe2bc', 0, 1.9, 0);
      break;
    case 'baby': {
      // somebody very small, in a shawl, across a lap (the seated pose makes room for her)
      const q = new THREE.Group(), put = (geo: THREE.BufferGeometry, color: string, x: number, y: number, z: number, rz = 0) => { const m = new THREE.Mesh(geo, lam(color)); m.position.set(x, y, z); m.rotation.z = rz; m.castShadow = true; q.add(m); };
      put(rbox(0.36, 0.17, 0.19, 0.075), '#efe6d2', -0.04, 0, 0); put(rbox(0.2, 0.185, 0.205, 0.08), '#c86a5a', -0.1, 0, 0); put(rbox(0.05, 0.19, 0.21, 0.02), '#e0c070', -0.02, 0, 0);
      put(new THREE.SphereGeometry(0.088, 12, 10), '#e8bc9c', 0.19, 0.035, 0); put(new THREE.SphereGeometry(0.096, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), '#f4eee0', 0.2, 0.035, 0, -1.25);
      for (const s of [-1, 1]) put(new THREE.SphereGeometry(0.01, 6, 5), '#2a2420', 0.175, 0.115, s * 0.03);
      q.position.set(0.25, 0.045, 0.0); q.rotation.set(0.42, -0.25, 0.1); q.scale.setScalar(1.3); g.add(q);
      break;
    }
    case 'quill': {
      const q = new THREE.Group(), put = (geo: THREE.BufferGeometry, color: string, y: number, x = 0) => { const m = new THREE.Mesh(geo, lam(color)); m.position.set(x, y, 0); q.add(m); };
      put(new THREE.CylinderGeometry(0.006, 0.002, 0.3, 5), '#efe6d0', 0.08); put(rbox(0.055, 0.19, 0.008, 0.003), '#f4efe2', 0.16, 0.014); put(new THREE.CylinderGeometry(0.004, 0.001, 0.03, 5), '#22222a', -0.085);
      q.position.set(0, -0.06, 0.03); q.rotation.set(1.15, 0, 0.35); g.add(q);
      break;
    }
    case 'book': {
      // a little book, open, held up in front by both hands (the 'read' pose)
      const q = new THREE.Group(), put = (geo: THREE.BufferGeometry, color: string, x: number, y: number, rz: number) => { const m = new THREE.Mesh(geo, lam(color)); m.position.set(x, y, 0); m.rotation.z = rz; q.add(m); };
      for (const s of [-1, 1]) {
        put(rbox(0.15, 0.012, 0.21, 0.004), '#8a3a2c', s * 0.072, 0, s * 0.2); put(rbox(0.138, 0.016, 0.195, 0.004), '#efe4c8', s * 0.07, 0.013, s * 0.2);
        for (let i = 0; i < 5; i++) { const m = new THREE.Mesh(rbox(0.095 - (i === 4 ? 0.04 : 0), 0.002, 0.008, 0.001), lam('#8a8070')); m.position.set(s * 0.07, 0.0225, -0.06 + i * 0.028); m.rotation.z = s * 0.2; q.add(m); }
      }
      q.position.set(0.095, 0.054, 0.123); q.rotation.set(2.639, 0.061, -2.797); g.add(q);
      break;
    }
    case 'hammer':
      add(rbox(0.05, 0.55, 0.05, 0.02), wood, 0, 0.18, 0);
      add(rbox(0.14, 0.12, 0.26, 0.02), dark, 0, 0.45, 0.04);
      break;
    case 'cards': {
      // a hand of cards fanned out, backs to the world (the tavern tables, game/TavernTable.ts)
      for (let i = 0; i < 6; i++) {
        const a = (i - 2.5) * 0.2;
        const c = new THREE.Mesh(rbox(0.11, 0.004, 0.16, 0.004), lam(i % 2 ? '#f4ecd8' : '#efe4cc'));
        c.position.set(Math.sin(a) * 0.06, 0.02 + i * 0.002, 0.1 + Math.cos(a) * 0.04);
        c.rotation.y = -a;
        g.add(c);
        const back = new THREE.Mesh(rbox(0.1, 0.002, 0.15, 0.003), lam('#7a1e1a'));
        back.position.set(c.position.x, c.position.y - 0.003, c.position.z);
        back.rotation.y = -a;
        g.add(back);
      }
      break;
    }
    case 'tongs':
      add(rbox(0.03, 0.7, 0.03, 0.01), dark, 0.025, 0.25, 0);
      add(rbox(0.03, 0.7, 0.03, 0.01), dark, -0.025, 0.25, 0);
      break;
  }
  return g;
}

const RIGHT = new THREE.Vector3(1, 0, 0);
const BQ = new THREE.Quaternion(), BV = new THREE.Vector3();
/** How far the thighs open (radians) for each metre a mount is wider than a horse. */
const SPREAD = 2.6;

/** How long a figure takes to go from the pose it's in to the next one (seconds): a blow or a dodge at once, the rest at ease. */
const FADE: Partial<Record<string, number>> = { attack: 0.07, cleave: 0.08, roll: 0.05, dash: 0.05, cast: 0.08, shoot: 0.08, stomp: 0.07, throw: 0.07, guard: 0.1, jump: 0.1, hit: 0.05, dead: 0.1, crouch: 0.08, sleep: 0.3, sit: 0.3, seated: 0.25 };
/** Poses in which the legs go the way you're moving whichever way you face. */
const STRAFES = new Set(['walk', 'run', 'attack', 'cleave', 'cast', 'shoot', 'throw', 'heal']);
const MO = moment(), QM = new THREE.Matrix4(), QX = new THREE.Vector3(), QY = new THREE.Vector3(), QZ = new THREE.Vector3();

export class Humanoid {
  readonly root = Object.assign(new THREE.Group(), { userData: { figure: true } as Record<string, unknown> });
  readonly body = new THREE.Group();
  private hips = new THREE.Group();
  private torso = new THREE.Group();
  /** (read by the portrait painter, ui/icons3d.ts, to frame the face) */
  readonly head = new THREE.Group();
  private armL = new THREE.Group();
  private armR = new THREE.Group();
  private foreL = new THREE.Group();
  private foreR = new THREE.Group();
  /** A long skirt's front and back (robe, gown, a coat's tails), hinged at the hips to swing with the legs (skirtSwing). */
  private skirtF: THREE.Group | null = null;
  private skirtB: THREE.Group | null = null;
  private legL = new THREE.Group();
  private legR = new THREE.Group();
  private shinL = new THREE.Group();
  private shinR = new THREE.Group();
  private readonly hands: ({ closed: THREE.Mesh; open: THREE.Mesh; fist: boolean } | null)[] = [null, null];
  private handR = new THREE.Group();
  private handL = new THREE.Group();
  private cape: THREE.Mesh | null = null;
  private held: THREE.Group | null = null;
  /** Holding a bow (drawn upright in front when shooting), and the quiver that goes with it. */
  private bow = false;
  private quiver: THREE.Group | null = null;
  /** A tool by name, or a weapon by its item id (its model comes from data/weapons.ts). */
  heldKind: HeldItem | string = 'none';
  private offhand: THREE.Group | null = null;
  /** An instrument being played: its body on the torso, and what the right hand works (a bow, a beater). */
  private instr: { voice: InstrumentVoice; body: THREE.Group; hand: THREE.Group | null } | null = null;
  /** A note just played, fading: drives a strike or a pluck in the pose. */
  private pulse = 0;
  offhandKind: string | null = null;
  private heldFamily = '';
  private offhandFamily = '';
  private phase = 0;
  private blink = 1 + Math.random() * 3;
  state: AnimState = 'idle';
  stateTime = 0;
  /** The guard held up (V), and what's left of a bash out of it (seconds of BASH_POSE): set by the game each frame. */
  guard = false;
  /** Which way the feet are going while the guard's up, against the way you face (1 on, -1 back, across: left 1), and a blow just taken on it (1, dying away). */
  guardStep = { on: 0, side: 0 };
  guardHit = 0;
  bashLeft = 0;
  private guardK = 0;
  /** In a fight, weapon up between blows; a blow just taken (1, dying away); and which way you're moving against the way you face (radians). */
  ready = false;
  private readyK = 0;
  flinch = 0;
  heading = 0;
  private hipTurn = 0;
  /** How long this swing takes (0: the family's usual), and a blow held drawn back ('hold') or let go from there ('go'): a foe's wind-up. */
  swingDur = 0;
  hold: 'hold' | 'go' | null = null;
  /** A spell gathering (0 not, to 1 ready): held up and building till it goes. */
  charge = 0;
  /** The pose being left (each joint's turn, the body's and the chest's place), and how far on from it. */
  private fromQ: THREE.Quaternion[] = [];
  private fromHeld: THREE.Quaternion | null = null;
  private fromBody = new THREE.Vector3();
  private fromChest = 0;
  private fade = 1;
  private fadeFor = 0;
  private wasState: AnimState | null = null;
  private wasTime = 0;
  private wasHeld: THREE.Group | null = null;
  /** 0..1 progress hint for one-shot actions (attack, mine, chop). */
  actionSpeed = 1;
  comboIndex = 0;
  private capeSwing = 0;
  /** Lowest point of the model through a dodge roll, sampled on first use (see rollFloorAt). */
  private rollFloor: Float32Array | null = null;
  private eyeLids: THREE.Mesh;

  constructor(public look: Appearance) {
    // A costume goes on over the clothes and armour; the figure is built from what shows
    this.look = look = wearing(look);
    const build = look.build ?? 1;
    // An elf stands a little taller, most of it in the leg (still under a two-high door at the tallest)
    const elf = look.race === 'elf', legK = elf ? 1.06 : 1;
    const s = (look.height ?? 1) * FIGURE * (elf ? 1.03 : 1);
    this.root.add(this.body);
    this.body.scale.setScalar(s);

    const part = (parent: THREE.Object3D, geo: THREE.BufferGeometry, color: string | THREE.Material, x: number, y: number, z: number) => {
      const m = new THREE.Mesh(geo, typeof color === 'string' ? lam(color) : color);
      m.position.set(x, y, z);
      m.castShadow = true;
      m.receiveShadow = true;
      parent.add(m);
      return m;
    };

    // Hips sit at the top of the legs; everything hangs from here.
    const fem = look.frame === 'f';
    const top = look.top ?? 0, legs = look.legs ?? 0, shoes = look.shoes ?? 0;
    const shirt = look.shirt ?? shade(look.trim, 0.9), hose = look.hose ?? shade(look.trousers, 0.8), belt = look.belt ?? '#3b2618';
    const long = top === 2 || top === 5; // robe and gown reach the shins
    this.hips.position.y = 0.04 + 0.82 * legK;
    this.body.add(this.hips);
    // (up under the belt, so there's never daylight between the trousers and the shirt)
    part(this.hips, rbox((fem ? 0.54 : 0.5) * build, 0.36, 0.3, 0.05), look.trousers, 0, 0.07, 0);

    // (a short skirt's legs are bare, or in hose; fishnets go over whatever's bare or hosed)
    const bare = legs === 4 ? (look.fishnet ? look.skin : hose) : hose;
    const net = look.fishnet ? fishnet(look.fishnet) : null;
    for (const [leg, shin, side] of [[this.legL, this.shinL, 1], [this.legR, this.shinR, -1]] as const) {
      leg.position.set(0.13 * side * build, -0.04, 0);
      leg.scale.y = legK;
      this.hips.add(leg);
      const thigh = legs === 3 ? 0.26 : 0.22;
      part(leg, rbox(thigh, 0.42, thigh + 0.02, 0.05), legs === 2 ? hose : legs === 4 ? bare : look.trousers, 0, -0.2, 0);
      if (net && (legs === 2 || legs === 4)) part(leg, rbox(thigh + 0.012, 0.4, thigh + 0.032, 0.05), net, 0, -0.21, 0).castShadow = false;
      shin.position.set(0, -0.4, 0);
      leg.add(shin);
      // Lower leg: trousers, or hose under breeches and kilts
      part(shin, rbox(legs === 3 ? 0.25 : 0.21, 0.24, legs === 3 ? 0.27 : 0.23, 0.05), legs === 1 || legs === 2 ? hose : legs === 4 ? bare : look.trousers, 0, -0.1, 0);
      if (net && legs !== 0 && legs !== 3) part(shin, rbox(0.222, 0.24, 0.242, 0.05), net, 0, -0.1, 0).castShadow = false;
      if (shoes === 1) part(shin, rbox(0.25, 0.42, 0.27, 0.05), look.boots, 0, -0.18, 0.01); // tall boots to the knee
      if (shoes === 2) {
        part(shin, rbox(0.22, 0.12, 0.31, 0.04), look.boots, 0, -0.37, 0.04);
        part(shin, rbox(0.17, 0.16, 0.18, 0.04), legs === 4 ? bare : hose, 0, -0.27, 0); // the ankle, in its stocking, between the shoe and the leg of the trousers
      } else {
        part(shin, rbox(0.25, 0.22, 0.32, 0.06), look.boots, 0, -0.32, 0.03);
      }
      part(shin, rbox(0.27, 0.06, 0.34, 0.03), shade(look.boots, 0.7), 0, -0.41, 0.03);
    }
    // A short skirt, flared, its hem trimmed
    if (legs === 4 && !long) {
      part(this.hips, rbox(0.56 * build, 0.2, 0.36, 0.04), look.trousers, 0, -0.06, 0);
      part(this.hips, rbox(0.64 * build, 0.12, 0.43, 0.04), look.trousers, 0, -0.19, 0);
      part(this.hips, rbox(0.66 * build, 0.035, 0.45, 0.012), look.trim, 0, -0.25, 0);
    }
    // A kilt over the thighs, pleated
    if (legs === 2 && !long) {
      part(this.hips, rbox(0.56 * build, 0.38, 0.34, 0.04), look.trousers, 0, -0.18, 0);
      for (let i = -2; i <= 2; i++) part(this.hips, rbox(0.02, 0.36, 0.35, 0.005), shade(look.trousers, 0.75), i * 0.1 * build, -0.18, 0);
    }

    this.torso.position.y = 0.06;
    this.hips.add(this.torso);
    // The upper body, by cut: a vest shows its shirt, a doublet is closer-fitted and buttoned
    const body = top === 3 ? shirt : look.tunic;
    const chestW = (fem ? 0.48 : 0.6) * build, waistW = (fem ? 0.41 : 0.54) * build;
    part(this.torso, rbox(waistW, 0.38, 0.32, 0.06), body, 0, 0.36, 0);
    part(this.torso, rbox(chestW, 0.24, 0.34, 0.07), body, 0, 0.58, 0);
    if (fem) part(this.torso, rbox(0.4 * build, 0.16, 0.09, 0.045), body, 0, 0.51, 0.165);
    part(this.torso, rbox(waistW + 0.02, 0.09, 0.35, 0.03), belt, 0, 0.16, 0);
    part(this.torso, rbox(0.1, 0.08, 0.04, 0.015), '#c8a040', 0, 0.16, 0.18);
    const hem = shade(look.tunic, 0.9);
    if (top === 0 || top === 4 || top === 6) part(this.torso, rbox(waistW + 0.02, 0.2, 0.34, 0.04), hem, 0, 0.03, 0); // skirt below the belt
    if (top === 1) for (let i = 0; i < 4; i++) part(this.torso, rbox(0.04, 0.04, 0.02, 0.01), look.trim, 0, 0.62 - i * 0.12, 0.17);
    if (top === 3) {
      // The vest: two front panels and a back over the shirt
      for (const side of [1, -1]) part(this.torso, rbox(0.2 * build, 0.5, 0.05, 0.02), look.tunic, side * 0.15 * build, 0.45, 0.16);
      part(this.torso, rbox(chestW, 0.5, 0.05, 0.02), look.tunic, 0, 0.45, -0.17);
    }
    if (top === 4) for (let i = 0; i < 4; i++) part(this.torso, rbox(waistW + 0.03, 0.015, 0.345, 0.005), shade(look.tunic, 0.78), 0, 0.28 + i * 0.12, 0);
    if (top === 6) for (const side of [1, -1]) part(this.torso, rbox(0.06, 0.62, 0.35, 0.01), belt, side * 0.1, 0.42, 0, );
    if (long) {
      // Robe and gown: a long skirt from the belt to the shins, a gown flaring wider
      // (in halves, front and back, each hinged at the hips where the legs are, swinging out with the leg that goes
      // furthest that way, so a stride never comes through the cloth: owner 2026-11-19, "legs clip through them";
      // narrow panels at the sides keep the shape)
      const w = (top === 5 ? 0.66 : 0.58) * build, d = top === 5 ? 0.46 : 0.38, cloth = top === 5 ? look.tunic : hem;
      const sF = (this.skirtF = new THREE.Group()), sB = (this.skirtB = new THREE.Group());
      for (const g of [sF, sB]) { g.position.set(0, -0.04, 0); this.hips.add(g); }
      for (const [g, sd] of [[sF, 1], [sB, -1]] as const) {
        part(g, rbox(w, 0.72, d / 2, 0.04), cloth, 0, -0.28, sd * d / 4);
        part(g, rbox(w + 0.02, 0.05, d / 2 + 0.01, 0.02), look.trim, 0, -0.62, sd * (d / 4 + 0.005));
      }
      for (const sx of [1, -1]) {
        part(this.hips, rbox(0.05, 0.7, d * 0.7, 0.02), shade(cloth, 0.94), sx * (w / 2 - 0.02), -0.31, 0);
        part(this.hips, rbox(0.06, 0.05, d * 0.7 + 0.01, 0.02), look.trim, sx * (w / 2 - 0.02), -0.66, 0);
      }
      if (top === 5 && !look.bodice) part(this.torso, rbox(0.12, 0.42, 0.02, 0.01), shirt, 0, 0.44, 0.17); // laced bodice
      if (look.underskirt) {
        // open down the front over the underskirt, its edges trimmed
        const sw = 0.28 * build;
        part(sF, rbox(sw, 0.7, 0.03, 0.01), look.underskirt, 0, -0.27, 0.235);
        for (const sx of [1, -1]) part(sF, rbox(0.04, 0.7, 0.03, 0.01), look.trim, sx * (sw / 2 + 0.02), -0.27, 0.24);
      }
    }
    if (top === 7) {
      // Long coat: tails at the back to the knee, and lapels
      // (hinged at the hips, so they swing back with a stride instead of the leg coming through them)
      const tails = (this.skirtB = new THREE.Group()); tails.position.set(0, -0.04, 0); this.hips.add(tails);
      part(tails, rbox(chestW, 0.6, 0.05, 0.02), look.tunic, 0, -0.02, -0.17);
      for (const side of [1, -1]) part(this.torso, rbox(0.08, 0.4, 0.03, 0.01), look.trim, side * 0.12, 0.5, 0.17);
    }
    if (look.bodice) {
      // the corset over the chest and waist, laced in the shirt's colour; the shirt above it
      part(this.torso, rbox(chestW * 0.86, 0.12, 0.03, 0.01), shirt, 0, 0.64, 0.17);
      part(this.torso, rbox(chestW * 0.74, 0.44, 0.04, 0.015), look.bodice, 0, 0.38, 0.17);
      for (let k = 0; k < 4; k++) for (const rz of [0.7, -0.7]) { const l = part(this.torso, rbox(0.11, 0.022, 0.02, 0.005), shirt, 0, 0.24 + k * 0.1, 0.195); l.rotation.z = rz; }
    }
    if (look.openNeck) {
      // laced open at the neck, the chest showing
      part(this.torso, rbox(0.16, 0.3, 0.03, 0.01), look.skin, 0, 0.55, 0.17);
      for (let k = 0; k < 2; k++) for (const rz of [0.8, -0.8]) { const l = part(this.torso, rbox(0.15, 0.02, 0.02, 0.005), shade(look.tunic, 0.6), 0, 0.5 + k * 0.1, 0.19); l.rotation.z = rz; }
    }
    // Collar trim
    part(this.torso, rbox(0.3, 0.06, 0.34, 0.02), look.trim, 0, 0.71, 0);
    if (look.apron) part(this.torso, rbox(0.42, 0.62, 0.04, 0.02), '#5a3a24', 0, 0.28, 0.18);
    if (look.braces) {
      for (const sd of [1, -1]) for (const z of [0.185, -0.185]) part(this.torso, rbox(0.055, 0.66, 0.02, 0.008), look.braces, sd * 0.1, 0.36, z);
      part(this.torso, rbox(chestW + 0.02, 0.05, 0.38, 0.015), look.braces, 0, 0.18, 0);
      part(this.torso, rbox(0.1, 0.07, 0.02, 0.01), shade(look.braces, 1.6), 0, 0.18, 0.19);
    }
    if (look.shoulderPads) {
      for (const side of [1, -1]) part(this.torso, rbox(0.26, 0.15, 0.36, 0.06), look.shoulderPads, side * (fem ? 0.3 : 0.34) * build, 0.68, 0);
    }

    // Head
    this.head.position.set(0, 0.76, 0);
    this.torso.add(this.head);
    part(this.head, rbox(0.14, 0.08, 0.14, 0.03), look.skin, 0, 0.02, 0);
    const faceMat = new THREE.MeshLambertMaterial({ map: faceTexture(look), ...(elf ? { emissiveMap: eyeGlowTexture(look), emissive: new THREE.Color('#ffffff'), emissiveIntensity: 1.3 } : {}) });
    const skinMat = lam(look.skin);
    const headGeo = rbox(0.44, 0.46, 0.42, 0.07);
    const headMesh = new THREE.Mesh(headGeo, skinMat);
    headMesh.position.set(0, 0.28, 0);
    headMesh.castShadow = true;
    this.head.add(headMesh);
    const faceQuad = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.42), faceMat);
    faceQuad.position.set(0, 0.28, 0.212);
    this.head.add(faceQuad);
    this.eyeLids = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.05), skinMat);
    this.eyeLids.position.set(0, 0.305, 0.215);
    this.eyeLids.visible = false;
    this.head.add(this.eyeLids);
    if (look.bones) {
      // A skull: deep sockets with a light in them, the nose's hole, a row of teeth; and the chest open,
      // ribs and a spine over the dark inside
      const dark = '#14120e', bone = look.skin;
      for (const side of [1, -1]) {
        part(this.head, rbox(0.12, 0.11, 0.02, 0.02), dark, side * 0.1, 0.31, 0.216);
        part(this.head, rbox(0.04, 0.04, 0.02, 0.01), look.eyes, side * 0.1, 0.31, 0.224);
      }
      part(this.head, rbox(0.06, 0.07, 0.02, 0.01), dark, 0, 0.22, 0.216);
      part(this.head, rbox(0.26, 0.07, 0.02, 0.01), dark, 0, 0.12, 0.216);
      for (let i = -2; i <= 2; i++) part(this.head, rbox(0.035, 0.05, 0.02, 0.005), bone, i * 0.05, 0.12, 0.222);
      part(this.torso, rbox(chestW * 0.8, 0.46, 0.02, 0.01), dark, 0, 0.47, 0.172);
      part(this.torso, rbox(0.06, 0.46, 0.02, 0.01), bone, 0, 0.47, 0.18);
      for (let i = 0; i < 4; i++) part(this.torso, rbox(chestW * (0.76 - i * 0.07), 0.04, 0.02, 0.01), bone, 0, 0.64 - i * 0.1, 0.182);
    }
    // Ears, and an earring
    if (!elf) for (const side of [1, -1]) part(this.head, rbox(0.06, 0.12, 0.08, 0.02), look.skin, side * 0.23, 0.27, 0);
    else {
      // An elf's: long, swept up and back to a point past the crown's height, the inside a shade darker;
      // under a helm or a close hood only the root shows
      const hid = !!look.helm || ['hood', 'coif', 'cowl', 'sealhood', 'sabrehood', 'sheet', 'sack', 'skull', 'turnip', 'pumpkin', 'snowhead', 'harehead'].includes(look.hat ?? 'none');
      for (const side of [1, -1]) {
        part(this.head, rbox(0.055, 0.13, 0.09, 0.02), look.skin, side * 0.232, 0.26, -0.005);
        if (hid) continue;
        const ear = new THREE.Group();
        ear.position.set(side * 0.24, 0.29, -0.03);
        ear.rotation.set(-0.95, 0, -side * 0.6);
        this.head.add(ear);
        part(ear, rbox(0.045, 0.17, 0.085, 0.02), look.skin, 0, 0.08, 0);
        part(ear, rbox(0.035, 0.1, 0.055, 0.015), look.skin, 0, 0.19, -0.005);
        part(ear, rbox(0.022, 0.06, 0.03, 0.008), look.skin, 0, 0.26, -0.01);
        part(ear, rbox(0.012, 0.14, 0.045, 0.006), shade(look.skin, 0.8), side * 0.018, 0.09, 0.012);
      }
    }
    if (look.earring) part(this.head, rbox(0.03, 0.06, 0.03, 0.01), look.earring, 0.25, 0.18, 0.01);
    if (look.choker) {
      // close round the neck, under the jaw, with a small drop at the front
      part(this.head, rbox(0.3, 0.045, 0.27, 0.012), look.choker, 0, -0.005, -0.01);
      part(this.head, rbox(0.045, 0.06, 0.02, 0.008), look.choker === '#0c0a0e' ? '#7a0e18' : shade(look.choker, 1.35), 0, -0.04, 0.13);
    }
    // The nose, standing out from the face (broader on a broad frame). It ends at the painted nose
    // shadow (face row 41), well above the mouth (rows 46-49), so the camera looking down sees both.
    const nw = look.frame === 'f' ? 0.06 : 0.07;
    part(this.head, rbox(nw, 0.075, 0.035, 0.014), shade(look.skin, 0.96), 0, 0.263, 0.226);
    this.buildBeard(part);
    this.buildHair(part);
    this.buildHelm(part);

    // Arms
    // Sleeves are the shirt's under a doublet, vest or jerkin
    const sleeve = look.sleeves ?? (top === 1 || top === 3 || top === 6 ? shirt : look.tunic);
    const cuff = look.sleeves ? shade(look.sleeves, 0.7) : look.trim;
    for (const [arm, fore, side] of [[this.armL, this.foreL, 1], [this.armR, this.foreR, -1]] as const) {
      const own = side < 0 && look.oddSleeve ? look.oddSleeve : sleeve;
      arm.position.set((fem ? 0.33 : 0.37) * side * build, 0.64, 0);
      this.torso.add(arm);
      part(arm, rbox(fem ? 0.16 : 0.18, 0.32, fem ? 0.18 : 0.2, 0.05), own, 0, -0.13, 0);
      if (look.puff) part(arm, rbox(fem ? 0.22 : 0.24, 0.2, fem ? 0.24 : 0.26, 0.07), shade(own, 1.04), 0, -0.07, 0); // puffed at the shoulder
      fore.position.set(0, -0.3, 0);
      arm.add(fore);
      if (look.shortSleeves) {
        part(fore, rbox(fem ? 0.14 : 0.16, 0.26, fem ? 0.16 : 0.18, 0.05), look.skin, 0, -0.1, 0);
        part(fore, rbox(0.2, 0.08, 0.22, 0.02), shade(own, 0.85), 0, 0.01, 0); // the frayed edge at the elbow
      } else {
        part(fore, rbox(fem ? 0.15 : 0.17, 0.26, fem ? 0.17 : 0.19, 0.05), shade(own, 0.95), 0, -0.1, 0);
        part(fore, rbox(0.19, 0.07, 0.21, 0.02), own === sleeve ? cuff : shade(own, 0.86), 0, -0.2, 0);
      }
      // A hand on the end of it (entities/hands.ts): round what it holds, or open
      const h = handMeshes(side === 1 ? -1 : 1, look.bracers?.style === 'plate' ? 'plate' : look.bracers?.style === 'leather' ? 'leather' : 'cloth', look.skin, look.gloves ?? null, look.bracers?.color ?? null, HAND_SIZE * (fem ? 0.93 : 1), (side === 1 ? look.jewels?.l : look.jewels?.r) ?? null);
      for (const m of [h.closed, h.open]) { m.position.set(0, side === 1 ? -0.3 : -0.32, m === h.closed ? 0.02 : 0); fore.add(m); }
      this.hands[side === 1 ? 0 : 1] = { ...h, fist: false };
    }
    this.handR.position.set(0, -0.32, 0.02);
    this.buildArmour(part, build, fem, chestW, waistW);
    this.buildGear(part, build, chestW, waistW, long, top);
    if (look.jewels) this.buildJewels(part);
    // whatever was hung round the hem of a long skirt (runes, tatters, trim) goes with the half it's on
    if (long && this.skirtF && this.skirtB) for (const m of [...this.hips.children]) {
      if (!(m as THREE.Mesh).isMesh || m.position.y > -0.1 || Math.abs(m.position.z) < 0.1) continue;
      const g = m.position.z > 0 ? this.skirtF : this.skirtB;
      g.add(m); m.position.y += 0.04;
    }
    this.foreR.add(this.handR);
    this.handL.position.set(0, -0.3, 0.02);
    this.foreL.add(this.handL);

    if (look.cape) {
      const capeGeo = new THREE.PlaneGeometry(0.62 * build, 1.0, 2, 6);
      capeGeo.translate(0, -0.5, 0);
      this.cape = new THREE.Mesh(capeGeo, look.capeDesign
        ? new THREE.MeshLambertMaterial({ map: capeTexture(look.cape, look.trim, look.capeDesign), side: THREE.DoubleSide })
        : new THREE.MeshLambertMaterial({ color: look.cape, side: THREE.DoubleSide }));
      this.cape.position.set(0, 0.72, -0.18);
      this.cape.castShadow = true;
      this.torso.add(this.cape);
      // A costume's torn cloak: strips of uneven length hanging off the hem, swinging with it
      const torn = look.gear?.tatters;
      if (torn) for (let k = 0; k < 8; k++) {
        const len = 0.1 + ((k * 7) % 5) * 0.045, w = 0.62 * build / 8;
        const strip = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.82, len), new THREE.MeshLambertMaterial({ color: k % 3 ? torn : shade(torn, 0.8), side: THREE.DoubleSide }));
        strip.position.set(-0.31 * build + (k + 0.5) * w, -1.0 - len / 2 + 0.01, 0.002 * (k % 2));
        strip.rotation.z = ((k * 5) % 3 - 1) * 0.06;
        this.cape.add(strip);
      }
    }
    if (look.ghost) this.haunt(look.ghost);
    this.root.traverse((o) => { o.userData.humanoid = this; });
  }

  /** A ghost (Becky White's): see-through and glowing, wisps where the legs were, motes drifting off. */
  private ghostMotes: THREE.Mesh[] = [];
  private haunt(glow: string): void {
    const tint = new THREE.Color(glow);
    this.body.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh || m.userData.plain) return;
      const mat = (m.material as THREE.MeshLambertMaterial).clone();
      mat.transparent = true; mat.opacity = 0.72; mat.depthWrite = false;
      // (pale and lit from within, each part in its own colour: the red is in the hair, the motes and the light about her)
      if (mat.emissive) mat.emissive = mat.color.clone().multiplyScalar(0.32).add(tint.clone().multiplyScalar(0.05));
      m.material = mat; m.castShadow = false;
    });
    for (const sh of [this.shinL, this.shinR]) sh.visible = false;
    const wisp = new THREE.MeshLambertMaterial({ color: '#e8e8f0', emissive: tint.clone().multiplyScalar(0.25), transparent: true, opacity: 0.42, depthWrite: false });
    for (let k = 0; k < 5; k++) {
      const len = 0.5 + (k % 3) * 0.2;
      const w = new THREE.Mesh(rbox(0.14 - (k % 2) * 0.04, len, 0.14, 0.04), wisp);
      w.position.set(-0.2 + k * 0.1, -0.55 - len / 2, k % 2 ? 0.06 : -0.05);
      w.rotation.z = (k - 2) * 0.08;
      w.userData.plain = true;
      this.hips.add(w);
    }
    const mote = new THREE.MeshBasicMaterial({ color: glow, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false });
    for (let k = 0; k < 9; k++) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.07, 0.07), mote);
      m.userData.plain = true; m.userData.k = k;
      this.root.add(m);
      this.ghostMotes.push(m);
    }
    const halo = new THREE.PointLight(glow, 0.45, 4);
    halo.position.y = 1.2;
    this.root.add(halo);
  }

  /** Facial hair in 3D: the jaw and chin, a moustache, chops and forks, shaded a little darker underneath. */
  private buildBeard(part: (p: THREE.Object3D, g: THREE.BufferGeometry, c: string, x: number, y: number, z: number) => THREE.Mesh): void {
    const fh = facialOf(this.look);
    if (!fh || fh === 2) return;
    const h = shade(this.look.hair, 0.95), d = shade(this.look.hair, 0.82);
    const b = (w: number, ht: number, dp: number, x: number, y: number, z: number, c = h) => part(this.head, rbox(w, ht, dp, 0.02), c, x, y, z);
    const moustache = () => { b(0.2, 0.04, 0.05, 0, 0.196, 0.238); for (const s of [1, -1]) b(0.05, 0.05, 0.04, s * 0.1, 0.175, 0.234, d); };
    const jaw = (low = 0) => {
      b(0.42, 0.11 + low, 0.06, 0, 0.105 - low / 2, 0.215);
      for (const s of [1, -1]) b(0.05, 0.24, 0.3, s * 0.215, 0.17, 0.06);
      b(0.3, 0.06 + low, 0.08, 0, 0.055 - low / 2, 0.205, d);
    };
    switch (fh) {
      case 1: jaw(); moustache(); break;
      case 3: moustache(); break;
      case 4: moustache(); b(0.12, 0.11, 0.06, 0, 0.1, 0.22); b(0.08, 0.05, 0.05, 0, 0.05, 0.21, d); break;
      case 5: for (const s of [1, -1]) b(0.04, 0.24, 0.3, s * 0.218, 0.17, 0.06); b(0.4, 0.05, 0.06, 0, 0.07, 0.205); break;
      case 6: jaw(0.04); moustache(); b(0.3, 0.22, 0.12, 0, -0.04, 0.17); b(0.2, 0.1, 0.1, 0, -0.18, 0.15, d); break;
      case 7: moustache(); for (const s of [1, -1]) b(0.08, 0.26, 0.16, s * 0.2, 0.16, 0.14); break;
      case 8: jaw(); moustache(); for (const s of [1, -1]) { b(0.1, 0.18, 0.1, s * 0.07, -0.04, 0.18); b(0.07, 0.08, 0.08, s * 0.08, -0.16, 0.17, d); } break;
    }
  }

  /**
   * Hair, built from pieces rather than a single cap: the crown with a few lighter tufts on top, the
   * temples and the nape, a fringe that's different for each style, and whatever hangs down. Under a
   * hat only what shows below its brim is built.
   */
  /** Armour over the clothes: the body, the shoulders, a tabard, the forearms, the legs and the feet. */
  private buildArmour(part: (p: THREE.Object3D, g: THREE.BufferGeometry, c: string, x: number, y: number, z: number) => THREE.Mesh, build: number, fem: boolean, chestW: number, waistW: number): void {
    const L = this.look, T = this.torso;
    const lit = (c: string) => shade(c, 1.18), deep = (c: string) => shade(c, 0.78);
    const ch = L.chestArmour;
    if (ch) {
      const c = ch.color, t = ch.trim ?? deep(c);
      if (ch.style === 'plate') {
        part(T, rbox(chestW + 0.06, 0.3, 0.4, 0.09), c, 0, 0.56, 0.01); // breastplate
        part(T, rbox(waistW + 0.05, 0.22, 0.38, 0.07), c, 0, 0.34, 0.01);
        part(T, rbox(0.04, 0.44, 0.03, 0.01), lit(c), 0, 0.46, 0.205); // the ridge down the middle
        for (let i = 0; i < 3; i++) part(T, rbox(waistW + 0.08 + i * 0.02, 0.07, 0.4 + i * 0.01, 0.02), i % 2 ? deep(c) : c, 0, 0.19 - i * 0.075, 0.01); // fauld
        part(T, rbox(chestW * 0.62, 0.05, 0.06, 0.015), t, 0, 0.7, 0.18); // the rolled edge at the neck
        for (const sd of [1, -1]) part(T, rbox(0.035, 0.035, 0.02, 0.008), t, sd * 0.16 * build, 0.6, 0.215); // rivets
      } else if (ch.style === 'scale') {
        part(T, rbox(chestW + 0.04, 0.54, 0.38, 0.07), deep(c), 0, 0.44, 0);
        for (let r = 0; r < 6; r++) for (let k = -2; k <= 2; k++) {
          const x = k * 0.11 * build + (r % 2 ? 0.055 : 0);
          if (Math.abs(x) > chestW / 2) continue;
          part(T, rbox(0.1, 0.075, 0.025, 0.015), (r + k) % 3 ? c : lit(c), x, 0.66 - r * 0.085, 0.195);
        }
        part(T, rbox(chestW * 0.66, 0.05, 0.06, 0.015), t, 0, 0.71, 0.17);
      } else if (ch.style === 'brigandine') {
        part(T, rbox(chestW + 0.05, 0.52, 0.39, 0.07), c, 0, 0.45, 0);
        for (let r = 0; r < 5; r++) for (let k = -2; k <= 2; k++) part(T, rbox(0.03, 0.03, 0.015, 0.008), t, k * 0.1 * build, 0.64 - r * 0.1, 0.2);
        for (const sd of [1, -1]) part(T, rbox(0.03, 0.5, 0.012, 0.005), deep(c), sd * 0.22 * build, 0.45, 0.2); // seams
      } else if (ch.style === 'cuirass') {
        part(T, rbox(chestW + 0.03, 0.48, 0.37, 0.08), c, 0, 0.46, 0);
        for (const y of [0.69, 0.23]) part(T, rbox(chestW + 0.04, 0.03, 0.375, 0.01), t, 0, y, 0); // stitched edges
        for (const sd of [1, -1]) {
          part(T, rbox(0.06, 0.03, 0.4, 0.01), t, sd * 0.17, 0.72, 0); // straps over the shoulders
          part(T, rbox(0.05, 0.05, 0.02, 0.01), '#c8a050', sd * 0.17, 0.5, 0.195); // buckles
        }
      } else {
        part(T, rbox(chestW + 0.03, 0.56, 0.37, 0.06), c, 0, 0.44, 0);
        for (let r = 0; r < 8; r++) part(T, rbox(chestW + 0.035, 0.012, 0.375, 0.004), r % 2 ? deep(c) : lit(c), 0, 0.68 - r * 0.065, 0); // the rows of rings
        part(T, rbox(waistW + 0.06, 0.16, 0.38, 0.04), c, 0, 0.08, 0); // the skirt of it
      }
    }
    const tb = L.tabard;
    if (tb) {
      for (const z of [0.205, -0.205]) {
        part(T, rbox(0.36 * build, 0.92, 0.025, 0.01), tb.color, 0, 0.22, z);
        part(T, rbox(0.37 * build, 0.04, 0.03, 0.01), tb.trim, 0, -0.22, z); // hem
        for (const sd of [1, -1]) part(T, rbox(0.025, 0.9, 0.03, 0.005), tb.trim, sd * 0.18 * build, 0.22, z); // edges
      }
      if (tb.emblem) {
        const e = part(T, rbox(0.13, 0.13, 0.012, 0.01), tb.emblem, 0, 0.48, 0.222);
        e.rotation.z = Math.PI / 4;
        part(T, rbox(0.04, 0.2, 0.014, 0.005), tb.emblem, 0, 0.3, 0.222);
      }
    }
    const sh = L.shoulders;
    if (sh && TROPHY_SHOULDERS.has(sh.style)) this.trophyShoulders(part as Part, sh, chestW, build);
    else if (sh) {
      const c = sh.color, t = sh.trim ?? deep(c);
      if (sh.style === 'mantle' || sh.style === 'fur') {
        // Over the shoulders and round the back of the neck
        const fur = sh.style === 'fur';
        part(T, rbox(chestW + 0.18, fur ? 0.16 : 0.12, 0.44, fur ? 0.07 : 0.04), c, 0, 0.7, 0);
        part(T, rbox(chestW + 0.08, fur ? 0.22 : 0.32, 0.05, 0.03), fur ? deep(c) : c, 0, fur ? 0.6 : 0.55, -0.21);
        if (fur) for (let k = -3; k <= 3; k++) part(T, rbox(0.08, 0.08 + (k % 2 ? 0.03 : 0), 0.08, 0.03), k % 2 ? lit(c) : c, k * 0.09 * build, 0.8, (k % 3) * 0.04);
        else part(T, rbox(chestW + 0.2, 0.03, 0.45, 0.01), t, 0, 0.64, 0); // its edge
      } else {
        for (const [arm, side] of [[this.armL, 1], [this.armR, -1]] as const) {
          if (sh.style === 'leather') {
            part(arm, rbox(0.25, 0.12, 0.28, 0.05), c, side * 0.02, 0.03, 0);
            part(arm, rbox(0.26, 0.025, 0.29, 0.01), t, side * 0.02, -0.03, 0);
            continue;
          }
          part(arm, rbox(0.28, 0.13, 0.31, 0.07), c, side * 0.025, 0.04, 0); // the cop over the point of the shoulder
          part(arm, rbox(0.26, 0.08, 0.29, 0.03), sh.style === 'layered' ? deep(c) : c, side * 0.04, -0.05, 0);
          if (sh.style === 'layered') part(arm, rbox(0.24, 0.07, 0.27, 0.03), c, side * 0.055, -0.12, 0);
          part(arm, rbox(0.29, 0.025, 0.32, 0.008), t, side * 0.025, -0.015, 0); // its rolled edge
          if (sh.style === 'spiked') for (const dz of [-0.07, 0.07]) {
            const sp = part(arm, new THREE.ConeGeometry(0.03, 0.14, 5), lit(c), side * 0.06, 0.15, dz);
            sp.rotation.z = -side * 0.4;
          }
        }
      }
    }
    const br = L.bracers;
    if (br) for (const fore of [this.foreL, this.foreR]) {
      if (br.style === 'plate') {
        part(fore, rbox(0.2, 0.2, 0.22, 0.05), br.color, 0, -0.13, 0);
        part(fore, rbox(0.17, 0.1, 0.17, 0.04), lit(br.color), 0, 0.02, -0.02); // the cop at the elbow
      } else {
        part(fore, rbox(0.19, 0.19, 0.21, 0.05), br.color, 0, -0.13, 0);
        for (const y of [-0.07, -0.13, -0.19]) part(fore, rbox(0.195, 0.012, 0.215, 0.004), br.trim ?? deep(br.color), 0, y, 0); // lacing
      }
    }
    const lg = L.legArmour;
    if (lg) {
      const c = lg.color, t = lg.trim ?? deep(c);
      if (lg.style === 'tassets' || lg.style === 'plate') for (const sd of [1, -1]) part(this.hips, rbox(0.22, 0.2, 0.05, 0.02), lg.style === 'plate' ? deep(c) : c, sd * 0.13 * build, -0.1, 0.17);
      for (const [leg, shin] of [[this.legL, this.shinL], [this.legR, this.shinR]] as const) {
        if (lg.style === 'plate') {
          part(leg, rbox(0.26, 0.3, 0.27, 0.06), c, 0, -0.17, 0.01); // cuisse
          part(leg, rbox(0.2, 0.11, 0.1, 0.03), lit(c), 0, -0.38, 0.13); // the knee cop
          part(shin, rbox(0.25, 0.22, 0.28, 0.05), c, 0, -0.09, 0.01); // greave
          part(shin, rbox(0.04, 0.2, 0.02, 0.01), lit(c), 0, -0.09, 0.15);
        } else if (lg.style === 'leather') {
          part(leg, rbox(0.24, 0.28, 0.06, 0.02), c, 0, -0.18, 0.12);
          part(shin, rbox(0.24, 0.2, 0.27, 0.05), c, 0, -0.09, 0.01);
          for (const y of [-0.03, -0.1, -0.17]) part(shin, rbox(0.245, 0.014, 0.275, 0.004), t, 0, y, 0.01); // wraps
        } else part(leg, rbox(0.24, 0.12, 0.05, 0.02), deep(c), 0, -0.18, 0.13);
      }
    }
    if (L.sabatons) for (const shin of [this.shinL, this.shinR]) {
      part(shin, rbox(0.27, 0.1, 0.34, 0.04), L.sabatons.color, 0, -0.33, 0.05);
      part(shin, rbox(0.25, 0.04, 0.12, 0.02), lit(L.sabatons.color), 0, -0.3, 0.17);
    }
  }

  /**
   * A trophy set's shoulders (data/trophies.ts): Verdigris's shell in three flaring plates with a ridge of
   * spines; the Glim's crystal grown through a dark mantle; a coil of the Mainspring with a gear on the
   * outside; the Old King's black plate with its upswept gold-edged flange and the barrow's cloth behind;
   * the Long Stair's plates laid like treads; Whitehair's long white pelt with a grey hood fallen behind; the
   * Warden's two little strongboxes, gold at every corner, a keyhole plate on the outside of each.
   */
  private trophyShoulders(part: Part, sh: NonNullable<Appearance['shoulders']>, chestW: number, build: number): void {
    const T = this.torso, c = sh.color, t = sh.trim ?? shade(c, 0.78), lit = shade(c, 1.2), deep = shade(c, 0.72);
    const glow = sh.glow ? glowMat(sh.glow) : null;
    for (const [arm, side] of [[this.armL, 1], [this.armR, -1]] as const) {
      switch (sh.style) {
        case 'shell': {
          part(arm, rbox(0.34, 0.13, 0.37, 0.07), c, side * 0.03, 0.08, 0);
          part(arm, rbox(0.35, 0.022, 0.38, 0.008), t, side * 0.03, 0.02, 0);
          const p2 = part(arm, rbox(0.33, 0.09, 0.35, 0.045), deep, side * 0.07, -0.03, 0); p2.rotation.z = side * 0.28;
          const p3 = part(arm, rbox(0.3, 0.08, 0.32, 0.04), c, side * 0.11, -0.11, 0); p3.rotation.z = side * 0.45;
          part(arm, rbox(0.31, 0.02, 0.33, 0.008), t, side * 0.12, -0.15, 0).rotation.z = side * 0.45;
          for (const dz of [-0.13, -0.045, 0.045, 0.13]) {
            const sp = part(arm, new THREE.ConeGeometry(0.032, 0.13 - Math.abs(dz) * 0.3, 5), lit, side * 0.02, 0.19, dz);
            sp.rotation.z = -side * 0.25;
          }
          // the green crust coming through the copper
          for (const [x, y, z] of [[0.12, 0.1, 0.12], [0.05, 0.13, -0.1], [0.16, -0.04, -0.06]]) part(arm, rbox(0.06, 0.03, 0.07, 0.01), t, side * x, y, z);
          break;
        }
        case 'crystal': {
          part(arm, rbox(0.3, 0.11, 0.33, 0.05), c, side * 0.03, 0.04, 0);
          part(arm, rbox(0.31, 0.022, 0.34, 0.008), shade(t, 0.8), side * 0.03, -0.01, 0);
          const mat = glowMat(sh.glow ?? t, 0.7);
          for (const [x, y, z, h, rz, rx] of [[0.06, 0.16, -0.06, 0.26, -0.5, -0.2], [0.0, 0.2, 0.07, 0.32, -0.2, 0.25], [0.15, 0.1, 0.09, 0.18, -0.9, 0.1], [0.12, 0.13, -0.12, 0.15, -0.8, -0.4]]) {
            const s = part(arm, new THREE.OctahedronGeometry(0.06, 0), mat, side * x, y, z);
            s.scale.set(0.7, h / 0.12, 0.7);
            s.rotation.set(rx, 0, side * rz);
          }
          break;
        }
        case 'coil': {
          part(arm, rbox(0.3, 0.12, 0.33, 0.06), c, side * 0.03, 0.03, 0);
          part(arm, rbox(0.28, 0.08, 0.31, 0.03), deep, side * 0.06, -0.07, 0);
          part(arm, rbox(0.31, 0.02, 0.34, 0.008), t, side * 0.03, -0.02, 0);
          for (let k = 0; k < 4; k++) {
            const ring = part(arm, new THREE.TorusGeometry(0.11 - k * 0.018, 0.02, 6, 16), lit, side * 0.02, 0.12 + k * 0.045, 0);
            ring.rotation.x = Math.PI / 2;
          }
          const gear = part(arm, new THREE.CylinderGeometry(0.1, 0.1, 0.03, 14), t, side * 0.175, -0.02, 0);
          gear.rotation.z = Math.PI / 2;
          for (let k = 0; k < 8; k++) {
            const a = (k / 8) * Math.PI * 2;
            part(arm, rbox(0.03, 0.04, 0.04, 0.005), t, side * 0.175, -0.02 + Math.sin(a) * 0.11, Math.cos(a) * 0.11).rotation.x = -a;
          }
          part(arm, new THREE.CylinderGeometry(0.03, 0.03, 0.05, 8), lit, side * 0.19, -0.02, 0).rotation.z = Math.PI / 2;
          break;
        }
        case 'regal': {
          part(arm, rbox(0.35, 0.15, 0.37, 0.07), c, side * 0.04, 0.05, 0);
          part(arm, rbox(0.36, 0.025, 0.38, 0.008), t, side * 0.04, -0.015, 0);
          const l2 = part(arm, rbox(0.33, 0.09, 0.35, 0.04), deep, side * 0.08, -0.07, 0); l2.rotation.z = side * 0.22;
          part(arm, rbox(0.34, 0.02, 0.36, 0.008), t, side * 0.09, -0.11, 0).rotation.z = side * 0.22;
          // the flange standing up toward the neck, gold along its edge
          const fl = part(arm, rbox(0.045, 0.22, 0.32, 0.015), c, -side * 0.09, 0.19, 0); fl.rotation.z = side * 0.32;
          part(arm, rbox(0.05, 0.025, 0.33, 0.006), t, -side * 0.055, 0.3, 0).rotation.z = side * 0.32;
          if (glow) part(arm, rbox(0.03, 0.06, 0.06, 0.01), glow, side * 0.215, 0.04, 0);
          break;
        }
        case 'stair':
          for (let k = 0; k < 3; k++) {
            const w = 0.32 - k * 0.06;
            part(arm, rbox(w, 0.08, 0.33 - k * 0.02, 0.03), k % 2 ? shade(c, 1.1) : c, side * (0.07 - k * 0.045), -0.02 + k * 0.075, 0);
            part(arm, rbox(w + 0.01, 0.02, 0.04, 0.006), t, side * (0.07 - k * 0.045), 0.02 + k * 0.075, 0.15 - k * 0.01); // each tread's gold lip
          }
          break;
        case 'strongbox': {
          part(arm, rbox(0.32, 0.17, 0.35, 0.03), c, side * 0.04, 0.07, 0);
          part(arm, rbox(0.33, 0.025, 0.36, 0.006), t, side * 0.04, 0.13, 0); // the lid's gold seam
          for (const dx of [-0.15, 0.15]) for (const dz of [-0.165, 0.165]) for (const dy of [-0.005, 0.145]) part(arm, rbox(0.045, 0.045, 0.045, 0.008), t, side * 0.04 + dx, dy, dz);
          // the keyhole plate on the outside, and the strap under the box
          part(arm, rbox(0.012, 0.09, 0.08, 0.004), t, side * 0.205, 0.07, 0);
          part(arm, rbox(0.006, 0.04, 0.018, 0.002), '#0c0c10', side * 0.213, 0.065, 0);
          const lame = part(arm, rbox(0.3, 0.07, 0.33, 0.03), deep, side * 0.08, -0.05, 0); lame.rotation.z = side * 0.25;
          part(arm, rbox(0.31, 0.018, 0.34, 0.006), t, side * 0.09, -0.085, 0).rotation.z = side * 0.25;
          if (glow) part(arm, rbox(0.006, 0.02, 0.01, 0.002), glow, side * 0.214, 0.065, 0);
          break;
        }
        case 'crabclaw': {
          // Agnes's hermit: a round of shell, and a claw standing up off it with its two tips not quite shut
          part(arm, rbox(0.33, 0.14, 0.36, 0.07), c, side * 0.03, 0.06, 0);
          part(arm, rbox(0.34, 0.022, 0.37, 0.008), t, side * 0.03, 0.0, 0);
          const palm = part(arm, rbox(0.15, 0.2, 0.17, 0.06), lit, side * 0.09, 0.2, 0); palm.rotation.z = -side * 0.35;
          for (const [dz, h, tilt] of [[0.055, 0.19, -0.3], [-0.055, 0.14, 0.4]] as const) { const tip = part(arm, new THREE.ConeGeometry(0.045, h, 5), t, side * 0.15, 0.34, dz); tip.rotation.set(tilt, 0, -side * 0.3); }
          for (const dz of [-0.14, 0, 0.14]) part(arm, rbox(0.03, 0.03, 0.03, 0.01), t, side * 0.2, 0.05, dz);
          const lame = part(arm, rbox(0.3, 0.08, 0.32, 0.04), deep, side * 0.08, -0.06, 0); lame.rotation.z = side * 0.28;
          break;
        }
        case 'streetlamp': {
          // Front Street's: an iron cap, a short bracket, and a four-paned lamp hanging off the end of it, alight
          part(arm, rbox(0.31, 0.11, 0.34, 0.04), c, side * 0.03, 0.05, 0);
          part(arm, rbox(0.32, 0.02, 0.35, 0.006), t, side * 0.03, 0.0, 0);
          part(arm, rbox(0.035, 0.24, 0.035, 0.008), c, side * 0.05, 0.2, -0.05);
          part(arm, rbox(0.17, 0.03, 0.03, 0.008), c, side * 0.12, 0.31, -0.05);
          part(arm, rbox(0.12, 0.03, 0.12, 0.008), t, side * 0.19, 0.29, -0.05);
          part(arm, rbox(0.09, 0.11, 0.09, 0.01), glow ?? lit, side * 0.19, 0.22, -0.05);
          for (const dx of [-0.045, 0.045]) for (const dz of [-0.045, 0.045]) part(arm, rbox(0.014, 0.12, 0.014, 0.003), c, side * 0.19 + dx, 0.22, -0.05 + dz);
          part(arm, rbox(0.11, 0.02, 0.11, 0.006), c, side * 0.19, 0.155, -0.05);
          for (const [x, z, h] of [[0.12, 0.12, 0.1], [0.05, -0.14, 0.07]]) part(arm, rbox(0.04, h, 0.04, 0.015), deep, side * x, -0.02 - h / 2, z); // the tar running off it
          break;
        }
        case 'ribwing': {
          // The Pale Daughter's: three ribs curving up and in, biggest at the back, and a scrap of shed wing between
          part(arm, rbox(0.31, 0.11, 0.34, 0.05), c, side * 0.03, 0.04, 0);
          part(arm, rbox(0.32, 0.02, 0.35, 0.008), t, side * 0.03, -0.01, 0);
          for (let k = 0; k < 3; k++) {
            const z = 0.11 - k * 0.11, h = 0.17 + k * 0.05;
            const a1 = part(arm, rbox(0.035, h, 0.035, 0.012), lit, side * 0.14, 0.1 + h / 2, z); a1.rotation.z = -side * 0.25;
            const a2 = part(arm, new THREE.ConeGeometry(0.022, h * 0.75, 5), lit, side * 0.15, 0.1 + h * 1.25, z); a2.rotation.z = side * 0.4;
          }
          const web = part(arm, rbox(0.012, 0.2, 0.24, 0.004), t, side * 0.14, 0.18, 0); web.rotation.z = -side * 0.25;
          break;
        }
        case 'rootknot': {
          // The Sallow King's: hull-shell under a knot of root, with willow whips hanging from the edge
          part(arm, rbox(0.33, 0.12, 0.36, 0.05), '#d8e4dc', side * 0.03, 0.03, 0);
          for (const [x, y, z, w, d, ry] of [[0.04, 0.11, 0.06, 0.3, 0.08, 0.5], [0.05, 0.13, -0.07, 0.3, 0.08, -0.45], [0.02, 0.17, 0, 0.1, 0.3, 0.2]] as const) { const root = part(arm, rbox(w, 0.075, d, 0.03), c, side * x, y, z); root.rotation.y = side * ry; }
          part(arm, rbox(0.05, 0.05, 0.05, 0.02), t, side * 0.05, 0.215, 0.01);
          for (let k = 0; k < 6; k++) { const z = -0.15 + k * 0.06, h = 0.16 + (k % 3) * 0.05; part(arm, rbox(0.022, h, 0.022, 0.008), k % 2 ? '#7a8a4a' : '#5e7038', side * 0.19, -h / 2 + 0.01, z); }
          break;
        }
        case 'pelt':
          part(arm, rbox(0.32, 0.16, 0.36, 0.08), c, side * 0.03, 0.06, 0);
          for (const [x, z, h] of [[0.12, 0.1, 0.16], [0.15, -0.06, 0.2], [0.1, -0.15, 0.14]]) part(arm, rbox(0.07, h, 0.07, 0.03), lit, side * x, 0.02 - h / 2, z);
          break;
      }
    }
    // What lies over the back
    if (sh.style === 'regal') {
      part(T, rbox(chestW + 0.06, 0.4, 0.04, 0.02), deep, 0, 0.5, -0.225);
      part(T, rbox(chestW + 0.07, 0.03, 0.045, 0.008), t, 0, 0.31, -0.225);
    } else if (sh.style === 'pelt') {
      part(T, rbox(chestW + 0.3, 0.2, 0.5, 0.08), c, 0, 0.72, 0);
      part(T, rbox(chestW + 0.14, 0.44, 0.06, 0.03), c, 0, 0.5, -0.24);
      for (let k = -4; k <= 4; k++) part(T, rbox(0.07, 0.14 + (k % 2 ? 0.08 : 0), 0.06, 0.03), k % 2 ? lit : shade(c, 0.9), k * 0.07 * build, 0.24, -0.25);
      part(T, rbox(0.42, 0.14, 0.14, 0.05), t, 0, 0.82, -0.2); // the grey hood fallen behind the neck
    } else if (sh.style === 'crystal') {
      part(T, rbox(chestW + 0.14, 0.1, 0.42, 0.04), c, 0, 0.71, 0);
      part(T, rbox(chestW + 0.06, 0.3, 0.05, 0.03), c, 0, 0.56, -0.21);
    }
  }

  /** A helm on the head, over the hair. */
  private buildHelm(part: (p: THREE.Object3D, g: THREE.BufferGeometry, c: string | THREE.Material, x: number, y: number, z: number) => THREE.Mesh): void {
    const hm = this.look.helm;
    if (!hm) return;
    const H = this.head, c = hm.color, t = hm.trim ?? shade(c, 0.75), dark = '#0c0a0a';
    switch (hm.style) {
      case 'nasal':
      case 'horned':
        part(H, rbox(0.48, 0.24, 0.46, 0.12), c, 0, 0.49, 0);
        part(H, rbox(0.5, 0.06, 0.48, 0.02), t, 0, 0.38, 0); // the band
        part(H, rbox(0.05, 0.18, 0.04, 0.01), c, 0, 0.27, 0.235); // nasal
        part(H, rbox(0.04, 0.2, 0.03, 0.01), shade(c, 1.15), 0, 0.55, 0.2); // ridge
        if (hm.style === 'horned') for (const sd of [1, -1]) {
          const horn = part(H, new THREE.ConeGeometry(0.05, 0.3, 6), '#e8dcc0', sd * 0.3, 0.5, 0);
          horn.rotation.z = -sd * 1.0;
        }
        break;
      case 'kettle':
        part(H, rbox(0.47, 0.22, 0.45, 0.1), c, 0, 0.5, 0);
        part(H, rbox(0.7, 0.04, 0.68, 0.02), c, 0, 0.4, 0); // the brim
        part(H, rbox(0.72, 0.02, 0.7, 0.01), t, 0, 0.385, 0);
        break;
      case 'sallet':
        part(H, rbox(0.5, 0.3, 0.48, 0.13), c, 0, 0.46, -0.01);
        part(H, rbox(0.44, 0.08, 0.2, 0.03), c, 0, 0.34, -0.27).rotation.x = -0.3; // the tail over the neck
        part(H, rbox(0.47, 0.13, 0.07, 0.03), shade(c, 0.92), 0, 0.33, 0.225); // the visor
        part(H, rbox(0.36, 0.022, 0.012, 0.004), dark, 0, 0.335, 0.262); // its slit
        break;
      // (the closed helms stand forward of the face, nose and all, and out past the ears, so nothing of the head shows through)
      case 'barbute':
        part(H, rbox(0.55, 0.52, 0.5, 0.13), c, 0, 0.3, 0.012);
        part(H, rbox(0.3, 0.045, 0.012, 0.004), dark, 0, 0.32, 0.264); // the T of the opening
        part(H, rbox(0.09, 0.2, 0.012, 0.004), dark, 0, 0.2, 0.264);
        part(H, rbox(0.04, 0.24, 0.03, 0.01), shade(c, 1.15), 0, 0.47, 0.22);
        break;
      case 'great':
        part(H, rbox(0.55, 0.52, 0.5, 0.07), c, 0, 0.29, 0.012);
        part(H, rbox(0.57, 0.05, 0.52, 0.01), t, 0, 0.42, 0.012); // reinforcing band
        part(H, rbox(0.38, 0.03, 0.012, 0.004), dark, 0, 0.335, 0.264); // the sight
        for (let k = 0; k < 3; k++) for (const sd of [1, -1]) part(H, rbox(0.025, 0.025, 0.012, 0.004), dark, sd * (0.06 + k * 0.05), 0.2, 0.264); // breaths
        part(H, rbox(0.04, 0.2, 0.012, 0.004), t, 0, 0.18, 0.264);
        break;
    }
    if (TROPHY_HELMS.has(hm.style)) this.trophyHelm(part, hm, dark);
    if (hm.plume) {
      part(H, rbox(0.07, 0.2, 0.34, 0.03), hm.plume, 0, 0.66, -0.06);
      part(H, rbox(0.07, 0.14, 0.12, 0.03), shade(hm.plume, 0.85), 0, 0.6, -0.26);
    }
    // A costume's glow (data/costumes.ts): two lights in the dark of a closed helm's sight
    const glow = this.look.gear?.glow;
    if (glow && (hm.style === 'barbute' || hm.style === 'great' || hm.style === 'sallet')) {
      const y = hm.style === 'barbute' ? 0.32 : hm.style === 'great' ? 0.335 : 0.335, z = hm.style === 'sallet' ? 0.266 : 0.268;
      for (const sd of [1, -1]) part(H, rbox(0.06, 0.022, 0.006, 0.004), glowMat(glow), sd * 0.085, y, z);
    }
  }

  /**
   * A trophy set's helm (data/trophies.ts): Verdigris's crest of shed shell with its spines, mandibles and
   * two green eyes on the brow; a dark coif under a crown of the Glim's splinters; a closed brass helm with
   * crystal lenses and a gear at each ear; the Old King's black great helm with the crown worked into it;
   * the climber's helm with its crest in steps; and a white wolf's head worn over your own.
   */
  private trophyHelm(part: Part, hm: NonNullable<Appearance['helm']>, dark: string): void {
    const H = this.head, c = hm.color, t = hm.trim ?? shade(c, 0.75), lit = shade(c, 1.2), deep = shade(c, 0.72);
    const glow = hm.glow ? glowMat(hm.glow) : null;
    switch (hm.style as TrophyHelm) {
      case 'carapace':
        part(H, rbox(0.54, 0.32, 0.52, 0.14), c, 0, 0.47, -0.01);
        for (let i = 0; i < 4; i++) part(H, rbox(0.5 - i * 0.05, 0.06, 0.14, 0.03), i % 2 ? deep : c, 0, 0.635 - i * 0.025, 0.15 - i * 0.13);
        for (const z of [0.12, 0.0, -0.12, -0.23]) part(H, new THREE.ConeGeometry(0.03, 0.13, 5), t, 0, 0.7 - Math.abs(z) * 0.12, z);
        part(H, rbox(0.52, 0.06, 0.07, 0.02), t, 0, 0.4, 0.25); // the brow
        for (const sd of [1, -1]) {
          const m = part(H, rbox(0.06, 0.26, 0.22, 0.03), c, sd * 0.27, 0.23, 0.11); m.rotation.y = sd * 0.25;
          part(H, rbox(0.05, 0.08, 0.07, 0.02), deep, sd * 0.24, 0.1, 0.22); // the mandible's hook
          if (glow) part(H, rbox(0.05, 0.035, 0.008, 0.008), glow, sd * 0.1, 0.475, 0.262);
        }
        part(H, rbox(0.46, 0.2, 0.08, 0.04), c, 0, 0.3, -0.26); // over the nape
        break;
      case 'shardcrown': {
        part(H, rbox(0.5, 0.3, 0.48, 0.13), c, 0, 0.47, -0.01);
        part(H, rbox(0.46, 0.24, 0.1, 0.04), c, 0, 0.27, -0.22);
        part(H, rbox(0.53, 0.06, 0.51, 0.02), '#18181e', 0, 0.52, 0);
        const mat = glowMat(hm.glow ?? t, 0.7);
        for (let i = 0; i < 7; i++) {
          const a = -Math.PI / 2 + (i / 6) * Math.PI, x = Math.sin(a) * 0.25, z = Math.cos(a) * 0.24;
          const h = 0.1 + (3 - Math.abs(i - 3)) * 0.06;
          const s = part(H, new THREE.OctahedronGeometry(0.05, 0), mat, x, 0.56 + h / 2, z * 0.98 + 0.02);
          s.scale.set(0.7, h / 0.1, 0.7);
          s.rotation.z = -x * 0.9;
        }
        part(H, rbox(0.06, 0.06, 0.02, 0.01), mat, 0, 0.47, 0.258); // the stone at the brow
        break;
      }
      case 'clockwork':
        part(H, rbox(0.55, 0.52, 0.5, 0.12), c, 0, 0.3, 0.012);
        part(H, rbox(0.05, 0.1, 0.42, 0.02), lit, 0, 0.58, 0);
        part(H, rbox(0.57, 0.04, 0.52, 0.01), t, 0, 0.45, 0.012);
        for (const sd of [1, -1]) {
          const rim = part(H, new THREE.CylinderGeometry(0.08, 0.08, 0.03, 14), t, sd * 0.11, 0.33, 0.262); rim.rotation.x = Math.PI / 2;
          const lens = part(H, new THREE.CylinderGeometry(0.058, 0.058, 0.02, 14), glow ?? dark, sd * 0.11, 0.33, 0.275); lens.rotation.x = Math.PI / 2;
          const g = part(H, new THREE.CylinderGeometry(0.1, 0.1, 0.03, 12), t, sd * 0.285, 0.32, 0); g.rotation.z = Math.PI / 2;
          for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2; part(H, rbox(0.03, 0.035, 0.035, 0.005), t, sd * 0.285, 0.32 + Math.sin(a) * 0.11, Math.cos(a) * 0.11).rotation.x = -a; }
        }
        for (const y of [0.14, 0.18, 0.22]) part(H, rbox(0.2, 0.014, 0.012, 0.004), dark, 0, y, 0.264); // the grille
        break;
      case 'kingly':
        part(H, rbox(0.55, 0.52, 0.5, 0.08), c, 0, 0.29, 0.012);
        part(H, rbox(0.58, 0.07, 0.53, 0.02), t, 0, 0.5, 0.012);
        for (let i = 0; i < 10; i++) {
          const a = (i / 10) * Math.PI * 2, x = Math.sin(a) * 0.27, z = Math.cos(a) * 0.255 + 0.012, front = i === 0;
          part(H, new THREE.ConeGeometry(front ? 0.045 : 0.032, front ? 0.2 : 0.12, 4), t, x, front ? 0.63 : 0.6, z);
        }
        part(H, rbox(0.38, 0.03, 0.012, 0.004), dark, 0, 0.335, 0.264);
        part(H, rbox(0.04, 0.18, 0.012, 0.004), t, 0, 0.19, 0.264);
        if (glow) {
          for (const sd of [1, -1]) part(H, rbox(0.06, 0.022, 0.006, 0.004), glow, sd * 0.085, 0.335, 0.27);
          part(H, rbox(0.05, 0.05, 0.02, 0.01), glow, 0, 0.5, 0.272); // the stone in the crown
        }
        break;
      case 'vaultdoor': {
        // A closed black helm whose face is a little vault door: a gold ring, six spokes and a hub, a sight above it
        part(H, rbox(0.55, 0.53, 0.5, 0.1), c, 0, 0.3, 0.012);
        part(H, rbox(0.57, 0.04, 0.52, 0.01), t, 0, 0.5, 0.012);
        part(H, rbox(0.06, 0.1, 0.44, 0.02), t, 0, 0.6, 0); // the ridge, gold
        part(H, rbox(0.3, 0.026, 0.012, 0.004), dark, 0, 0.43, 0.264);
        const door = part(H, new THREE.CylinderGeometry(0.16, 0.16, 0.025, 20), deep, 0, 0.25, 0.268); door.rotation.x = Math.PI / 2;
        const ring = part(H, new THREE.TorusGeometry(0.16, 0.022, 6, 22), t, 0, 0.25, 0.28); ring.rotation.z = 0;
        for (let k = 0; k < 6; k++) { const s = part(H, rbox(0.018, 0.28, 0.012, 0.004), t, 0, 0.25, 0.282); s.rotation.z = (k / 6) * Math.PI; }
        part(H, new THREE.CylinderGeometry(0.035, 0.035, 0.03, 10), lit, 0, 0.25, 0.29).rotation.x = Math.PI / 2;
        if (glow) for (const sd of [1, -1]) part(H, rbox(0.06, 0.016, 0.006, 0.004), glow, sd * 0.07, 0.43, 0.27);
        break;
      }
      case 'bellhelm':
        // A small bell over the whole head: straight sides, a flared lip, a crown with its loop, and a slot to see out of
        part(H, rbox(0.56, 0.5, 0.52, 0.12), c, 0, 0.33, 0.012);
        part(H, rbox(0.46, 0.12, 0.44, 0.08), lit, 0, 0.62, 0.0);
        part(H, rbox(0.62, 0.07, 0.58, 0.03), c, 0, 0.09, 0.012);
        for (const y of [0.15, 0.47]) part(H, rbox(0.575, 0.022, 0.535, 0.008), t, 0, y, 0.012);
        for (const sd of [1, -1]) part(H, rbox(0.03, 0.09, 0.05, 0.01), deep, sd * 0.05, 0.71, 0);
        part(H, rbox(0.13, 0.03, 0.05, 0.01), deep, 0, 0.76, 0);
        part(H, rbox(0.34, 0.035, 0.012, 0.004), dark, 0, 0.34, 0.275);
        for (const [x, y] of [[-0.18, 0.22], [0.2, 0.41], [0.12, 0.19]]) part(H, rbox(0.06, 0.04, 0.012, 0.008), t, x, y, 0.274); // the green on it
        break;
      case 'reevehat':
        part(H, rbox(0.5, 0.1, 0.48, 0.05), c, 0, 0.44, 0);
        part(H, rbox(0.78, 0.035, 0.76, 0.016), c, 0, 0.43, 0);
        part(H, rbox(0.38, 0.32, 0.36, 0.05), c, 0, 0.62, -0.01).rotation.x = -0.05;
        part(H, rbox(0.4, 0.05, 0.38, 0.015), t, 0, 0.49, -0.005);
        for (const [x, z, h] of [[0.33, 0.2, 0.12], [-0.3, 0.3, 0.08], [-0.36, -0.1, 0.16], [0.1, -0.36, 0.13], [0.36, -0.22, 0.07]]) part(H, rbox(0.035, h, 0.035, 0.014), deep, x, 0.42 - h / 2, z); // drips
        if (glow) part(H, rbox(0.05, 0.05, 0.012, 0.01), glow, 0, 0.495, 0.19);
        break;
      case 'dragonface':
        // Her shed face worn over your own brow: a long pale muzzle, shut lids, and two small horns laid back
        part(H, rbox(0.52, 0.26, 0.5, 0.11), c, 0, 0.52, -0.02);
        part(H, rbox(0.28, 0.12, 0.22, 0.05), c, 0, 0.48, 0.3);
        part(H, rbox(0.2, 0.08, 0.12, 0.035), lit, 0, 0.46, 0.44);
        for (const sd of [1, -1]) {
          part(H, rbox(0.025, 0.02, 0.02, 0.006), dark, sd * 0.05, 0.485, 0.503);
          part(H, rbox(0.12, 0.035, 0.03, 0.012), t, sd * 0.13, 0.55, 0.235).rotation.z = sd * 0.2; // the lids
          const horn = part(H, new THREE.ConeGeometry(0.04, 0.26, 6), lit, sd * 0.17, 0.68, -0.2); horn.rotation.x = -1.1;
          part(H, rbox(0.06, 0.26, 0.3, 0.03), c, sd * 0.265, 0.33, -0.04);
          for (let k = 0; k < 3; k++) part(H, new THREE.ConeGeometry(0.014, 0.05, 4), '#fff8ea', sd * 0.09, 0.405, 0.27 + k * 0.07).rotation.x = Math.PI;
        }
        for (let k = 0; k < 4; k++) part(H, new THREE.ConeGeometry(0.025, 0.09, 4), t, 0, 0.68 - k * 0.015, 0.12 - k * 0.11);
        if (glow) part(H, rbox(0.07, 0.03, 0.02, 0.008), glow, 0, 0.43, 0.5); // what's still in the throat of it
        break;
      case 'rootcrown':
        part(H, rbox(0.5, 0.24, 0.48, 0.11), deep, 0, 0.49, -0.01);
        for (let i = 0; i < 14; i++) {
          const a = (i / 14) * Math.PI * 2, x = Math.sin(a) * 0.27, z = Math.cos(a) * 0.26, h = 0.1 + (i % 3) * 0.05;
          const root = part(H, rbox(0.15, 0.06, 0.06, 0.02), i % 3 ? c : t, x, 0.46 + (i % 2) * 0.05, z); root.rotation.y = a; root.rotation.z = (i % 2 ? 1 : -1) * 0.25;
          if (i % 2 === 0) { const up = part(H, new THREE.ConeGeometry(0.026, h, 5), i % 4 ? c : lit, x * 1.02, 0.52 + h / 2, z * 1.02); up.rotation.z = -x * 0.8; up.rotation.x = z * 0.8; }
        }
        for (const [a, y] of [[0.4, 0.66], [1.6, 0.62], [2.9, 0.65], [4.1, 0.61], [5.4, 0.67]]) { const leaf = part(H, rbox(0.035, 0.1, 0.012, 0.008), '#8aa850', Math.sin(a) * 0.29, y, Math.cos(a) * 0.28); leaf.rotation.y = a; leaf.rotation.z = 0.5; }
        for (const sd of [1, -1]) part(H, rbox(0.05, 0.3, 0.12, 0.02), c, sd * 0.27, 0.28, 0.06); // down past the ears
        if (glow) part(H, rbox(0.05, 0.06, 0.02, 0.012), glow, 0, 0.5, 0.285);
        break;
      case 'stepped':
        part(H, rbox(0.5, 0.26, 0.48, 0.12), c, 0, 0.48, 0);
        part(H, rbox(0.52, 0.04, 0.5, 0.012), t, 0, 0.37, 0);
        part(H, rbox(0.05, 0.17, 0.04, 0.01), c, 0, 0.28, 0.24); // nasal
        for (const sd of [1, -1]) part(H, rbox(0.06, 0.22, 0.22, 0.03), c, sd * 0.26, 0.28, 0.05);
        for (let i = 0; i < 4; i++) {
          part(H, rbox(0.07, 0.07 + i * 0.05, 0.11, 0.01), i % 2 ? lit : c, 0, 0.635 + i * 0.025, 0.13 - i * 0.1);
          part(H, rbox(0.075, 0.015, 0.115, 0.004), t, 0, 0.67 + i * 0.05, 0.13 - i * 0.1);
        }
        break;
      case 'wolfpelt':
        part(H, rbox(0.54, 0.22, 0.52, 0.1), c, 0, 0.57, -0.02);
        part(H, rbox(0.24, 0.13, 0.26, 0.05), c, 0, 0.54, 0.3); // the muzzle, over your brow
        part(H, rbox(0.08, 0.05, 0.04, 0.015), dark, 0, 0.57, 0.43);
        for (const x of [-0.07, 0.07]) part(H, new THREE.ConeGeometry(0.018, 0.06, 4), '#f4f0e6', x, 0.46, 0.38).rotation.x = Math.PI;
        for (const sd of [1, -1]) {
          part(H, new THREE.ConeGeometry(0.06, 0.16, 4), c, sd * 0.17, 0.74, -0.05);
          part(H, new THREE.ConeGeometry(0.035, 0.1, 4), t, sd * 0.17, 0.72, -0.03);
          part(H, rbox(0.08, 0.3, 0.34, 0.04), c, sd * 0.28, 0.37, -0.05);
          if (glow) part(H, rbox(0.045, 0.025, 0.01, 0.006), glow, sd * 0.09, 0.62, 0.36);
        }
        part(H, rbox(0.56, 0.36, 0.14, 0.05), shade(c, 0.92), 0, 0.3, -0.25);
        break;
    }
  }

  /**
   * A costume's own pieces (Appearance.gear, data/costumes.ts): runes that glow down the chest and round
   * the hem, a hem torn to strips, a collar standing up behind the head, a bandolier, what's carried on
   * the back or at the belt, and skulls or crow feathers on the shoulders.
   */
  /** What's at the neck and the ears (owner's list, 4b): a chain or a cord lying on whatever's worn over the chest, and its drop; hoops, studs or a drop at the ear. */
  private buildJewels(part: (p: THREE.Object3D, g: THREE.BufferGeometry, c: string | THREE.Material, x: number, y: number, z: number) => THREE.Mesh): void {
    const J = this.look.jewels!, T = this.torso, H = this.head;
    if (J.neck) {
      const [, metal, stone] = J.neck.split(',');
      // how far out the clothes or the armour come, down the middle of the chest
      T.updateWorldMatrix(true, false);
      const chest = T.children.filter((c): c is THREE.Mesh => (c as THREE.Mesh).isMesh), ray = new THREE.Raycaster(), inv = T.matrixWorld.clone().invert();
      for (const m of chest) m.updateWorldMatrix(false, false);
      const front = (x: number, y: number) => {
        const from = new THREE.Vector3(x, y, 0.8).applyMatrix4(T.matrixWorld), to = new THREE.Vector3(x, y, 0).applyMatrix4(T.matrixWorld);
        ray.set(from, to.sub(from).normalize());
        const h = ray.intersectObjects(chest, false)[0];
        return h ? h.point.clone().applyMatrix4(inv).z : 0.16;
      };
      const line = [[0.125, 0.72], [0.1, 0.65], [0.062, 0.59], [0, 0.55]], pts = line.map(([x, y]) => [x, y, Math.max(front(x, y), front(-x, y)) + 0.008]);
      for (const s of [1, -1]) for (let i = 0; i < 3; i++) {
        const [x1, y1, z1] = pts[i], [x2, y2, z2] = pts[i + 1], dx = (x2 - x1) * s, dy = y2 - y1, dz = z2 - z1;
        const m = part(T, rbox(0.02, Math.hypot(dx, dy, dz) + 0.008, 0.016, 0.004), i % 2 ? shade(metal, 0.88) : metal, ((x1 + x2) / 2) * s, (y1 + y2) / 2, (z1 + z2) / 2);
        m.rotation.set(Math.atan2(dz, -dy), 0, Math.atan2(dx, -dy));
      }
      const z = pts[3][2];
      part(T, rbox(0.066, 0.07, 0.02, 0.006), shade(metal, 0.8), 0, 0.515, z);
      if (stone) part(T, rbox(0.044, 0.05, 0.03, 0.008), stone, 0, 0.513, z + 0.006);
    }
    if (J.ear && !this.look.helm) {
      const [shape, metal, stone] = J.ear.split(',');
      // (a single drop is worn on the left)
      for (const s of shape === 'earring' ? [1] : [1, -1]) {
        const x = 0.268 * s;
        if (shape === 'hoops') { for (const [y, z, h, d] of [[0.214, 0, 0.014, 0.05], [0.18, 0.026, 0.06, 0.014], [0.18, -0.026, 0.06, 0.014], [0.146, 0, 0.014, 0.05]]) part(H, rbox(0.014, h, d, 0.003), metal, x, y, z); }
        else if (shape === 'studs') part(H, rbox(0.022, 0.034, 0.034, 0.008), metal, x, 0.226, 0.012);
        else { part(H, rbox(0.01, 0.05, 0.01, 0.002), metal, x, 0.19, 0.005); part(H, rbox(0.03, 0.05, 0.03, 0.01), stone || metal, x, 0.148, 0.005); }
      }
    }
  }
  private buildGear(part: (p: THREE.Object3D, g: THREE.BufferGeometry, c: string | THREE.Material, x: number, y: number, z: number) => THREE.Mesh, build: number, chestW: number, waistW: number, long: boolean, top: number): void {
    const G = { ...(this.look.gear ?? {}) };
    if (!G.collar && this.look.collar) G.collar = this.look.collar;
    if (!Object.values(G).some(Boolean)) return;
    const L = this.look, T = this.torso, Hp = this.hips;
    const front = (L.tabard ? 0.222 : L.chestArmour ? 0.215 : 0.175) + 0.008;
    const robeW = (top === 5 ? 0.66 : 0.58) * build, robeD = top === 5 ? 0.46 : 0.38;
    if (G.glow) {
      const g = glowMat(G.glow);
      // A rune down the breastbone: a stave, and its strokes across
      part(T, rbox(0.022, 0.26, 0.008, 0.004), g, 0, 0.5, front);
      for (const [y, w, x] of [[0.6, 0.11, 0], [0.51, 0.07, 0.03], [0.42, 0.11, -0.02]] as const) { const s = part(T, rbox(w, 0.02, 0.008, 0.004), g, x, y, front); s.rotation.z = x ? 0.5 : 0; }
      // Round the hem: a row of them front and back on a robe, along the belt on anything shorter
      if (long) for (let k = -3; k <= 3; k++) for (const sd of [1, -1]) {
        part(Hp, rbox(0.018, k % 2 ? 0.08 : 0.06, 0.008, 0.004), g, k * robeW / 8, -0.58, sd * (robeD / 2 + 0.006));
        if (k % 2 === 0) part(Hp, rbox(0.05, 0.016, 0.008, 0.004), g, k * robeW / 8, -0.56, sd * (robeD / 2 + 0.006));
      }
      else for (let k = -2; k <= 2; k++) part(T, rbox(0.035, 0.035, 0.008, 0.004), g, k * 0.1 * build, 0.16, 0.184);
    }
    if (G.tatters) {
      // Strips of uneven length below the hem, all the way round
      const strips = (parent: THREE.Object3D, w: number, d: number, y: number, back = true, front2 = true) => {
        const n = Math.max(5, Math.round(w / 0.075));
        for (let k = 0; k < n; k++) {
          const len = 0.08 + ((k * 7) % 5) * 0.035, x = -w / 2 + (k + 0.5) * (w / n), c = k % 3 ? G.tatters! : shade(G.tatters!, 0.78);
          if (front2) part(parent, rbox(w / n * 0.8, len, 0.02, 0.005), c, x, y - len / 2, d / 2 - 0.005);
          if (back) part(parent, rbox(w / n * 0.8, len + 0.03, 0.02, 0.005), c, x, y - len / 2 - 0.015, -d / 2 + 0.005);
        }
        for (const sd of [1, -1]) for (let k = 0; k < 3; k++) part(parent, rbox(0.02, 0.1 + k * 0.04, d / 3.4, 0.005), G.tatters!, sd * (w / 2 - 0.005), y - 0.05 - k * 0.02, -d / 3 + k * d / 3);
      };
      if (long) strips(Hp, robeW, robeD, -0.68);
      else if (top === 7) strips(T, chestW, 0.36, -0.42, true, false);
      else strips(T, waistW + 0.02, 0.34, -0.07);
    }
    if (G.collar) {
      // Up from the shoulders behind the head, flaring a little, its edge in the trim
      const c = part(T, rbox(chestW * 0.74, 0.32, 0.05, 0.02), G.collar, 0, 0.86, -0.25); c.rotation.x = -0.22;
      const e = part(T, rbox(chestW * 0.76, 0.035, 0.065, 0.01), L.trim, 0, 1.015, -0.285); e.rotation.x = -0.22;
      for (const sd of [1, -1]) { const w = part(T, rbox(0.05, 0.28, 0.2, 0.02), G.collar, sd * chestW * 0.37, 0.84, -0.15); w.rotation.z = sd * 0.22; }
    }
    if (G.bandolier) {
      // From the left shoulder down across to the right hip, front and back, with loops along it
      const c = G.bandolier, a = 0.62;
      for (const z of [front, -0.188]) { const s = part(T, rbox(0.075, 0.78, 0.02, 0.008), c, 0, 0.42, z); s.rotation.z = a; }
      for (let i = -2; i <= 2; i++) { const t = i * 0.12, lp = part(T, rbox(0.06, 0.05, 0.03, 0.01), shade(c, 0.75), -Math.sin(a) * t, 0.42 + Math.cos(a) * t, front + 0.012); lp.rotation.z = a; }
      part(T, rbox(0.07, 0.06, 0.03, 0.01), '#a89a7a', 0.13, 0.58, front + 0.016); // the buckle
    }
    if (G.back === 'quiver') {
      T.add(quiverMesh(shade(L.trim, 0.5), shade(L.trim, 0.32), '#1a1618'));
    } else if (G.back === 'tome') {
      // A book at the left hip on a chain from the belt, its clasp lit
      const x = waistW / 2 + 0.06;
      part(Hp, rbox(0.08, 0.3, 0.24, 0.02), shade(L.tunic, 0.7), x, -0.12, 0.02);
      part(Hp, rbox(0.06, 0.28, 0.22, 0.01), '#e8e0c8', x + 0.012, -0.12, 0.02);   // the pages
      part(Hp, rbox(0.085, 0.04, 0.04, 0.01), L.trim, x, -0.12, 0.13);             // the clasp
      if (G.glow) part(Hp, rbox(0.09, 0.05, 0.05, 0.01), glowMat(G.glow, 0.9), x, -0.02, 0.02);
      for (let i = 0; i < 3; i++) part(Hp, rbox(0.03, 0.05, 0.03, 0.01), '#8a8a90', x - 0.01, 0.1 - i * 0.05, 0.05);
    } else if (G.back === 'lantern') {
      // A lantern at the right hip, hung from the belt: an iron cage round a light that isn't a flame
      const x = -(waistW / 2 + 0.08), iron = '#2a2a2e';
      for (let i = 0; i < 2; i++) part(Hp, rbox(0.03, 0.05, 0.03, 0.01), iron, x, 0.08 - i * 0.05, 0.04);
      part(Hp, rbox(0.16, 0.03, 0.16, 0.01), iron, x, -0.02, 0.04);
      part(Hp, rbox(0.16, 0.03, 0.16, 0.01), iron, x, -0.24, 0.04);
      for (const [dx, dz] of [[-0.07, -0.07], [0.07, -0.07], [-0.07, 0.07], [0.07, 0.07]] as const) part(Hp, rbox(0.02, 0.2, 0.02, 0.005), iron, x + dx, -0.13, 0.04 + dz);
      part(Hp, rbox(0.09, 0.12, 0.09, 0.04), glowMat(G.glow ?? '#c8f0ff', 1.6), x, -0.13, 0.04);
    }
    if (G.pauldron) for (const [arm, side] of [[this.armL, 1], [this.armR, -1]] as const) {
      if (G.pauldron === 'skulls') {
        const bone = '#ddd4bc', hole = '#121014';
        part(arm, rbox(0.3, 0.08, 0.32, 0.03), shade(L.tunic, 0.8), side * 0.03, 0.06, 0);
        part(arm, rbox(0.19, 0.16, 0.18, 0.06), bone, side * 0.05, 0.16, 0.02);      // the skull, looking forward
        part(arm, rbox(0.15, 0.06, 0.14, 0.03), bone, side * 0.05, 0.08, 0.04);      // its jaw
        for (const sx of [-0.045, 0.045]) part(arm, rbox(0.05, 0.05, 0.01, 0.01), G.glow ? glowMat(G.glow, 0.9) : hole, side * 0.05 + sx, 0.17, 0.115);
        part(arm, rbox(0.03, 0.03, 0.01, 0.005), hole, side * 0.05, 0.12, 0.115);
        for (const [dz, rx] of [[-0.06, -0.3], [0.04, 0.2]] as const) { const sp = part(arm, new THREE.ConeGeometry(0.025, 0.2, 5), bone, side * 0.12, 0.2, dz); sp.rotation.set(rx, 0, -side * 0.55); }
      } else {
        // Crow feathers, one over the other, fanned out over the point of the shoulder
        for (let i = 0; i < 6; i++) {
          const f = part(arm, rbox(0.06, 0.26, 0.02, 0.01), i % 2 ? '#1a1820' : '#26242e', side * (0.04 + i * 0.012), 0.02, -0.12 + i * 0.05);
          f.rotation.set(0.1, 0, -side * (0.5 + i * 0.06));
        }
        part(arm, rbox(0.26, 0.06, 0.3, 0.02), shade(L.trim, 0.8), side * 0.03, 0.09, 0);
      }
    }
  }

  private buildHair(part: (p: THREE.Object3D, g: THREE.BufferGeometry, c: string | THREE.Material, x: number, y: number, z: number) => THREE.Mesh): void {
    if (this.look.helm) return; // the helm covers it
    const h = this.look.hair;
    const hat = this.look.hat ?? 'none';
    const style = this.look.hairStyle;
    const fem = this.look.frame === 'f';
    /** A piece of hair: shade above 1 for the lit tops, below for the undersides. */
    // Bright roots (style 13): the hair over the top of the head, crown and fringe, grows out in a second colour
    const roots = style === 13 ? this.look.hairRoots ?? '#7fe05a' : null;
    let streakAt = 0;
    const streaks = this.look.hairStreaks ?? [];
    // Hair is voxel, like the world (owner 2026-11-19: "the weird circles in the hair ... make hair look more voxel /
    // natural"): square-edged blocks, each a shade off its neighbours as strands are, all merged into one mesh per head.
    const bits: { w: number; ht: number; d: number; x: number; y: number; z: number; c: string }[] = [];
    const p = (w: number, ht: number, d: number, x: number, y: number, z: number, tone = 1, _r = 0.025) => { let c = roots && y > 0.47 ? roots : h; if (streaks.length && style !== 14 && y < 0.5 && (streakAt++ % 3 === 1)) c = streaks[Math.floor(streakAt / 3) % streaks.length]; bits.push({ w, ht, d, x, y, z, c: tone === 1 ? c : shade(c, tone) }); };
    /** A fall of hair as locks side by side, each its own shade, the ends ragged: across x0..x1, from the top down to about yb. */
    const locks = (x0: number, x1: number, top: number, yb: number, z: number, d: number, tone = 0.94, ragged = 0.07) => {
      const n = Math.max(2, Math.round((x1 - x0) / 0.065)), w = (x1 - x0) / n;
      for (let i = 0; i < n; i++) {
        const k = Math.sin(i * 12.9898 + top * 78.233) * 43758.5453, f = k - Math.floor(k);
        const bot = yb - (i % 2 ? ragged * 0.4 : 0) - f * ragged;
        p(w + 0.002, top - bot, d, x0 + w * (i + 0.5), (top + bot) / 2, z, tone * (i % 3 === 1 ? 0.92 : i % 3 === 2 ? 1.04 : 1));
      }
    };
    /** The same down a side of the head (locks running front to back), at x, z0..z1. */
    const sideLocks = (x: number, z0: number, z1: number, top: number, yb: number, w: number, tone = 0.95, ragged = 0.06) => {
      const n = Math.max(2, Math.round((z1 - z0) / 0.07)), dd = (z1 - z0) / n;
      for (let i = 0; i < n; i++) {
        const k = Math.sin(i * 4.1414 + x * 91.7 + top * 13.1) * 43758.5453, f = k - Math.floor(k);
        const bot = yb - (i % 2 ? ragged * 0.5 : 0) - f * ragged;
        p(w, top - bot, dd + 0.002, x, (top + bot) / 2, z0 + dd * (i + 0.5), tone * (i % 3 === 1 ? 0.93 : i % 3 === 2 ? 1.03 : 1));
      }
    };
    const flushHair = () => {
      if (!bits.length) return;
      const geos: THREE.BufferGeometry[] = [];
      const col = new THREE.Color();
      for (const b of bits) {
        const g = new THREE.BoxGeometry(b.w, b.ht, b.d).toNonIndexed();
        g.deleteAttribute('uv');
        g.translate(b.x, b.y, b.z);
        // a strand's shade varies a little from its neighbour's (fixed by where it sits, so a figure looks the same each time)
        const k = Math.sin(b.x * 127.1 + b.y * 311.7 + b.z * 74.7) * 43758.5453, j = 0.95 + (k - Math.floor(k)) * 0.09;
        col.set(b.c).multiplyScalar(j);
        const n = g.attributes.position.count, cs = new Float32Array(n * 3);
        for (let i = 0; i < n; i++) { cs[i * 3] = col.r; cs[i * 3 + 1] = col.g; cs[i * 3 + 2] = col.b; }
        g.setAttribute('color', new THREE.BufferAttribute(cs, 3));
        geos.push(g);
      }
      const merged = mergeGeometries(geos, false);
      for (const g of geos) g.dispose();
      if (!merged) return;
      merged.computeBoundingSphere();
      const m = new THREE.Mesh(merged, HAIR_MAT);
      m.castShadow = true; m.receiveShadow = true;
      this.head.add(m);
      bits.length = 0;
    };
    try {
    if (hat === 'coif') {
      // A mail coif: the whole head but the face
      const mail = this.look.hatColor ?? '#9aa0a8';
      part(this.head, rbox(0.5, 0.18, 0.48, 0.08), mail, 0, 0.52, -0.01);
      part(this.head, rbox(0.5, 0.5, 0.14, 0.05), mail, 0, 0.3, -0.18);
      for (const s of [1, -1]) part(this.head, rbox(0.06, 0.52, 0.42, 0.03), mail, s * 0.25, 0.26, 0);
      return;
    }
    if (hat === 'turnip') {
      // A carved turnip over the whole head: cream flesh, a purple crown, leaves, and the candle showing through
      const glow = new THREE.MeshLambertMaterial({ color: '#ffc060', emissive: new THREE.Color('#ff8a20'), emissiveIntensity: 1.3 });
      part(this.head, rbox(0.66, 0.5, 0.64, 0.16), '#e8dcc0', 0, 0.27, 0.01);
      part(this.head, rbox(0.6, 0.16, 0.58, 0.12), '#7a3a6a', 0, 0.56, 0.01);
      for (const [x, rz] of [[-0.06, 0.3], [0.04, -0.2], [0.1, -0.5]] as const) { const l = part(this.head, rbox(0.06, 0.26, 0.04, 0.02), '#5a8a3a', x, 0.76, 0); l.rotation.z = rz; }
      for (const sx of [-0.13, 0.13]) part(this.head, rbox(0.11, 0.09, 0.03, 0.01), glow, sx, 0.35, 0.335);
      part(this.head, rbox(0.3, 0.06, 0.03, 0.01), glow, 0, 0.16, 0.335);
      for (const sx of [-0.1, 0, 0.1]) part(this.head, rbox(0.05, 0.04, 0.03, 0.01), glow, sx, 0.2, 0.335);
      return;
    }
    if (hat === 'harehead') {
      const fur = this.look.hatColor ?? '#9a928a', pale = '#e8dcc8', pink = '#c88a80', ink = '#1c1614', dk = shade(fur, 0.78);
      part(this.head, rbox(0.66, 0.6, 0.64, 0.2), fur, 0, 0.32, 0);
      part(this.head, rbox(0.36, 0.28, 0.24, 0.1), pale, 0, 0.2, 0.34);                  // the muzzle
      part(this.head, rbox(0.12, 0.08, 0.06, 0.025), pink, 0, 0.31, 0.46);               // the nose, and two teeth a good deal too big
      for (const sd of [1, -1]) part(this.head, rbox(0.065, 0.12, 0.03, 0.012), '#f8f4ea', sd * 0.037, 0.07, 0.44);
      for (const sd of [1, -1]) {
        part(this.head, rbox(0.15, 0.19, 0.07, 0.05), '#f8f4ea', sd * 0.19, 0.42, 0.31);  // eyes that look in different directions
        part(this.head, rbox(0.06, 0.08, 0.03, 0.02), ink, sd * 0.19 + 0.025, 0.4 + sd * 0.025, 0.35);
        for (const k of [-1, 0, 1]) { const wh = part(this.head, rbox(0.2, 0.012, 0.012, 0.004), ink, sd * 0.25, 0.2 + k * 0.05, 0.42); wh.rotation.z = sd * k * 0.22; }
      }
      // the ears: one up, and one that goes up and thinks better of it
      const up = part(this.head, rbox(0.17, 0.62, 0.08, 0.06), fur, 0.16, 0.9, -0.04); up.rotation.z = -0.12;
      const ui = part(this.head, rbox(0.09, 0.46, 0.02, 0.03), pink, 0.165, 0.9, 0.005); ui.rotation.z = -0.12;
      const lo = part(this.head, rbox(0.17, 0.32, 0.08, 0.06), fur, -0.17, 0.75, -0.04); lo.rotation.z = 0.16;
      const li = part(this.head, rbox(0.09, 0.24, 0.02, 0.03), pink, -0.17, 0.76, 0.005); li.rotation.z = 0.16;
      const bend = part(this.head, rbox(0.17, 0.34, 0.08, 0.06), dk, -0.33, 0.83, -0.02); bend.rotation.z = 2.1;
      part(this.head, rbox(0.15, 0.13, 0.03, 0.02), '#8a5a4a', 0.2, 0.56, 0.3);           // a patch, and its stitches
      for (const k of [-1, 1]) part(this.head, rbox(0.03, 0.01, 0.012, 0.003), pale, 0.2 + k * 0.075, 0.56, 0.316);
      return;
    }
    if (hat === 'snowhead') {
      const snow = '#f4f8fc', coal = '#1c1a1c';
      part(this.head, rbox(0.64, 0.58, 0.62, 0.22), snow, 0, 0.3, 0);
      for (const sx of [-0.13, 0.13]) part(this.head, rbox(0.075, 0.085, 0.05, 0.02), coal, sx, 0.38, 0.3);
      for (const [w, z] of [[0.1, 0.36], [0.075, 0.44], [0.05, 0.51]] as const) part(this.head, rbox(w, w, 0.1, 0.02), '#e87a2a', 0, 0.28, z);
      for (let i = -2; i <= 2; i++) part(this.head, rbox(0.04, 0.04, 0.04, 0.01), coal, i * 0.065, 0.15 + i * i * 0.014, 0.305);
      part(this.head, rbox(0.6, 0.04, 0.6, 0.02), coal, 0, 0.6, 0); part(this.head, rbox(0.38, 0.28, 0.38, 0.03), coal, 0, 0.75, 0); part(this.head, rbox(0.4, 0.07, 0.4, 0.02), '#b0202a', 0, 0.655, 0);
      part(this.head, rbox(0.5, 0.12, 0.48, 0.05), '#b0202a', 0, 0.0, 0);
      return;
    }
    if (hat === 'pumpkin') {
      // The Wake Fair's prize: a whole pumpkin over the head, ribbed, carved in a grin and lit from inside
      const glow = new THREE.MeshLambertMaterial({ color: '#ffc060', emissive: new THREE.Color('#ff8a20'), emissiveIntensity: 1.3 });
      part(this.head, rbox(0.62, 0.56, 0.6, 0.16), '#e8801e', 0, 0.28, 0.01);
      for (const [w, d, ry] of [[0.74, 0.34, 0], [0.34, 0.72, 0], [0.7, 0.34, Math.PI / 4], [0.7, 0.34, -Math.PI / 4]] as const) { const l = part(this.head, rbox(w, 0.5, d, 0.12), '#c8641a', 0, 0.27, 0.01); l.rotation.y = ry; }
      part(this.head, rbox(0.24, 0.06, 0.24, 0.03), '#9a4a14', 0, 0.57, 0.01);
      { const st = part(this.head, rbox(0.08, 0.2, 0.08, 0.02), '#5a5a26', 0.02, 0.68, 0); st.rotation.z = 0.2; }
      for (const sx of [-1, 1]) { part(this.head, rbox(0.13, 0.05, 0.03, 0.01), glow, sx * 0.13, 0.34, 0.37); part(this.head, rbox(0.07, 0.04, 0.03, 0.01), glow, sx * 0.13, 0.385, 0.37); }
      part(this.head, rbox(0.06, 0.05, 0.03, 0.01), glow, 0, 0.26, 0.37);
      part(this.head, rbox(0.36, 0.06, 0.03, 0.01), glow, 0, 0.15, 0.37);
      part(this.head, rbox(0.24, 0.04, 0.03, 0.01), glow, 0, 0.11, 0.37);
      return;
    }
    // Costume heads (data/costumes.ts): each covers the whole head, so no hair under it
    if (hat === 'skull') {
      const bone = '#e8e2d0', hole = '#141016';
      part(this.head, rbox(0.54, 0.34, 0.52, 0.14), bone, 0, 0.38, 0.01);               // the brow and crown
      part(this.head, rbox(0.46, 0.2, 0.46, 0.08), bone, 0, 0.17, 0.03);                // cheekbones and jaw
      for (const sx of [-0.12, 0.12]) part(this.head, rbox(0.14, 0.13, 0.03, 0.03), hole, sx, 0.33, 0.27);
      part(this.head, rbox(0.06, 0.07, 0.03, 0.01), hole, 0, 0.23, 0.27);                // the nose
      part(this.head, rbox(0.3, 0.07, 0.03, 0.01), bone, 0, 0.12, 0.265);
      for (let k = -2; k <= 2; k++) part(this.head, rbox(0.012, 0.07, 0.03, 0.002), hole, k * 0.06, 0.12, 0.275); // the teeth
      // A black hood behind the mask
      part(this.head, rbox(0.58, 0.5, 0.2, 0.08), '#16141a', 0, 0.32, -0.2);
      for (const sd of [1, -1]) part(this.head, rbox(0.06, 0.5, 0.36, 0.03), '#16141a', sd * 0.29, 0.3, -0.04);
      return;
    }
    if (hat === 'sack') {
      const sack = '#b89a68', stitch = '#3a2a1e';
      part(this.head, rbox(0.56, 0.56, 0.54, 0.16), sack, 0, 0.29, 0.01);
      for (const sx of [-0.12, 0.12]) { const a = part(this.head, rbox(0.12, 0.025, 0.02, 0.005), stitch, sx, 0.34, 0.28); a.rotation.z = 0.7; const b = part(this.head, rbox(0.12, 0.025, 0.02, 0.005), stitch, sx, 0.34, 0.28); b.rotation.z = -0.7; }
      part(this.head, rbox(0.28, 0.025, 0.02, 0.005), stitch, 0, 0.17, 0.28);
      for (let k = -3; k <= 3; k++) part(this.head, rbox(0.012, 0.07, 0.02, 0.002), stitch, k * 0.04, 0.17, 0.285);
      part(this.head, rbox(0.5, 0.06, 0.48, 0.02), '#8a6a3a', 0, 0.04, 0.01);           // tied at the neck with twine
      // The straw hat on top, and straw coming out from under it
      part(this.head, rbox(0.82, 0.04, 0.8, 0.02), '#d8b860', 0, 0.58, 0);
      part(this.head, rbox(0.44, 0.2, 0.44, 0.05), '#c8a850', 0, 0.69, 0);
      for (const [x, z, rz] of [[-0.3, 0.1, 0.9], [0.3, 0.05, -0.9], [-0.28, -0.12, 1.2], [0.29, -0.1, -1.1], [0.05, 0.3, 0]] as const) { const t = part(this.head, rbox(0.04, 0.16, 0.04, 0.01), '#e8c860', x, 0.06, z); t.rotation.z = rz; }
      return;
    }
    if (hat === 'sheet') {
      const lin = '#f4f2ec';
      part(this.head, rbox(0.62, 0.64, 0.6, 0.24), lin, 0, 0.3, 0);
      part(this.head, rbox(0.7, 0.14, 0.66, 0.06), lin, 0, -0.02, 0);                   // where it falls to the shoulders
      for (const sx of [-0.11, 0.11]) part(this.head, rbox(0.1, 0.13, 0.03, 0.04), '#141016', sx, 0.34, 0.3);
      return;
    }
    if (hat === 'foxmask') {
      // A fox spirit's mask, lacquer-white with red markings, worn over the face, the ears standing up,
      // tied on behind with a red cord; your own hair shows round it
      const white = '#f4f0e6', red = '#c8281e', gold = '#d8a838', ink = '#1a1416';
      part(this.head, rbox(0.46, 0.3, 0.08, 0.06), white, 0, 0.32, 0.25);              // the brow and cheeks
      part(this.head, rbox(0.22, 0.14, 0.22, 0.05), white, 0, 0.22, 0.38);             // the long muzzle
      part(this.head, rbox(0.08, 0.06, 0.05, 0.02), ink, 0, 0.25, 0.5);                // the nose
      for (const sd of [1, -1]) {
        const ear = part(this.head, new THREE.ConeGeometry(0.09, 0.24, 4), white, sd * 0.16, 0.56, 0.2);
        ear.rotation.set(0.15, Math.PI / 4, -sd * 0.25);
        const inner = part(this.head, new THREE.ConeGeometry(0.05, 0.15, 4), red, sd * 0.16, 0.54, 0.235);
        inner.rotation.set(0.15, Math.PI / 4, -sd * 0.25);
        const eye = part(this.head, rbox(0.12, 0.035, 0.02, 0.01), ink, sd * 0.11, 0.33, 0.295); eye.rotation.z = sd * 0.35;
        const flick = part(this.head, rbox(0.14, 0.03, 0.02, 0.01), red, sd * 0.13, 0.39, 0.295); flick.rotation.z = sd * 0.45;
        part(this.head, rbox(0.03, 0.1, 0.02, 0.01), red, sd * 0.07, 0.2, 0.495);       // whisker marks
      }
      part(this.head, rbox(0.05, 0.12, 0.02, 0.01), gold, 0, 0.42, 0.295);              // the gold mark on the brow
      part(this.head, rbox(0.58, 0.035, 0.5, 0.01), red, 0, 0.36, -0.02);               // the cord round the back
      return;
    }
    if (hat === 'sealhood') {
      // A selkie's sealskin worn as a hood: grey, dappled darker, the seal's head over the brow with its
      // dark eyes and whiskers, and the skin falling down the back to the shoulders
      const fur = this.look.hatColor ?? '#8a9098', dk = shade(fur, 0.62), spot = shade(fur, 0.45);
      part(this.head, rbox(0.58, 0.24, 0.56, 0.1), fur, 0, 0.56, -0.02);
      part(this.head, rbox(0.34, 0.16, 0.24, 0.07), fur, 0, 0.6, 0.24);                // the seal's head over yours
      part(this.head, rbox(0.18, 0.1, 0.1, 0.04), dk, 0, 0.56, 0.38);                  // its muzzle
      for (const sd of [1, -1]) {
        part(this.head, rbox(0.06, 0.06, 0.03, 0.03), '#141618', sd * 0.1, 0.66, 0.36); // its eyes
        for (const k of [0, 1]) { const w = part(this.head, rbox(0.14, 0.01, 0.01, 0.002), '#e8e4dc', sd * 0.12, 0.54 + k * 0.03, 0.42); w.rotation.y = sd * 0.3; }
      }
      part(this.head, rbox(0.6, 0.5, 0.22, 0.08), fur, 0, 0.3, -0.21);                 // down the back
      for (const sd of [1, -1]) part(this.head, rbox(0.07, 0.5, 0.4, 0.03), fur, sd * 0.3, 0.3, -0.02);
      for (const [x, y, z] of [[-0.18, 0.62, -0.1], [0.12, 0.6, 0.08], [0.2, 0.4, -0.25], [-0.1, 0.22, -0.3], [0.31, 0.3, 0.05], [-0.31, 0.38, -0.1]] as const) part(this.head, rbox(0.07, 0.05, 0.07, 0.02), spot, x, y, z);
      return;
    }
    if (hat === 'crow') {
      const c = this.look.hatColor ?? '#16141a';
      part(this.head, rbox(0.54, 0.34, 0.52, 0.12), c, 0, 0.44, -0.01);
      part(this.head, rbox(0.54, 0.46, 0.2, 0.06), c, 0, 0.28, -0.18);
      for (const sd of [1, -1]) part(this.head, rbox(0.06, 0.46, 0.44, 0.03), c, sd * 0.27, 0.3, 0);
      part(this.head, rbox(0.46, 0.22, 0.06, 0.04), '#2a2420', 0, 0.3, 0.24);           // the mask over the face
      const glass = new THREE.MeshLambertMaterial({ color: '#e8a030', emissive: new THREE.Color('#a05010'), emissiveIntensity: 0.8 });
      for (const sx of [-0.11, 0.11]) part(this.head, rbox(0.1, 0.1, 0.03, 0.04), glass, sx, 0.33, 0.275);
      const beak = part(this.head, rbox(0.14, 0.12, 0.42, 0.03), '#6a4a2a', 0, 0.2, 0.44);
      beak.rotation.x = 0.35;
      const tip = part(this.head, rbox(0.08, 0.07, 0.16, 0.02), '#4a3220', 0, 0.08, 0.64);
      tip.rotation.x = 0.6;
      return;
    }
    if (hat === 'gravecrown') {
      // A gravecaller's: a skull worn over the face, its sockets lit; a crown of bone points round the brow;
      // a black hood behind it falling to the shoulders
      const bone = '#ddd4bc', old = '#b8ae94', hole = '#0e0c10', hood = this.look.hatColor ?? '#0e0c10';
      const eyes = this.look.gear?.glow ? glowMat(this.look.gear.glow, 1.8) : hole;
      part(this.head, rbox(0.6, 0.56, 0.24, 0.1), hood, 0, 0.3, -0.19);
      for (const sd of [1, -1]) part(this.head, rbox(0.07, 0.56, 0.44, 0.03), hood, sd * 0.3, 0.28, -0.02);
      part(this.head, rbox(0.62, 0.16, 0.5, 0.06), hood, 0, 0.58, -0.04);
      part(this.head, rbox(0.52, 0.32, 0.12, 0.08), bone, 0, 0.36, 0.2);               // the brow and cheekbones
      part(this.head, rbox(0.4, 0.14, 0.1, 0.04), old, 0, 0.14, 0.2);                   // the jaw
      for (const sx of [-0.12, 0.12]) { part(this.head, rbox(0.14, 0.12, 0.03, 0.03), hole, sx, 0.33, 0.262); part(this.head, rbox(0.05, 0.04, 0.02, 0.01), eyes, sx, 0.33, 0.276); }
      part(this.head, rbox(0.06, 0.07, 0.03, 0.01), hole, 0, 0.24, 0.262);              // the nose
      for (let k = -3; k <= 3; k++) part(this.head, rbox(0.03, 0.06, 0.03, 0.004), k % 2 ? bone : old, k * 0.045, 0.19, 0.258); // the teeth
      for (const sd of [1, -1]) part(this.head, rbox(0.04, 0.16, 0.03, 0.01), hole, sd * 0.2, 0.3, 0.255); // the cracks at the temples
      // The crown: points of bone, tallest at the front, leaning out
      for (let i = 0; i < 9; i++) {
        const a = -Math.PI * 0.62 + (i / 8) * Math.PI * 1.24, h = 0.14 + (i === 4 ? 0.14 : i % 2 ? 0.02 : 0.07);
        const sp = part(this.head, new THREE.ConeGeometry(0.028, h, 5), i % 2 ? old : bone, Math.sin(a) * 0.25, 0.62 + h / 2, Math.cos(a) * 0.22);
        sp.rotation.set(Math.cos(a) * 0.35, 0, -Math.sin(a) * 0.35);
      }
      part(this.head, rbox(0.56, 0.045, 0.5, 0.02), old, 0, 0.6, 0);                  // the band they're set in
      return;
    }
    if (hat === 'sabrehood') {
      // The Held herders': a sabre cat's pelt over the head, its skull over the brow, its long fangs down
      // past the cheeks, and the rest of the skin down the back
      const fur = this.look.hatColor ?? '#e8ecf0', dk = shade(fur, 0.72), stripe = shade(fur, 0.55), fang = '#f4eedc';
      part(this.head, rbox(0.56, 0.22, 0.54, 0.1), fur, 0, 0.58, -0.02);
      part(this.head, rbox(0.42, 0.13, 0.22, 0.05), fur, 0, 0.56, 0.24);                // the cat's brow and muzzle, over yours
      part(this.head, rbox(0.22, 0.08, 0.1, 0.03), dk, 0, 0.52, 0.36);                  // its nose
      for (const sx of [-0.1, 0.1]) part(this.head, rbox(0.07, 0.04, 0.03, 0.01), '#1a1410', sx, 0.6, 0.33); // its eyes, shut
      for (const sx of [-0.15, 0.15]) { const ear = part(this.head, rbox(0.1, 0.12, 0.05, 0.02), fur, sx * 1.4, 0.72, -0.02); ear.rotation.z = -sx * 2; }
      for (const sx of [-0.13, 0.13]) { const f = part(this.head, new THREE.ConeGeometry(0.03, 0.3, 6), fang, sx, 0.34, 0.33); f.rotation.x = Math.PI; }
      part(this.head, rbox(0.6, 0.6, 0.12, 0.05), fur, 0, 0.28, -0.24);                // the skin down the back
      for (const sd of [1, -1]) part(this.head, rbox(0.06, 0.46, 0.44, 0.03), fur, sd * 0.28, 0.34, -0.02);
      for (let i = 0; i < 4; i++) part(this.head, rbox(0.4 - i * 0.04, 0.04, 0.02, 0.01), stripe, 0, 0.5 - i * 0.12, -0.305); // stripes
      for (const sd of [1, -1]) for (let i = 0; i < 2; i++) part(this.head, rbox(0.02, 0.04, 0.2, 0.01), stripe, sd * 0.315, 0.46 - i * 0.14, -0.04);
      return;
    }
    if (hat === 'cowl') {
      // An archer's cowl: a deep hood pulled forward over the brow so the eyes are in shadow, a scarf
      // over the nose and mouth, and the hood's point down the back
      const c = this.look.hatColor ?? '#2e2c2a', scarf = this.look.trim, dark = '#0c0a0a';
      part(this.head, rbox(0.56, 0.3, 0.54, 0.12), c, 0, 0.5, -0.02);
      part(this.head, rbox(0.56, 0.46, 0.18, 0.06), c, 0, 0.28, -0.2);
      for (const sd of [1, -1]) part(this.head, rbox(0.07, 0.46, 0.5, 0.03), c, sd * 0.27, 0.3, 0.01);
      part(this.head, rbox(0.5, 0.1, 0.12, 0.04), c, 0, 0.52, 0.24);                  // the hood's edge, pulled forward
      part(this.head, rbox(0.44, 0.07, 0.02, 0.01), dark, 0, 0.44, 0.218);            // the shadow under it
      part(this.head, rbox(0.47, 0.2, 0.08, 0.04), scarf, 0, 0.15, 0.2);               // the scarf
      part(this.head, rbox(0.48, 0.03, 0.09, 0.01), shade(scarf, 0.7), 0, 0.24, 0.205);
      const tail = part(this.head, rbox(0.12, 0.34, 0.05, 0.02), scarf, 0.14, -0.04, 0.16); tail.rotation.z = 0.15;
      const pt = part(this.head, rbox(0.18, 0.28, 0.06, 0.03), c, 0, 0.12, -0.3); pt.rotation.x = 0.3; // the point, down the back
      return;
    }
    if (hat === 'hood') {
      const c = this.look.hatColor ?? '#4a5a3a';
      part(this.head, rbox(0.52, 0.32, 0.5, 0.1), c, 0, 0.48, -0.02);
      part(this.head, rbox(0.52, 0.42, 0.18, 0.06), c, 0, 0.28, -0.18);
      for (const s of [1, -1]) part(this.head, rbox(0.06, 0.44, 0.44, 0.03), c, s * 0.25, 0.3, 0);
      part(this.head, rbox(0.42, 0.05, 0.05, 0.02), shade(c, 0.75), 0, 0.5, 0.23);
      if (style !== 3 && style !== 9) p(0.3, 0.05, 0.03, -0.03, 0.47, 0.222, 1.0, 0.012);
      return;
    }
    const covered = hat === 'cap' || hat === 'wide' || hat === 'straw' || hat === 'beret' || hat === 'kerchief' || hat === 'fool' || hat === 'feathered' || hat === 'bobble' || hat === 'horned' || hat === 'witch' || hat === 'tricorn' || hat === 'magus' || hat === 'tophat' || hat === 'pilgrim' || hat === 'flatcap' || hat === 'cowboy' || hat === 'santa' || hat === 'bearskin';
    const shaved = style === 3 || style === 9;
    if (shaved) {
      p(0.45, 0.035, 0.43, 0, 0.515, 0, 0.78, 0.015);
      for (const s of [1, -1]) p(0.03, 0.14, 0.3, s * 0.222, 0.42, -0.04, 0.78, 0.01);
    } else {
      // Crown, temples, nape
      p(0.48, 0.1, 0.46, 0, 0.555, -0.01);
      if (!covered && style !== 2 && style !== 6 && style !== 7) {
        // a second, smaller layer on top, so the crown steps up as a block would, its edge broken into locks
        p(0.38, 0.04, 0.34, -0.01, 0.625, -0.01, 1.07);
        for (const [x, z, w, d] of [[-0.16, 0.12, 0.08, 0.1], [0.15, 0.1, 0.1, 0.08], [-0.17, -0.12, 0.08, 0.12], [0.16, -0.14, 0.08, 0.1], [0.0, -0.18, 0.14, 0.06]] as const) p(w, 0.025, d, x, 0.615, z, 1.02);
      }
      // The sides, from the nape forward to the temples, and down behind the ears (no bare patch above or behind them)
      if (style !== 10) for (const s of [1, -1]) {
        p(0.05, 0.22, 0.36, s * 0.236, 0.43, -0.02, 0.96);
        p(0.04, 0.15, 0.06, s * 0.232, 0.455, 0.175, 0.98, 0.012);
        p(0.05, 0.13, 0.15, s * 0.236, 0.27, -0.12, 0.92, 0.015);
      }
      locks(-0.24, 0.24, 0.54, 0.25, -0.19, 0.1, 0.94, 0.05);
      if (!fem && (style === 0 || style === 8 || style === 10)) for (const s of [1, -1]) p(0.035, 0.1, 0.06, s * 0.226, 0.33, 0.12, 0.9, 0.01);
    }
    // The fringe across the forehead (the face's front is at z 0.21)
    const Z = 0.228;
    const fringe = (pieces: [number, number, number][]) => { for (const [x, w, ht] of pieces) p(w, ht, 0.045, x, 0.515 - ht / 2, Z, 1.02, 0.015); };
    switch (style) {
      case 0: fringe([[-0.15, 0.14, 0.1], [-0.02, 0.14, 0.08], [0.11, 0.13, 0.06], [0.19, 0.06, 0.04]]); if (!covered) { p(0.32, 0.07, 0.14, -0.04, 0.625, 0.13, 1.1, 0.03); p(0.18, 0.05, 0.1, 0.12, 0.615, 0.15, 1.04, 0.02); } break;
      case 1: case 4: case 11: case 13: fringe([[-0.14, 0.15, 0.07], [-0.2, 0.05, 0.12], [0.14, 0.15, 0.07], [0.2, 0.05, 0.12]]); break;
      case 5: fringe([[-0.12, 0.2, 0.1], [0.08, 0.2, 0.1], [0.19, 0.06, 0.08]]); break;
      case 8: for (const [x, y] of [[-0.14, 0.49], [0.0, 0.5], [0.14, 0.49]]) p(0.12, 0.1, 0.08, x, y, 0.21, 1.04, 0.04); break;
      case 10: fringe([[0.04, 0.32, 0.06]]); p(0.13, 0.15, 0.05, 0.14, 0.45, Z, 1.04, 0.015); break;
      case 12: fringe([[-0.16, 0.12, 0.12], [-0.03, 0.12, 0.09], [0.1, 0.12, 0.13], [0.2, 0.06, 0.08]]); break;
      case 16: case 17: p(0.4, 0.05, 0.1, 0, 0.555, 0.17, 1.1, 0.015); break; // swept straight back off the brow
      default: if (!shaved) p(0.42, 0.035, 0.04, 0, 0.51, 0.222, 1, 0.01);
    }
    // What hangs down, by style
    switch (style) {
      case 13: // bright roots: long and loose like 1, the top another colour (below)
      case 1: // long, loose
        for (const s of [1, -1]) sideLocks(s * 0.245, -0.08, 0.15, 0.46, 0.0, 0.07, 0.96, 0.08);
        locks(-0.25, 0.25, 0.45, -0.08, -0.215, 0.1, 0.93, 0.1);
        break;
      case 2: // topknot
        p(0.17, 0.15, 0.17, 0, 0.66, -0.06, 1.05, 0.06);
        p(0.11, 0.06, 0.11, 0, 0.75, -0.06, 1.12, 0.04);
        part(this.head, rbox(0.12, 0.05, 0.12, 0.02), '#a8442e', 0, 0.595, -0.06);
        break;
      case 4: // two braids down the back
        for (const s of [1, -1]) {
          for (let k = 0; k < 5; k++) p(0.09, 0.09, 0.09, s * 0.19 + (k % 2 ? 0.012 : -0.012) * s, 0.27 - k * 0.085, -0.13, k % 2 ? 0.92 : 1.02, 0.03);
          part(this.head, rbox(0.1, 0.04, 0.1, 0.015), '#e2c070', s * 0.19, -0.15, -0.13);
          p(0.06, 0.06, 0.06, s * 0.19, -0.2, -0.13, 0.9, 0.02);
        }
        break;
      case 5: // bob, to the jaw all round
        for (const s of [1, -1]) sideLocks(s * 0.25, -0.22, 0.2, 0.48, 0.13, 0.08, 0.95, 0.03);
        locks(-0.25, 0.25, 0.48, 0.13, -0.215, 0.1, 0.93, 0.03);
        break;
      case 6: // ponytail, tied with a thong
        part(this.head, rbox(0.1, 0.08, 0.06, 0.02), '#3a2a1a', 0, 0.44, -0.255);
        p(0.13, 0.14, 0.1, 0, 0.34, -0.28, 1.0, 0.04);
        p(0.11, 0.14, 0.09, 0, 0.21, -0.3, 0.95, 0.04);
        p(0.08, 0.12, 0.08, 0, 0.09, -0.3, 0.9, 0.03);
        break;
      case 7: // bun
        p(0.21, 0.17, 0.17, 0, 0.49, -0.27, 1.0, 0.07);
        p(0.14, 0.06, 0.12, 0, 0.59, -0.26, 1.1, 0.04);
        break;
      case 8: // curls all over
        for (const [cx, cy, cz] of [[-0.16, 0.6, 0.06], [0, 0.63, 0.08], [0.16, 0.6, 0.06], [-0.2, 0.58, -0.12], [0.2, 0.58, -0.12], [0, 0.61, -0.16], [-0.25, 0.42, -0.04], [0.25, 0.42, -0.04], [-0.15, 0.36, -0.22], [0.15, 0.36, -0.22]]) p(0.14, 0.14, 0.14, cx, cy, cz, (cx + cz) % 0.2 > 0 ? 1.06 : 0.96, 0.06);
        break;
      case 9: // mohawk: a crest, tallest at the crown
        [[0.16, 0.1], [0.06, 0.15], [-0.05, 0.18], [-0.16, 0.13]].forEach(([z, ht], i) => p(0.1, ht, 0.11, 0, 0.52 + ht / 2, z, i % 2 ? 0.95 : 1.06, 0.03));
        break;
      case 10: // undercut: long on top, swept over
        p(0.42, 0.1, 0.44, 0.03, 0.61, 0, 1.06);
        p(0.12, 0.16, 0.3, 0.2, 0.53, 0.02, 0.98);
        break;
      case 11: // twin tails
        for (const s of [1, -1]) {
          part(this.head, rbox(0.08, 0.06, 0.06, 0.02), '#a8442e', s * 0.26, 0.47, -0.1);
          p(0.11, 0.14, 0.1, s * 0.29, 0.37, -0.12, 1.02, 0.04);
          p(0.09, 0.18, 0.09, s * 0.31, 0.21, -0.13, 0.94, 0.03);
          p(0.07, 0.1, 0.07, s * 0.31, 0.07, -0.13, 0.9, 0.03);
        }
        break;
      case 14: { // a thick mane of waves to the waist, wider than the head, over the shoulders in front (Becky White's)
        // (her colours by hand: the base, and the streaks: [0] the strands that run down through it, the rest the fringe's)
        const S = streaks.length ? streaks : [h];
        const q = (c: string, w: number, ht: number, d: number, x: number, y: number, z: number, tone = 1, _r = 0.02) => { bits.push({ w, ht, d, x, y, z, c: tone === 1 ? c : shade(c, tone) }); };
        q(h, 0.62, 0.16, 0.6, 0, 0.6, -0.03, 1.06);
        q(h, 0.5, 0.06, 0.46, 0.02, 0.69, -0.05, 1.12);
        // the mass down the back, broad, a little ragged at the foot
        q(h, 0.78, 1.32, 0.22, 0, -0.06, -0.3, 0.86);
        for (let k = 0; k < 4; k++) q(h, 0.2, 0.24, 0.2, -0.29 + k * 0.193, -0.8 - (k % 2) * 0.08, -0.3, k % 2 ? 0.82 : 0.9);
        for (const sd of [1, -1]) {
          // the sides: a solid fall of hair, overlapping slabs that step out a little at each wave
          for (let k = 0; k < 5; k++) {
            const y = 0.4 - k * 0.27, out = Math.min(k, 2) * 0.025 + (k % 2 ? 0.02 : 0);
            q(h, 0.22, 0.34, 0.46 - Math.max(0, k - 2) * 0.05, sd * (0.33 + out), y, -0.06, k % 2 ? 0.93 : 1.0);
          }
          // the streak running down through each side, unbroken, and one down the back
          q(S[0], 0.07, 1.0, 0.08, sd * 0.45, -0.08, 0.1, 0.98);
          q(S[0], 0.08, 0.95, 0.05, sd * 0.2, -0.3, -0.42, 0.9);
          // over the shoulders, down the front past the bodice
          for (let k = 0; k < 3; k++) q(h, 0.19, 0.32, 0.15, sd * (0.27 + (k % 2 ? 0.02 : 0)), 0.02 - k * 0.27, 0.15, k % 2 ? 0.94 : 1.02);
          q(S[0], 0.06, 0.7, 0.05, sd * 0.2, -0.24, 0.205, 1);
        }
        // the fringe, swept across from her right in bright bands: the colours at the temple, the base across the brow
        const Z = 0.236;
        const band = (c: string, x: number, w: number, ht: number) => q(c, w, ht, 0.05, x, 0.53 - ht / 2, Z, 1.02, 0.015);
        band(S[2] ?? S[0], -0.2, 0.08, 0.15);
        band(S[3] ?? S[0], -0.13, 0.08, 0.12);
        band(S[1] ?? S[0], -0.05, 0.09, 0.09);
        band(S[0], 0.04, 0.1, 0.07);
        band(h, 0.13, 0.1, 0.06);
        band(h, 0.2, 0.06, 0.12);
        break;
      }
      case 16: // the ship braid: one long braid from the crown down the back, bound in silver three times
        for (let k = 0; k < 9; k++) p(0.1, 0.1, 0.1, k % 2 ? 0.014 : -0.014, 0.4 - k * 0.095, -0.25 - Math.min(k, 3) * 0.012, k % 2 ? 0.92 : 1.03, 0.03);
        for (const y of [0.35, 0.07, -0.21]) part(this.head, rbox(0.115, 0.035, 0.115, 0.012), '#d8dce4', 0, y, -0.285);
        p(0.06, 0.09, 0.06, 0, -0.47, -0.29, 0.88, 0.02);
        break;
      case 17: // the crest: swept up off the brow into a ridge, front to back, then straight down to the shoulder blades
        [[0.15, 0.08], [0.05, 0.14], [-0.06, 0.17], [-0.17, 0.12]].forEach(([z, ht], i) => p(0.17 - i * 0.012, ht, 0.12, 0, 0.6 + ht / 2, z, i % 2 ? 0.96 : 1.08, 0.03));
        locks(-0.22, 0.22, 0.5, -0.14, -0.225, 0.1, 0.92, 0.06);
        break;
      case 15: // curls to the shoulders, all round (Walter White's)
        p(0.56, 0.16, 0.54, 0, 0.57, -0.02, 1.02, 0.06);
        for (const [cx, cy, cz] of [[-0.27, 0.42, 0.04], [0.27, 0.42, 0.04], [-0.28, 0.27, -0.02], [0.28, 0.27, -0.02], [-0.27, 0.12, -0.06], [0.27, 0.12, -0.06], [-0.18, 0.42, -0.24], [0.18, 0.42, -0.24], [0, 0.4, -0.27], [-0.2, 0.22, -0.25], [0.2, 0.22, -0.25], [0, 0.18, -0.27], [-0.12, 0.05, -0.25], [0.12, 0.05, -0.25]]) p(0.15, 0.15, 0.15, cx, cy, cz, (cx + cy) % 0.2 > 0.1 ? 1.06 : 0.94, 0.06);
        break;
      case 12: // wild mane
        p(0.56, 0.2, 0.52, 0, 0.57, -0.03, 1.02, 0.06);
        locks(-0.28, 0.28, 0.5, -0.06, -0.23, 0.16, 0.94, 0.14);
        for (const s of [1, -1]) sideLocks(s * 0.27, -0.22, 0.12, 0.49, 0.0, 0.1, 0.96, 0.12);
        for (const [x, z] of [[-0.18, 0.1], [0.05, 0.14], [0.2, -0.05], [-0.1, -0.2]]) p(0.12, 0.08, 0.12, x, 0.69, z, 1.1, 0.04);
        break;
    }

    if (hat === 'cap') part(this.head, rbox(0.5, 0.12, 0.5, 0.05), this.look.hatColor ?? '#6a3a2a', 0, 0.6, 0);
    if (hat === 'tophat') {
      // a narrow brim, a tall crown, a band round its foot in the trim
      const c = this.look.hatColor ?? '#0c0a0e';
      part(this.head, rbox(0.64, 0.035, 0.62, 0.015), c, 0, 0.6, 0);
      part(this.head, rbox(0.42, 0.44, 0.42, 0.03), c, 0, 0.83, 0);
      part(this.head, rbox(0.43, 0.06, 0.43, 0.015), this.look.trim ?? shade(c, 1.6), 0, 0.65, 0);
    }
    if (hat === 'pilgrim') {
      // a wide brim, a tall crown narrowing a little to the top, a brown band with a square gold buckle, a white
      // feather on the side, and a small silver fish-hook hanging from the band
      const c = this.look.hatColor ?? '#3a2a1e';
      part(this.head, rbox(0.9, 0.045, 0.86, 0.03), c, 0, 0.6, 0);
      part(this.head, rbox(0.9, 0.025, 0.86, 0.02), shade(c, 1.25), 0, 0.585, 0);
      part(this.head, rbox(0.46, 0.22, 0.44, 0.03), c, 0, 0.73, 0);
      part(this.head, rbox(0.42, 0.2, 0.4, 0.03), shade(c, 0.9), 0, 0.93, 0);
      part(this.head, rbox(0.47, 0.08, 0.45, 0.015), '#7a4a26', 0, 0.665, 0);
      part(this.head, rbox(0.12, 0.1, 0.02, 0.01), '#d8b04a', 0, 0.665, 0.228);
      part(this.head, rbox(0.06, 0.05, 0.022, 0.008), '#3a2a1e', 0, 0.665, 0.23);
      const f = part(this.head, rbox(0.06, 0.4, 0.02, 0.02), '#f0ece0', 0.25, 0.86, 0.06); f.rotation.z = -0.5; f.rotation.y = 0.3;
      const ft = part(this.head, rbox(0.06, 0.1, 0.022, 0.02), '#3a2e26', 0.36, 1.04, 0.08); ft.rotation.z = -0.5;
      part(this.head, rbox(0.012, 0.08, 0.012, 0.004), '#c8ccd4', 0.2, 0.61, 0.2);
      const hk = part(this.head, rbox(0.04, 0.012, 0.012, 0.004), '#c8ccd4', 0.215, 0.575, 0.2); hk.rotation.z = 0.4;
    }
    if (hat === 'flatcap') {
      // a soft crown pulled a little forward, a short stiff peak over the eyes
      const c = this.look.hatColor ?? '#c89a2a';
      const b = part(this.head, rbox(0.52, 0.12, 0.5, 0.06), c, 0, 0.6, 0.01); b.rotation.x = -0.06;
      part(this.head, rbox(0.46, 0.035, 0.16, 0.015), shade(c, 0.85), 0, 0.565, 0.28);
      part(this.head, rbox(0.06, 0.03, 0.06, 0.01), shade(c, 0.8), 0, 0.665, 0.03);
    }
    if (hat === 'cowboy') {
      // a broad brim curled up at the sides, a crown pinched in at the front, a band round its foot
      const c = this.look.hatColor ?? '#6a4a2a';
      part(this.head, rbox(0.56, 0.045, 0.84, 0.02), c, 0, 0.6, 0);
      for (const sd of [1, -1]) { const s = part(this.head, rbox(0.16, 0.04, 0.84, 0.02), c, sd * 0.33, 0.66, 0); s.rotation.z = sd * 0.75; }
      part(this.head, rbox(0.44, 0.26, 0.46, 0.06), c, 0, 0.74, 0);
      part(this.head, rbox(0.12, 0.06, 0.46, 0.03), shade(c, 0.85), 0, 0.88, 0);
      part(this.head, rbox(0.45, 0.05, 0.47, 0.015), shade(c, 0.65), 0, 0.64, 0);
    }
    if (hat === 'veil') {
      // a little hat pinned to one side, and a veil of net from its brim over the eyes
      const c = this.look.hatColor ?? '#0c0a0e';
      const b = part(this.head, rbox(0.3, 0.1, 0.28, 0.04), c, 0.08, 0.66, 0.04); b.rotation.z = -0.18;
      part(this.head, rbox(0.07, 0.07, 0.07, 0.02), this.look.trim ?? '#7a0e18', 0.21, 0.68, 0.12);
      // (down from the hat's brim to just under the eyes, a little off the face)
      const net = new THREE.MeshLambertMaterial({ color: c, transparent: true, opacity: 0.55, depthWrite: false });
      part(this.head, rbox(0.48, 0.36, 0.01, 0.003), net, 0, 0.42, 0.245);
      for (const sd of [1, -1]) part(this.head, rbox(0.01, 0.36, 0.14, 0.003), net, sd * 0.245, 0.44, 0.18);
      part(this.head, rbox(0.49, 0.012, 0.012, 0.004), shade(c, 0.6), 0, 0.245, 0.246);
    }
    if (hat === 'wide' || hat === 'straw') {
      const c = hat === 'straw' ? '#d8b860' : this.look.hatColor ?? '#3a3a32';
      part(this.head, rbox(0.8, 0.04, 0.8, 0.02), c, 0, 0.6, 0);
      part(this.head, rbox(0.46, 0.2, 0.46, 0.06), c, 0, 0.7, 0);
      part(this.head, rbox(0.47, 0.05, 0.47, 0.02), hat === 'straw' ? '#a8382c' : shade(c, 0.6), 0, 0.64, 0);
    }
    if (hat === 'beret') { const c = this.look.hatColor ?? '#2e3a5a'; const b = part(this.head, rbox(0.52, 0.1, 0.5, 0.05), c, -0.04, 0.62, 0); b.rotation.z = 0.15; }
    if (hat === 'circlet') {
      const c = this.look.hatColor === '#d8d0b8' ? '#d8d0b8' : '#d8b04a';
      part(this.head, rbox(0.5, 0.04, 0.48, 0.01), c, 0, 0.5, 0);
      part(this.head, rbox(0.06, 0.06, 0.03, 0.01), '#5fd0e6', 0, 0.51, 0.245);
    }
    if (hat === 'band') part(this.head, rbox(0.5, 0.06, 0.48, 0.02), this.look.hatColor ?? '#a8382c', 0, 0.49, 0);
    if (hat === 'kerchief') { part(this.head, rbox(0.52, 0.14, 0.5, 0.06), this.look.hatColor ?? '#a8382c', 0, 0.57, -0.02); part(this.head, rbox(0.14, 0.14, 0.08, 0.03), this.look.hatColor ?? '#a8382c', 0, 0.44, -0.27); }
    // Festival hats (data/seasons.ts)
    if (hat === 'fool') {
      part(this.head, rbox(0.52, 0.14, 0.5, 0.06), '#c8401e', 0, 0.58, 0);
      for (const [sx, c] of [[1, '#c8401e'], [-1, '#f2d75a']] as const) {
        const horn = part(this.head, rbox(0.12, 0.42, 0.12, 0.05), c, sx * 0.17, 0.78, 0);
        horn.rotation.z = -sx * 0.7;
        part(this.head, rbox(0.09, 0.09, 0.09, 0.04), '#e8c040', sx * 0.33, 0.92, 0);
      }
    }
    if (hat === 'garland') {
      const cols = ['#f0a0b8', '#f2d75a', '#f4f0e4', '#f2d75a'];
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        part(this.head, rbox(0.1, 0.07, 0.1, 0.03), i % 2 ? cols[(i >> 1) % cols.length] : '#5a8a3a', Math.cos(a) * 0.26, 0.55, Math.sin(a) * 0.25);
      }
    }
    if (hat === 'antlers') {
      part(this.head, rbox(0.5, 0.06, 0.48, 0.02), '#5a3a22', 0, 0.52, 0);
      for (const sx of [1, -1]) {
        const beam = part(this.head, rbox(0.06, 0.42, 0.06, 0.02), '#8a6a4a', sx * 0.22, 0.74, -0.02);
        beam.rotation.z = -sx * 0.35;
        const t1 = part(this.head, rbox(0.05, 0.2, 0.05, 0.02), '#8a6a4a', sx * 0.36, 0.86, 0.05);
        t1.rotation.z = -sx * 0.9;
        const t2 = part(this.head, rbox(0.05, 0.16, 0.05, 0.02), '#8a6a4a', sx * 0.3, 0.98, -0.06);
        t2.rotation.x = -0.6;
      }
    }
    if (hat === 'sheaf') {
      part(this.head, rbox(0.52, 0.06, 0.5, 0.02), '#c89838', 0, 0.53, 0);
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * Math.PI * 2;
        const ear = part(this.head, rbox(0.045, 0.2, 0.045, 0.02), '#e0c060', Math.cos(a) * 0.26, 0.64, Math.sin(a) * 0.25);
        ear.rotation.set(Math.sin(a) * 0.3, 0, -Math.cos(a) * 0.3);
      }
    }
    if (hat === 'feathered') {
      const c = this.look.hatColor ?? '#2a2420';
      part(this.head, rbox(0.66, 0.04, 0.66, 0.02), c, 0, 0.58, 0);
      part(this.head, rbox(0.44, 0.38, 0.44, 0.04), c, 0, 0.79, 0);
      part(this.head, rbox(0.45, 0.07, 0.45, 0.02), '#4a3a2a', 0, 0.64, 0);
      part(this.head, rbox(0.1, 0.07, 0.03, 0.01), '#d8b04a', 0, 0.64, 0.228);
      const quill = part(this.head, rbox(0.035, 0.42, 0.08, 0.02), '#f4f0e4', 0.23, 0.86, -0.06);
      quill.rotation.z = -0.35;
    }
    if (hat === 'tricorn') {
      // A low crown, and the brim turned up on three sides: one at the front, coming to a point, and one
      // each side behind; gold braid along the edges, and a plume curling back over the left
      const c = this.look.hatColor ?? '#1a1418', braid = '#d8b050';
      part(this.head, rbox(0.5, 0.16, 0.5, 0.06), c, 0, 0.64, 0);
      part(this.head, rbox(0.52, 0.04, 0.52, 0.02), c, 0, 0.57, 0);
      for (const [a, x, z] of [[0, 0, 0.26], [2.1, 0.23, -0.15], [-2.1, -0.23, -0.15]] as const) {
        const g = new THREE.Group(); g.position.set(x, 0.58, z); g.rotation.y = a; this.head.add(g);
        const wall = part(g, rbox(0.56, 0.17, 0.04, 0.02), c, 0, 0.07, 0); wall.rotation.x = -0.32;
        const edge = part(g, rbox(0.57, 0.025, 0.05, 0.01), braid, 0, 0.15, -0.03); edge.rotation.x = -0.32;
      }
      const plume = part(this.head, rbox(0.07, 0.07, 0.42, 0.03), '#f4f0e4', -0.2, 0.74, -0.08); plume.rotation.set(0.4, 0.3, 0.3);
    }
    if (hat === 'witch') {
      // Broad brim, and a crown that goes up a long way and gives up at the top
      const c = this.look.hatColor ?? '#2a2030';
      part(this.head, rbox(0.86, 0.04, 0.84, 0.02), c, 0, 0.57, 0);
      part(this.head, rbox(0.46, 0.18, 0.46, 0.05), c, 0, 0.67, -0.01);
      part(this.head, rbox(0.47, 0.06, 0.47, 0.02), '#5a3a22', 0, 0.62, -0.01);
      part(this.head, rbox(0.1, 0.08, 0.03, 0.01), '#c8a040', 0, 0.62, 0.235);
      for (const [w, y, z, rx] of [[0.36, 0.82, -0.04, -0.12], [0.26, 0.96, -0.09, -0.25], [0.17, 1.07, -0.16, -0.5], [0.09, 1.13, -0.25, -0.9]] as const) { const t = part(this.head, rbox(w, 0.16, w, 0.04), c, 0, y, z); t.rotation.x = rx; }
    }
    if (hat === 'magus') {
      // A star-reader's: a broad brim with its edge bound in the trim, a crown that rises tall and bends back
      // at the top, a band with a star of crystal pinned at the front, and moons stitched up the side
      const c = this.look.hatColor ?? '#161c36', t = this.look.trim, glow = this.look.gear?.glow;
      part(this.head, rbox(0.94, 0.04, 0.92, 0.02), c, 0, 0.57, 0);
      part(this.head, rbox(0.96, 0.02, 0.94, 0.01), t, 0, 0.553, 0);
      for (const sd of [1, -1]) { const b = part(this.head, rbox(0.22, 0.04, 0.9, 0.02), c, sd * 0.42, 0.6, 0); b.rotation.z = sd * 0.18; } // the brim lifting at the sides
      part(this.head, rbox(0.5, 0.2, 0.5, 0.05), c, 0, 0.68, -0.01);
      part(this.head, rbox(0.51, 0.07, 0.51, 0.02), t, 0, 0.62, -0.01);
      for (const [w, y, z, rx] of [[0.4, 0.86, -0.03, -0.08], [0.31, 1.02, -0.07, -0.18], [0.23, 1.16, -0.13, -0.35], [0.15, 1.27, -0.22, -0.7], [0.08, 1.31, -0.33, -1.2]] as const) { const p = part(this.head, rbox(w, 0.18, w, 0.04), c, 0, y, z); p.rotation.x = rx; }
      const star = glow ? glowMat(glow, 1.6) : t;
      { const s1 = part(this.head, rbox(0.1, 0.1, 0.03, 0.01), star, 0, 0.64, 0.262); s1.rotation.z = Math.PI / 4; }
      part(this.head, rbox(0.04, 0.16, 0.035, 0.01), star, 0, 0.64, 0.268);
      part(this.head, rbox(0.16, 0.035, 0.035, 0.01), star, 0, 0.64, 0.268);
      for (const [y, z] of [[0.86, 0.17], [1.0, 0.1]] as const) part(this.head, rbox(0.05, 0.05, 0.02, 0.02), t, -0.14, y, z);
      return;
    }
    if (hat === 'santa') {
      const c = this.look.hatColor ?? '#b0202a', fur = '#f4f8fc';
      part(this.head, rbox(0.56, 0.12, 0.54, 0.05), fur, 0, 0.51, -0.01);
      part(this.head, rbox(0.5, 0.18, 0.48, 0.08), c, 0, 0.63, -0.01);
      { const a = part(this.head, rbox(0.36, 0.2, 0.36, 0.08), c, 0.05, 0.75, -0.04); a.rotation.z = -0.25; }
      { const a = part(this.head, rbox(0.22, 0.22, 0.24, 0.07), c, 0.18, 0.8, -0.06); a.rotation.z = -0.9; }
      { const a = part(this.head, rbox(0.14, 0.2, 0.16, 0.05), c, 0.29, 0.7, -0.07); a.rotation.z = -2.7; }
      part(this.head, rbox(0.15, 0.15, 0.15, 0.07), fur, 0.32, 0.57, -0.07);
    }
    if (hat === 'bearskin') {
      const c = this.look.hatColor ?? '#1c1a1c';
      part(this.head, rbox(0.52, 0.62, 0.5, 0.14), c, 0, 0.82, -0.01); part(this.head, rbox(0.54, 0.07, 0.52, 0.02), '#e0b040', 0, 0.52, -0.01); part(this.head, rbox(0.4, 0.03, 0.14, 0.01), '#1c1a1c', 0, 0.5, 0.29);
      part(this.head, rbox(0.14, 0.18, 0.03, 0.01), '#e0b040', 0, 0.72, 0.245); part(this.head, rbox(0.08, 0.26, 0.08, 0.03), '#b0202a', 0.2, 1.1, 0.04);
      for (const s of [1, -1]) part(this.head, rbox(0.02, 0.36, 0.03, 0.005), '#e0b040', s * 0.245, 0.3, 0.1);
    }
    if (hat === 'quarrel') {
      // Half the Uppers' red, half the Downers' blue, with a peak and a button
      for (const [c, s] of [['#c8402e', 1], ['#3a72b8', -1]] as const) { part(this.head, rbox(0.27, 0.15, 0.56, 0.06), c, s * 0.135, 0.6, 0.0); part(this.head, rbox(0.255, 0.06, 0.52, 0.02), c, s * 0.128, 0.52, -0.005); part(this.head, rbox(0.23, 0.035, 0.16, 0.015), c, s * 0.115, 0.505, 0.32); }
      part(this.head, rbox(0.09, 0.05, 0.09, 0.02), '#efe6d0', 0, 0.69, 0);
    }
    if (hat === 'papercrown') {
      const c = this.look.hatColor ?? '#d84a3a';
      for (const [w, d, x, z] of [[0.54, 0.03, 0, 0.25], [0.54, 0.03, 0, -0.27], [0.03, 0.52, 0.27, -0.01], [0.03, 0.52, -0.27, -0.01]] as const) {
        part(this.head, rbox(w, 0.11, d, 0.005), c, x, 0.56, z);
        for (const s of [-1, 0, 1]) { const m = part(this.head, rbox(w > 0.1 ? 0.12 : 0.028, 0.12, d > 0.1 ? 0.12 : 0.028, 0.004), c, x + (w > 0.1 ? s * 0.18 : 0), 0.615, z + (d > 0.1 ? s * 0.18 : 0)); if (w > 0.1) m.rotation.z = Math.PI / 4; else m.rotation.x = Math.PI / 4; }
      }
    }
    if (hat === 'bobble') {
      const c = this.look.hatColor ?? '#b0202a';
      part(this.head, rbox(0.52, 0.22, 0.5, 0.1), c, 0, 0.6, -0.01);
      part(this.head, rbox(0.54, 0.09, 0.52, 0.04), '#f4f8fc', 0, 0.5, -0.01);
      part(this.head, rbox(0.17, 0.17, 0.17, 0.08), '#f4f8fc', 0, 0.78, -0.02);
    }
    if (hat === 'horned') {
      // The Sundown Regatta's (data/seasons.ts): a round steel cap with a nasal, a flamingo band round the brow,
      // and two ivory horns sweeping up and out, which no raider ever wore, and every Strand tourist does
      const c = this.look.hatColor ?? '#a8b0b8', horn = '#efe4cc';
      part(this.head, rbox(0.52, 0.2, 0.5, 0.1), c, 0, 0.62, -0.01);
      part(this.head, rbox(0.54, 0.06, 0.52, 0.03), '#ff4fb0', 0, 0.535, -0.01);
      part(this.head, rbox(0.06, 0.2, 0.05, 0.02), c, 0, 0.47, 0.262);
      for (const sd of [1, -1]) {
        const a = part(this.head, rbox(0.12, 0.12, 0.12, 0.05), horn, sd * 0.3, 0.64, 0); a.rotation.z = -sd * 0.5;
        const b = part(this.head, rbox(0.09, 0.18, 0.09, 0.04), horn, sd * 0.39, 0.76, 0); b.rotation.z = -sd * 0.25;
        const t = part(this.head, rbox(0.06, 0.14, 0.06, 0.03), horn, sd * 0.41, 0.9, 0.01); t.rotation.z = sd * 0.15;
      }
    }
    } finally { flushHair(); }
  }

  /** A weapon put away (owner 2026-11-12: "a way to sheathe your weapon, like ESO"): across the back, hilt over the right shoulder. */
  private slung: THREE.Group | null = null;
  private slungKind: string = 'none';
  setSlung(kind: HeldItem | string): void {
    if (kind === this.slungKind) return;
    if (this.slung) this.torso.remove(this.slung);
    this.slung = null;
    this.slungKind = kind;
    if (kind === 'none' || TOOLS.has(kind) || instrumentOf(kind)) return;
    const model = weaponModelOf(kind);
    const m = model ? weaponMesh(model) : heldMesh('sword');
    const g = new THREE.Group();
    m.rotation.x = Math.PI / 2;
    g.add(m);
    g.position.set(0.14, 0.5, -0.37); // (over a cape, as the quiver is)
    g.rotation.set(Math.PI / 2, 0, 0.6);
    this.slung = g;
    this.torso.add(g);
  }
  /** How far a golf swing's gone (the 'golf' pose): -1 right back, 0 at the ball, 1 all the way through. */
  golf = 0;
  /** Where a palm is, in the world: -1 the right, 1 the left. And how high the ball is under it, bouncing: 0 on the floor, 1 in the hand. */
  palm(side: 1 | -1, out: THREE.Vector3): THREE.Vector3 { return (side === 1 ? this.handL : this.handR).getWorldPosition(out); }
  /** Which of the fancy jumps it is (0 plain, 1 a turn, 2 head over heels, 3 the long way round), and how far through. */
  hoopStyle = 0; hoopK = 0;
  get dribK(): number { return Math.abs(Math.cos(this.stateTime * 5.4)); }
  setHeld(kind: HeldItem | string): void {
    if (kind === this.heldKind) return;
    if (this.held) this.handR.remove(this.held);
    if (this.instr) { this.torso.remove(this.instr.body); if (this.instr.hand) this.handR.remove(this.instr.hand); this.instr = null; }
    // An instrument by its item id: played from the torso, not carried in the hand
    const voice = TOOLS.has(kind) ? null : instrumentOf(kind);
    if (voice) {
      const m = instrumentMesh(voice);
      this.instr = { voice, ...m };
      this.torso.add(m.body);
      if (m.hand) this.handR.add(m.hand);
      this.held = null;
      this.heldKind = kind;
      return;
    }
    const model = TOOLS.has(kind) ? null : weaponModelOf(kind);
    this.held = kind === 'none' ? null : model ? weaponMesh(model) : heldMesh(TOOLS.has(kind) ? (kind as HeldItem) : 'sword');
    this.bow = model?.family === 'bow' || model?.family === 'crossbow';
    this.heldFamily = model?.family ?? '';
    if (this.held) {
      this.held.rotation.x = Math.PI / 2;
      this.handR.add(this.held);
    }
    // A quiver of arrows on the back while a bow is held
    if (this.quiver) { this.torso.remove(this.quiver); this.quiver = null; }
    if (this.bow && this.look.gear?.back !== 'quiver') this.torso.add((this.quiver = quiverMesh())); // (a costume's own is on already)
    this.heldKind = kind;
  }

  /** A note was played: a beat for the strike or the pluck. */
  pluck(): void { this.pulse = 1; }
  /** The instrument being played, if any. */
  get instrument(): InstrumentVoice | null { return this.instr?.voice ?? null; }

  /** A torch in the left hand (riding at night): a pitch-wrapped brand with its flame, held up off the reins. */
  private torch: THREE.Group | null = null;
  private torchFlame: THREE.Object3D | null = null;
  private flameLayers: THREE.Mesh[] = [];
  private sparks: THREE.Mesh[] = [];
  get torchLit(): boolean { return !!this.torch; }
  setTorch(on: boolean): void {
    if (on === !!this.torch) return;
    if (!on) { this.handL.remove(this.torch!); this.torch = null; this.torchFlame = null; this.flameLayers = []; this.sparks = []; if (this.offhand) this.offhand.visible = true; return; }
    const g = new THREE.Group();
    const wood = new THREE.MeshLambertMaterial({ color: '#5a3a22' }), wrap = new THREE.MeshLambertMaterial({ color: '#2a2018' });
    const stick = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.62, 0.06), wood); stick.position.set(0, 0.1, 0.06); g.add(stick);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.14, 0.1), wrap); head.position.set(0, 0.42, 0.06); g.add(head);
    // Two cords round the pitch-wrapped head, and its top charred and glowing where the fire sits
    const cord = new THREE.MeshLambertMaterial({ color: '#7a5a32' });
    for (const y of [0.37, 0.45]) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.022, 0.115), cord); b.position.set(0, y, 0.06); g.add(b); b.userData.plain = true; }
    const char = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.03, 0.11), new THREE.MeshBasicMaterial({ color: '#c84a14' })); char.position.set(0, 0.5, 0.06); g.add(char);
    const flame = new THREE.Group();
    flame.position.set(0, 0.5, 0.06); g.add(flame);
    const kit = flameParts();
    this.flameLayers = kit.layers.map((geo, i) => { const m = new THREE.Mesh(geo, FLAME_MAT); m.position.set(TONGUES[i][0], 0, TONGUES[i][1]); m.userData.plain = true; flame.add(m); return m; });
    this.sparks = [0, 1, 2, 3, 4].map((i) => { const m = new THREE.Mesh(kit.spark, SPARK_MATS[i % 3]); m.userData.plain = true; m.userData.t = i / 5; flame.add(m); return m; });
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: kit.glow, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    halo.scale.setScalar(0.75); halo.position.y = 0.14; flame.add(halo);
    for (const m of [stick, head, char]) m.userData.plain = true;
    if (this.offhand) this.offhand.visible = false;
    this.handL.add(g);
    this.torch = g; this.torchFlame = flame;
  }
  /** The fire on the move: each tongue licks up and leans on its own beat; sparks climb and go out. */
  private burn(dt: number): void {
    const now = performance.now() * 0.001;
    this.flameLayers.forEach((m, i) => {
      const k = now * (7 + i * 3.1) + i * 1.7;
      const lick = 0.88 + Math.sin(k) * 0.08 + Math.sin(k * 2.3 + 1) * 0.06 + Math.sin(k * 5.1) * 0.03;
      m.scale.set(1 - (lick - 0.9) * 0.6, lick, 1 - (lick - 0.9) * 0.6);
      m.rotation.set(Math.sin(k * 0.7 + 2) * 0.12, k * 0.2, Math.sin(k * 0.9) * 0.12);
    });
    for (const sp of this.sparks) {
      let t = (sp.userData.t as number) + dt * (0.9 + (sp.id % 3) * 0.25);
      if (t > 1) t -= 1;
      sp.userData.t = t;
      const a = sp.id * 2.4 + t * 3;
      sp.position.set(Math.sin(a) * 0.05 * (0.4 + t), 0.2 + t * 0.42, Math.cos(a) * 0.05 * (0.4 + t));
      sp.scale.setScalar(t < 0.8 ? 1 : (1 - t) * 5);
    }
  }
  /** The flame's place in the world, for the light it throws. */
  torchAt(out: THREE.Vector3): THREE.Vector3 | null { return this.torchFlame ? this.torchFlame.getWorldPosition(out) : null; }

  /** A backpack on the shoulders (look 1..6: satchel to haversack), or none. */
  private pack: THREE.Group | null = null;
  private packLook = 0;
  setPack(look: number): void {
    if (look === this.packLook) return;
    if (this.pack) { this.torso.remove(this.pack); this.pack = null; }
    this.packLook = look;
    if (!look) return;
    const g = new THREE.Group();
    const add = (w: number, h: number, d: number, color: string, x: number, y: number, z: number) => { const m = new THREE.Mesh(rbox(w, h, d, Math.min(w, h, d) * 0.25), lam(color)); m.position.set(x, y, z); m.castShadow = true; g.add(m); return m; };
    const hide = ['#8a5a32', '#7a5a3a', '#5a4a3a', '#3a4a3a', '#2a4a6a', '#6a2a24', '#9a6236'][look - 1], trim = ['#5a3a22', '#3a2a1a', '#c8a050', '#d8b050', '#e8dcc0', '#e0bd64', '#e8d4b4'][look - 1];
    if (look === 1) {
      // A satchel at the hip on a strap across the chest
      add(0.3, 0.26, 0.12, hide, 0.24, -0.18, -0.12); add(0.32, 0.08, 0.14, trim, 0.24, -0.06, -0.12);
      const strap = add(0.05, 0.62, 0.04, trim, 0.02, 0.14, 0.14); strap.rotation.z = 0.7;
    } else {
      const k = 0.85 + (look === 7 ? 4.5 : look) * 0.09, w = 0.42 * k, h = 0.5 * k, d = 0.22 * k;
      add(w, h, d, hide, 0, 0.16, -0.18 - d / 2);
      add(w * 1.02, h * 0.28, d * 1.05, shade(hide, 0.8), 0, 0.16 + h * 0.36, -0.18 - d / 2); // the flap
      for (const sx of [-1, 1]) add(0.05, h * 0.9, 0.04, trim, sx * w * 0.32, 0.18, -0.16);
      if (look >= 3) { const roll = add(w * 1.15, 0.14, 0.14, look === 5 ? '#e8dcc0' : '#5a6a4a', 0, 0.2 + h * 0.62, -0.18 - d / 2); roll.rotation.z = 0; }
      if (look >= 4) for (const sx of [-1, 1]) add(0.06, 0.06, 0.06, '#c8a050', sx * w * 0.5, 0.16 + h * 0.4, -0.18);
      // (the hunter's: an antler up each side of the frame)
      if (look === 7) for (const sx of [-1, 1]) { const a = add(0.05, 0.5, 0.05, '#d8c8a0', sx * w * 0.56, 0.3 + h * 0.4, -0.22); a.rotation.z = -sx * 0.3; const t = add(0.04, 0.2, 0.04, '#d8c8a0', sx * w * 0.8, 0.3 + h * 0.5, -0.22); t.rotation.z = -sx * 1.1; }
      if (look === 6) for (const [x, y] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) add(0.06, 0.06, 0.06, '#e0bd64', x * w * 0.48, 0.16 + y * h * 0.46, -0.18 - d);
    }
    this.torso.add(g);
    this.pack = g;
  }

  /** A lantern hung on the belt at the left hip, hands free: for a shield or a bow in hand. */
  private lantern: THREE.Group | null = null;
  private lanternGlow: THREE.Mesh | null = null;
  setLantern(on: boolean): void {
    if (on === !!this.lantern) return;
    if (!on) { this.hips.remove(this.lantern!); this.lantern = null; this.lanternGlow = null; return; }
    const g = new THREE.Group(), iron = new THREE.MeshLambertMaterial({ color: '#2a2a2e' });
    const glow = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.13, 0.11), new THREE.MeshBasicMaterial({ color: '#ffd078' }));
    g.add(glow);
    for (const [x, y, z, w, h, d] of [[0, 0.09, 0, 0.15, 0.03, 0.15], [0, -0.08, 0, 0.15, 0.03, 0.15], [0.065, 0, 0.065, 0.02, 0.16, 0.02], [-0.065, 0, 0.065, 0.02, 0.16, 0.02], [0.065, 0, -0.065, 0.02, 0.16, 0.02], [-0.065, 0, -0.065, 0.02, 0.16, 0.02], [0, 0.14, 0, 0.02, 0.07, 0.02]] as const) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), iron); m.position.set(x, y, z); g.add(m);
    }
    g.traverse((o) => { o.userData.plain = true; });
    g.position.set(0.31, -0.14, 0.06);
    this.hips.add(g);
    this.lantern = g; this.lanternGlow = glow;
  }
  lanternAt(out: THREE.Vector3): THREE.Vector3 | null { return this.lanternGlow ? this.lanternGlow.getWorldPosition(out) : null; }

  /** Something in the left hand by its item id (a shield, a lantern, a tome), or nothing. */
  setOffhand(id: string | null): void {
    if (id === this.offhandKind) return;
    if (this.offhand) this.handL.remove(this.offhand);
    const model = id ? offhandModelOf(id) : null;
    this.offhand = model ? offhandMesh(model) : null;
    if (this.offhand) this.handL.add(this.offhand);
    this.offhandKind = id; this.offhandFamily = model?.family ?? '';
  }
  /** Something in the left hand given as a model rather than an item: a foe's shield, lamp or book (data/foeKinds.ts). */
  setOffhandModel(o: OffhandModel | null): void {
    if (this.offhand) this.handL.remove(this.offhand);
    this.offhand = o ? offhandMesh(o) : null;
    if (this.offhand) this.handL.add(this.offhand);
    this.offhandKind = o ? 'model:' + o.family : null; this.offhandFamily = o?.family ?? '';
  }

  /** Stroke phase, and the swimmer's body pitch (set by the player; 0 is level, positive head-up). */
  private swimPhase = 0;
  swimPitch = 0;
  /** How far the wheel or the tiller under these hands is over: -1 to starboard, 1 to port (game/Sailing.ts). */
  rudder = 0;

  /** The half-width of what you're riding, so the legs go round it rather than into it (CreatureModel.girth). */
  straddle = 0.38;
  /** Where the hands are (world), for the reins: left then right. A torch in the left hand gives both reins to the right. */
  handsAt(l: THREE.Vector3, r: THREE.Vector3): [THREE.Vector3, THREE.Vector3] {
    this.handR.getWorldPosition(r);
    if (this.torch) l.copy(r); else this.handL.getWorldPosition(l);
    return [l, r];
  }

  setState(s: AnimState): void {
    if (s !== this.state) { this.state = s; this.stateTime = 0; }
  }

  /** speed is horizontal speed in m/s; used to drive the stride. */
  update(dt: number, speed: number, airborne = false): void {
    // A new pose, or the same one from the start again: ease into it out of whatever shows now, so nothing snaps
    if (this.wasState !== null && (this.state !== this.wasState || this.stateTime < this.wasTime - 1e-4)) {
      const J = this.joints();
      for (let i = 0; i < J.length; i++) (this.fromQ[i] ??= new THREE.Quaternion()).copy(J[i].quaternion);
      this.fromBody.copy(this.body.position); this.fromChest = this.torso.position.y;
      if (this.held && this.held === this.wasHeld) (this.fromHeld ??= new THREE.Quaternion()).copy(this.held.quaternion); else this.fromHeld = null;
      this.fade = 0; this.fadeFor = FADE[this.state] ?? 0.16;
    }
    if (this.torchFlame) this.burn(dt);
    if (this.ghostMotes.length) {
      // she floats, bobbing, and the motes drift up off her and fade
      const now = performance.now() * 0.001;
      this.body.position.y = 0.3 + Math.sin(now * 1.6) * 0.08;
      for (const m of this.ghostMotes) {
        const k = m.userData.k as number, t = (now * 0.35 + k / 9) % 1, a = k * 2.1 + now * 0.6;
        m.position.set(Math.cos(a) * (0.35 + t * 0.3), 0.4 + t * 1.8, Math.sin(a) * (0.35 + t * 0.3));
        m.scale.setScalar(1 - t * 0.8);
      }
    }
    this.stateTime += dt;
    const t = this.stateTime;
    this.blink -= dt;
    if (this.blink < -0.12) this.blink = 2 + Math.random() * 3;
    this.eyeLids.visible = this.blink < 0 && this.state !== 'dead';

    // Reset pose
    const P = this;
    P.body.position.set(0, 0, 0);
    P.body.rotation.set(0, 0, 0);
    P.hips.rotation.set(0, 0, 0);
    P.torso.rotation.set(0, 0, 0);
    P.torso.position.y = 0.06; // (a shrug or a breath leaves it raised otherwise, a gap at the waist)
    P.head.rotation.set(0, 0, 0);
    for (const g of [P.armL, P.armR, P.foreL, P.foreR, P.legL, P.legR, P.shinL, P.shinR]) g.rotation.set(0, 0, 0);
    P.armL.rotation.z = 0.08;
    P.armR.rotation.z = -0.08;
    P.foreL.rotation.x = -0.15;
    P.foreR.rotation.x = -0.15;
    if (P.held) {
      // Blades rest in a low guard, pointing forward and a little down; tools and swings hold
      // perpendicular to the forearm.
      const resting = ['idle', 'walk', 'run', 'jump', 'talk', 'hit'].includes(this.state);
      const blade = !TOOLS.has(this.heldKind) || this.heldKind === 'sword' || this.heldKind === 'bronzeSword';
      P.held.rotation.set(blade && resting ? Math.PI / 2 + 0.38 : Math.PI / 2, 0, 0);
      // A bow hangs upright at your side, and comes up level with the eye when it's drawn
      if (this.bow) P.held.rotation.set(this.state === 'shoot' ? Math.PI / 2 : this.state === 'sneak' ? 1.15 : 0.1, 0, 0);
    }

    if (this.instr) {
      const on = this.state === 'perform';
      this.instr.body.visible = on;
      if (this.instr.hand) this.instr.hand.visible = on;
    }
    this.pulse = Math.max(0, this.pulse - dt * 6);

    const stride = Math.min(1, speed / 6);
    // Which way the hips go: with your feet, up to a quarter turn from your chest; past that you're stepping backwards
    const away = STRAFES.has(this.state) && speed > 0.6 ? this.heading : 0, back = Math.abs(away) > 1.9;
    const hip = back ? away - Math.sign(away) * Math.PI : away;
    this.hipTurn += (hip - this.hipTurn) * Math.min(1, dt * 14);
    if (speed > 0.2) this.phase += dt * (4.5 + speed * 1.15) * (back ? -1 : 1);
    const sw = Math.sin(this.phase);
    const breathe = Math.sin(performance.now() * 0.0022) * 0.015;

    const legs = (amp: number) => {
      P.legL.rotation.x = sw * amp;
      P.legR.rotation.x = -sw * amp;
      P.shinL.rotation.x = Math.max(0, -Math.sin(this.phase - 0.9)) * amp * 1.3;
      P.shinR.rotation.x = Math.max(0, Math.sin(this.phase - 0.9)) * amp * 1.3;
      P.body.position.y = Math.abs(Math.cos(this.phase)) * 0.05 * amp * 1.6;
    };
    const armsSwing = (amp: number) => {
      P.armL.rotation.x = -sw * amp;
      P.armR.rotation.x = sw * amp;
      P.foreL.rotation.x = -0.25 - Math.max(0, sw) * amp * 0.6;
      P.foreR.rotation.x = -0.25 - Math.max(0, -sw) * amp * 0.6;
    };

    switch (this.state) {
      case 'idle':
      case 'talk': {
        P.torso.position.y = 0.06 + breathe;
        P.armL.rotation.z = 0.1 + breathe;
        P.armR.rotation.z = -0.1 - breathe;
        P.head.rotation.y = Math.sin(performance.now() * 0.0006) * 0.12;
        if (this.heldKind === 'hat') {
          // hat in hand: both hands to the brim, working it round a little at a time
          const w = performance.now() * 0.0011 + this.phase, turn = Math.sin(w) * 0.07;
          P.armR.rotation.x = -0.32 + turn; P.foreR.rotation.x = -1.02; P.armR.rotation.z = 0.2;
          P.armL.rotation.x = -0.32 - turn; P.foreL.rotation.x = -1.02; P.armL.rotation.z = -0.2;
          P.head.rotation.x = 0.1; break;
        }
        if (this.heldKind === 'span') {
          // hands out, so far apart, and not moving; he looks at the one, and then at the other
          P.armL.rotation.x = P.armR.rotation.x = -0.78; P.foreL.rotation.x = P.foreR.rotation.x = -0.62; P.armL.rotation.z = -0.06; P.armR.rotation.z = 0.06;
          P.head.rotation.x = 0.24; P.head.rotation.y = Math.sin(performance.now() * 0.0005 + this.phase) * 0.22; break;
        }
        if (this.heldKind === 'pole') {
          // the pole upright beside him, and his weight a bit on it
          P.armR.rotation.x = -0.42 + breathe; P.foreR.rotation.x = -0.95; P.armR.rotation.z = -0.16; P.torso.rotation.z = -0.03; break;
        }
        if (this.state === 'talk') {
          P.armR.rotation.x = -0.6 - Math.sin(t * 3) * 0.25;
          P.foreR.rotation.x = -0.9;
          P.head.rotation.x = Math.sin(t * 5) * 0.05;
        }
        break;
      }
      case 'walk':
      case 'run': {
        const amp = this.state === 'run' ? 0.95 : 0.55 + stride * 0.2;
        legs(amp);
        armsSwing(amp * 0.9);
        P.torso.rotation.x = this.state === 'run' ? 0.14 : 0.04;
        P.torso.rotation.y = sw * 0.06;
        break;
      }
      case 'ride': {
        // In the saddle: thighs astride the horse, lower legs down its sides, hands forward on the
        // reins. The body rises and falls with the horse, more at a gallop.
        const gait = Math.min(1, speed / 9);
        if (speed > 0.2) this.swimPhase += dt * (3.4 + speed * 0.62);
        const s = this.swimPhase;
        // The wider the beast, the wider the knees; the shins come back in to hang down its sides
        const wide = Math.max(0, this.straddle - 0.38);
        P.legL.rotation.set(-1.05, 0, 0.5 + wide * SPREAD); P.legR.rotation.set(-1.05, 0, -0.5 - wide * SPREAD);
        P.shinL.rotation.set(1.25, 0, -wide * SPREAD * 0.6); P.shinR.rotation.set(1.25, 0, wide * SPREAD * 0.6);
        P.armL.rotation.x = -0.65; P.armR.rotation.x = -0.65;
        P.armL.rotation.z = 0.12; P.armR.rotation.z = -0.12;
        P.foreL.rotation.x = -0.55; P.foreR.rotation.x = -0.55;
        // A torch held up and out to the side, clear of the horse's head
        if (this.torch) { P.armL.rotation.set(-1.25, 0, 0.42); P.foreL.rotation.x = -0.35; }
        // (raised by what the figure's scale takes off the hips, so a rider sits on the saddle)
        P.body.position.y = Math.abs(Math.sin(s)) * 0.07 * gait + 0.86 * (1 - P.body.scale.y);
        P.torso.rotation.x = 0.08 + gait * 0.14;
        P.head.rotation.x = -gait * 0.1;
        break;
      }
      case 'swim': {
        // Front crawl, body near level and pivoting about the chest: arms wheel overhead in turn,
        // legs flutter, the head lifts to look ahead and turns to breathe on every other stroke.
        const lean = THREE.MathUtils.clamp(1.3 - this.swimPitch, 0.2, 2.6), h = 1.15;
        this.swimPhase += dt * (3.2 + speed * 0.55);
        const s = this.swimPhase;
        P.body.rotation.x = lean;
        P.body.position.y = h - h * Math.cos(lean);
        P.body.position.z = -h * Math.sin(lean) * 0.55;
        P.armL.rotation.x = -(s % (Math.PI * 2));
        P.armR.rotation.x = -((s + Math.PI) % (Math.PI * 2));
        P.armL.rotation.z = 0.25; P.armR.rotation.z = -0.25;
        P.foreL.rotation.x = -0.35 - Math.max(0, Math.sin(s)) * 0.5;
        P.foreR.rotation.x = -0.35 - Math.max(0, -Math.sin(s)) * 0.5;
        P.legL.rotation.x = Math.sin(s * 2.2) * 0.32; P.legR.rotation.x = -Math.sin(s * 2.2) * 0.32;
        P.shinL.rotation.x = 0.15 + Math.max(0, Math.sin(s * 2.2)) * 0.3; P.shinR.rotation.x = 0.15 + Math.max(0, -Math.sin(s * 2.2)) * 0.3;
        P.head.rotation.x = -Math.min(1.1, lean * 0.7);
        P.head.rotation.y = Math.sin(s * 0.5) > 0.7 ? Math.sin(s * 0.5) * 0.5 : 0;
        P.torso.rotation.y = Math.sin(s) * 0.18;
        break;
      }
      case 'tread': {
        // Treading water: upright with a slight lean, hands sculling, legs cycling, a gentle bob
        this.swimPhase += dt * 3.4;
        const s = this.swimPhase;
        P.body.rotation.x = 0.18;
        P.body.position.y = Math.sin(s * 0.6) * 0.05;
        P.armL.rotation.x = -0.35; P.armR.rotation.x = -0.35;
        P.armL.rotation.z = 0.75 + Math.sin(s) * 0.3; P.armR.rotation.z = -0.75 - Math.sin(s) * 0.3;
        P.armL.rotation.y = Math.sin(s) * 0.35; P.armR.rotation.y = -Math.sin(s) * 0.35;
        P.foreL.rotation.x = -0.7; P.foreR.rotation.x = -0.7;
        P.legL.rotation.x = -0.35 + Math.sin(s * 1.3) * 0.45; P.legR.rotation.x = -0.35 - Math.sin(s * 1.3) * 0.45;
        P.shinL.rotation.x = 0.7 + Math.cos(s * 1.3) * 0.35; P.shinR.rotation.x = 0.7 - Math.cos(s * 1.3) * 0.35;
        P.head.rotation.x = -0.12;
        break;
      }
      case 'jump': {
        P.legL.rotation.x = -0.6; P.shinL.rotation.x = 1.0;
        P.legR.rotation.x = 0.25; P.shinR.rotation.x = 0.5;
        P.armL.rotation.x = -0.9; P.armR.rotation.x = -0.5;
        P.armL.rotation.z = 0.5; P.armR.rotation.z = -0.5;
        break;
      }
      case 'attack': {
        const st = styleOf(this.heldFamily, !!P.held), s = st.set[Math.min(st.set.length - 1, this.comboIndex)];
        const d = this.swingDur || (this.comboIndex === 2 ? 0.55 : 0.44) / this.actionSpeed;
        // (a foe gathering a blow holds it drawn back; let go, it comes on from there)
        const u = this.hold === 'hold' ? s.wind * (1 - (1 - Math.min(1, t / 0.35)) ** 2) : this.hold === 'go' ? s.wind + (1 - s.wind) * Math.min(1, t / 0.4) : Math.min(1, t / d);
        this.poseSwing(readSwing(s, u, MO), st.grip, !!s.off, speed, airborne, legs, stride);
        break;
      }
      case 'cleave': {
        // Wound up low, then once round with the weapon at full stretch, and settled
        const u = Math.min(1, t / (this.swingDur || 0.58)), st = styleOf(this.heldFamily, !!P.held), two = st.grip !== undefined;
        const wind = Math.sin(Math.min(1, u / 0.24) * Math.PI * 0.5) * (1 - THREE.MathUtils.smoothstep(u, 0.24, 0.4)), out = 1 - THREE.MathUtils.smoothstep(u, 0.8, 1);
        P.body.rotation.y = -0.7 * wind + Math.PI * 2 * THREE.MathUtils.smootherstep(u, 0.2, 0.84);
        MO.h.set(two ? -0.2 : -0.5, 0.42 - 0.08 * wind, two ? 0.38 : 0.24); MO.d.set(-0.92, 0.04 - 0.2 * wind, 0.36).normalize();
        MO.e.set(0, 1, 0).cross(MO.d).normalize(); MO.off.set(0.52, 0.5, 0.06);
        MO.turn = -0.35 * out; MO.lean = 0.16 * out; MO.on = 0; MO.dip = 0.1 * out;
        this.poseSwing(MO, st.grip, true, speed, airborne, legs, stride);
        P.body.position.y += Math.sin(Math.min(1, u / 0.84) * Math.PI) * 0.1;
        break;
      }
      case 'mine':
      case 'chop':
      case 'hammer': {
        const period = this.state === 'hammer' ? 0.7 : 0.9 / this.actionSpeed;
        const k = (t % period) / period;
        const up = k < 0.55 ? k / 0.55 : 1 - (k - 0.55) / 0.15;
        const v = Math.max(0, Math.min(1, up));
        if (this.state === 'chop') {
          P.torso.rotation.y = 0.7 * v - 0.4;
          P.armR.rotation.x = -1.3;
          P.armR.rotation.z = -1.6 * v + 0.2;
          P.armL.rotation.x = -1.0;
          P.armL.rotation.z = 0.2;
        } else if (this.state === 'mine') {
          // A two-handed pick stroke (owner 2026-12-18: "the player smacks the pickaxe sideways along the ore"): drawn
          // up over the shoulder with the head cocked back, then brought down so the arms finish out in front, the haft
          // running on from them and the spike going in point first, not flat along the rock
          P.armR.rotation.x = -1.15 - 1.85 * v;
          P.armL.rotation.x = -1.05 - 1.8 * v;
          P.armR.rotation.z = 0.18; P.armL.rotation.z = -0.18; // (hands together on the haft)
          P.foreR.rotation.x = -0.25 * v; P.foreL.rotation.x = -0.35 * v;
          P.torso.rotation.x = 0.4 * (1 - v) - 0.08 * v;
          // the wrists: cocked back at the top, the haft in line with the arms at the strike
          if (P.held && this.heldKind === 'pickaxe') P.held.rotation.set(Math.PI - 0.3 - (Math.PI / 2 - 0.5) * v, 0, 0);
        } else {
          P.armR.rotation.x = -2.9 * v - 0.2;
          P.armL.rotation.x = this.state === 'hammer' ? -0.6 : -2.7 * v - 0.2;
          P.torso.rotation.x = 0.35 * (1 - v);
          P.foreR.rotation.x = -0.4 * v;
        }
        P.legL.rotation.x = -0.25; P.legR.rotation.x = 0.25;
        break;
      }
      case 'fishCast': {
        const k = Math.min(1, t / 0.7);
        const back = k < 0.45 ? k / 0.45 : 1 - (k - 0.45) / 0.55;
        P.armR.rotation.x = -1.2 - back * 1.6;
        P.foreR.rotation.x = -0.4;
        P.torso.rotation.x = -0.1 * back;
        break;
      }
      case 'fishWait': {
        P.armR.rotation.x = -0.9 + Math.sin(t * 1.5) * 0.03;
        P.armL.rotation.x = -0.7; P.armL.rotation.z = -0.25;
        P.foreR.rotation.x = -0.3;
        P.torso.position.y = 0.06 + breathe;
        break;
      }
      case 'cook': {
        P.armR.rotation.x = -1.0 + Math.sin(t * 3) * 0.15;
        P.armL.rotation.x = -0.6;
        P.torso.rotation.x = 0.25;
        P.legL.rotation.x = -0.9; P.shinL.rotation.x = 1.2; P.legR.rotation.x = 0.2; P.shinR.rotation.x = 1.6;
        P.body.position.y = -0.22;
        break;
      }
      case 'bellows': {
        const k = Math.sin(t * 3.4);
        P.armR.rotation.x = -0.9 - k * 0.35; P.armL.rotation.x = -0.9 - k * 0.35;
        P.foreR.rotation.x = -0.6; P.foreL.rotation.x = -0.6;
        P.torso.rotation.x = 0.2 + k * 0.08;
        break;
      }
      case 'hit': {
        const k = Math.max(0, 1 - t / 0.3);
        P.torso.rotation.x = -0.35 * k;
        P.head.rotation.x = -0.3 * k;
        P.armL.rotation.z = 0.6 * k;
        P.armR.rotation.z = -0.6 * k;
        break;
      }
      case 'shoot': {
        // The bow arm straight out at the mark, the other hand drawn back to the cheek
        const k = Math.min(1, t / 0.12);
        P.armR.rotation.x = -1.55 * k; P.armR.rotation.z = -0.12;
        P.armL.rotation.x = -1.45 * k; P.armL.rotation.z = -0.62 * k; P.foreL.rotation.x = -1.35 * k;
        P.head.rotation.y = 0.12 * k;
        if (speed > 0.6) legs(0.5);
        break;
      }
      case 'heal': {
        const k = Math.min(1, t / 0.5);
        P.armL.rotation.x = -2.2 * k; P.armR.rotation.x = -2.2 * k;
        P.armL.rotation.z = 0.5; P.armR.rotation.z = -0.5;
        P.head.rotation.x = -0.3 * k;
        if (speed > 0.6) legs(0.5);
        break;
      }
      // Skills' own moves (game/ClassKit.ts): each eases in, holds, and lets go
      case 'cast': {
        if (this.charge > 0) {
          // Gathering: the staff brought up before you in both hands and lifting as it fills, or the light held between the palms
          const c = this.charge, hum = Math.sin(t * 13) * 0.008 * c;
          P.torso.rotation.set(-0.02 - 0.1 * c, -0.3, 0); P.head.rotation.set(0.04, 0.26, 0);
          if (P.held && !this.bow) {
            const h = MO.h.set(-0.22, 0.34 + 0.2 * c + hum, 0.42), d = MO.d.set(0.12, 0.96, 0.24 - 0.4 * c).normalize();
            this.reachTo(-1, h, 1); this.aim(P.held, -1, this.point(d, MO.e.set(0, -0.2, 1)), 1);
            if (styleOf(this.heldFamily, true).grip !== undefined) this.reachTo(1, RD.copy(h).addScaledVector(d, 0.34), 1); else this.reachTo(1, RD.set(0.12, 0.56 + 0.14 * c + hum, 0.48), 1);
          } else { this.reachTo(-1, RD.set(-0.13 - 0.05 * c, 0.5 + 0.12 * c + hum, 0.42), 1); this.reachTo(1, RD.set(0.13 + 0.05 * c, 0.54 + 0.12 * c - hum, 0.42), 1); }
          if (speed > 0.6) legs(0.5); else { P.legL.rotation.x = -0.34; P.shinL.rotation.x = 0.36; P.legR.rotation.x = 0.2; P.shinR.rotation.x = 0.3; this.plant(); }
          break;
        }
        const k = Math.min(1, t / 0.14), back = Math.min(1, Math.max(0, (0.5 - t) / 0.2));
        if (P.held && heldFamily(this.heldKind) === 'staff') {
          // A staff: both hands on it, its head drawn back and then thrown at the mark; the spell leaves from there
          const wind = Math.min(1, t / 0.07) * Math.max(0, 1 - t / 0.13), g = Math.min(1, Math.max(0, (t - 0.05) / 0.08)) * back;
          P.armR.rotation.x = -0.75 - 0.6 * g; P.foreR.rotation.x = -0.55 * (1 - g);
          P.armL.rotation.x = -0.85 - 0.35 * g; P.armL.rotation.z = -0.55; P.foreL.rotation.x = -0.5;
          P.held.rotation.set(Math.PI / 2 - 0.35 * wind + 0.75 * g, 0, 0);
          P.torso.rotation.x = -0.1 * wind + 0.2 * g; P.torso.rotation.y = 0.18 * wind - 0.16 * g; P.head.rotation.x = -0.1 * g;
          if (speed > 0.6) legs(0.5);
          break;
        }
        // Both hands thrust forward from the chest, palms out, the body leaning into it
        P.armR.rotation.x = -1.5 * k * back; P.armL.rotation.x = -1.5 * k * back;
        P.armR.rotation.z = 0.25 * k; P.armL.rotation.z = -0.25 * k;
        P.torso.rotation.x = 0.18 * k * back; P.head.rotation.x = -0.1 * k;
        if (speed > 0.6) legs(0.5);
        break;
      }
      case 'stomp': {
        // Up on the toes, both fists raised, then down hard: knees bent, fists to the ground
        const up = Math.min(1, t / 0.18), down = Math.min(1, Math.max(0, (t - 0.18) / 0.1)), out = Math.min(1, Math.max(0, (0.6 - t) / 0.2));
        P.armR.rotation.x = (-2.6 * up + 2.2 * down) * out; P.armL.rotation.x = (-2.6 * up + 2.2 * down) * out;
        P.torso.rotation.x = 0.45 * down * out;
        P.legL.rotation.x = -0.5 * down * out; P.legR.rotation.x = -0.5 * down * out;
        P.body.position.y += (0.08 * up - 0.18 * down) * out;
        break;
      }
      case 'dash': {
        // Thrown forward low, the blade arm trailing, legs at full stretch
        const k = Math.min(1, t / 0.08) * Math.min(1, Math.max(0, (0.42 - t) / 0.12));
        P.torso.rotation.x = 0.55 * k; P.head.rotation.x = -0.35 * k;
        P.armR.rotation.x = 0.9 * k; P.armL.rotation.x = -0.6 * k;
        P.legL.rotation.x = -0.9 * k; P.legR.rotation.x = 0.8 * k;
        P.body.position.y -= 0.1 * k;
        break;
      }
      case 'throw': {
        // The arm back over the shoulder, then whipped down and forward, the body turning with it
        const wind = Math.min(1, t / 0.16), go = Math.min(1, Math.max(0, (t - 0.16) / 0.1)), out = Math.min(1, Math.max(0, (0.5 - t) / 0.16));
        P.armR.rotation.x = (-2.8 * wind + 2.3 * go) * out;
        P.torso.rotation.y = (0.5 * wind - 0.8 * go) * out;
        P.armL.rotation.x = -0.6 * wind * out;
        if (speed > 0.6) legs(0.5);
        break;
      }
      case 'yank': {
        // Both hands up to a rider's belt, then a heave down and back with the whole weight (game/HorseTheft.ts)
        const up = Math.min(1, t / 0.25), heave = Math.min(1, Math.max(0, (t - 0.3) / 0.25)), out = Math.min(1, Math.max(0, (1.1 - t) / 0.3));
        P.armR.rotation.x = (-2.5 + 1.7 * heave) * up * out; P.armL.rotation.x = (-2.3 + 1.6 * heave) * up * out;
        P.armR.rotation.z = -0.15 * up * out; P.armL.rotation.z = 0.15 * up * out;
        P.foreR.rotation.x = -0.3 * up * out; P.foreL.rotation.x = -0.3 * up * out;
        P.torso.rotation.x = (0.1 - 0.45 * heave) * out;
        P.head.rotation.x = (-0.35 * up + 0.2 * heave) * out;
        P.legL.rotation.x = 0.35 * heave * out; P.shinL.rotation.x = 0.4 * heave * out;
        break;
      }
      case 'whistle': {
        // Two fingers to the mouth, chin up, the other arm out pointing the way
        const k = Math.min(1, t / 0.2) * Math.min(1, Math.max(0, (0.85 - t) / 0.2));
        P.armL.rotation.x = -2.3 * k; P.foreL.rotation.x = -1.6 * k; P.armL.rotation.z = 0.3 * k;
        P.armR.rotation.x = -1.4 * k; P.armR.rotation.z = -0.2 * k;
        P.head.rotation.x = -0.25 * k;
        break;
      }
      case 'sneak': {
        // Low and careful: knees bent, back over them, head up to see, the arms held in; and the feet really step
        const k = Math.min(1, t / 0.18), go = Math.min(1, speed / 1.6), a = 0.5 * go;
        P.legL.rotation.x = (-0.92 + sw * a) * k; P.legR.rotation.x = (-0.92 - sw * a) * k;
        // (the leg coming through lifts its foot; the one on the ground stays under you)
        P.shinL.rotation.x = (1.42 - sw * a * 0.55 + Math.max(0, -Math.cos(this.phase)) * 0.55 * go) * k;
        P.shinR.rotation.x = (1.42 + sw * a * 0.55 + Math.max(0, Math.cos(this.phase)) * 0.55 * go) * k;
        this.plant();
        P.torso.rotation.x = 0.55 * k; P.torso.rotation.y = sw * 0.07 * go; P.torso.position.y = 0.06 + breathe;
        P.head.rotation.x = -0.42 * k; P.head.rotation.y = go > 0.1 ? 0 : Math.sin(performance.now() * 0.0009) * 0.35;
        P.armL.rotation.x = (-0.5 - sw * 0.22 * go) * k; P.armR.rotation.x = (-0.5 + sw * 0.22 * go) * k;
        P.armL.rotation.z = 0.24; P.armR.rotation.z = -0.24;
        P.foreL.rotation.x = -1.0 * k; P.foreR.rotation.x = -0.75 * k;
        break;
      }
      case 'guard': {
        // Behind the guard (the arms are laid over this, below): one foot forward, knees soft, and short steps that keep
        // the stance, on, back or to the side
        const go = Math.min(1, speed / 1.5), on = this.guardStep.on, side = this.guardStep.side, f = sw * (on < -0.3 ? -1 : 1), a = 0.34 * go * Math.min(1, Math.abs(on) + 0.25);
        P.legL.rotation.x = -0.62 + f * a; P.legR.rotation.x = 0.02 - f * a;
        P.shinL.rotation.x = 0.72 - f * a * 0.4 + Math.max(0, -Math.cos(this.phase)) * 0.4 * go;
        P.shinR.rotation.x = 0.66 + f * a * 0.4 + Math.max(0, Math.cos(this.phase)) * 0.4 * go;
        const wide = 0.1 + Math.abs(side) * go * 0.16 * (0.5 + 0.5 * sw);
        P.legL.rotation.z = wide; P.legR.rotation.z = -wide;
        this.plant();
        P.torso.position.y = 0.06 + breathe;
        break;
      }
      case 'crouch': {
        // Down low and wrapped up, arms across the face, gone into the shadow
        const k = Math.min(1, t / 0.15) * Math.min(1, Math.max(0, (0.65 - t) / 0.2));
        P.torso.rotation.x = 0.6 * k; P.head.rotation.x = 0.3 * k;
        P.armR.rotation.x = -1.8 * k; P.armR.rotation.z = 0.7 * k; P.armL.rotation.x = -1.8 * k; P.armL.rotation.z = -0.7 * k;
        P.legL.rotation.x = -0.9 * k; P.legR.rotation.x = -0.9 * k;
        P.body.position.y -= 0.32 * k;
        break;
      }
      case 'roll': {
        const k = Math.min(1, t / ROLL_TIME);
        this.poseRoll(k);
        // Keep the tucked body on the ground: no sinking through it, no floating over it.
        P.body.position.y -= this.rollFloorAt(k);
        break;
      }
      // Emotes (data/emotes.ts). One-shots ease in and out over their length; loops hold.
      case 'wave': {
        const k = Math.min(1, t / 0.25) * Math.min(1, Math.max(0, (2.2 - t) / 0.3));
        P.armR.rotation.z = (-2.5 + Math.sin(t * 9) * 0.28) * k;
        P.foreR.rotation.x = -0.3 * k;
        P.head.rotation.z = -0.08 * k; P.torso.position.y = 0.06 + breathe;
        break;
      }
      case 'bow': {
        const k = Math.sin(Math.PI * Math.min(1, t / 2));
        P.torso.rotation.x = 0.75 * k; P.head.rotation.x = 0.25 * k;
        P.armR.rotation.x = -0.9 * k; P.foreR.rotation.x = -1.2 * k; P.armR.rotation.z = 0.25 * k;
        P.armL.rotation.x = 0.35 * k;
        break;
      }
      case 'cheer': {
        const k = Math.min(1, t / 0.2) * Math.min(1, Math.max(0, (2.4 - t) / 0.3));
        const hop = Math.abs(Math.sin(t * 7));
        P.armL.rotation.x = -2.9 * k; P.armR.rotation.x = -2.9 * k;
        P.armL.rotation.z = (0.35 + hop * 0.15) * k; P.armR.rotation.z = (-0.35 - hop * 0.15) * k;
        P.body.position.y = hop * 0.12 * k; P.shinL.rotation.x = hop * 0.4 * k; P.shinR.rotation.x = hop * 0.4 * k;
        P.head.rotation.x = -0.25 * k;
        break;
      }
      case 'clap': {
        const k = Math.min(1, t / 0.2) * Math.min(1, Math.max(0, (2.4 - t) / 0.3));
        const c = Math.abs(Math.sin(t * 11));
        P.armL.rotation.x = -1.15 * k; P.armR.rotation.x = -1.15 * k;
        P.armL.rotation.z = (-0.15 - c * 0.35) * k; P.armR.rotation.z = (0.15 + c * 0.35) * k;
        P.foreL.rotation.x = -0.5 * k; P.foreR.rotation.x = -0.5 * k;
        P.torso.position.y = 0.06 + breathe;
        break;
      }
      case 'laugh': {
        const k = Math.min(1, t / 0.2) * Math.min(1, Math.max(0, (2.2 - t) / 0.3));
        P.torso.rotation.x = (-0.18 + Math.sin(t * 16) * 0.05) * k; P.head.rotation.x = -0.35 * k;
        P.armL.rotation.x = -0.5 * k; P.armR.rotation.x = -0.5 * k; P.foreL.rotation.x = -1.4 * k; P.foreR.rotation.x = -1.4 * k;
        P.armL.rotation.z = -0.15 * k; P.armR.rotation.z = 0.15 * k;
        P.body.position.y = Math.abs(Math.sin(t * 16)) * 0.025 * k;
        break;
      }
      case 'salute': {
        const k = Math.min(1, t / 0.25) * Math.min(1, Math.max(0, (2 - t) / 0.3));
        P.armR.rotation.x = -1.6 * k; P.armR.rotation.z = -0.9 * k; P.foreR.rotation.x = -1.9 * k;
        P.torso.rotation.x = -0.05 * k; P.head.rotation.x = -0.08 * k;
        break;
      }
      case 'point': {
        const k = Math.min(1, t / 0.25) * Math.min(1, Math.max(0, (2 - t) / 0.3));
        P.armR.rotation.x = -1.55 * k; P.foreR.rotation.x = 0; P.armR.rotation.z = 0;
        P.torso.rotation.y = -0.15 * k; P.head.rotation.x = -0.05 * k;
        break;
      }
      case 'shrug': {
        const k = Math.sin(Math.PI * Math.min(1, t / 1.8));
        P.armL.rotation.z = 0.45 * k; P.armR.rotation.z = -0.45 * k; P.foreL.rotation.x = -1.1 * k; P.foreR.rotation.x = -1.1 * k;
        P.torso.position.y = 0.06 + 0.05 * k; P.head.rotation.z = 0.18 * k;
        break;
      }
      case 'dance': {
        const b = beatNow() * Math.PI; // (on the realm's beat, with everyone else's)
        P.body.position.y = Math.abs(Math.sin(b)) * 0.08;
        P.body.rotation.y = Math.sin(b * 0.5) * 0.35;
        P.hips.rotation.z = Math.sin(b) * 0.12;
        P.torso.rotation.z = -Math.sin(b) * 0.1;
        P.armL.rotation.x = -1.4 - Math.sin(b) * 0.9; P.armR.rotation.x = -1.4 + Math.sin(b) * 0.9;
        P.armL.rotation.z = 0.4; P.armR.rotation.z = -0.4; P.foreL.rotation.x = -0.6; P.foreR.rotation.x = -0.6;
        P.legL.rotation.x = Math.max(0, Math.sin(b)) * -0.5; P.shinL.rotation.x = Math.max(0, Math.sin(b)) * 0.9;
        P.legR.rotation.x = Math.max(0, -Math.sin(b)) * -0.5; P.shinR.rotation.x = Math.max(0, -Math.sin(b)) * 0.9;
        P.head.rotation.z = Math.sin(b) * 0.1;
        break;
      }
      case 'helm': {
        // At a ship's wheel: feet apart, both hands on the rim, one going up and the other down as it turns
        const k = this.rudder, sway = Math.sin(performance.now() * 0.0011) * 0.03;
        P.legL.rotation.z = 0.12; P.legR.rotation.z = -0.12; P.body.position.y = -0.01;
        P.torso.rotation.set(0.12, k * 0.1, k * 0.07 + sway);
        P.armL.rotation.set(-1.2 + k * 0.24, 0, 0.02); P.armR.rotation.set(-1.2 - k * 0.24, 0, -0.02);
        P.foreL.rotation.x = -0.12 + k * 0.1; P.foreR.rotation.x = -0.12 - k * 0.1;
        P.head.rotation.y = k * 0.28;
        break;
      }
      case 'tiller': {
        // In a small boat's stern: the tiller behind you under one hand, the other on your belt
        const k = this.rudder;
        P.legL.rotation.z = 0.12; P.legR.rotation.z = -0.12;
        P.torso.rotation.y = -0.3; P.head.rotation.y = 0.3 + k * 0.25;
        P.armR.rotation.set(0.62, 0, 0.12 - k * 0.2); P.foreR.rotation.x = -0.5;
        P.armL.rotation.set(0.1, 0, 0.5); P.foreL.rotation.set(-0.5, 0, -1.1);
        break;
      }
      case 'seated': {
        // On a bench (at a table or not): thighs level, shins down, hands resting on the knees; now and then
        // a lean forward onto them and a look round (owner 2026-11-01: on a ward's bench, with no table, the old
        // forearms-on-the-table pose held its arms out at nothing and drank from an empty hand)
        // (their hips come to the seat however tall they are: a child's go down less, and its feet don't reach the floor)
        P.body.position.y = -0.36 + 0.84 * (FIGURE - P.body.scale.y);
        P.legL.rotation.set(-1.5, 0, 0.06); P.legR.rotation.set(-1.5, 0, -0.06);
        P.shinL.rotation.x = 1.5; P.shinR.rotation.x = 1.5;
        const lean = Math.max(0, Math.sin(performance.now() * 0.00035 + this.phase * 3) - 0.6) / 0.4;
        P.torso.rotation.x = 0.08 + lean * 0.18;
        P.armL.rotation.x = -0.28 - lean * 0.12; P.foreL.rotation.x = -0.95; P.armL.rotation.z = -0.1;
        P.armR.rotation.x = -0.28 - lean * 0.12; P.foreR.rotation.x = -0.95; P.armR.rotation.z = 0.1;
        P.torso.position.y = 0.06 + breathe;
        P.head.rotation.x = -0.05 - lean * 0.1;
        P.head.rotation.y = Math.sin(performance.now() * 0.0004 + this.phase) * 0.35;
        if (this.heldKind === 'baby') {
          // both arms round her, and his eyes on her, and every so often a look up to see who's looking
          const w = performance.now() * 0.001 + this.phase * 5, up = Math.max(0, Math.sin(w * 0.31) - 0.72) / 0.28, rock = Math.sin(w * 0.9) * 0.03;
          P.torso.rotation.x = 0.1; P.torso.rotation.z = rock * 0.6; P.head.rotation.x = 0.36 * (1 - up) - 0.06 * up; P.head.rotation.y = 0.14 * (1 - up) + 0.3 * up;
          P.armL.rotation.x = P.armR.rotation.x = -0.4 + rock; P.foreL.rotation.x = P.foreR.rotation.x = -1.08; P.foreL.rotation.z = -0.8; P.foreR.rotation.z = 0.4; P.armL.rotation.z = -0.12; P.armR.rotation.z = 0.12;
        }
        if (this.heldKind === 'quill') {
          // writing at a desk: the pen goes across in little strokes and back for the next line; now and then it stops, and the head comes up for a word
          const w = (performance.now() * 0.001 + this.phase * 4) % 11, think = Math.min(1, Math.max(0, w - 8) * 2) * Math.min(1, Math.max(0, 11 - w) * 2), on = 1 - think, line = (w % 2) / 2;
          P.torso.rotation.x = 0.2 - think * 0.14; P.head.rotation.x = 0.3 * on - 0.12 * think; P.head.rotation.y = on * (0.12 - line * 0.2) + think * 0.3;
          P.armR.rotation.x = -0.72 + Math.sin(w * 19) * 0.015 * on - think * 0.1; P.armR.rotation.z = 0.02 + (1 - line) * 0.2 * on; P.foreR.rotation.x = -0.82 + Math.sin(w * 23) * 0.03 * on - think * 0.35;
          P.armL.rotation.x = -0.62; P.armL.rotation.z = -0.22; P.foreL.rotation.x = -0.9;
        }
        break;
      }
      case 'sit': {
        const k = Math.min(1, t / 0.5);
        // (down by how long their own legs are, and the knees a little up: everybody's legs were half in the ground, and children's all the way)
        P.body.position.y = -0.71 * k * P.body.scale.y;
        P.legL.rotation.set(-1.78 * k, 0, 0.12 * k); P.legR.rotation.set(-1.78 * k, 0, -0.12 * k);
        P.shinL.rotation.x = 0.44 * k; P.shinR.rotation.x = 0.44 * k;
        P.armL.rotation.x = 0.45 * k; P.armR.rotation.x = 0.45 * k; P.armL.rotation.z = 0.3 * k; P.armR.rotation.z = -0.3 * k;
        P.torso.rotation.x = -0.12 * k; P.torso.position.y = 0.06 + breathe;
        P.head.rotation.y = Math.sin(performance.now() * 0.0005) * 0.2;
        break;
      }
      // The things you do with your hands, ESO's way (owner 2026-11-13: "add animations for things, like digging treasure,
      // everything should have animations similar to ESO"): game/Game.ts plays one for a second or so as you use something.
      case 'gather': {
        // down on one knee, the right hand at the ground working at something and coming up with it
        const k = Math.min(1, t / 0.25), w = Math.sin(t * 9) * 0.18 * k;
        P.body.position.y = -0.4 * k * (P.body.scale.y / FIGURE);
        P.legL.rotation.x = -1.4 * k; P.shinL.rotation.x = 1.45 * k; P.legR.rotation.x = 0.1 * k; P.shinR.rotation.x = 1.5 * k;
        P.torso.rotation.x = 0.45 * k; P.head.rotation.x = 0.35 * k;
        P.armR.rotation.x = (-0.9 + w) * k; P.foreR.rotation.x = -0.5 * k; P.armL.rotation.x = -0.4 * k; P.foreL.rotation.x = -0.6 * k;
        break;
      }
      case 'sweep': {
        // both hands on the stick, and the whole top half going with it: a slow push across, a quick one back, and a look at it every so often
        const k = Math.min(1, t / 0.3), c = (t % 1.7) / 1.7, s = c < 0.6 ? Math.sin((c / 0.6 - 0.5) * Math.PI) : -Math.sin(((c - 0.6) / 0.4 - 0.5) * Math.PI), rest = Math.max(0, Math.sin(t * 0.29) - 0.86) * 7;
        const m = s * (1 - Math.min(1, rest));
        P.torso.rotation.y = 0.26 * m * k; P.torso.rotation.x = 0.16 * k; P.head.rotation.x = 0.24 * k; P.head.rotation.y = -0.12 * m * k;
        P.armR.rotation.x = -0.62 * k; P.foreR.rotation.x = -0.3 * k; P.armR.rotation.z = (0.05 + 0.16 * m) * k;
        P.armL.rotation.x = -0.7 * k; P.foreL.rotation.x = -0.8 * k; P.armL.rotation.z = (-0.86 + 0.14 * m) * k;
        P.legR.rotation.x = -0.12 * k; P.legL.rotation.x = 0.1 * k;
        break;
      }
      case 'golf': {
        // feet apart, bent over it, both hands on the club: back past the right shoulder, and through past the left
        const k = Math.min(1, t / 0.25), s = this.golf, a = Math.abs(s);
        P.torso.rotation.x = (0.4 - 0.16 * a) * k; P.torso.rotation.y = s * 1.05 * k; P.torso.rotation.z = -s * 0.1 * k; P.head.rotation.x = 0.28 * k; P.head.rotation.y = (s > 0 ? -s * 0.35 : -s * 0.9) * k;
        for (const [arm, fore, side] of [[P.armR, P.foreR, 1], [P.armL, P.foreL, -1]] as const) { arm.rotation.x = (-0.62 - 1.5 * a) * k; arm.rotation.z = (side * 0.3 + s * 0.75) * k; fore.rotation.x = -0.16 * k - a * 0.3 * k; }
        P.legR.rotation.z = -0.16 * k; P.legL.rotation.z = 0.16 * k; P.legR.rotation.x = -0.1 * k; P.legL.rotation.x = -0.1 * k;
        break;
      }
      case 'dribble': {
        legs(speed > 0.3 ? 0.35 + stride * 0.6 : 0); const K = Math.min(1, t / 0.15), low = speed > 0.3 ? 0 : 1, k = this.dribK; if (low) { P.legL.rotation.x = -0.34; P.legR.rotation.x = -0.1; P.shinL.rotation.x = 0.5; P.shinR.rotation.x = 0.4; P.body.position.y = -0.07; }
        P.torso.rotation.x = 0.2 + stride * 0.08; P.torso.rotation.y = 0.16 + sw * 0.05; P.head.rotation.x = -0.16; P.head.rotation.y = -0.1; P.armR.rotation.x = (-0.5 - 0.34 * k) * K; P.armR.rotation.z = -0.24 * K; P.foreR.rotation.x = (-0.62 - 0.3 * k) * K; P.armL.rotation.x = -0.5 * K; P.armL.rotation.z = 0.5 * K; P.foreL.rotation.x = -0.9 * K; break;
      }
      case 'hoopShot': {
        // gathered at the chest, up over the head, and away off the fingers
        const a = Math.min(1, t / 0.26), b = THREE.MathUtils.clamp((t - 0.26) / 0.3, 0, 1); for (const [arm, fore, s] of [[P.armR, P.foreR, -1], [P.armL, P.foreL, 1]] as const) { arm.rotation.x = -1.0 * a - 1.5 * b; arm.rotation.z = s * -0.16 * a; fore.rotation.x = -1.5 * a + 0.85 * b; }
        P.torso.rotation.x = 0.18 * a * (1 - b) - 0.06 * b; P.head.rotation.x = -0.3 * b; const c = (1 - b) * a; P.legL.rotation.x = -0.5 * c; P.legR.rotation.x = -0.4 * c; P.shinL.rotation.x = 0.85 * c; P.shinR.rotation.x = 0.75 * c; P.body.position.y = -0.12 * c; break;
      }
      case 'hoopFall': {
        // down on your behind, and up again
        const k = Math.min(1, t / 0.2) * THREE.MathUtils.clamp((1.15 - t) / 0.25, 0, 1); P.body.position.y = -0.52 * k; P.torso.rotation.x = -0.5 * k; P.head.rotation.x = 0.35 * k; P.legL.rotation.x = -1.35 * k; P.legR.rotation.x = -1.15 * k; P.legL.rotation.z = 0.22 * k; P.legR.rotation.z = -0.22 * k; P.shinL.rotation.x = 0.25 * k; P.shinR.rotation.x = 0.5 * k; P.armL.rotation.x = 0.75 * k; P.armR.rotation.x = 0.75 * k; P.armL.rotation.z = 0.5 * k; P.armR.rotation.z = -0.5 * k; break;
      }
      case 'hoopDunk': {
        const a = Math.min(1, t / 0.24), b = THREE.MathUtils.clamp((t - 0.3) / 0.14, 0, 1); P.armR.rotation.x = -3.3 * a + 1.25 * b; P.foreR.rotation.x = -0.7 * a * (1 - b); P.armL.rotation.x = -0.9 * a; P.armL.rotation.z = 0.7 * a; P.torso.rotation.x = -0.2 * a + 0.5 * b; P.legL.rotation.x = -1.1 * a; P.shinL.rotation.x = 1.5 * a; P.legR.rotation.x = 0.35 * a; P.shinR.rotation.x = 0.7 * a;
        const u = THREE.MathUtils.smoothstep(this.hoopK, 0.08, 0.82); if (this.hoopStyle === 1) P.body.rotation.y = u * Math.PI * 2; else if (this.hoopStyle === 2) { const r = u * Math.PI * 2; P.body.rotation.x = r; P.body.position.y += 0.9 - 0.9 * Math.cos(r); P.body.position.z -= 0.9 * Math.sin(r); } else if (this.hoopStyle === 3) { P.armR.rotation.x = -3.3 * a - u * Math.PI * 2 + 1.25 * b; P.legL.rotation.z = 0.5 * a * (1 - b); P.legR.rotation.z = -0.5 * a * (1 - b); } break;
      }
      case 'hoopGuard': {
        legs(speed > 0.3 ? 0.3 + stride * 0.5 : 0); const K = Math.min(1, t / 0.15), w = Math.sin(t * 7) * 0.05; if (speed <= 0.3) { P.legL.rotation.x = P.legR.rotation.x = -0.42; P.shinL.rotation.x = P.shinR.rotation.x = 0.72; P.body.position.y = -0.1; } P.legL.rotation.z = 0.2 * K; P.legR.rotation.z = -0.2 * K; P.torso.rotation.x = 0.24 * K; P.head.rotation.x = -0.2 * K;
        P.armR.rotation.x = (-0.7 + w) * K; P.armR.rotation.z = -0.95 * K; P.foreR.rotation.x = -0.35 * K; P.armL.rotation.x = (-0.95 - w) * K; P.armL.rotation.z = 0.95 * K; P.foreL.rotation.x = -0.35 * K; break;
      }
      case 'hoopReach': { legs(speed > 0.3 ? 0.6 : 0); const k = Math.sin(Math.min(1, t / 0.34) * Math.PI); P.torso.rotation.x = 0.2 + 0.24 * k; P.torso.rotation.y = 0.5 * k; P.armR.rotation.x = -0.5 - 0.95 * k; P.foreR.rotation.x = -0.5 * (1 - k); P.armL.rotation.z = 0.5; P.armL.rotation.x = 0.2 * k; break; }
      case 'hoopPass': { legs(speed > 0.3 ? 0.6 : 0); const k = Math.min(1, t / 0.12); for (const [arm, fore, s] of [[P.armR, P.foreR, -1], [P.armL, P.foreL, 1]] as const) { arm.rotation.x = -0.9 - 0.55 * k; arm.rotation.z = s * -0.12; fore.rotation.x = -1.5 * (1 - k) - 0.1; } P.torso.rotation.x = 0.06 + 0.16 * k; break; }
      case 'hoopUp': { const k = Math.min(1, t / 0.14); for (const [arm, s] of [[P.armR, -1], [P.armL, 1]] as const) { arm.rotation.x = -3.0 * k; arm.rotation.z = s * -0.1 * k; } P.foreR.rotation.x = P.foreL.rotation.x = -0.15; P.head.rotation.x = -0.34 * k; P.legL.rotation.x = -0.3 * k; P.shinL.rotation.x = 0.6 * k; P.shinR.rotation.x = 0.3 * k; break; }
      case 'climb': { const k = Math.sin(t * 7); P.torso.rotation.x = 0.12; P.head.rotation.x = -0.3; P.armR.rotation.x = -2.1 - 0.5 * k; P.armL.rotation.x = -2.1 + 0.5 * k; P.foreR.rotation.x = -0.7; P.foreL.rotation.x = -0.7; P.legR.rotation.x = -0.6 + 0.45 * k; P.shinR.rotation.x = 1.0 - 0.45 * k; P.legL.rotation.x = -0.6 - 0.45 * k; P.shinL.rotation.x = 1.0 + 0.45 * k; break; }
      case 'dig': {
        // a spade driven in with the foot, levered back, the spoil thrown aside
        const per = 0.8, q = (t % per) / per, k = Math.min(1, t / 0.2);
        const drive = q < 0.4 ? q / 0.4 : q < 0.7 ? 1 : 1 - (q - 0.7) / 0.3, lever = q < 0.4 ? 0 : q < 0.7 ? (q - 0.4) / 0.3 : 1 - (q - 0.7) / 0.3;
        P.torso.rotation.x = (0.25 + 0.35 * drive - 0.25 * lever) * k;
        P.armR.rotation.x = (-0.7 - 0.5 * drive + 0.6 * lever) * k; P.armL.rotation.x = (-1.0 - 0.4 * drive + 0.5 * lever) * k;
        P.foreR.rotation.x = -0.5 * k; P.foreL.rotation.x = -0.3 * k;
        P.legR.rotation.x = -0.5 * drive * k; P.shinR.rotation.x = 0.6 * drive * k; P.legL.rotation.x = 0.15 * k;
        P.body.position.y = -0.06 * drive * k;
        break;
      }
      case 'open': {
        // bent over a lid with both hands, lifting it
        const k = Math.min(1, t / 0.3), lift = Math.max(0, Math.min(1, (t - 0.35) / 0.4));
        P.torso.rotation.x = (0.65 - 0.3 * lift) * k; P.head.rotation.x = 0.2 * k;
        P.armR.rotation.x = (-0.9 - 0.9 * lift) * k; P.armL.rotation.x = (-0.9 - 0.9 * lift) * k;
        P.foreR.rotation.x = -0.4 * k; P.foreL.rotation.x = -0.4 * k;
        P.legL.rotation.x = -0.35 * k; P.legR.rotation.x = -0.35 * k; P.shinL.rotation.x = 0.5 * k; P.shinR.rotation.x = 0.5 * k;
        P.body.position.y = -0.12 * k;
        break;
      }
      case 'water': {
        // the can held out and tipped, the free hand steadying it
        const k = Math.min(1, t / 0.3), tip = Math.sin(t * 2.2) * 0.12;
        P.armR.rotation.x = (-1.1 + tip) * k; P.foreR.rotation.x = -0.3 * k; P.armR.rotation.z = 0.15 * k;
        P.armL.rotation.x = -0.8 * k; P.armL.rotation.z = -0.35 * k; P.foreL.rotation.x = -0.6 * k;
        P.torso.rotation.x = 0.2 * k; P.head.rotation.x = 0.3 * k;
        break;
      }
      case 'read': {
        // a page held up in both hands, the head bent over it
        const k = Math.min(1, t / 0.3);
        P.armR.rotation.x = -1.0 * k; P.armL.rotation.x = -1.0 * k; P.armR.rotation.z = 0.35 * k; P.armL.rotation.z = -0.35 * k;
        P.foreR.rotation.x = -0.9 * k; P.foreL.rotation.x = -0.9 * k;
        P.head.rotation.x = (0.35 + Math.sin(t * 0.9) * 0.04) * k;
        P.torso.position.y = 0.06 + breathe;
        break;
      }
      case 'petting': {
        // down on one knee by an animal, the right hand stroking it head to tail, the left on the knee (owner 2026-11-15:
        // "add a petting animation, other players should see you pet yours and their pets")
        const k = Math.min(1, t / 0.3), stroke = Math.sin(t * 4.2);
        P.body.position.y = -0.42 * k * (P.body.scale.y / FIGURE);
        P.legL.rotation.x = -1.45 * k; P.shinL.rotation.x = 1.5 * k; P.legR.rotation.x = 0.05 * k; P.shinR.rotation.x = 1.55 * k;
        P.torso.rotation.x = (0.38 + 0.06 * stroke) * k; P.head.rotation.x = 0.35 * k; P.head.rotation.z = Math.sin(t * 1.3) * 0.08 * k;
        P.armR.rotation.x = (-1.0 - 0.25 * stroke) * k; P.foreR.rotation.x = (-0.3 + 0.15 * stroke) * k; P.armR.rotation.z = 0.12 * k;
        P.armL.rotation.x = -0.6 * k; P.foreL.rotation.x = -0.9 * k;
        break;
      }
      case 'cards': {
        // at a tavern table (owner 2026-11-14: "add animation for someone playing card game"): the hand of cards held up
        // close to the chest, the head bent over it; now and then the left hand draws one out and lays it, or squares the fan
        const k = Math.min(1, t / 0.3), per = 3.4, q = (t % per) / per;
        const lay = q > 0.62 && q < 0.86 ? Math.sin(((q - 0.62) / 0.24) * Math.PI) : 0;
        const fuss = q < 0.2 ? Math.sin((q / 0.2) * Math.PI) : 0;
        P.armR.rotation.x = -0.75 * k; P.armR.rotation.z = 0.22 * k; P.foreR.rotation.x = -1.15 * k;
        P.armL.rotation.x = (-0.8 - 0.35 * lay + 0.15 * fuss) * k; P.armL.rotation.z = (-0.3 + 0.18 * fuss) * k; P.foreL.rotation.x = (-1.0 + 0.55 * lay - 0.2 * fuss) * k;
        P.torso.rotation.x = (0.12 + 0.12 * lay) * k; P.torso.position.y = 0.06 + breathe;
        P.head.rotation.x = (0.3 + 0.1 * lay) * k; P.head.rotation.y = Math.sin(t * 0.7) * 0.12 * (1 - lay) * k;
        break;
      }
      case 'kneel': {
        const k = Math.min(1, t / 0.5);
        P.body.position.y = -0.42 * k * (P.body.scale.y / FIGURE);
        P.legL.rotation.x = -1.5 * k; P.shinL.rotation.x = 1.5 * k;
        P.legR.rotation.x = -0.05 * k; P.shinR.rotation.x = 1.55 * k;
        P.torso.rotation.x = 0.1 * k; P.head.rotation.x = 0.3 * k;
        P.armL.rotation.x = -0.5 * k; P.foreL.rotation.x = -0.8 * k; P.armR.rotation.x = -0.2 * k;
        break;
      }
      case 'perform': {
        // Each instrument held the way it's played; a note just played moves the hand that plays it
        const k = Math.min(1, t / 0.35), q = this.pulse, v = this.instr?.voice;
        P.torso.position.y = 0.06 + breathe;
        if (v === 'whistle' || v === 'bone' || v === 'horn') {
          P.armL.rotation.x = -1.15 * k; P.armR.rotation.x = -1.05 * k;
          P.armL.rotation.z = -0.38 * k; P.armR.rotation.z = 0.38 * k;
          P.foreL.rotation.x = -1.25 * k; P.foreR.rotation.x = -1.05 * k - q * 0.08;
          P.head.rotation.x = (v === 'horn' ? -0.12 : 0.08) * k;
        } else if (v === 'fiddle') {
          const bow = Math.sin(t * 2.6);
          P.armL.rotation.x = -1.35 * k; P.armL.rotation.z = 0.25 * k; P.foreL.rotation.x = -0.45 * k;
          P.armR.rotation.x = -0.95 * k; P.armR.rotation.z = (-0.15 + bow * 0.32) * k; P.foreR.rotation.x = (-1.15 + bow * 0.2) * k;
          P.head.rotation.z = 0.22 * k; P.head.rotation.x = 0.12 * k;
        } else if (v === 'lute' || v === 'gurdy') {
          P.armL.rotation.x = -0.75 * k; P.armL.rotation.z = 0.45 * k; P.foreL.rotation.x = -0.95 * k;
          P.armR.rotation.x = -0.45 * k; P.armR.rotation.z = 0.28 * k;
          P.foreR.rotation.x = (v === 'gurdy' ? -1.2 + Math.sin(t * 6) * 0.25 : -1.25 - q * 0.3) * k;
          P.head.rotation.x = 0.18 * k;
        } else if (v === 'harp') {
          P.armL.rotation.x = -0.85 * k; P.armR.rotation.x = -0.85 * k;
          P.armL.rotation.z = -0.1 * k; P.armR.rotation.z = 0.25 * k;
          P.foreL.rotation.x = (-0.8 + Math.sin(t * 5) * 0.08) * k; P.foreR.rotation.x = (-0.85 - q * 0.25) * k;
          P.head.rotation.x = 0.15 * k;
        } else if (v === 'drum') {
          P.armL.rotation.x = -1.15 * k; P.armL.rotation.z = 0.15 * k; P.foreL.rotation.x = -0.55 * k;
          P.armR.rotation.x = (-0.95 + q * 0.45) * k; P.armR.rotation.z = 0.2 * k; P.foreR.rotation.x = (-1.05 - q * 0.35) * k;
        } else if (v === 'pipes') {
          P.armL.rotation.x = -0.65 * k; P.armL.rotation.z = 0.12 * k; P.foreL.rotation.x = -1.05 * k;
          P.armR.rotation.x = -0.55 * k; P.armR.rotation.z = 0.3 * k; P.foreR.rotation.x = -1.15 * k;
          P.head.rotation.x = 0.1 * k;
        }
        // A tap of the foot on the beat
        P.legR.rotation.x = -q * 0.12;
        break;
      }
      case 'sleep': {
        const k = Math.min(1, t / 0.8);
        P.body.rotation.x = -k * Math.PI / 2;
        P.body.position.y = 0.12 * k;
        P.body.position.z = -0.6 * k;
        P.armL.rotation.z = 0.15 * k; P.armR.rotation.x = -2.6 * k; P.foreR.rotation.x = -1.4 * k;
        P.torso.position.y = 0.06 + Math.sin(performance.now() * 0.0012) * 0.02;
        P.head.rotation.y = 0.4 * k;
        break;
      }
      case 'dead': {
        const k = Math.min(1, t / 0.6);
        P.body.rotation.x = -k * Math.PI / 2;
        P.body.position.y = 0.15 * k;
        P.body.position.z = -0.6 * k;
        P.armL.rotation.z = 1.2 * k; P.armR.rotation.z = -1.2 * k;
        break;
      }
    }
    EMOTE_POSES[this.state as EmoteAnim]?.(this as unknown as PoseParts, t, breathe);
    // Between blows: weapon up, knees soft, side on, by what's in your hands
    this.readyK += ((this.ready && (this.state === 'idle' || this.state === 'walk') && !this.bow && !airborne ? 1 : 0) - this.readyK) * Math.min(1, dt * 9);
    if (this.readyK > 0.02 && (this.state === 'idle' || this.state === 'walk') && !this.bow) this.poseReady(this.readyK, breathe, speed);
    // A blow taken rocks you back without stopping what you were doing
    if (this.flinch > 0) {
      this.flinch = Math.max(0, this.flinch - dt * 4.2);
      const f = this.flinch * this.flinch;
      P.torso.rotation.x -= 0.3 * f; P.torso.rotation.y += 0.22 * f; P.head.rotation.x -= 0.24 * f; P.body.position.z -= 0.07 * f;
    }
    if (Math.abs(this.hipTurn) > 0.02 && STRAFES.has(this.state)) P.hips.rotation.y = this.hipTurn * 0.9;
    if (airborne && this.state !== 'roll' && this.state !== 'attack' && this.state !== 'cleave') {
      P.legL.rotation.x = -0.5; P.shinL.rotation.x = 0.9; P.legR.rotation.x = 0.2; P.shinR.rotation.x = 0.4;
    }
    // A torch on foot: held up and forward in the left hand, whatever the legs are doing
    if (this.torch && this.state !== 'ride' && this.state !== 'roll' && this.state !== 'swim' && this.state !== 'tread' && this.state !== 'dead') {
      P.armL.rotation.set(-0.95 + Math.sin(this.phase * 0.5) * 0.03, 0, 0.22); P.foreL.rotation.x = -0.55;
    }
    // The guard, by what's in your hands (owner 2026-12-26, "blocking in 3rd person needs rework"): a shield squared up in
    // front with the weapon back behind it; a long weapon barred across you in both hands; a blade held up before the face
    // with the other hand behind it; a bow's stave across; bare forearms. A bash punches it out with the body behind it,
    // and a blow taken on it knocks it back (docs/COMBAT.md)
    if (this.offhand) this.offhand.rotation.set(0, 0, 0);
    this.guardK += ((this.guard || this.state === 'guard' ? 1 : 0) - this.guardK) * Math.min(1, dt * 14);
    if (this.bashLeft > 0) this.bashLeft = Math.max(0, this.bashLeft - dt);
    if (this.guardHit > 0) this.guardHit = Math.max(0, this.guardHit - dt * 4.5);
    if (this.guardK > 0.02 && this.state !== 'roll' && this.state !== 'swim' && this.state !== 'tread' && this.state !== 'dead' && this.state !== 'ride') {
      const g = this.guardK, u = this.bashLeft > 0 ? 1 - this.bashLeft / BASH_POSE : 0, b = u > 0 ? Math.sin(Math.min(1, u * 1.6) * Math.PI) : 0;
      const hit = this.guardHit * this.guardHit, sway = Math.sin(this.phase) * 0.012 * Math.min(1, speed / 2), out = b * 0.2 - hit * 0.1;
      const at = (x: number, y: number, z: number) => RD.set(x, y + sway, z + out), turn = (x: number, y: number, z: number) => RQ3.setFromEuler(RE.set(x, y, z));
      const shield = this.offhand && SHIELDS.has(this.offhandFamily), long = this.held && LONG_ARMS.has(this.heldFamily);
      const blend = (o: THREE.Object3D | { rotation: THREE.Euler }, x: number, y: number) => { o.rotation.x += (x - o.rotation.x) * g; o.rotation.y += (y - o.rotation.y) * g; };
      if (shield) {
        blend(P.torso, 0.12 + b * 0.16 - hit * 0.16, -0.42 - b * 0.2); blend(P.head, -0.06, 0.38 + b * 0.2);
        this.reachTo(1, at(0.12, 0.5, 0.42), g); this.aim(this.offhand!, 1, turn(-0.06 - hit * 0.12, -Math.PI / 2 + 0.36, 0), g);
        this.reachTo(-1, RD.set(-0.44, 0.34, -0.02), g); if (this.held) this.aim(this.held, -1, turn(1.02, 0.34, 0), g);
      } else if (long) {
        blend(P.torso, 0.1 + b * 0.16 - hit * 0.18, -0.16 - b * 0.1); blend(P.head, -0.04, 0.14);
        // (barred across from low on the right to high on the left, gripped wide)
        turn(0, 0, -1.12); RB2.set(0, 1, 0).applyQuaternion(RQ3); const R0 = RC2.set(-0.24, 0.42, 0.42 + out);
        this.reachTo(-1, RD.copy(R0), g); this.aim(this.held!, -1, RQ3, g);
        this.reachTo(1, RD.copy(R0).addScaledVector(RB2, 0.5), g);
      } else if (this.bow && this.held) {
        blend(P.torso, 0.1 - hit * 0.16, -0.2); blend(P.head, -0.04, 0.18);
        turn(0, 0, -0.95); this.reachTo(-1, at(-0.02, 0.5, 0.42), g); this.aim(this.held, -1, RQ3, g);
        this.reachTo(1, at(0.2, 0.62, 0.36), g);
      } else if (this.held) {
        blend(P.torso, 0.1 + b * 0.16 - hit * 0.18, 0.26 + b * 0.2); blend(P.head, -0.04, -0.24);
        // (the blade up and leaning in across the face, edge out; the free hand flat behind it, or its book or lamp held back)
        turn(-0.1, 0, -0.42); RB2.set(0, 1, 0).applyQuaternion(RQ3); const R0 = RC2.set(-0.16, 0.46, 0.44 + out);
        this.reachTo(-1, RD.copy(R0), g); this.aim(this.held, -1, RQ3, g);
        if (!this.torch) { if (this.offhand) this.reachTo(1, at(0.34, 0.3, 0.2), g); else this.reachTo(1, RD.copy(R0).addScaledVector(RB2, 0.34).setZ(RD.z - 0.07), g); }
      } else {
        blend(P.torso, 0.16 + b * 0.16 - hit * 0.18, -0.2 - b * 0.2); blend(P.head, 0.05, 0.18);
        this.reachTo(1, at(0.02, 0.72, 0.36), g); this.reachTo(-1, at(-0.06, 0.62, 0.3), g);
      }
      P.body.position.z += (b * 0.18 - hit * 0.1) * g;
    }
    // ...and out of the last pose into this one
    if (this.fade < 1) {
      this.fade = Math.min(1, this.fade + dt / this.fadeFor);
      const k = 1 - (1 - this.fade) ** 2;
      if (k < 1) {
        const J = this.joints();
        for (let i = 0; i < J.length; i++) J[i].quaternion.slerpQuaternions(this.fromQ[i], BQ.copy(J[i].quaternion), k);
        P.body.position.lerpVectors(this.fromBody, BV.copy(P.body.position), k);
        P.torso.position.y = this.fromChest + (P.torso.position.y - this.fromChest) * k;
        if (this.fromHeld && P.held) P.held.quaternion.slerpQuaternions(this.fromHeld, BQ.copy(P.held.quaternion), k);
      }
    }
    this.wasState = this.state; this.wasTime = this.stateTime; this.wasHeld = P.held;
    // The torch stands upright whatever the arm is doing (it hangs from the hand, which tips forward
    // as the arm lifts): turn it back by the arm's lift and spread, and the body's lean, flame on top
    if (this.torch) this.torch.rotation.set(-(P.torso.rotation.x + P.armL.rotation.x + P.foreL.rotation.x) + 0.1, 0, -P.armL.rotation.z);
    // A belt lantern swings a little as you go
    if (this.lantern) this.lantern.rotation.x = Math.sin(performance.now() * 0.008 + this.phase) * Math.min(1, speed / 4) * 0.35;
    this.poseHands();
    if (this.skirtF || this.skirtB) {
      // the front goes out with whichever thigh is furthest forward, the back with whichever leg (and its kicked-back
      // shin) is furthest back
      const a = P.legL.rotation.x, b = P.legR.rotation.x;
      if (this.skirtF) this.skirtF.rotation.x = Math.min(a, b, 0) * 0.85;
      if (this.skirtB) this.skirtB.rotation.x = Math.max(a + P.shinL.rotation.x * 0.45, b + P.shinR.rotation.x * 0.45, 0) * 0.85;
    }
    if (this.cape) {
      const target = 0.15 + Math.min(1, speed / 7) * 0.9 + (airborne ? 0.4 : 0);
      this.capeSwing += (target - this.capeSwing) * Math.min(1, dt * 5);
      this.cape.rotation.x = this.capeSwing + Math.sin(performance.now() * 0.006 + this.phase) * 0.05;
    }
  }

  private jointList: THREE.Group[] | null = null;
  private joints(): THREE.Group[] {
    return this.jointList ??= [this.body, this.hips, this.torso, this.head, this.armL, this.armR, this.foreL, this.foreR, this.legL, this.legR, this.shinL, this.shinR];
  }

  /** The weapon pointing one way with its edge another (both in the torso's space, at right angles). */
  private point(d: THREE.Vector3, e: THREE.Vector3): THREE.Quaternion {
    QY.copy(d).normalize(); QZ.copy(e).addScaledVector(QY, -e.dot(QY)).normalize(); QX.crossVectors(QY, QZ);
    return RQ3.setFromRotationMatrix(QM.makeBasis(QX, QY, QZ));
  }

  /** A moment of a swing (entities/swings.ts) put on the figure: the weapon hand to its place, the other hand with it, the body behind it, and the feet. */
  private poseSwing(m: Moment, grip: number | undefined, off: boolean, speed: number, airborne: boolean, legs: (amp: number) => void, stride: number): void {
    const P = this, go = speed > 0.6;
    P.torso.rotation.set(m.lean, m.turn, 0);
    // (the body bows into it, the weapon doesn't dip with it)
    m.d.applyAxisAngle(RIGHT, -m.lean * 0.85); m.e.applyAxisAngle(RIGHT, -m.lean * 0.85);
    P.head.rotation.set(-m.lean * 0.7, -m.turn * 0.75, 0);
    this.reachTo(-1, m.h, 1);
    if (P.held) this.aim(P.held, -1, this.point(m.d, m.e), 1);
    if (!this.torch) {
      if (grip !== undefined && !this.offhand) this.reachTo(1, RD.copy(m.h).addScaledVector(m.d, grip), 1);
      else if (this.offhand && SHIELDS.has(this.offhandFamily)) this.reachTo(1, RD.set(0.3, 0.42, 0.3 - m.turn * 0.12), 1);
      else if (off) this.reachTo(1, m.off, 1);
      else this.reachTo(1, RD.set(0.44, 0.38 + Math.abs(m.turn) * 0.12, 0.12 - m.turn * 0.22), 1);
    }
    if (airborne) { P.legL.rotation.x = -0.5; P.shinL.rotation.x = 0.9; P.legR.rotation.x = 0.2; P.shinR.rotation.x = 0.4; return; }
    // On the move the legs keep their stride under the blow; standing, the front foot goes in with it
    if (go) { legs(0.6 + stride * 0.3); P.body.position.y -= m.dip * 0.3; P.body.position.z += m.on * 0.4; return; }
    P.legL.rotation.x = -0.3 - m.on * 1.5 - m.dip * 1.6; P.shinL.rotation.x = 0.28 + m.on * 0.9 + m.dip * 2.6;
    P.legR.rotation.x = 0.26 + m.on * 1.1 - m.dip * 0.6; P.shinR.rotation.x = 0.24 + m.on * 0.5 + m.dip * 2.2;
    P.legL.rotation.z = 0.07; P.legR.rotation.z = -0.09;
    this.plant();
    P.body.position.z += m.on;
  }

  /** Standing ready: how each kind of weapon is held between blows, k of the way from however the figure stands. */
  private poseReady(k: number, breathe: number, speed: number): void {
    const P = this, r = readyOf(this.heldFamily, !!P.held), st = styleOf(this.heldFamily, !!P.held);
    const mix = (o: THREE.Object3D, x: number, y: number) => { o.rotation.x += (x - o.rotation.x) * k; o.rotation.y += (y - o.rotation.y) * k; };
    const sway = breathe * 1.6 + Math.sin(this.phase * 2) * 0.012 * Math.min(1, speed / 3);
    mix(P.torso, r.lean, r.turn); mix(P.head, -r.lean * 0.6, -r.turn * 0.9);
    const h = MO.h.set(r.h[0], r.h[1] + sway, r.h[2]), d = MO.d.set(...r.d).normalize();
    this.reachTo(-1, h, k);
    if (P.held) this.aim(P.held, -1, this.point(d, MO.e.set(0, -1, 0.001)), k);
    if (!this.torch) {
      if (this.offhand && SHIELDS.has(this.offhandFamily)) this.reachTo(1, RD.set(0.28, 0.4 + sway, 0.34), k);
      else if (st.grip !== undefined && !this.offhand) this.reachTo(1, RD.copy(h).addScaledVector(d, st.grip), k);
      else this.reachTo(1, RD.set(r.off[0], r.off[1] + sway, r.off[2]), k);
    }
    if (speed > 0.3) return;
    P.legL.rotation.x = -0.42 * k; P.shinL.rotation.x = 0.5 * k; P.legR.rotation.x = 0.16 * k; P.shinR.rotation.x = 0.42 * k;
    P.legL.rotation.z = 0.08 * k; P.legR.rotation.z = -0.1 * k;
    this.plant();
  }

  /** Lower the body till the lower foot is on the ground, however the legs are bent. */
  private plant(): void {
    // (the lower of the boot's heel and toe, 0.44 below the knee)
    const reach = (leg: THREE.Group, shin: THREE.Group) => { const a = leg.rotation.x + shin.rotation.x; return 0.4 * Math.cos(leg.rotation.x) + 0.44 * Math.cos(a) + Math.max(-0.12 * Math.sin(a), 0.19 * Math.sin(a)); };
    this.body.position.y = -(0.84 - Math.max(reach(this.legL, this.shinL), reach(this.legR, this.shinR))) * this.body.scale.y;
  }

  /** Put a hand at a point (in the torso's own space), the elbow bent and hanging down and out: k of the way from where the arm was. */
  private reachTo(side: 1 | -1, at: THREE.Vector3, k: number): void {
    const arm = side === 1 ? this.armL : this.armR, fore = side === 1 ? this.foreL : this.foreR, U = 0.3, F = 0.3;
    const d = RV.copy(at).sub(arm.position), len = THREE.MathUtils.clamp(d.length(), 0.12, U + F - 0.01);
    d.normalize();
    const bend = Math.PI - Math.acos(THREE.MathUtils.clamp((U * U + F * F - len * len) / (2 * U * F), -1, 1));
    RA.set(0, -U - F * Math.cos(bend), F * Math.sin(bend)).normalize();
    RQ.setFromUnitVectors(RA, d);
    // (turned about the line from shoulder to hand till the elbow hangs where an elbow does)
    RA.set(0, -1, 0).applyQuaternion(RQ).projectOnPlane(d).normalize();
    RB.set(side * 0.75, -1, -0.25).projectOnPlane(d).normalize();
    const turn = Math.atan2(RC.crossVectors(RA, RB).dot(d), RA.dot(RB));
    RQ.premultiply(RQ2.setFromAxisAngle(d, turn));
    arm.quaternion.slerp(RQ, k);
    fore.rotation.x += (-bend - fore.rotation.x) * k;
    fore.rotation.y *= 1 - k; fore.rotation.z *= 1 - k;
  }
  /** Turn what a hand holds to face a way of its own in the torso's space, whatever the arm is doing. */
  private aim(o: THREE.Object3D, side: 1 | -1, q: THREE.Quaternion, k: number): void {
    const arm = side === 1 ? this.armL : this.armR, fore = side === 1 ? this.foreL : this.foreR;
    RQ.copy(arm.quaternion).multiply(fore.quaternion).invert().multiply(q);
    o.quaternion.slerp(RQ, k);
  }

  /** Fingers shut on what's held (a weapon, a shield, the reins, an oar) or made into fists for a blow, and open otherwise. */
  private poseHands(): void {
    const st = this.state, both = FISTS.has(st), off = this.offhand?.visible && this.offhandKind !== null;
    this.hands.forEach((h, i) => {
      if (!h) return;
      const fist = both || (!this.held && (st === 'attack' || st === 'cleave' || this.readyK > 0.5 || this.guardK > 0.5)) || (i === 1 ? !!this.held || !!this.instr?.hand : !!this.torch || !!off || (!!this.held && TWO_HANDS.has(st)));
      if (fist !== h.fist) {
        h.fist = fist;
        // (the one that's put away is shrunk to nothing, not hidden: far off the two are part of one joined figure, entities/lod.ts)
        const size = Math.max(h.closed.scale.x, h.open.scale.x);
        h.closed.scale.setScalar(fist ? size : 1e-4); h.open.scale.setScalar(fist ? 1e-4 : size);
      }
      if (fist) return;
      const sd = i ? 1 : -1;
      // A spell or a push goes out from the palm, bent back at the wrist; a wave shows its palm; otherwise it hangs by the thigh
      if (PALMS_OUT.has(st)) h.open.rotation.set(-1.25, Math.PI, 0);
      else if (st === 'wave' && i === 1) h.open.rotation.set(0, Math.PI, 0);
      else h.open.rotation.set(0, (sd * Math.PI) / 2, 0);
    });
  }

  /**
   * Dodge-roll pose at fraction k: dive with the arms reaching, tuck, tumble once about the
   * tucked body's middle, then come up through a crouch. Poses are keyed and eased between.
   */
  private poseRoll(k: number): void {
    const P = this;
    let a = ROLL_KEYS[0], b = ROLL_KEYS[1];
    for (let i = 1; i < ROLL_KEYS.length; i++) { a = ROLL_KEYS[i - 1]; b = ROLL_KEYS[i]; if (k <= b.at) break; }
    const u = THREE.MathUtils.smoothstep(k, a.at, b.at);
    const m = (f: keyof RollPose) => a[f] + (b[f] - a[f]) * u;
    P.legL.rotation.x = m('leg'); P.legR.rotation.x = m('leg') + m('split');
    P.shinL.rotation.x = m('shin'); P.shinR.rotation.x = m('shin') - m('split') * 0.5;
    P.torso.rotation.x = m('curl');
    P.head.rotation.x = m('nod');
    P.armL.rotation.x = m('arm'); P.armR.rotation.x = m('arm');
    P.armL.rotation.z = m('wide'); P.armR.rotation.z = -m('wide');
    P.foreL.rotation.x = m('fore'); P.foreR.rotation.x = m('fore');
    // Turn the whole body about a pivot near the middle of the tucked shape, so the roll
    // travels over the shoulders instead of swinging round the feet.
    const ang = Math.PI * 2 * THREE.MathUtils.smootherstep(k, 0.1, 0.8);
    const s = P.body.scale.x, py = 1.0, pz = 0.3;
    P.body.rotation.x = ang;
    P.body.position.y = s * (m('lift') - (py * Math.cos(ang) - pz * Math.sin(ang)));
    P.body.position.z = s * (pz - (py * Math.sin(ang) + pz * Math.cos(ang)));
  }

  /**
   * Height of the model's lowest point above its feet at roll fraction k. Measured once per
   * model from the real meshes (builds, heights and hats differ), leaving out the held item
   * and the cape, which may brush the ground.
   */
  private rollFloorAt(k: number): number {
    if (!this.rollFloor) {
      const n = 32, f = new Float32Array(n + 1);
      const box = new THREE.Box3(), base = new THREE.Vector3();
      const skip = new Set<THREE.Object3D | null>([this.held, this.cape]);
      const measure = (o: THREE.Object3D) => {
        if (skip.has(o)) return;
        if ((o as THREE.Mesh).isMesh && o !== this.eyeLids) box.expandByObject(o, true);
        for (const c of o.children) measure(c);
      };
      for (let i = 0; i <= n; i++) {
        this.poseRoll(i / n);
        this.root.updateMatrixWorld(true);
        box.makeEmpty();
        measure(this.body);
        // Standing feet sit a hair below zero; measure the roll against that, not against 0.
        f[i] = box.min.y - this.root.getWorldPosition(base).y;
      }
      const rest = f[0];
      for (let i = 0; i <= n; i++) f[i] -= rest;
      this.rollFloor = f;
    }
    const f = this.rollFloor, x = k * (f.length - 1), i = Math.min(f.length - 2, Math.floor(x));
    return f[i] + (f[i + 1] - f[i]) * (x - i);
  }

  private edgeTop = 0;
  private edgeOf: THREE.Group | null = null;
  /** Where the edge of what's in hand is, in the world: from a third of the way along to its point (for the light a swing leaves, entities/slash.ts). */
  edge(a: THREE.Vector3, b: THREE.Vector3): boolean {
    if (!this.held || this.bow) return false;
    if (this.edgeOf !== this.held) {
      this.edgeOf = this.held; this.edgeTop = 0.4;
      const box = new THREE.Box3(), m = new THREE.Matrix4(), walk = (o: THREE.Object3D, at: THREE.Matrix4) => {
        const g = (o as THREE.Mesh).geometry as THREE.BufferGeometry | undefined;
        if (g) { if (!g.boundingBox) g.computeBoundingBox(); this.edgeTop = Math.max(this.edgeTop, box.copy(g.boundingBox!).applyMatrix4(at).max.y); }
        for (const c of o.children) { c.updateMatrix(); walk(c, new THREE.Matrix4().multiplyMatrices(at, c.matrix)); }
      };
      walk(this.held, m);
    }
    this.root.updateWorldMatrix(true, true);
    this.held.localToWorld(a.set(0, this.edgeTop * 0.38, 0)); this.held.localToWorld(b.set(0, this.edgeTop, 0));
    return true;
  }

  /** Approximate world position of the held item tip (used for sparks, fishing line origin). */
  heldTip(out: THREE.Vector3): THREE.Vector3 {
    if (!this.held) return this.handR.getWorldPosition(out);
    const f = heldFamily(this.heldKind);
    const local = new THREE.Vector3(0, isRod(this.heldKind) ? 2.1 : f === 'staff' ? 1.45 : f === 'bow' || f === 'crossbow' ? 0 : 0.75, 0);
    return this.held.localToWorld(out.copy(local));
  }
}

/**
 * What a hand holds, built as a figure would hold it (setHeld): a weapon by its item id, one of the plain tools, or
 * nothing; and the left hand's shield, lamp or book. For the first-person view (game/FirstPerson.ts), which draws your
 * own hands and what's in them.
 */
export function heldObject(kind: string): { mesh: THREE.Group | null; bow: boolean } {
  if (!kind || kind === 'none' || (!TOOLS.has(kind) && instrumentOf(kind))) return { mesh: null, bow: false };
  const model = TOOLS.has(kind) ? null : weaponModelOf(kind);
  const mesh = model ? weaponMesh(model) : heldMesh(TOOLS.has(kind) ? (kind as HeldItem) : 'sword');
  return { mesh, bow: model?.family === 'bow' || model?.family === 'crossbow' };
}
/** The family of weapon a held id is (a sword, a greataxe, a bow), or null for a tool or nothing: first person grips each its own way. */
export function heldFamily(kind: string): WeaponFamily | null {
  if (!kind || kind === 'none' || TOOLS.has(kind)) return null;
  return weaponModelOf(kind)?.family ?? null;
}
/** Whether what's in the left hand is a shield (and not a lamp, a book, a horn). */
export function isShield(id: string | null): boolean {
  const f = id ? offhandModelOf(id)?.family : null;
  return f === 'heater' || f === 'kite' || f === 'tower' || f === 'round' || f === 'buckler';
}
export function offhandObject(id: string | null): THREE.Group | null {
  const model = id ? offhandModelOf(id) : null;
  return model ? offhandMesh(model) : null;
}
/** The colours of a figure's forearm, as the arm is drawn: sleeve, cuff, glove or bare hand, and bare to the elbow. */
export function armColours(look: Appearance): { sleeve: string; cuff: string; hand: string; bare: boolean; skin: string; bracers: Appearance['bracers'] | null } {
  const top = look.top ?? 0, shirt = look.shirt ?? shade(look.trim, 0.9);
  const sleeve = look.sleeves ?? (top === 1 || top === 3 || top === 6 ? shirt : look.tunic);
  return { sleeve, cuff: look.sleeves ? shade(look.sleeves, 0.7) : look.trim, hand: look.gloves ?? look.skin, bare: !!look.shortSleeves, skin: look.skin, bracers: look.bracers ?? null };
}
