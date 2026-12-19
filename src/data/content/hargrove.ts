import type { DialogueTree, DNode, GameApi } from '../../game/api';
import type { NpcDef } from '../npcs';
import type { QuestDef } from '../quests';
import type { ItemDef } from '../items';
import type { Appearance } from '../../entities/humanoid';
import type { RegionContent, SetPiece } from './types';
import type { WorldThing } from '../places_regional';
import { realmNow } from '../../world/clock';
import { at, type Marks } from './kit';

// Old Man Hargrove (owner 2026-12-18: the brief is docs/briefs/old-man-hargrove.md). A secret: no board, no marks over
// heads, no map pins, no "New quest" banner (QuestDef.secret). You find him shouting at an angler on Peg's Water, and it
// goes from there. He's completely serious. Nobody else is trying to be funny.
//
//   (none)     The Unauthorized Fisherman   Hargrove at Stan Ambler on Peg's Water's north shore: help, ask, defend, agree, or walk on
//   met        (he knows you now)           talk to him again: his signs are gone
//   signs      The Property Dispute         three boundary signs, knocked down round the shore
//   signsDone                               back to his hut on the rise
//   dock       (the landing)                Dot Crabb's landing on the south shore: look it over, hand her his notice
//   tube       (the deed)                   Stan has a new float. It's brass
//   deedBack   The Ancient Deed             Hargrove reads you the deed, and gives you a hat
//   trail      The Investigation            the Millpond (the Bunces), Coldwater Tarn (Len Ablett), the Ansbury watch (Sgt Treadwell);
//                                           his sister Win at Cragsby knows what the deed really is (optional, any time)
//   final      The Final Property Dispute   the shingle south of Gullmouth's slip: he's claimed the sea
//   done                                    four ends (omh:end): accept, truth (needs Win), rain, fish; then a duck
//
// Out of order: the people on the trail answer whenever you ask after him, and count once the trail starts; Win tells
// whoever asks, deed seen or not (less, if not). After it's done, he doesn't go away (RECURRING below, and game/Hargrove.ts).

const Q = 'omhDispute';
const NAME = 'Old Man Hargrove';
const TITLE = 'Landowner';

const stage = (g: GameApi) => at(g, Q);
const past = (g: GameApi, s: string) => {
  const order = ['met', 'signs', 'signsDone', 'dock', 'tube', 'deedBack', 'trail', 'final', 'done'];
  const i = order.indexOf(stage(g) ?? '');
  return i >= order.indexOf(s);
};
const end = (g: GameApi) => g.flag('omh:end') as 'accept' | 'truth' | 'rain' | 'fish' | undefined;
const truth = (g: GameApi) => !!g.flag('omh:truth');
const trailN = (g: GameApi) => ['omh:c:bunce', 'omh:c:len', 'omh:c:ada'].filter((k) => g.flag(k)).length;
const choiceE1 = (g: GameApi) => g.flag('omh:e1') as 'intervene' | 'defend' | 'agree' | undefined;

// ---------------------------------------------------------------- Places (dry ground, checked by npm run sites)

/** Peg's Water, south of Hollindale down the Hagworm road: the north shore, where he first is. */
const STAN0: [number, number] = [438.5, 877.5];
const E1: [number, number] = [442.0, 878.0];
/** His hut, on the rise above the north shore, looking down at the lake. */
const HUT: [number, number] = [440.5, 852.5];
const HOME: [number, number] = [440.5, 855.0];
/** The three boundary signs, knocked down. */
const SIGN1: [number, number] = [446.6, 960.2]; // south-east, in the reeds
const SIGN2: [number, number] = [382.9, 939.5]; // west, by the alders
const SIGN3: [number, number] = [476.2, 900.9]; // east shore
/** Dot Crabb's landing, on the south shore. */
const LANDING: [number, number] = [430.0, 965.0];
const DOT: [number, number] = [432.5, 967.0];
/** Stan, after: the far side from Hargrove. */
const STAN1: [number, number] = [384.0, 920.5];
/** The trail. */
const BUNCE: [number, number] = [729.0, 640.0];      // the Millpond's east bank, on the Turnpike
const NETTIE: [number, number] = [727.3, 651.3];
const LEN: [number, number] = [520.0, 1443.5];       // Coldwater Tarn, north shore
const ADA: [number, number] = [828.0, 398.5];        // outside Ansbury's south gate, down the avenue
const WIN: [number, number] = [251.0, -991.3];       // Cragsby, by the Post
/** The end: the shingle south of Gullmouth's slip, the open sea in front. */
const SEA_AT: [number, number] = [1808.5, 658.5];
const BEADLE: [number, number] = [1804.5, 661.0];
const LOU: [number, number] = [1805.5, 655.0];

// ---------------------------------------------------------------- How he looks (the owner's concept sheet)

const HARGROVE: Appearance = {
  frame: 'm', skin: '#e2b898', hair: '#ece8e0', hairStyle: 0, facial: 1, brows: 1, browColor: '#f2eee6', eyes: '#4a5a6a',
  tunic: '#3a5a8a', trim: '#2e4a72', top: 3, shirt: '#8a4a2e', sleeves: '#8a4a2e', trousers: '#3a5a8a', boots: '#4a3020',
  braces: '#c8a050', hat: 'flatcap', hatColor: '#6e5236', age: 0.95, build: 1.05, height: 0.96,
};

const look = (o: Partial<Appearance>): Appearance => ({ skin: '#d8a888', hair: '#5a4030', hairStyle: 0, eyes: '#4a3a2a', tunic: '#6a5a3a', trim: '#4a3a22', trousers: '#3a3022', boots: '#2a2018', ...o });

// ---------------------------------------------------------------- What he shouts (game/Hargrove.ts floats these)

export const OMH_SIGNATURE = 'WHO TOLD YOU YOU COULD FISH HERE?! THIS IS PRIVATE PROPERTY!';

export interface OmhSpot {
  /** The encounter (its seen flag is omh:seen:<id>). */
  id: string;
  /** Hargrove's NPC there. */
  npc: string;
  /** Who he's going at, if anyone (their replies float after his). */
  partner?: string;
  /** What he shouts when you come near, in turn. */
  shouts: string[];
  replies?: string[];
  /** What he does while he waits (game/Hargrove.ts cycles them). */
  anims: string[];
  held?: string;
}

/** Every place he turns up after the story, and the two that only happen when you do something (the tree, a marker). */
export const OMH_SPOTS: OmhSpot[] = [
  { id: 'e1', npc: 'omh_e1', partner: 'omh_stan', anims: ['point', 'wave', 'stomp', 'talk'],
    shouts: [OMH_SIGNATURE, 'PUT THAT FISHING ROD DOWN!', 'YOU GOT A PERMIT? NO? THEN YOU AIN’T FISHING!', 'Eleven years! I’ve COUNTED!'],
    replies: ['It’s a lake, Mr Hargrove.', 'I’ve not caught anything. Does that help?', 'Every morning. Every single morning.', 'I’m only sitting here.'] },
  { id: 'home', npc: 'omh_home', anims: ['idle', 'point', 'talk', 'idle'],
    shouts: ['I’m watching you. I’m watching all of you.', 'Evening. Don’t fish.', 'That’s MY water you’re looking at.'] },
  { id: 'angler', npc: 'omh_r_angler', partner: 'omh_mo', anims: ['point', 'wave', 'stomp', 'talk'],
    shouts: ['PUT THAT FISHING ROD DOWN!', 'YOU GOT A PERMIT? NO? THEN YOU AIN’T FISHING!', 'I can SEE that worm. That worm is TRESPASSING.'],
    replies: ['I’m not fishing. I’m holding a stick over the water.', 'It’s a river. It’s going past. I’m only borrowing it.', 'The worm doesn’t know, Mr Hargrove.'] },
  { id: 'bones', npc: 'omh_r_bones', anims: ['point', 'talk', 'stomp', 'wave'],
    shouts: ['Forty years without a permit! FORTY YEARS!', 'Don’t you look at me like that. You haven’t got EYES.', 'I’ll wait. I’ve all day. So have you, by the look of you.'] },
  { id: 'ducks', npc: 'omh_r_ducks', anims: ['wave', 'stomp', 'point', 'wave'],
    shouts: ['THAT DUCK IS TRESPASSING TOO!', 'Shoo! SHOO! This is a PRIVATE pond!', 'Don’t you quack at me.'] },
  { id: 'sign', npc: 'omh_r_sign', anims: ['hammer', 'hammer', 'point', 'hammer'], held: 'hammer',
    shouts: ['Mind your feet. This is a boundary.', 'PRIVATE. PROPERTY. There. Now it’s official.', 'Hold this. No. Don’t. You’ll make it yours.'] },
  { id: 'river', npc: 'omh_r_river', partner: 'omh_reg', anims: ['point', 'stomp', 'wave', 'talk'],
    shouts: ['YOU THINK THIS RIVER OWNS ITSELF?!', 'I DON’T CARE WHAT THE KING SAID! THIS IS MY WATER!', 'Your cows are drinking it. DRINKING it.'],
    replies: ['They’re thirsty, Mr Hargrove. It’s what rivers are for.', 'The King never said anything. I’ve never met him.', 'One bucket each. I counted.'] },
  { id: 'puddle', npc: 'omh_r_puddle', anims: ['idle', 'point', 'stomp', 'idle'],
    shouts: ['Off. OFF. This puddle is spoken for.', 'Go round. There’s a whole road. Go round.', 'It’s small, but it’s PRIVATE.'] },
  { id: 'tree', npc: 'omh_p_tree', anims: ['point', 'wave', 'point', 'stomp'],
    shouts: ['I SAW THAT CAST.', 'Got you. GOT you. I’ve been behind that alder since Tuesday.'] },
  { id: 'marker', npc: 'omh_p_m1', anims: ['point', 'talk', 'point', 'stomp'],
    shouts: ['Reading my sign? Good. Now get off my puddle.', 'You’ve read it now. That’s trespass with your eyes.'] },
  { id: 'gull', npc: 'omh_gull', partner: 'omh_lou', anims: ['point', 'stomp', 'wave', 'point'],
    shouts: [OMH_SIGNATURE, 'THE SEA. ALL OF IT. MINE.', 'Turn that boat ROUND!'],
    replies: ['It’s the sea, Mr Hargrove.', 'My brother’s out there. He wants his tea.', 'He’s got a funnel. He shouts through a funnel.'] },
];
/** The ones counted for the Unwelcome Guest (data/feats.ts): every place he turns up, not the story's own. */
export const OMH_RECURRING = ['home', 'angler', 'bones', 'ducks', 'sign', 'river', 'puddle', 'tree', 'marker'];

