import type { Appearance } from '../entities/humanoid';
import type { ArmourWeight } from './armour';
import type { ItemDef } from './items';

// Trophy sets, in the manner of ESO's monster sets: two pieces, a helm and a pair of shoulders, made
// from something you brought down. One piece worn gives a little; both give the thing its own move.
// They are worn beside a regional set, not instead of one (a regional set wants two of the other
// pieces), so a build is a set of the land and a trophy on top.
// Earned, never bought with marks:
// - The group dungeons' last bosses: the helm drops from the last boss on veteran (always the
//   first time, half the time after); the shoulders are the Lamp Company's, for Lamp keys.
// - The Endless Tower: Annot Crowle sells both pieces for tower tokens, once you have climbed far enough.
// - The Arena of Verrum: Corvin Daro sells the Champion's pieces for palms, the card's pay (data/arena.ts).
// The moves themselves are in game/Game.ts (trophy, and the hooks in dealDamage and hitPlayer).

export type TrophyId = 'verdigris' | 'glim' | 'mainspring' | 'oldking' | 'warden' | 'longstair' | 'whitehair' | 'champion' | 'agnes' | 'reeve' | 'pale' | 'widewater';

export interface TrophySet {
  id: TrophyId;
  name: string;
  /** What it was: the boss, or the tower. */
  from: string;
  /** How the pieces are earned, as the tooltip says it. */
  where: string;
  weight: ArmourWeight;
  rarity: ItemDef['rarity'];
  /** One piece worn: a stat, said and added (to health, energy, crits or rolls). */
  one: { text: string; vigor?: number; wind?: number; crit?: number; rollCost?: number };
  /** Both worn: the move, as the tooltip says it. */
  two: string;
  /** The group dungeon whose last boss drops the helm, or the tower floor that opens both pieces at Crowle's. */
  dungeon?: string;
  floor?: number;
  colour: string;
  trim: string;
  helm: [string, string, Partial<Appearance>];
  shoulders: [string, string, Partial<Appearance>];
}