/** Where he is after the story, on the realm clock: everyone online meets him at the same water, half an hour at each. */
const ROTA = ['home', 'angler', 'bones', 'ducks', 'sign', 'river', 'puddle'] as const;
const ROTA_MS = 30 * 60 * 1000;
export const omhRota = (now = realmNow()) => ROTA[Math.floor(now / ROTA_MS) % ROTA.length];
const ROTA_NAME: Record<string, string> = {
  home: 'Peg’s Water (home)', angler: 'the Rill, under the Redstone bluffs', bones: 'Coldwater Tarn, the south shore', ducks: 'the Millpond, on the Turnpike',
  sign: 'the Wend, in Hagworm Wood', river: 'the Rill ford, in the Saltwind', puddle: 'the Waystation crossroads',
};

/** Popped out (the tree, a marker): this long, then back to wherever the rota has him; and not again for an hour. */
export const OMH_POP_MS = 3 * 60 * 1000;
export const OMH_POP_COOL = 60 * 60 * 1000;
const popped = (g: GameApi, id: string) => realmNow() - Number(g.flag('omh:pop:' + id) ?? 0) < OMH_POP_MS;
const anyPop = (g: GameApi) => ['tree', 'm1', 'm2', 'm3', 'm4'].some((id) => popped(g, id));
/** The story is holding him somewhere (Peg's Water until the deed, his hut on the trail, the sea at the end). */
const held = (g: GameApi) => { const s = stage(g); return s !== undefined && s !== 'done'; };
const gullStill = (g: GameApi) => stage(g) === 'final' || (stage(g) === 'done' && !g.flag('omh:gone'));
/** He can pop out on you once you've met him, and not while the end's at the sea. */
export const omhCanPop = (g: GameApi) => !!stage(g) && !gullStill(g) && !anyPop(g);
const rotaHere = (id: string) => (g: GameApi) => stage(g) === 'done' && !gullStill(g) && !anyPop(g) && omhRota() === id;

/** The tree on the Wend he hides behind, and the four little markers by puddles nobody else would call water. */
export const OMH_TREE: [number, number] = [334.0, 520.0];
export const OMH_MARKERS: { id: string; at: [number, number]; words: string[]; text: string }[] = [
  { id: 'm1', at: [1334.2, 1124.2], words: ['PRIVATE', 'THIS MEANS', 'THE PUDDLE'], text: 'A stake no higher than your knee, by a puddle on the bank. PRIVATE. THIS MEANS THE PUDDLE. Under it, smaller: AND THE BIT OF RIVER BEHIND IT.' },
  { id: 'm2', at: [555.0, 1470.0], words: ['PROPERTY OF', 'H. HARGROVE'], text: 'A marker the size of a hand, by a dip in the turf that holds a cupful of rain. PROPERTY OF H. HARGROVE. KEEP OFF. KEEP OUT. KEEP DRY.' },
  { id: 'm3', at: [727.3, 651.3], words: ['PRIVATE', 'DEW'], text: 'A stake in the grass with a board on it. PRIVATE DEW. On the back: COLLECTED MORNINGS. TRESPASSERS WILL BE MOPPED.' },
  { id: 'm4', at: [477.0, 920.0], words: ['NO', 'PADDLING'], text: 'A marker by a hoofprint full of water. NO PADDLING. NO WADING. NO DIPPING OF TOES. THIS MEANS YOU, SHEEP.' },
];

// ---------------------------------------------------------------- Items

const items: ItemDef[] = [
  { id: 'omh_notice', name: 'Notice of Fishing Violation', kind: 'collectible', rarity: 'common', stack: false, value: 0, icon: { shape: 'letter', a: '#f0e8d8', b: '#a8201a' },
    desc: 'Red ink, capitals, OFFICIAL stamped across the top three times with what looks like half a turnip. "Your planks are TRESPASSING."', stats: 'For Dot Crabb, at the landing on Peg’s Water’s south shore.' },
  { id: 'omh_deed', name: 'A brass deed tube', kind: 'collectible', rarity: 'uncommon', stack: false, value: 0, icon: { shape: 'scroll', a: '#c8a050', b: '#6a4a22' },
    desc: 'A brass tube with a screw cap, engraved H.H. It’s been in the water. There’s weed on it, and a fishing line knotted round the middle.', stats: 'Old Man Hargrove’s. He’s been looking for it.' },
  { id: 'omh_hat', name: 'Property Owner’s Hat', kind: 'armor', rarity: 'epic', stack: false, value: 0, icon: { shape: 'helm', a: '#4a3020', b: '#c8a050' },
    armor: { slot: 'head', defense: 2, vigor: 20, look: { hat: 'tophat', hatColor: '#4a3020' } },
    desc: 'A tall brown hat with a narrow brim and a brass buckle on the band, brushed the wrong way for forty years. It smells of pipe and pond. "People answer a hat."',
    stats: 'Head. Defence 2, maximum health +20, as any hat of its kind. Old Man Hargrove’s spare. Wearing it doesn’t make anything yours.' },
  { id: 'omh_rod', name: 'The Forbidden Fishing Rod', kind: 'tool', rarity: 'epic', stack: false, value: 0, icon: { shape: 'rod', a: '#2a2420', b: '#c8201a' },
    tool: { skill: 'fishing', power: 1, level: 1, held: 'forbiddenRod' },
    desc: 'Tarred black, with red and white bands up it like a toll bar, a brass padlock hung on the reel and a paper tag: CONFISCATED, H.H. Len Ablett took it back forty years ago and has fished with it to spite him ever since.',
    stats: 'Fishing rod · fishes like a plain rod: no better, no worse · Old Man Hargrove knows it on sight' },
  { id: 'omh_permit', name: 'Hargrove’s Official Fishing Permit', kind: 'collectible', rarity: 'legendary', stack: false, value: 0, icon: { shape: 'letter', a: '#f4ecd8', b: '#3a5a8a' },
    desc: 'A page torn from a notebook. "The bearer may fish. Where, I’ll say. I say everywhere, as a rule." Signed HORACE HARGROVE, OWNER, three times, in case.',
    stats: 'Proof you came through the Great Property Dispute. It permits nothing anybody else recognises.' },
];

// ---------------------------------------------------------------- People

const npcs: NpcDef[] = [
  // Encounter 1, and his request after: the north shore, at Stan
  { id: 'omh_e1', name: NAME, title: TITLE, look: HARGROVE, barks: [OMH_SIGNATURE],
    schedule: [{ from: 0, to: 24, at: E1, face: STAN0, anim: 'point' }],
    when: (g) => !anyPop(g) && (!stage(g) || stage(g) === 'met') },
  { id: 'omh_stan', name: 'Stan Ambler', title: 'Angler', look: look({ hair: '#6a5a4a', facial: 2, tunic: '#5a6a4a', trim: '#3a4a2a', hat: 'wide', hatColor: '#6a6040', age: 0.55 }),
    schedule: [{ from: 0, to: 24, at: STAN0, face: [STAN0[0], STAN0[1] + 8], anim: 'fishWait', held: 'rod' }],
    barks: ['Morning. Don’t mind him.'], when: (g) => !stage(g) },
  { id: 'omh_stan2', name: 'Stan Ambler', title: 'Angler', look: look({ hair: '#6a5a4a', facial: 2, tunic: '#5a6a4a', trim: '#3a4a2a', hat: 'wide', hatColor: '#6a6040', age: 0.55 }),
    schedule: [{ from: 0, to: 24, at: STAN1, face: [STAN1[0] + 8, STAN1[1]], anim: 'fishWait', held: 'rod' }],
    barks: ['Far side today.'], when: (g) => !!stage(g) },
  // At home on the rise, while the story has him there
  { id: 'omh_home', name: NAME, title: TITLE, look: HARGROVE, barks: ['Evening. Don’t fish.'],
    schedule: [{ from: 0, to: 24, at: HOME, face: [HOME[0] - 6, HOME[1] + 14], anim: 'idle' }],
    when: (g) => !anyPop(g) && (['signs', 'signsDone', 'dock', 'tube', 'deedBack', 'trail'].includes(stage(g) ?? '') || rotaHere('home')(g)) },
  { id: 'omh_dot', name: 'Dot Crabb', title: 'Keeps the landing', look: look({ frame: 'f', hair: '#8a5a3a', hairStyle: 4, tunic: '#7a3a2a', trim: '#4a2a1a', apron: true, lashes: true, age: 0.45, build: 1.1 }),
    schedule: [{ from: 0, to: 24, at: DOT, face: [LANDING[0], LANDING[1] - 4], anim: 'idle' }], barks: ['Rods for hire. Two pennies.'] },
  // The trail
  { id: 'omh_joe', name: 'Joe Bunce', title: 'Smallholder', look: look({ hair: '#4a3a2a', facial: 2, tunic: '#6a6a4a', trim: '#4a4a2a', hat: 'straw', hatColor: '#c8b070', age: 0.5 }),
    schedule: [{ from: 0, to: 24, at: BUNCE, face: [BUNCE[0] - 6, BUNCE[1]], anim: 'idle' }], barks: ['We’re not fishing. We’re looking.'] },
  { id: 'omh_nettie', name: 'Nettie Bunce', title: 'Smallholder', look: look({ frame: 'f', hair: '#5a3a22', hairStyle: 1, tunic: '#5a7a4a', trim: '#3a5a2a', lashes: true, freckles: true, age: 0.15 }),
    schedule: [{ from: 0, to: 24, at: NETTIE, face: [NETTIE[0] - 6, NETTIE[1] - 4], anim: 'idle' }], barks: ['Is he behind you?'] },
  { id: 'omh_len', name: 'Len Ablett', title: 'Angler, forty-one summers', look: look({ hair: '#d8d4cc', facial: 6, tunic: '#4a5a6a', trim: '#2a3a4a', hat: 'kerchief', hatColor: '#8a2a22', age: 0.8 }),
    schedule: [{ from: 0, to: 24, at: LEN, face: [LEN[0], LEN[1] + 8], anim: 'fishWait', held: 'rod' }], barks: ['Tuesday. He’ll be here Tuesday.'] },
  { id: 'omh_ada', name: 'Sergeant Ada Treadwell', title: 'The watch, Ansbury south gate', look: look({ frame: 'f', hair: '#3a2a1e', hairStyle: 2, tunic: '#2a3a5a', trim: '#c8a050', lashes: true, helm: { style: 'kettle', color: '#8a9098' }, age: 0.5, build: 1.1 }),
    schedule: [{ from: 0, to: 24, at: ADA, face: [ADA[0] - 6, ADA[1] - 4], anim: 'idle', held: 'sword' }], barks: ['The watch doesn’t do fish.'] },
  { id: 'omh_win', name: 'Win Hargrove', title: 'Retired schoolmistress', look: look({ frame: 'f', hair: '#e8e4dc', hairStyle: 2, tunic: '#5a3a5a', trim: '#3a2a3a', glasses: '#2a2a2a', lashes: true, age: 0.95, height: 0.94 }),
    schedule: [{ from: 0, to: 24, at: WIN, face: [WIN[0], WIN[1] + 6], anim: 'idle' }], barks: ['Is he eating? Somebody should ask.'] },
  // The end, at the sea
  { id: 'omh_gull', name: NAME, title: TITLE, look: HARGROVE, barks: [OMH_SIGNATURE],
    schedule: [{ from: 0, to: 24, at: SEA_AT, face: [SEA_AT[0] + 10, SEA_AT[1]], anim: 'point' }], when: gullStill },
  { id: 'omh_beadle', name: 'Tom Beadle', title: 'Harbour clerk, Gullmouth', look: look({ hair: '#3a2a1a', tunic: '#2a2a3a', trim: '#8a7a5a', glasses: '#3a3a3a', hat: 'cap', hatColor: '#2a2a3a', age: 0.45, build: 0.92 }),
    schedule: [{ from: 0, to: 24, at: BEADLE, face: SEA_AT, anim: 'idle' }], when: gullStill, barks: ['Two boats since dawn.'] },
  { id: 'omh_lou', name: 'Lou Oddie', title: 'Fishwife, Gullmouth', look: look({ frame: 'f', hair: '#9a5a2a', hairStyle: 4, tunic: '#3a5a6a', trim: '#2a3a4a', apron: true, lashes: true, age: 0.55, build: 1.12 }),
    schedule: [{ from: 0, to: 24, at: LOU, face: SEA_AT, anim: 'idle' }], when: gullStill, barks: ['My brother’s out there.'] },
  // Where he turns up after (the rota), and who he's at
  { id: 'omh_r_angler', name: NAME, title: TITLE, look: HARGROVE, schedule: [{ from: 0, to: 24, at: [1182.3, 1245.5], face: [1184.2, 1244.2], anim: 'point' }], when: rotaHere('angler') },
  { id: 'omh_mo', name: 'Mo Spurling', title: 'Angler', look: look({ frame: 'f', hair: '#2a1a12', hairStyle: 1, tunic: '#7a5a2a', trim: '#4a3a1a', lashes: true, hat: 'wide', hatColor: '#5a4a2a', age: 0.35 }),
    schedule: [{ from: 0, to: 24, at: [1184.2, 1244.2], face: [1180, 1240], anim: 'fishWait', held: 'rod' }], barks: ['Quiet today. He’s not here.'] },
  { id: 'omh_r_bones', name: NAME, title: TITLE, look: HARGROVE, schedule: [{ from: 0, to: 24, at: [499.5, 1490.0], face: [497.4, 1492.6], anim: 'point' }], when: rotaHere('bones') },
  { id: 'omh_bones', name: 'A patient angler', title: '', look: look({ bones: true, skin: '#e8e0cc', hair: '#e8e0cc', hairStyle: 3, tunic: '#4a4a3a', trim: '#3a3a2a', hat: 'wide', hatColor: '#4a4030' }),
    schedule: [{ from: 0, to: 24, at: [497.4, 1492.6], face: [520, 1470], anim: 'sit', held: 'rod' }], barks: [] },
  { id: 'omh_r_ducks', name: NAME, title: TITLE, look: HARGROVE, schedule: [{ from: 0, to: 24, at: [717.7, 622.3], face: [706, 630], anim: 'wave' }], when: rotaHere('ducks') },
  { id: 'omh_r_sign', name: NAME, title: TITLE, look: HARGROVE, schedule: [{ from: 0, to: 24, at: [305.5, 427.7], face: [306.0, 430.0], anim: 'hammer', held: 'hammer' }], when: rotaHere('sign') },
  { id: 'omh_r_river', name: NAME, title: TITLE, look: HARGROVE, schedule: [{ from: 0, to: 24, at: [1465.8, 1005.8], face: [1464.5, 1007.7], anim: 'point' }], when: rotaHere('river') },
  { id: 'omh_reg', name: 'Reg Clegg', title: 'Drover', look: look({ hair: '#5a4a3a', facial: 7, tunic: '#5a4a2a', trim: '#3a2a1a', hat: 'wide', hatColor: '#3a2a1a', age: 0.6, build: 1.15 }),
    schedule: [{ from: 0, to: 24, at: [1464.5, 1007.7], face: [1465.8, 1005.8], anim: 'idle' }], when: rotaHere('river') },
  { id: 'omh_r_puddle', name: NAME, title: TITLE, look: HARGROVE, schedule: [{ from: 0, to: 24, at: [690.0, 558.0], face: [694, 560], anim: 'idle' }], when: rotaHere('puddle') },
  // Popped out: behind the alder on the Wend when you cast there, and by a marker you've just read
  { id: 'omh_p_tree', name: NAME, title: TITLE, look: HARGROVE, schedule: [{ from: 0, to: 24, at: OMH_TREE, face: [340, 520], anim: 'point' }], when: (g) => popped(g, 'tree') },
  ...OMH_MARKERS.map((m): NpcDef => ({ id: 'omh_p_' + m.id, name: NAME, title: TITLE, look: HARGROVE, schedule: [{ from: 0, to: 24, at: m.at, face: [m.at[0] + 3, m.at[1]], anim: 'point' }], when: (g) => popped(g, m.id) })),
];

/** Which of his NPCs is which encounter (game/Hargrove.ts). */
export const OMH_NPC_SPOT: Record<string, string> = {
  ...Object.fromEntries(OMH_SPOTS.map((s) => [s.npc, s.id])),
  ...Object.fromEntries(OMH_MARKERS.map((m) => ['omh_p_' + m.id, 'marker'])),
};

// ---------------------------------------------------------------- The quest (secret: data/quests.ts)

const quests: Record<string, QuestDef> = {
  [Q]: {
    id: Q, name: 'The Great Property Dispute', region: 'brambledeep', depth: 'storyline', secret: true,
    notes: (g, s) => {
      switch (s) {
        case 'met': return 'An old man in dungarees at Peg’s Water says the lake is his, and shouts at anyone with a rod. Horace Hargrove. He wants another word with me.';
        case 'signs': return 'Hargrove’s boundary signs are gone from round Peg’s Water: one by the south-east reeds, one west by the alders, one on the east shore.';
        case 'signsDone': return 'All three signs are back up. Hargrove will want to know, at his hut on the rise above the north shore.';
        case 'dock': return 'Hargrove wants his notice delivered to Dot Crabb, who keeps a landing on the south shore and hires out rods. He’d like her to read it.';
        case 'tube': return 'Hargrove dropped the tube his deed lives in. Dot says Stan Ambler has a new brass float. Stan fishes the west shore now.';
        case 'deedBack': return 'I have Hargrove’s deed tube. He’s at his hut.';
        case 'trail': return 'Hargrove says people are calling him unlawful: at the Millpond on the Turnpike, at Coldwater Tarn up on the moor, and at the Ansbury watch. He wants names.';
        case 'final': return 'Hargrove’s gone to Gullmouth. Something about the sea. The shingle south of the slip, by the sound of it.';
        default: return (() => {
          const e = end(g);
          if (e === 'truth') return 'His father wrote the deed for his seventh birthday. He knows now. He kept it anyway, and let the boats in.';
          if (e === 'rain') return 'The harbour gave him the rain over Gullmouth, in writing, to let the boats in. He’s noticed where rain goes.';
          if (e === 'fish') return 'Gullmouth pays him a fish every Midsummer, the second biggest. He lets the boats in. He says there’ll be a lemon.';
          return 'He gave the sea back. He kept the bit by the steps.';
        })();
      }
    },
    objectives: (g, s) => {
      const sign = (k: string) => !!g.flag('omh:sign:' + k);
      switch (s) {
        case 'met': return [{ text: 'Talk to Old Man Hargrove at Peg’s Water' }];
        case 'signs': return [{ text: 'The sign by the south-east reeds', done: sign('1') }, { text: 'The sign west, by the alders', done: sign('2') }, { text: 'The sign on the east shore', done: sign('3') }];
        case 'signsDone': return [{ text: 'Tell Hargrove, at his hut above the north shore' }];
        case 'dock': return [{ text: 'Look over Dot Crabb’s landing', done: !!g.flag('omh:cap') }, { text: 'Give Dot Crabb the notice', done: !!g.flag('omh:dot') }];
        case 'tube': return [{ text: 'Get the brass tube back from Stan Ambler, on the west shore' }];
        case 'deedBack': return [{ text: 'Take the tube to Hargrove' }];
        case 'trail': return [
          { text: 'Ask at the Millpond on the Turnpike', done: !!g.flag('omh:c:bunce') },
          { text: 'Ask at Coldwater Tarn', done: !!g.flag('omh:c:len') },
          { text: 'Ask at the watch, Ansbury south gate', done: !!g.flag('omh:c:ada') },
        ];
        case 'final': return [{ text: 'Find Hargrove at Gullmouth, on the shingle south of the slip' }];
        default: return [];
      }
    },
    advance: (g, s) => {
      if (s === 'signs' && ['1', '2', '3'].every((k) => g.flag('omh:sign:' + k))) return 'signsDone';
      if (s === 'dock' && g.flag('omh:cap') && g.flag('omh:dot')) return 'tube';
      if (s === 'trail' && trailN(g) >= 3) return 'final';
      return null;
    },
    marks: (): Marks => ({}),
    // (walked knowing Win's secret, so all four ends are reached: without it the truth end can't be, and the others still are)
    walk: { from: { flags: { 'omh:truth': 1 } }, cast: ['omh_e1', 'omh_home', 'omh_dot', 'omh_stan2', 'omh_joe', 'omh_len', 'omh_ada', 'omh_win', 'omh_gull'] },
  },
};