export const TROPHY_SETS: Record<TrophyId, TrophySet> = {
  verdigris: {
    id: 'verdigris', name: 'Verdigris', from: 'Verdigris, mother of the seam', weight: 'heavy', rarity: 'epic',
    where: 'The Old Man\'s Workings on veteran: the helm from Verdigris; the shoulders from the Lamp Company',
    one: { text: 'Maximum health +40.', vigor: 40 },
    two: 'Shed shell: when a blow takes you below half your health, a shell of green copper closes over you and takes the next fifth of your health in damage, for 8 seconds. Once every 20 seconds.',
    dungeon: 'gd-oldman', colour: '#3e8a64', trim: '#b8e8a0',
    helm: ['Verdigris crest', 'Cut from the shell Verdigris shed when it turned. The copper is still going green, a little more every week, as if it hasn\'t heard it\'s dead.',
      { helm: { style: 'carapace', color: '#3e8a64', trim: '#b8e8a0', glow: '#c8f060' } }],
    shoulders: ['Verdigris shell pauldrons', 'Three plates of rustback shell, one over the next, the way they grew. Pick-hands at Sallow Pit knock on wood when they see them.',
      { shoulders: { style: 'shell', color: '#3e8a64', trim: '#b8e8a0' } }],
  },
  glim: {
    id: 'glim', name: 'The Glim', from: 'the Glim, light of the fallen star', weight: 'light', rarity: 'epic',
    where: 'Under the Kettle on veteran: the helm from the Glim; the shoulders from the Lamp Company',
    one: { text: 'Energy comes back 8% faster.', wind: 0.08 },
    two: 'Starfall: a critical hit, once every 6 seconds, bursts on the foe in cold light. It and every foe within 4 blocks of it take half the blow again, and are slowed.',
    dungeon: 'gd-kettle', colour: '#2a3a52', trim: '#9fe8ff',
    helm: ['Glimglass crown', 'Seven splinters of the Glim set in a band of black iron. They give a light of their own, enough to read by, and they are cold to the touch in August.',
      { helm: { style: 'shardcrown', color: '#2a3a52', trim: '#c8f4ff', glow: '#4cb8f0' } }],
    shoulders: ['Glimglass mantle', 'Starglass grown through a mantle of dark wool, as it grew through the Kettle\'s rock. It hums when two of them are close.',
      { shoulders: { style: 'crystal', color: '#2a3a52', trim: '#9fe8ff', glow: '#4cb8f0' } }],
  },
  mainspring: {
    id: 'mainspring', name: 'The Mainspring', from: 'the Mainspring, heart of the Escapement', weight: 'medium', rarity: 'epic',
    where: 'The Escapement on veteran: the helm from the Mainspring; the shoulders from the Lamp Company',
    one: { text: 'Critical hits +2%.', crit: 0.02 },
    two: 'Wound tight: every blow you land winds the spring a turn. At ten turns it lets go, and your next blow lands twice as hard and throws the foe back.',
    dungeon: 'gd-escapement', colour: '#b08a3a', trim: '#3e8a74',
    helm: ['Mainspring helm', 'A brass helm made by somebody who wanted to see what a clock would wear. The lenses are Kell crystal. Something inside it ticks when you run.',
      { helm: { style: 'clockwork', color: '#b08a3a', trim: '#3e8a74', glow: '#ffc860' } }],
    shoulders: ['Mainspring pauldrons', 'A coil of the Mainspring itself on each shoulder, still under tension. The Lamp Company had a man wind them. He won\'t do it again.',
      { shoulders: { style: 'coil', color: '#b08a3a', trim: '#3e8a74' } }],
  },
  oldking: {
    id: 'oldking', name: 'The Old King', from: 'the Old King, the king under the black', weight: 'heavy', rarity: 'legendary',
    where: 'Kingsbarrow on veteran: the helm from the Old King; the shoulders from the Lamp Company',
    one: { text: 'Maximum health +60.', vigor: 60 },
    two: 'The king\'s sweep: once every 8 seconds, a blow of yours brings his sword round behind it, a wide sweep in front of you that strikes every foe within 5 blocks for the blow\'s worth again.',
    dungeon: 'gd-kingsbarrow', colour: '#24242c', trim: '#d8b050',
    helm: ['The Old King\'s crown', 'A closed black helm with a crown worked into the brow, the gold gone dull. The light in the sight is not yours. It has been there three hundred years.',
      { helm: { style: 'kingly', color: '#24242c', trim: '#d8b050', glow: '#9fe8ff' } }],
    shoulders: ['The Old King\'s mantle', 'Black plate edged in gold, with the barrow\'s cloth hanging behind. The Held says whoever wears it is owed a kingdom and won\'t get one.',
      { shoulders: { style: 'regal', color: '#24242c', trim: '#d8b050', glow: '#9fe8ff' } }],
  },
  warden: {
    id: 'warden', name: 'The Warden', from: 'the Warden of the Vault, under the Corvo counting house', weight: 'heavy', rarity: 'legendary',
    where: 'The Corvo Job on veteran: the helm from the Warden of the Vault; the shoulders from the Lamp Company',
    one: { text: 'Maximum health +70.', vigor: 70 },
    two: 'Shut the door: once every 10 seconds, a blow of yours on a foe that is winding up to strike stops the blow, stuns it for a second and a half, and lands half as hard again.',
    dungeon: 'gd-corvo', colour: '#1e1e24', trim: '#d8b050',
    helm: ['The Warden’s door', 'A closed black helm with a little vault door for a face: a gold ring, six spokes and a hub. The Warden had it made in his first year and never took it off on duty. The sight is a slit above the door.',
      { helm: { style: 'vaultdoor', color: '#1e1e24', trim: '#d8b050' } }],
    shoulders: ['The Warden’s strongboxes', 'Two black iron boxes riveted to a harness, gold at every corner, a keyhole on the outside of each. The Lamp Company had them made from the Corvo’s own pattern. They are empty. Probably.',
      { shoulders: { style: 'strongbox', color: '#1e1e24', trim: '#d8b050' } }],
  },
  agnes: {
    id: 'agnes', name: 'Agnes', from: 'Agnes, the Drowned Abbey’s bell, and who was wearing her', weight: 'heavy', rarity: 'epic',
    where: 'The Drowned Abbey on veteran: the helm from Agnes; the shoulders from the Lamp Company',
    one: { text: 'Maximum health +60.', vigor: 60 },
    two: 'Answered: once every 20 seconds, a blow that gets through to you rings, and every foe within five strides of you is stunned for a second and a half.',
    dungeon: 'gd-abbey', colour: '#a8843c', trim: '#4fae8c',
    helm: ['Agnes’s daughter', 'A little bell, cast from what broke off the big one, with a slot to see out of. The first time somebody hits you in it you’ll understand why the monks were a patient order.',
      { helm: { style: 'bellhelm', color: '#a8843c', trim: '#4fae8c' } }],
    shoulders: ['Hermit’s claws', 'Two claw-tips off the crab, boiled and riveted. They still close if you startle them. That’s a trick of the tendon, the Lamp Company says, and to keep your ears out of the way.',
      { shoulders: { style: 'crabclaw', color: '#b85a3a', trim: '#e8d0a8' } }],
  },
  reeve: {
    id: 'reeve', name: 'The Reeve', from: 'Hendrik Stroop, Reeve of the first Landing', weight: 'medium', rarity: 'epic',
    where: 'The Pitch’s Bottom on veteran: the hat from Reeve Stroop; the shoulders from the Lamp Company',
    one: { text: 'Maximum energy comes back 8% faster.', wind: 0.08 },
    two: 'The motion’s carried: every fifth blow you land in a row on one foe sticks it in tar. It and everything within three strides of it take half that blow again, and are slowed for 4 seconds.',
    dungeon: 'gd-pitch', colour: '#1a1614', trim: '#ffb45a',
    helm: ['The Reeve’s hat', 'Black felt, tall in the crown and wide in the brim, with a gold cord. It drips. It’s dripped on every floor it’s ever been put down on, and there’s never any less of it.',
      { helm: { style: 'reevehat', color: '#1a1614', trim: '#c89a3a', glow: '#ffb45a' } }],
    shoulders: ['Front Street lamps', 'A street lamp for each shoulder, on a short iron arm. They were alight when they came up out of the tar, and nobody’s found out how you’d stop them.',
      { shoulders: { style: 'streetlamp', color: '#24201e', trim: '#c89a3a', glow: '#ffb45a' } }],
  },
  pale: {
    id: 'pale', name: 'The Pale Daughter', from: 'the white dragon in the Bone Gallery', weight: 'light', rarity: 'epic',
    where: 'The Bone Gallery on veteran: the helm from the Pale Daughter; the shoulders from the Lamp Company',
    one: { text: 'Critical hits +3%.', crit: 0.03 },
    two: 'Breathe in: once every 10 seconds, a critical hit lets out a breath of pale fire. Everything in front of you, out to seven strides, takes three quarters of the blow.',
    dungeon: 'gd-bones', colour: '#ece4d4', trim: '#ffc890',
    helm: ['Shed face', 'Dragons slough their faces last. She’d left hers lying by the wall, whole, with the eyelids shut. It’s thin as paper and you can’t tear it.',
      { helm: { style: 'dragonface', color: '#ece4d4', trim: '#c8b89a', glow: '#ffc890' } }],
    shoulders: ['Rib and wing', 'Three little ribs up from each shoulder, and a scrap of shed wing between them. It fills when there’s a wind, and once or twice when there wasn’t.',
      { shoulders: { style: 'ribwing', color: '#ece4d4', trim: '#d8a88a' } }],
  },
  widewater: {
    id: 'widewater', name: 'Master of the Wide Water', from: 'the Sallow King', weight: 'heavy', rarity: 'epic',
    where: 'The Sallow King’s Root on veteran: the crown from the Sallow King; the shoulders from the Lamp Company',
    one: { text: 'Maximum health +60.', vigor: 60 },
    two: 'Nobody leaves: stand still for two seconds and you take root. Until you move, blows do a fifth less to you, and you get back 1% of your health a second.',
    dungeon: 'gd-root', colour: '#6e5a3a', trim: '#d8a83a',
    helm: ['The first willow', 'It’s roots, grown in a ring, with gold in the grain and five live leaves on. He never asked for a crown. He only never took it off.',
      { helm: { style: 'rootcrown', color: '#6e5a3a', trim: '#d8a83a', glow: '#ffe08a' } }],
    shoulders: ['Standing orders', 'Root and hull-shell, knotted together, with a skirt of willow whips hanging off each. They get heavier the longer you stand about.',
      { shoulders: { style: 'rootknot', color: '#6e5a3a', trim: '#d8a83a' } }],
  },
  longstair: {
    id: 'longstair', name: 'The Long Stair', from: 'the Endless Tower', weight: 'medium', rarity: 'epic', floor: 20,
    where: 'Annot Crowle at the Endless Tower, for tower tokens, once you have cleared floor 20',
    one: { text: 'Rolls cost 3 less energy.', rollCost: 3 },
    two: 'Step by step: every foe you bring down puts you a step up for 12 seconds. Your blows land 3% quicker a step, up to eight steps.',
    colour: '#6a665e', trim: '#ffd890',
    helm: ['Stair-climber\'s helm', 'Grey iron with a crest that goes up in steps. Crowle says the first climber had it made after floor twenty, and wore it to floor two hundred.',
      { helm: { style: 'stepped', color: '#6a665e', trim: '#ffd890' } }],
    shoulders: ['Stair-climber\'s pauldrons', 'Plates laid like treads, each a little higher than the last. The tower\'s stone is ground into the leather and won\'t come out.',
      { shoulders: { style: 'stair', color: '#6a665e', trim: '#ffd890' } }],
  },
  whitehair: {
    id: 'whitehair', name: 'Whitehair', from: 'the Endless Tower', weight: 'light', rarity: 'legendary', floor: 40,
    where: 'Annot Crowle at the Endless Tower, for tower tokens, once you have cleared floor 40',
    one: { text: 'Maximum health +30.', vigor: 30 },
    two: 'Came down white: a blow that would fell you leaves you standing on one health instead, and nothing touches you for 3 seconds. Once every 3 minutes.',
    colour: '#e8e4dc', trim: '#7a8a98',
    helm: ['Whitehair pelt', 'The pelt of a white wolf from the tower\'s frozen hall, head and all. Crowle\'s mother\'s climber wore one. Crowle says that\'s not where his hair went white.',
      { helm: { style: 'wolfpelt', color: '#e8e4dc', trim: '#7a8a98', glow: '#c8e8ff' } }],
    shoulders: ['Whitehair mantle', 'White fur, long enough to blow about, over a grey hood that falls behind. Warm. Nobody who wears it seems to feel the cold again.',
      { shoulders: { style: 'pelt', color: '#e8e4dc', trim: '#7a8a98' } }],
  },
  champion: {
    id: 'champion', name: 'The Crowd’s Favourite', from: 'the Arena of Verrum', weight: 'heavy', rarity: 'epic',
    where: 'Corvin Daro at the Arena of Verrum, for palms, which the weekly card pays',
    one: { text: 'Critical hits +3%.', crit: 0.03 },
    two: 'The crowd’s favourite: every foe you bring down gives you back a twentieth of your health, and an elite a fifth.',
    colour: '#c8a050', trim: '#7a2a24',
    helm: ['Champion’s helm', 'Brass, with a broad brim and a grille over the face, and a crest of white horsehair from front to back. Verrum gives one to every fighter who wins a full card. Most of them sell it.',
      { helm: { style: 'barbute', color: '#c8a050', trim: '#7a2a24', plume: '#e8e0d0' } }],
    shoulders: ['Champion’s plates', 'Bands of brass laced over oxblood leather, the old legion pattern. The leather on the inside is stamped with the names of everyone who wore them before you. There is room for a few more.',
      { shoulders: { style: 'layered', color: '#c8a050', trim: '#7a2a24' } }],
  },
};