// ---------------------------------------------------------------- Encounter 1, and his request (omh_e1)

const n = (text: DNode['text'], rest: Partial<DNode> = {}): DNode => ({ text, ...rest });
const narr = (text: string, rest: Partial<DNode> = {}): DNode => ({ text, speaker: 'narrator', ...rest });

const e1: DialogueTree = {
  start: (g) => (stage(g) === 'met' ? 'm1' : 'a'),
  nodes: {
    a: n('And who are YOU? Another one? Where’s your rod? Show me your hands.', { options: [
      { text: 'What’s going on here?', next: 'ask' },
      { text: '(Step between them.) Easy. Nobody needs to shout.', next: 'int' },
      { text: 'He’s only fishing. Leave him be.', next: 'def' },
      { text: 'You heard the man. Pack it up, friend.', next: 'agr' },
      { text: '(Leave them to it.)' },
    ] }),
    ask: n('What’s going on is TRESPASS. This is my water. That man’s had his line in it since breakfast.', { next: 'ask2' }),
    ask2: n('Eleven years he’s been doing it. Eleven years I’ve told him. I’ve counted every one.', { options: [
      { text: '(Step between them.) Easy. Nobody needs to shout.', next: 'int' },
      { text: 'It’s a lake. He’s only fishing.', next: 'def' },
      { text: 'Your water, your rules. Pack it up, friend.', next: 'agr' },
      { text: '(Leave them to it.)' },
    ] }),
    int: n('Mind your feet. You’re standing on my shore. All of it’s my shore.', { next: 'int2' }),
    int2: n('Fine. FINE. I’ve notices to write. Don’t think I won’t write you one.', { effect: (g) => { g.setFlag('omh:e1', 'intervene'); g.setStage(Q, 'met'); }, next: 'go' }),
    def: n('Leave him be? LEAVE HIM BE? He’s had eleven years of leave.', { next: 'def2' }),
    def2: n('You wait till you see the deed. Then we’ll see who leaves who be.', { next: 'go',
      effect: (g) => { g.setFlag('omh:e1', 'defend'); g.setStage(Q, 'met'); g.deed?.({ id: 'omhE1', tr: { compassion: 2, courage: 1 }, npc: { omh_stan: 10, omh_e1: -5 } }); } }),
    agr: n('Yes. YES. Exactly that. Somebody with SENSE, at last.', { next: 'agr2' }),
    agr2: n('Eleven years, and that’s the first time anybody’s agreed with him.', { as: 'omh_stan', next: 'agr3' }),
    agr3: n('Don’t you go anywhere. I’ll want a word with you.', { next: 'go',
      effect: (g) => { g.setFlag('omh:e1', 'agree'); g.setStage(Q, 'met'); g.deed?.({ id: 'omhE1', npc: { omh_e1: 10, omh_stan: -5 } }); } }),
    go: narr('Behind him, the angler is quietly packing up his rod. He gives you a small nod on the way past, and heads round the shore.'),
    // Encounter 2 begins: he knows you
    m1: n((g) => {
      const c = choiceE1(g);
      if (c === 'agree') return 'You. The one with SENSE. I’ve been thinking about you.';
      if (c === 'defend') return 'You. The one who took that angler’s side. Don’t think I’ve forgotten.';
      return 'You. The one who stood in the middle like a fence post. Don’t think I’ve forgotten.';
    }, { next: 'm2' }),
    m2: n('Doesn’t matter. I need somebody whose legs work. Somebody’s been pulling up my signs.', { next: 'm3' }),
    m3: n('Three of them, round the shore. PRIVATE PROPERTY. NO FISHING. Clear as day. Now they’re gone.', { options: [
      { text: 'I’ll find your signs.', next: 'm4' },
      { text: 'If it’s your lake, why does it need signs?', next: 'why' },
      { text: 'Find them yourself.' },
    ] }),
    why: n('So people KNOW, that’s why! Owning a thing’s no good if nobody knows you own it.', { next: 'm3' }),
    m4: n('One in the reeds, south-east. One west, by the alders. One on the east shore. Stand them up and come to the hut.', { next: 'm5', effect: (g) => g.setStage(Q, 'signs') }),
    m5: narr('He points up the bank at a lean-to above the north shore, then turns back to the water, as if it might have moved.'),
  },
};

// ---------------------------------------------------------------- At home (omh_home): the story's middle, and after

const home: DialogueTree = {
  start: (g) => {
    const s = stage(g);
    if (s === 'signs') return 'sg';
    if (s === 'signsDone') return 'sd';
    if (s === 'dock') return 'dk';
    if (s === 'tube') return 'tb';
    if (s === 'deedBack') return 'db';
    if (s === 'trail') return 'tr';
    return 'after';
  },
  nodes: {
    sg: n('Well? Three signs. I can’t walk that far. My knees are mine too, and I’m keeping them.'),
    sd: n('All three? Standing up? Good. Now. The landing.', { next: 'sd2' }),
    sd2: n('South shore. There’s a woman with planks sticking into MY water. She hires out rods. RODS.', { next: 'sd3' }),
    sd3: n('I’ve written her a notice. Take it. Make sure she reads it. Out loud, if you can manage it.', { options: [
      { text: 'I’ll take it to her.', next: 'sd4', effect: (g) => { g.give('omh_notice', 1); g.setStage(Q, 'dock'); } },
      { text: 'Why not give it to her yourself?', next: 'sd5' },
    ] }),
    sd4: narr('He hands you a folded page. OFFICIAL is stamped across it three times, in something that might be half a turnip.'),
    sd5: n('I’ve given her ten. She says she’s saving them for kindling. She won’t take one off me.', { next: 'sd3' }),
    dk: n('Has she read it? Out loud? With FEELING?'),
    tb: n('Lost. My deed tube. I put it down for one minute by that landing and the lake had it.'),
    db: n('My tube! Don’t tell me where it’s been. I don’t want to know where it’s been.', { next: 'db2', effect: (g) => g.take('omh_deed', 1) }),
    db2: n('You’ve been running about for me. You’ve earned a look. Go on. Read it.', { next: 'd1' }),
    d1: narr('A sheet of thick paper, soft with folding. Across the top, in careful capitals: THE DEED OF ALL THE WATERS.', { next: 'd2' }),
    d2: narr('"Know all that HORACE HARGROVE owns every lake, mere, tarn, pond, pool, river, beck, ditch, well, puddle and dewdrop in the Kingdom."', { next: 'd3' }),
    d3: narr('"Bounded north by Wet, south by Wetter, east by the Sea, also his, and west by a large cow."', { next: 'd4' }),
    d4: narr('"Also the rain while it is falling. Also all fish, and any ducks he wants. Nobody to fish without his Permit."', { next: 'd5' }),
    d5: narr('Signed in a grand, looping hand: ALDRIC, KING OF THE WATERS. Beside it, a small purple thumbprint, and a seal of red wax.', { next: 'd6' }),
    d6: narr('The seal’s letters are pressed in backwards. Tilted to the light, you can make out the end of them: SERVE.', { next: 'dq' }),
    dq: n('Well?', { options: [
      { text: 'Who is Aldric, King of the Waters?', next: 'k1' },
      { text: 'Where did you get this?', next: 'w1' },
      { text: 'The seal says "serve".', next: 's1' },
      { text: 'Win says your father wrote this.', cond: truth, next: 'win1' },
      { text: 'It’s quite a deed.', next: 'job' },
    ] }),
    k1: n('The King of the Waters. Obviously. It says so.', { options: [{ text: 'There’s no King of the Waters.', next: 'k2' }, { text: 'Of course.', next: 'dq' }] }),
    k2: n('Not with THAT attitude there isn’t.', { next: 'dq' }),
    w1: n('My father’s strongbox, when he passed. Under his good razor.', { next: 'w2' }),
    w2: n('A man doesn’t keep a lie under his good razor.', { next: 'dq' }),
    s1: n('PRESERVE. As in preserve my rights. Read it properly.', { next: 'dq' }),
    win1: n('Win says a lot of things. Win said the moon was a cheese till she was twelve.', { next: 'dq' }),
    job: n((g) => trailN(g) >= 3
      ? 'Now. People are saying I’m not lawful. You’ve asked them ALREADY? Then I’m off to Gullmouth. I’ve a sea to see about.'
      : 'Now. People are saying I’m not lawful. At the Millpond on the Turnpike. Up at Coldwater Tarn. At the watch in Ansbury.', { next: 'job2' }),
    job2: n((g) => trailN(g) >= 3 ? 'Here. You’ll want this where you’re going. People answer a hat.' : 'Find out who’s saying it. Get names. And wear this. People answer a hat.', {
      effect: (g) => { if (!g.flag('omh:hat')) { g.setFlag('omh:hat', 1); g.give('omh_hat', 1); } g.setStage(Q, 'trail'); }, next: 'job3' }),
    job3: narr('He takes a tall brown hat off a nail, blows the dust off it and puts it on your head. It’s a size too big.'),
    tr: n((g) => {
      const n0 = trailN(g);
      if (n0 === 0) return 'The Millpond. The Tarn. The watch. Names. Why are you still here?';
      return 'Well? Names? No. Don’t tell me yet. Get all of them. Then tell me.';
    }),
    // After (the rota brings him home sometimes): he's fishing his own lake
    after: n((g) => {
      const e = end(g);
      if (e === 'truth') return 'Gooseberry. Every jar he made. I’ve been thinking about it.';
      if (e === 'rain') return 'Rain tomorrow, I’m told. MY rain. I’ll be letting it fall where it likes. Within reason.';
      if (e === 'fish') return 'Midsummer’s coming. The second biggest fish. On a plate. With a LEMON.';
      if (e === 'accept') return 'The bit by the steps is coming on nicely. I’ve had a little sign done.';
      return 'Evening. Don’t fish.';
    }, { options: [
      { text: 'You’re fishing.', cond: (g) => stage(g) === 'done', next: 'own' },
      { text: 'Evening, Mr Hargrove.' },
    ] }),
    own: n('It’s MY water. I can fish it if I like. I’ve given myself a permit.'),
  },
};

// ---------------------------------------------------------------- Peg's Water: Stan, Dot, the landing

const stan: DialogueTree = {
  start: () => 'a',
  nodes: {
    a: n('Morning. Don’t mind him. I’ve fished here eleven years. He’s shouted at me for ten of them.', { options: [
      { text: 'What happened the first year?', next: 'b' },
      { text: 'Good luck.' },
    ] }),
    b: n('He had a cold. Lovely, that summer was.'),
  },
};

const stan2: DialogueTree = {
  start: (g) => (stage(g) === 'tube' ? 't1' : past(g, 'deedBack') ? 'after' : 'a'),
  nodes: {
    a: n('He started on the north side, so I’ve moved to the west. Next year I’ll move again. It’s a big lake.'),
    t1: n('Afternoon. Don’t mind me. Best float I ever had.', { next: 't2' }),
    t2: narr('His line runs out to a brass tube bobbing upright in the water, capped at one end, weed on its shoulders.', { options: [
      { text: 'That tube is Hargrove’s deed.', next: 't3' },
      { text: 'Where did you find it?', next: 't5' },
    ] }),
    t3: n('Is it.', { next: 't4' }),
    t4: n('I’ve had four perch off it this week. Rides high. Never sinks. You wouldn’t think paper floated.', { options: [
      { text: 'Bring it in, Stan.', next: 't6' },
      { text: 'He’ll find out. He finds everything out.', next: 't6' },
    ] }),
    t5: n('Floating by the landing on Tuesday. I thought it was a sign. Good thing for a float, a sign.', { next: 't2' }),
    t6: narr('He sighs and reels in. The tube comes up out of the water dripping, and he unknots his line from round its middle.', { next: 't7', effect: (g) => { if (!g.has('omh_deed')) g.give('omh_deed', 1); g.setStage(Q, 'deedBack'); } }),
    t7: n('Don’t tell him it’s been in the water. Mind, it’s a deed to water. It’s never been dry, has it?'),
    after: n((g) => (end(g) ? 'He came past this morning and only shouted twice. I think he’s mellowing. Or his voice is going.' : 'He’s quieter since you gave him that tube. Quieter for him.')),
  },
};

const dot: DialogueTree = {
  start: (g) => (stage(g) === 'dock' && !g.flag('omh:dot') ? 'k1' : stage(g) === 'dock' ? 'k9' : 'a'),
  nodes: {
    a: n((g) => (past(g, 'tube') ? 'Did he get his tube back? Good. He’s been under my planks with a stick all week.' : 'Rods for hire, two pennies. Bait’s a penny. The shouting’s free.'), { options: [
      { text: 'Who does the shouting?', next: 'b', cond: (g) => !stage(g) },
      { text: 'Thanks.' },
    ] }),
    b: n('Old Hargrove. Says it’s his lake. It’s common water. It’s been on the county map since before he was born.'),
    k1: n('Let me guess. You’ve a piece of paper for me.', { options: [
      { text: 'A Notice of Fishing Violation, from Mr Hargrove.', next: 'k2', cond: (g) => g.has('omh_notice') },
      { text: 'He says this lake is his.', next: 'k6' },
    ] }),
    k2: narr('She takes it, unfolds it, and reads it out in a perfectly flat voice.', { next: 'k3', effect: (g) => g.take('omh_notice', 1) }),
    k3: n('"You are hereby notified that your planks are TRESPASSING." He’s underlined planks three times.', { next: 'k4' }),
    k4: n('That’s eleven. It goes on the post with the others. I’ll have enough for a fire by Midwinter.', { next: 'k5' }),
    k5: n('Tell him I read it out loud. With feeling. He’ll like that.', { next: 'k6' }),
    k6: n('It’s common water. Ask the reeve. He says he’s got a deed. Never shown it anybody. Lost it last week, I hear.', { next: 'k7' }),
    k7: n('He’s been all round the shore looking. Under my planks with a stick. Stan Ambler’s had a new float since. Brass.', {
      effect: (g) => { if (!g.has('omh_notice')) g.setFlag('omh:dot', 1); }, next: 'k8' }),
    k8: n((g) => (g.flag('omh:dot') ? 'Rides high, he says. West shore, if you want him.' : 'Rides high, he says. Now, have you got that paper for me or not?'), {
      options: [{ text: 'Here’s the notice.', cond: (g) => g.has('omh_notice'), next: 'k2' }, { text: 'Thanks, Dot.' }] }),
    k9: n('Stan. West shore. Brass float. Go on.'),
  },
};

// ---------------------------------------------------------------- The trail

const ask = 'An old man called Hargrove says people are calling him unlawful.';

const joe: DialogueTree = {
  start: () => 'a',
  nodes: {
    a: n('We’re not fishing. We’re looking at the water. For pleasure. Aren’t we, Nettie.', { options: [
      { text: ask, next: 'b' },
      { text: 'Why would you need to say that?', next: 'b' },
      { text: 'Enjoy the water.' },
    ] }),
    b: n('Is he with you? Is he behind you? Look behind you.', { next: 'c' }),
    c: n('He came up out of the bulrushes last spring. Nettie dropped her rod in. We heard the splash from the house.', { next: 'c2' }),
    c2: n('He asked the rod for its permit. Then he asked Nettie.', { as: 'omh_nettie', next: 'd' }),
    d: n('We fish at dusk now. We’ve painted the rods green. His eyes aren’t what they were.', { next: 'e' }),
    e: n('We don’t say anything about him. We whisper. That’s different.', { effect: (g) => g.setFlag('omh:c:bunce', 1), options: [
      { text: 'Anything else?', cond: (g) => stage(g) === 'trail' && trailN(g) >= 3, next: 'gull' },
      { text: 'Your secret’s safe.' },
    ] }),
    gull: n('He went past on the Turnpike this morning with a funnel under his arm. Heading for Gullmouth. Said something about the sea.'),
  },
};

const nettie: DialogueTree = {
  start: () => 'a',
  nodes: { a: n('If he comes, I’m not here. Dad’s not here either. We’re both at Gran’s.') },
};

const len: DialogueTree = {
  start: (g) => (g.flag('omh:c:len') ? 'z' : 'a'),
  nodes: {
    a: n('Forty-one summers I’ve fished this tarn. Forty-one summers he’s told me not to. It’s a good arrangement.', { options: [
      { text: ask, next: 'b' },
      { text: 'Who tells you not to?', next: 'b' },
      { text: 'Tight lines.' },
    ] }),
    b: n('Hargrove? Saying things? I’ve said things to his face every summer since I was twenty. He says them back. Louder.', { next: 'c' }),
    c: n('First summer, he took my rod off me. Second summer, I took it back off his wall. Fished with it since, to spite him.', { next: 'd' }),
    d: n('Tell him Len Ablett says it. Tell him I’ll be here Tuesday. He knows.', { next: 'e' }),
    e: n('Here. Take the rod. I’ve a newer one. Fish with it somewhere he can see. He’ll know it.', {
      effect: (g) => { g.setFlag('omh:c:len', 1); if (!g.flag('omh:rod')) { g.setFlag('omh:rod', 1); g.give('omh_rod', 1); } }, next: 'f' }),
    f: narr('He hands you a black rod banded red and white like a toll bar, with a little brass padlock hung on the reel.', { next: 'g' }),
    g: n('His sister writes to me every year, asking if he’s well. Win. Lives up at Cragsby, on the cliffs.', { next: 'h' }),
    h: n('She knows something about that deed of his. Never says what. Might say it to you.', { effect: (g) => g.setFlag('omh:heardWin', 1), options: [
      { text: 'Anything else?', cond: (g) => stage(g) === 'trail' && trailN(g) >= 3, next: 'gull' },
      { text: 'Thanks, Len.' },
    ] }),
    gull: n('He went by on the moor road yesterday, heading east. Said he was going to have a look at the sea. That’s how it starts.'),
    z: n((g) => (end(g) ? 'He came by Tuesday. Shouted at me for an hour. Best Tuesday in years.' : 'Tuesday. He’ll be here Tuesday. Bring a stool.')),
  },
};