export const TROPHY_IDS = Object.keys(TROPHY_SETS) as TrophyId[];

/** Gear is horizontal (GEAR_BUDGET in items.ts): a trophy helm spends the helm budget the way any helm
 *  of its weight does (data/armour.ts HELM_TRAITS), and the shoulders carry their weight's defence like
 *  any body piece. What a trophy adds is its set, not a bigger number. */
const HELM: Record<ArmourWeight, { defense: number; vigor?: number; wind?: number; roll?: number; stats: string }> = {
  heavy: { defense: 4, stats: 'Defence 4.' },
  medium: { defense: 2, roll: 0.08, stats: 'Defence 2, rolls stay untouchable 0.08 s longer.' },
  light: { defense: 1, vigor: 20, wind: 0.1, stats: 'Defence 1, maximum health +20, energy comes back 10% faster.' },
};
const SHOULDER_DEF: Record<ArmourWeight, number> = { light: 1, medium: 2, heavy: 3 };
const WEIGHT_NAME: Record<ArmourWeight, string> = { light: 'Light', medium: 'Medium', heavy: 'Heavy' };

export const TROPHY_ITEMS: ItemDef[] = TROPHY_IDS.flatMap((id): ItemDef[] => {
  const t = TROPHY_SETS[id];
  return [
    { id: `trophy_${id}_helm`, name: t.helm[0], kind: 'armor', rarity: t.rarity, stack: false, value: 0, desc: t.helm[1], trophy: id,
      icon: { shape: 'helm', a: t.colour, b: t.trim },
      armor: { slot: 'head', defense: HELM[t.weight].defense, vigor: HELM[t.weight].vigor, wind: HELM[t.weight].wind, roll: HELM[t.weight].roll, weight: t.weight, look: t.helm[2] }, stats: `${WEIGHT_NAME[t.weight]}. ${HELM[t.weight].stats}` },
    { id: `trophy_${id}_shoulders`, name: t.shoulders[0], kind: 'armor', rarity: t.rarity, stack: false, value: 0, desc: t.shoulders[1], trophy: id,
      icon: { shape: 'chest', a: t.colour, b: t.trim },
      armor: { slot: 'shoulders', defense: SHOULDER_DEF[t.weight], weight: t.weight, look: t.shoulders[2] }, stats: `${WEIGHT_NAME[t.weight]}. Defence ${SHOULDER_DEF[t.weight]}.` },
  ];
});

/** The helm a dungeon's last boss drops on veteran, if it has one. */
export function trophyHelmOf(dungeon: string): string | null {
  const t = TROPHY_IDS.find((k) => TROPHY_SETS[k].dungeon === dungeon);
  return t ? `trophy_${t}_helm` : null;
}

/** How many pieces of each trophy set are worn (the helm and the shoulders; rolled copies count as theirs). */
export function trophiesWorn(head: ItemDef | undefined, shoulders: ItemDef | undefined): Map<TrophyId, number> {
  const n = new Map<TrophyId, number>();
  for (const d of [head, shoulders]) { const t = d?.trophy as TrophyId | undefined; if (t && TROPHY_SETS[t]) n.set(t, (n.get(t) ?? 0) + 1); }
  return n;
}

/** Prices: the shoulders at the Lamp Company (keys), both pieces at Crowle's (tower tokens). */
export const TROPHY_PRICE = { lampShoulders: 10, tower: { longstair: 50, whitehair: 90 } as Partial<Record<TrophyId, number>> };