const ada: DialogueTree = {
  start: (g) => (g.flag('omh:c:ada') ? 'z' : 'a'),
  nodes: {
    a: n('South gate. Keep moving, and keep your blade in its sheath.', { options: [
      { text: ask, next: 'b' },
      { text: 'What’s the notice on the board?', next: 'nw' },
      { text: 'Good day, Sergeant.' },
    ] }),
    nw: n('That? The lads drew it. I haven’t taken it down. I should. I won’t.', { next: 'a' }),
    b: n((g) => (g.flag('omh:hat') ? 'Hargrove. Course it is. You’re wearing his hat.' : 'Hargrove. Course it is.'), { next: 'c' }),
    c: n('He’s lodged forty-one complaints with the watch this year. One of them’s about a cloud.', { next: 'd' }),
    d: n('He wants every angler from here to the sea taken up. I’ve told him the watch doesn’t do fish.', { next: 'e' }),
    e: n('Unlawful? I’ve said so. In writing. Every time. It doesn’t take.', { next: 'f' }),
    f: n('Tell him the watch says what it always says. It’s common water, and he’s a nuisance. Politely.', { next: 'g', effect: (g) => g.setFlag('omh:c:ada', 1) }),
    g: n('There’s a woman in Cragsby writes to the watch every winter, asking has he been eating. Same name. Sister, I’d guess.', { effect: (g) => g.setFlag('omh:heardWin', 1), options: [
      { text: 'Anything else?', cond: (g) => stage(g) === 'trail' && trailN(g) >= 3, next: 'gull' },
      { text: 'Thank you, Sergeant.' },
    ] }),
    gull: n('The Gullmouth watch sent word an hour ago. An old man on their shingle, shouting at boats. They want to know if he’s ours.'),
    z: n((g) => (end(g) ? 'Not one complaint from him this month. I’m worried. Is he well?' : 'Complaint forty-two came in this morning. It’s about you. You’re "asking questions in a hat".')),
  },
};

// Win: the one who knows. Whatever you've seen, she's kind about it.
const win: DialogueTree = {
  start: (g) => (end(g) ? 'z' : g.flag('omh:truth') ? 'y' : !stage(g) ? 'n0' : 'p0'),
  nodes: {
    n0: n('You’ve a look about you. As if somebody’s shouted at you by some water.', { options: [
      { text: 'Somebody has. An old man called Hargrove.', next: 'p1', cond: (g) => !!g.flag('omh:c:bunce') || !!g.flag('omh:c:len') || !!g.flag('omh:c:ada') },
      { text: 'Nobody’s shouted at me.', next: 'n1' },
    ] }),
    n1: n('Then if one does, an old man in dungarees, tell him Win says to eat something.'),
    p0: n('You’ve met my brother. I can always tell. People come up the cliff path looking shouted at.', { next: 'p1' }),
    p1: n((g) => (past(g, 'deedBack') ? 'You’ve seen the deed, then. The purple thumb’s mine. Blackberry. I was nine.' : 'He keeps a paper. A deed, he calls it. Ask him to show you. Then come back, and I’ll tell you about it.'), { next: 'p2' }),
    p2: n((g) => (past(g, 'deedBack') ? 'Horace was turning seven. All he wanted was the pond behind our house. Father said he’d do better than a pond.' : 'If he won’t show you, he’s not ready. He usually isn’t.'), {
      options: [{ text: 'Go on.', cond: (g) => past(g, 'deedBack'), next: 'a' }, { text: 'I’ll come back.', cond: (g) => !past(g, 'deedBack') }] }),
    a: n('He sat up all night with my paints. The King of the Waters was a story he told us at bedtime.', { next: 'b' }),
    b: n('The seal’s the lid off Mother’s gooseberry jar, pressed in wax. That’s why the letters are backwards.', { next: 'c' }),
    c: n('Horace found it again when Father died. He’s believed it ever since. Seventy-four years.', { next: 'd', effect: (g) => g.setFlag('omh:truth', 1) }),
    d: n('I never told him. You don’t take a thing like that off a man. You might. I’ll leave it with you.', { options: [
      { text: 'Why tell me?', next: 'e' },
      { text: 'I’ll tell him.', next: 'f', effect: (g) => g.setFlag('omh:winAsk', 'tell') },
      { text: 'I’ll keep it to myself.', next: 'f', effect: (g) => g.setFlag('omh:winAsk', 'keep') },
    ] }),
    e: n('Because you’re wearing his hat. He gave you it. He’s never given anybody anything.', { next: 'd' }),
    f: n('Whatever you do, see he eats something.'),
    y: n('Have you seen him? Is he eating?'),
    z: n((g) => {
      const e = end(g);
      if (e === 'truth') return 'He wrote to me. First letter in nine years. Two lines. "Gooseberry. You might have said."';
      if (e === 'rain') return 'He wrote to say he owns the weather now. I’ve told him to take a coat.';
      if (e === 'fish') return 'He sent me a fish. By the post. In summer. I knew it was from him before I opened it.';
      return 'He says he’s given the sea back. Generous of him. The sea hasn’t written.';
    }),
  },
};

// ---------------------------------------------------------------- Encounter 5: the sea

const permit = (g: GameApi, e: 'accept' | 'truth' | 'rain' | 'fish') => {
  if (!g.flag('omh:end')) g.setFlag('omh:end', e);
  if (!g.flag('omh:permit')) { g.setFlag('omh:permit', 1); g.give('omh_permit', 1); }
};

const gull: DialogueTree = {
  start: (g) => (stage(g) === 'done' ? 'z' : 'a'),
  nodes: {
    a: n('Don’t stand there. You’re on my beach. Well? Did you get names?', { options: [
      { text: 'Len Ablett says it. Every summer.', next: 'len' },
      { text: 'Nobody’s saying it. They’re frightened of you.', next: 'fr' },
    ] }),
    len: n('LEN. Course it’s Len. Forty-one years. Never mind Len. Look what I’ve found.', { next: 's1' }),
    fr: n('Good. Wait. Frightened? Of ME? I’m eighty-one.', { next: 's1' }),
    s1: n('THE SEA. Nobody’s claimed it. I checked. It’s on my deed, east side, plain as day.', { next: 's2' }),
    s2: n('Forty boats out there. Fishing. In my sea. Without PERMITS.', { next: 's3' }),
    s3: n('Two turned back since dawn. He shouts at them through a funnel.', { as: 'omh_beadle', next: 's4' }),
    s4: n('It’s a speaking trumpet.', { next: 'ch' }),
    ch: narr('The clerk looks at you. The fishwife looks at you. Out on the water, a boat is waiting with its sail half down.', { options: [
      { text: 'The sea can’t belong to anybody, Mr Hargrove.', next: 'ac1' },
      { text: 'Win told me about your seventh birthday.', cond: truth, next: 'tr1' },
      { text: 'He has a deed, Mr Beadle. Can’t the harbour give him something?', next: 'rn1' },
      { text: 'What if the harbour paid you a fish a year?', next: 'fs1' },
      { text: 'I’ll leave you to it.' },
    ] }),
    // Hargrove accepts that not every water is his
    ac1: n('Says who?', { options: [{ text: 'Look at it. Where does it stop?', next: 'ac2' }, { text: 'Never mind.', next: 'ch' }] }),
    ac2: narr('He looks. The sea goes out to the edge of the sky, and some way past it.', { next: 'ac3' }),
    ac3: n('It IS very big.', { options: [{ text: 'It would take a man his whole life to keep it.', next: 'ac4' }] }),
    ac4: n('I’m eighty-one.', { next: 'ac5' }),
    ac5: n('Fine. FINE. The boats can come in. I’m keeping the bit by the steps.', { next: 'pm',
      effect: (g) => { permit(g, 'accept'); g.deed?.({ id: 'omhEnd', tr: { courage: 1 }, note: 'Talked Old Man Hargrove out of owning the sea.' }); } }),
    // The deed was a birthday present (Win)
    tr1: n('Did she.', { options: [{ text: 'Your father wrote it. The seal’s the lid of a gooseberry jar.', next: 'tr2' }] }),
    tr2: narr('He takes the deed out of his bib pocket and holds the seal up to the light for a long time.', { next: 'tr3' }),
    tr3: n('Gooseberry.', { next: 'tr4' }),
    tr4: n('He made the best gooseberry jam in the county. Couldn’t spell Wetter. Look. Three T’s, one crossed out.', { next: 'tr5' }),
    tr5: n('So it’s not a deed. It’s a birthday present.', { next: 'tr6' }),
    tr6: n('I’ll keep it all the same. Tell your Mr Beadle his boats can come in.', { next: 'pm',
      effect: (g) => { permit(g, 'truth'); g.deed?.({ id: 'omhEnd', tr: { honesty: 3, compassion: 2 }, npc: { omh_win: 20 }, note: 'Told Old Man Hargrove what his deed really was.', major: true }); } }),
    // Another document entirely
    rn1: n('Give him. Right. Right. Give me a minute.', { as: 'omh_beadle', next: 'rn2' }),
    rn2: narr('The clerk scribbles on the back of a tide table, stamps it twice, and holds it out at arm’s length.', { next: 'rn3' }),
    rn3: n('Mr Hargrove. The harbour grants you the rain over Gullmouth. All of it. For ever. If the boats come in.', { as: 'omh_beadle', next: 'rn4' }),
    rn4: n('The RAIN?', { next: 'rn5' }),
    rn5: n('DONE.', { next: 'rn6' }),
    rn6: narr('He reads it twice, folds it into his bib pocket with the deed, and looks up at the sky. Then down at the sea.', { next: 'rn7' }),
    rn7: n('Rain falls in the sea.', { next: 'rn8' }),
    rn8: n('Don’t.', { as: 'omh_beadle', next: 'pm', effect: (g) => permit(g, 'rain') }),
    // A compromise
    fs1: n('One fish? From every boat?', { as: 'omh_lou', options: [{ text: 'From the harbour. One a year.', next: 'fs2' }] }),
    fs2: n('The biggest.', { next: 'fs3' }),
    fs3: n('The second biggest.', { as: 'omh_lou', next: 'fs4' }),
    fs4: n('Done. Every Midsummer. On a plate. With a lemon.', { next: 'fs5' }),
    fs5: n('We’ll see about the lemon.', { as: 'omh_lou', next: 'pm',
      effect: (g) => { permit(g, 'fish'); g.deed?.({ id: 'omhEnd', tr: { generosity: 1 }, note: 'Settled the sea for a fish a year.' }); } }),
    // Whichever way: the permit
    pm: n('Here. You’ve been useful. Don’t let it go to your head.', { next: 'pm2' }),
    pm2: narr('He writes on a page torn from his notebook, signs it three times, blows on it, and hands it over.', { next: 'pm3' }),
    pm3: n('My Official Fishing Permit. Good anywhere I say. As a rule, I say everywhere.', { effect: (g) => g.setStage(Q, 'done') }),
    z: n((g) => (end(g) === 'rain' ? 'Lovely drop of rain coming. Mine.' : 'Off you go. Mind the duck.')),
  },
};

// ---------------------------------------------------------------- The rota's conversations: never the same twice running

const turn = (key: string, lines: string[]) => (g: GameApi) => {
  const i = Number(g.flag('omh:t:' + key) ?? 0);
  return lines[i % lines.length];
};
const counted = (key: string) => (g: GameApi) => { g.setFlag('omh:t:' + key, Number(g.flag('omh:t:' + key) ?? 0) + 1); g.setFlag('omh:seen:' + key, 1); };
const rotaTalk = (key: string, lines: string[], ask2?: { q: string; a: string }): DialogueTree => ({
  start: () => 'a',
  nodes: {
    a: n(turn(key, lines), { effect: counted(key), options: [
      ...(ask2 ? [{ text: ask2.q, next: 'b' }] : []),
      { text: 'Good day, Mr Hargrove.' },
    ] }),
    ...(ask2 ? { b: n(ask2.a) } : {}),
  },
});

const rotaTrees: Record<string, DialogueTree> = {
  omh_r_angler: rotaTalk('angler', [
    'This one says the river’s moving, so it can’t be owned. Tell her. Go on.',
    'She’s using a WORM. In my river. A worm from MY bank.',
  ], { q: 'Rivers do move, Mr Hargrove.', a: 'So does my cart. And that’s mine.' }),
  omh_r_bones: rotaTalk('bones', [
    'He won’t answer. He’s been like this since I got here. Stubborn.',
    'I’m not leaving till he shows me a permit. I’ll stand here all summer.',
  ], { q: 'He’s a skeleton, Mr Hargrove.', a: 'That’s no excuse.' }),
  omh_r_ducks: rotaTalk('ducks', [
    'They come every morning. Bold as brass. Not one of them’s paid.',
    'That one. The one with the green head. He’s the ringleader.',
  ], { q: 'They’re ducks.', a: 'Ducks can read. They choose not to.' }),
  omh_r_sign: rotaTalk('sign', [
    'Seventh sign this week. Somebody keeps putting them in the river.',
    'Hold the post. No. Don’t touch it. You’ll make it yours.',
  ], { q: 'Who keeps putting them in the river?', a: 'The RIVER.' }),
  omh_r_river: rotaTalk('river', [
    'This man’s cows have drunk half my river.',
    'I’ve told him. Cows are welcome to look.',
  ], { q: 'How much did they drink?', a: 'A bucket each, he says. MY bucket.' }),
  omh_r_puddle: rotaTalk('puddle', [
    'Don’t look at me like that. Every lake starts somewhere.',
    'Coaches go round it now. I’ve had a word with the drivers.',
  ], { q: 'It’s a puddle.', a: 'It’s a lake that hasn’t had its chance.' }),
  omh_p_tree: rotaTalk('tree', [
    'I’ve been behind that alder since Tuesday. Don’t tell anybody. It’s a good tree.',
    'You didn’t see me. Nobody sees me. I’m very good at trees.',
  ]),
  ...Object.fromEntries(OMH_MARKERS.map((m) => ['omh_p_' + m.id, rotaTalk('marker', [
    'You read it. All the way to the end. Most people stop at PRIVATE.',
    'That sign took me an afternoon. The puddle took longer to find.',
  ])])),
};

const mo: DialogueTree = { start: () => 'a', nodes: { a: n((g) => (omhRota() === 'angler' && stage(g) === 'done' ? 'Every Thursday. Sometimes Monday. Today, apparently.' : 'Quiet today. You can tell he’s not here, because I’ve caught something.')) } };
const beadle: DialogueTree = { start: () => 'a', nodes: { a: n((g) => (stage(g) === 'final' ? 'Talk to HIM. Please. I’ve forty boats and a tide.' : 'The boats are in. I’m writing down the duck.')) } };
const lou: DialogueTree = { start: () => 'a', nodes: { a: n((g) => (stage(g) === 'final' ? 'My brother’s been sat out there since six. He’ll have eaten the bait by now.' : 'The boats are coming in. That’s all I wanted.')) } };
const reg: DialogueTree = { start: () => 'a', nodes: { a: n('They’re thirsty, that’s all. It’s what rivers are for. I’ve said so. He says I’m wrong about rivers.') } };
const bones: DialogueTree = { start: () => 'a', nodes: { a: narr('He doesn’t answer. His line is still out. Whatever he was waiting for, he has been very patient about it.') } };

// ---------------------------------------------------------------- Readables, things and set pieces

const signRead = (k: string, title: string, body: string) => ({ title, body, effect: (g: GameApi) => g.setFlag('omh:sign:' + k, 1) });

const readables = {
  omhSign1: signRead('1', 'A sign in the reeds', 'PRIVATE PROPERTY. NO FISHING. Face down in the reeds, the post snapped clean. In the mud beside it, the dent of somebody large sitting down, and a ring where a bait tin stood.\n\nYou stand it back up in the soft ground.'),
  omhSign2: signRead('2', 'A sign by the alders', 'PRIVATE PROPERTY. NO FISHING. Pulled up and laid across two stones, with the black ring of a cooking pot burnt into the middle of it.\n\nYou brush it off and stand it back up.'),
  omhSign3: signRead('3', 'A sign on the east shore', 'PRIVATE PROPERTY. NO FISHING. Flat in the shallows. A heron is standing on it, on one leg, looking at you as if it has a permit.\n\nThe heron leaves. You stand the sign back up.'),
  omhLanding: { title: 'Dot Crabb’s landing', body: 'Planks on posts, a few strides out into Peg’s Water. A board at the shore end: PUBLIC LANDING. RODS FOR HIRE, 2d.\n\nNailed up and down the posts, ten notices in red ink, each stamped OFFICIAL three times. The oldest has gone soft and green.\n\nCaught in the mooring rope at the far end is a brass screw cap, scratched H.H.',
    // (only on the errand: read any other time, it changes nothing, so it doesn't branch every other quest's walk)
    effect: (g: GameApi) => { if (stage(g) === 'dock') g.setFlag('omh:cap', 1); } },
  omhMaps: { title: 'Maps, on the hut’s wall', body: (g: GameApi) => {
    const today = stage(g) === 'final' ? 'THE SEA, ringed three times, with ALL OF IT written beside it.' : stage(g) === 'done' ? `${ROTA_NAME[omhRota()]}, with a pin in it and TODAY written beside the pin.` : 'Peg’s Water, ringed so hard the pencil has gone through the paper.';
    return 'Every lake, pond, river and ditch in the Counties, copied out by hand. Each one is ringed in red pencil and marked MINE.\n\nSome are marked MINE (DISPUTED). One, a puddle near the Waystation, is marked MINE (SMALL).\n\nRinged hardest: ' + today;
  } },
  omhDeeds: { title: 'A chest of papers', body: 'Deeds. Dozens. A deed to the Wend, written on the back of a pie-shop bill. A deed to the dew on the Bunces’ lawn, "collected mornings". A deed to "the wet bit under the Ansbury pump".\n\nAll signed by Horace Hargrove, as owner, and witnessed by Horace Hargrove.\n\nAt the bottom, under a good razor, is an empty space the shape of a brass tube.' },
  omhRodNails: { title: 'Two nails', body: 'Two nails in the hut’s back wall, a long way apart. Between them, the wood is paler, in the shape of a fishing rod. Underneath, in pencil: CONFISCATED (LEN). And under that, in someone else’s hand: NOT ANY MORE.' },
  omhNotWanted: { title: 'The watch’s board', body: 'Among the notices for lost dogs and the price of lamp oil, a drawing of an old man in a flat cap with his mouth open very wide.\n\nNOT WANTED.\nIf seen near water, do not fish. Do not argue. Do not ask about the deed.\nOn no account agree with him.\n— The Watch, Ansbury' },
  omhLenSign: { title: 'A weathered sign', body: 'PRIVATE PROPERTY. NO FISHING. Grey with years, the paint nearly gone. Underneath, in a newer hand and brighter paint: LEN’S BIT.' },
  omhSeaSign: { title: 'A sign on the shingle', body: (g: GameApi) => {
    const e = end(g);
    if (e === 'accept') return 'PRIVATE PROPERTY. THE BIT BY THE STEPS. The words THE SEA (ALL OF IT) have been painted out underneath, not very well.';
    if (e === 'rain') return 'PRIVATE PROPERTY. THE RAIN (OVERHEAD). BY GRANT OF THE HARBOUR. Somebody has drawn a little cloud on it.';
    if (e === 'fish') return 'ONE FISH A YEAR, MIDSUMMER. THE SECOND BIGGEST. ON A PLATE. Under it, smaller, in a fishwife’s hand: NO LEMON.';
    return 'PRIVATE PROPERTY. THE SEA (ALL OF IT). NO FISHING, BOATING, PADDLING OR LOOKING. By order of H. HARGROVE, OWNER.';
  } },
  ...Object.fromEntries(OMH_MARKERS.map((m) => ['omhMk' + m.id, { title: 'A little sign', body: m.text, effect: (g: GameApi) => {
    // He's never far from his signs: the first time you read one in an hour, he's there behind you (game/Hargrove.ts shouts)
    if (omhCanPop(g) && realmNow() - Number(g.flag('omh:popAt') ?? 0) > OMH_POP_COOL) { g.setFlag('omh:pop:' + m.id, realmNow()); g.setFlag('omh:popAt', realmNow()); }
  } }])),
};

const things: WorldThing[] = [
  { id: 'omhSign1', x: SIGN1[0], z: SIGN1[1], label: 'A sign in the reeds', radius: 2.2, read: 'omhSign1', look: 'none', when: (g) => stage(g) === 'signs' && !g.flag('omh:sign:1') },
  { id: 'omhSign2', x: SIGN2[0], z: SIGN2[1], label: 'A sign by the alders', radius: 2.2, read: 'omhSign2', look: 'none', when: (g) => stage(g) === 'signs' && !g.flag('omh:sign:2') },
  { id: 'omhSign3', x: SIGN3[0], z: SIGN3[1], label: 'A sign on the east shore', radius: 2.2, read: 'omhSign3', look: 'none', when: (g) => stage(g) === 'signs' && !g.flag('omh:sign:3') },
  { id: 'omhLanding', x: LANDING[0] + 1.5, z: LANDING[1] + 0.5, label: 'Look over the landing', radius: 2.4, read: 'omhLanding', look: 'none' },
  { id: 'omhMaps', x: HUT[0], z: HUT[1] + 0.8, label: 'Look at the maps', radius: 2.2, read: 'omhMaps', look: 'none' },
  { id: 'omhDeeds', x: HUT[0] + 1.6, z: HUT[1] + 0.6, label: 'Look in the chest', radius: 1.8, read: 'omhDeeds', look: 'none' },
  { id: 'omhRodNails', x: HUT[0] - 1.4, z: HUT[1] + 0.6, label: 'Look at the back wall', radius: 1.8, read: 'omhRodNails', look: 'none', when: (g) => !!g.flag('omh:rod') },
  { id: 'omhNotWanted', x: ADA[0] + 2, z: ADA[1] + 2, label: 'Read the watch’s board', radius: 2.0, read: 'omhNotWanted', look: 'none' },
  { id: 'omhLenSign', x: LEN[0] - 3, z: LEN[1] - 1, label: 'Read the sign', radius: 2.0, read: 'omhLenSign', look: 'none' },
  { id: 'omhSeaSign', x: SEA_AT[0] + 2, z: SEA_AT[1] - 1.5, label: 'Read the sign', radius: 2.0, read: 'omhSeaSign', look: 'none', when: (g) => stage(g) === 'final' || (stage(g) === 'done' && end(g) !== 'truth') },
  ...OMH_MARKERS.map((m): WorldThing => ({ id: 'omhMk' + m.id, x: m.at[0] + 1.2, z: m.at[1], label: 'A little sign', radius: 1.6, read: 'omhMk' + m.id, look: 'none' })),
];

const NO_FISH = ['PRIVATE PROPERTY', 'NO FISHING'];
const always = () => true;
const pieces: SetPiece[] = [
  // His hut, the signs round Peg's Water (lying down while you look for them), Dot's landing
  { id: 'omhHut', kind: 'hut', x: HUT[0], z: HUT[1], ry: 0, when: always },
  { id: 'omhS1down', kind: 'sign', words: NO_FISH, fallen: true, x: SIGN1[0], z: SIGN1[1], ry: 0.6, when: (g) => stage(g) === 'signs' && !g.flag('omh:sign:1') },
  { id: 'omhS2down', kind: 'sign', words: NO_FISH, fallen: true, x: SIGN2[0], z: SIGN2[1], ry: 2.1, when: (g) => stage(g) === 'signs' && !g.flag('omh:sign:2') },
  { id: 'omhS3down', kind: 'sign', words: NO_FISH, fallen: true, x: SIGN3[0], z: SIGN3[1], ry: -1.2, when: (g) => stage(g) === 'signs' && !g.flag('omh:sign:3') },
  { id: 'omhS1', kind: 'sign', words: NO_FISH, fish: true, x: SIGN1[0], z: SIGN1[1], ry: Math.PI + 0.6, when: (g) => past(g, 'signsDone') || !!g.flag('omh:sign:1') },
  { id: 'omhS2', kind: 'sign', words: NO_FISH, fish: true, x: SIGN2[0], z: SIGN2[1], ry: -Math.PI / 2, when: (g) => past(g, 'signsDone') || !!g.flag('omh:sign:2') },
  { id: 'omhS3', kind: 'sign', words: NO_FISH, fish: true, x: SIGN3[0], z: SIGN3[1], ry: Math.PI / 2, when: (g) => past(g, 'signsDone') || !!g.flag('omh:sign:3') },
  { id: 'omhLanding', kind: 'jetty', x: LANDING[0], z: LANDING[1], ry: Math.PI, when: always },
  // Out in the world
  { id: 'omhLenSign', kind: 'sign', words: [...NO_FISH, 'LEN’S BIT'], x: LEN[0] - 3, z: LEN[1] - 1.5, ry: Math.PI, tint: '#8a8478', when: always },
  { id: 'omhMillSign', kind: 'sign', words: [...NO_FISH, 'THIS MEANS', 'THE MILL'], fish: true, x: 724.9, z: 629.7, ry: -Math.PI / 2, when: always },
  { id: 'omhWendSign', kind: 'sign', words: NO_FISH, fish: true, x: 306.0, z: 430.0, ry: -Math.PI / 2, when: always },
  { id: 'omhPuddle', kind: 'puddle', x: 692.0, z: 559.0, when: always },
  { id: 'omhPuddleSign', kind: 'sign', words: ['PRIVATE', 'PUDDLE'], small: true, x: 693.4, z: 558.0, ry: 0, when: always },
  ...[[708, 628], [712, 633], [705, 634]].map(([x, z], i): SetPiece => ({ id: 'omhDuck' + i, kind: 'duck', x, z, y: 15.92, ry: i * 2.1, when: always })),
  ...OMH_MARKERS.flatMap((m): SetPiece[] => [
    { id: 'omhMk' + m.id, kind: 'sign', words: m.words, small: true, x: m.at[0] + 1.2, z: m.at[1], ry: Math.PI / 2, when: always },
    { id: 'omhMkP' + m.id, kind: 'puddle', x: m.at[0] + 1.8, z: m.at[1] + 0.9, small: true, when: always },
  ]),
  // The sea: his claim, and what it says after
  { id: 'omhSeaSign', kind: 'sign', words: ['PRIVATE PROPERTY', 'THE SEA', '(ALL OF IT)'], x: SEA_AT[0] + 2, z: SEA_AT[1] - 1.5, ry: -Math.PI / 2, when: (g) => stage(g) === 'final' || (stage(g) === 'done' && !end(g)) },
  { id: 'omhSeaSignA', kind: 'sign', words: ['PRIVATE PROPERTY', 'THE BIT BY', 'THE STEPS'], x: SEA_AT[0] + 2, z: SEA_AT[1] - 1.5, ry: -Math.PI / 2, when: (g) => stage(g) === 'done' && end(g) === 'accept' },
  { id: 'omhSeaSignR', kind: 'sign', words: ['PRIVATE PROPERTY', 'THE RAIN', '(OVERHEAD)'], x: SEA_AT[0] + 2, z: SEA_AT[1] - 1.5, ry: -Math.PI / 2, when: (g) => stage(g) === 'done' && end(g) === 'rain' },
  { id: 'omhSeaSignF', kind: 'sign', words: ['ONE FISH A YEAR', 'THE SECOND', 'BIGGEST'], x: SEA_AT[0] + 2, z: SEA_AT[1] - 1.5, ry: -Math.PI / 2, when: (g) => stage(g) === 'done' && end(g) === 'fish' },
  { id: 'omhSeaDuck', kind: 'duck', x: 1818.5, z: 661.0, y: 15.92, ry: -1.4, when: (g) => stage(g) === 'done' && !g.flag('omh:gone') },
];

// ---------------------------------------------------------------- Scenes: the sea when you arrive, and the duck

const scenes: RegionContent['scenes'] = [
  {
    id: 'omhSea', at: SEA_AT, r: 22, when: (g) => stage(g) === 'final',
    beats: [
      { who: 'omh_gull', face: [SEA_AT[0] + 12, SEA_AT[1]], anim: 'point', say: OMH_SIGNATURE },
      { who: 'omh_lou', face: 'omh_gull', anim: 'talk', say: 'It’s the sea, Mr Hargrove. My brother’s out there in that boat. He wants his tea.' },
      { who: 'omh_gull', face: 'omh_lou', anim: 'stomp', say: 'Then your brother is TRESPASSING.' },
      { who: 'omh_beadle', face: 'you', anim: 'talk', say: 'Two boats turned back since dawn. He has a deed. Please tell me you’re here about the deed.' },
    ],
  },
  {
    id: 'omhDuck', at: SEA_AT, r: 24, when: (g) => stage(g) === 'done' && !g.flag('omh:gone'),
    beats: [
      { who: 'omh_lou', face: [1818.5, 661], anim: 'point', say: 'Mr Hargrove. Duck.' },
      { who: 'omh_gull', face: [1818.5, 661], anim: 'point', say: 'THAT DUCK IS TRESPASSING TOO!' },
      { who: 'omh_gull', to: [1811.5, 660.0], face: [1818.5, 661], anim: 'wave', say: 'OI! FEATHERS! I can SEE you!' },
      { who: 'omh_beadle', face: 'you', anim: 'talk', say: 'I’ll put it in the harbour book. "Ten past. Duck."' },
    ],
    done: (g) => g.setFlag('omh:gone', 1),
  },
];

export const HARGROVE_CONTENT: RegionContent = {
  id: 'hargrove', items, npcs, quests, things, pieces, scenes,
  readables,
  dialogue: {
    omh_e1: e1, omh_home: home, omh_stan: stan, omh_stan2: stan2, omh_dot: dot,
    omh_joe: joe, omh_nettie: nettie, omh_len: len, omh_ada: ada, omh_win: win, omh_gull: gull,
    omh_mo: mo, omh_reg: reg, omh_beadle: beadle, omh_lou: lou, omh_bones: bones,
    ...rotaTrees,
  },
};
