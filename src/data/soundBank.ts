import type { Bed, Sfx } from '../systems/Audio';
import { CAST_0 } from './voices/cast0';
import { CAST_1 } from './voices/cast1';
import { CAST_2 } from './voices/cast2';
import { CAST_3 } from './voices/cast3';
import { CAST_4 } from './voices/cast4';
import { CAST_5 } from './voices/cast5';
import { CAST_6 } from './voices/cast6';
import { CAST_7 } from './voices/cast7';
import { CAST_8 } from './voices/cast8';
import { CAST_9 } from './voices/cast9';
import { CAST_ROLES } from './voices/castRoles';

// RECORDED SOUND (owner 2026-12-17: ElevenLabs "for sound effects, ambience, and character voices where needed").
//
// The game still makes every sound live (systems/Audio.ts). This is the list of sounds recorded on top of that:
// `npm run sounds` (scripts/sounds.ts) asks ElevenLabs for any file here that isn't on disk yet and writes it to
// public/audio/el/, with an index the game loads at start. Wherever a recording exists the game plays it; where it
// doesn't (not made yet, or still loading) the live sound plays as before. The API key stays on the machine that
// runs the script (.env); the game only ever fetches finished files.
//
// Prompts: one-shots are asked for dry and close, with no music and no room, because the game adds its own reverb
// and distance. Ambience loops are seamless, with no music and no clear voices. Voices: a greeting or two for each
// main character, said when you start talking to them (WoW's way), never in a story scene. Every character sounds
// different (owner 2026-12-17): each has a designed voice of their own (their accent and age, from LORE.md) or, past
// the plan's ten saved voices, one of the account's ready-made British voices that no one else uses. Which voice
// each character has is kept in scripts/sound-voices.json, and the script refuses to give two characters one voice.

/** The ambience layers: a bed for each land, and the layers the soundscape fades in and out. */
export type AmbLayer = Bed | 'rain' | 'sea' | 'river' | 'fire' | 'crowd' | 'cave' | 'night';

export interface SfxRec { id: string; sfx: Sfx; prompt: string; secs?: number; variants?: number; influence?: number; vol?: number }
export interface AmbRec { id: string; layer: AmbLayer; prompt: string; secs?: number; vol?: number }
export interface VoiceCast {
  /** A slug, unique across the cast: the files are audio/el/voice/<key>.mp3, <key>-2.mp3. */
  key: string;
  /** The name exactly as the game shows it (NpcDef.name): greetings are matched on it. */
  name: string;
  /** For ElevenLabs' voice design: accent, age, timbre, temperament. Adults only (ElevenLabs won't design a child's voice). */
  describe: string;
  /** 100 to 1000 characters in their voice, for the design preview. */
  sample: string;
  /** Their greetings, said when you start talking to them: under 70 characters each, true at any point in their story. */
  lines: string[];
  /** Their other NPC ids (the same person placed twice, in two scenes): the key is the first. */
  ids?: string[];
  /** Other names the same person goes by in the game (a ghost before she's named, a man in hiding): one voice for all. */
  aka?: string[];
  /** A ready-made voice to use instead of a designed one (the first thirteen predate designing everyone). */
  fallback?: string;
  /** In the main story: voiced first. */
  story?: boolean;
  /** Where they live, for the order the script works in (the Counties first, where players start). */
  land?: 'counties' | 'morrow' | 'serra' | 'other';
  /** Keep their designed voice saved on the account (companions and the story's spine); everyone else's is deleted once recorded, to free the slot. */
  keep?: boolean;
}

const DRY = 'Close-miked, dry, no reverb, no music, no voices.';

export const SFX_RECS: SfxRec[] = [
  // Blows and the hands
  { id: 'swing', sfx: 'swing', prompt: `A single fast sword swing whooshing through the air. ${DRY}`, secs: 0.6, variants: 3 },
  { id: 'hit', sfx: 'hit', prompt: `A steel sword striking a leather-armoured body, one solid thud with a cut. ${DRY}`, secs: 0.6, variants: 3 },
  { id: 'hitHeavy', sfx: 'hitHeavy', prompt: `A heavy two-handed weapon slamming into an armoured body, deep crunching impact. ${DRY}`, secs: 0.9, variants: 2 },
  { id: 'crit', sfx: 'crit', prompt: `A brutal critical sword hit, sharp metallic ring over a meaty impact. ${DRY}`, secs: 0.8, variants: 2 },
  { id: 'clink', sfx: 'clink', prompt: `A sword blade glancing off a steel shield, one bright clang. ${DRY}`, secs: 0.6, variants: 2 },
  { id: 'chop', sfx: 'chop', prompt: `A woodcutter's axe biting into a standing oak trunk, one chop. ${DRY}`, secs: 0.6, variants: 3 },
  { id: 'treeFall', sfx: 'treeFall', prompt: `A tall tree cracking at the base, creaking over and crashing down through branches onto the ground. Outdoors, no music.`, secs: 3.5 },
  { id: 'oreBreak', sfx: 'oreBreak', prompt: `A pickaxe striking rock and a chunk of ore breaking loose, gravel trickling. ${DRY}`, secs: 1, variants: 3 },
  { id: 'anvil', sfx: 'anvil', prompt: `A blacksmith's hammer striking hot iron on an anvil, one ringing blow. ${DRY}`, secs: 1.2, variants: 2 },
  { id: 'splash', sfx: 'splash', prompt: `Something falling into a pond with a splash. ${DRY}`, secs: 1, variants: 2 },
  { id: 'doorOpen', sfx: 'doorOpen', prompt: `An old heavy wooden door with iron hinges creaking open. ${DRY}`, secs: 1.4 },
  { id: 'doorShut', sfx: 'doorShut', prompt: `An old heavy wooden door swinging shut with a latch clack. ${DRY}`, secs: 1 },
  { id: 'chest', sfx: 'chest', prompt: `A wooden treasure chest lid creaking open, iron fittings rattling. ${DRY}`, secs: 1.2 },
  { id: 'unlock', sfx: 'unlock', prompt: `A big old iron key turning in a lock, a heavy click. ${DRY}`, secs: 0.8 },
  { id: 'coin', sfx: 'coin', prompt: `A small handful of silver coins dropped into a leather purse. ${DRY}`, secs: 0.7, variants: 2 },
  { id: 'page', sfx: 'page', prompt: `A single page of an old thick book being turned. ${DRY}`, secs: 0.6 },
  { id: 'eat', sfx: 'eat', prompt: `Someone taking a crunchy bite of an apple and chewing. ${DRY}`, secs: 1 },
  { id: 'drink', sfx: 'drink', prompt: `Someone taking two gulps from a clay mug. ${DRY}`, secs: 1 },
  { id: 'cloth', sfx: 'cloth', prompt: `A wool cloak being swept on over the shoulders, cloth rustle. ${DRY}`, secs: 0.7 },
  { id: 'flint', sfx: 'flint', prompt: `Flint and steel struck twice, sparks, a small flame catching on tinder. ${DRY}`, secs: 1.2 },
  { id: 'card', sfx: 'card', prompt: `A single playing card flicked down onto a wooden table. ${DRY}`, secs: 0.5 },
  { id: 'shuffle', sfx: 'shuffle', prompt: `A deck of playing cards being riffle shuffled once. ${DRY}`, secs: 1 },
  { id: 'pickSnap', sfx: 'pickSnap', prompt: `A thin metal lockpick snapping inside a lock. ${DRY}`, secs: 0.5 },
  { id: 'thunder', sfx: 'thunder', prompt: 'A distant rolling thunderclap over open country, long rumble. No rain, no music.', secs: 5 },
  // Animals
  { id: 'moo', sfx: 'moo', prompt: `A dairy cow mooing once in a field. ${DRY}`, secs: 1.8, variants: 2 },
  { id: 'baa', sfx: 'baa', prompt: `A sheep bleating once. ${DRY}`, secs: 1.2, variants: 2 },
  { id: 'oink', sfx: 'oink', prompt: `A pig grunting and oinking. ${DRY}`, secs: 1.2, variants: 2 },
  { id: 'quack', sfx: 'quack', prompt: `A mallard duck quacking twice. ${DRY}`, secs: 1, variants: 2 },
  { id: 'bark', sfx: 'bark', prompt: `A farm sheepdog barking twice. ${DRY}`, secs: 1, variants: 2 },
  { id: 'meow', sfx: 'meow', prompt: `A house cat meowing once. ${DRY}`, secs: 1, variants: 2 },
  { id: 'neigh', sfx: 'neigh', prompt: `A horse neighing. ${DRY}`, secs: 1.8 },
  { id: 'snort', sfx: 'snort', prompt: `A horse snorting through its nose and shaking its head, tack jingling. ${DRY}`, secs: 1.2 },
  // Creatures and foes
  { id: 'wolfSnarl', sfx: 'wolfSnarl', prompt: `A wild wolf snarling and growling, aggressive. ${DRY}`, secs: 1.4, variants: 2 },
  { id: 'wolfYelp', sfx: 'wolfYelp', prompt: `A wolf yelping in pain when struck. ${DRY}`, secs: 0.7, variants: 2 },
  { id: 'wolfDie', sfx: 'wolfDie', prompt: `A wolf's last whimper as it falls. ${DRY}`, secs: 1.2 },
  { id: 'wolfSnap', sfx: 'wolfSnap', prompt: `A wolf's jaws snapping shut on a bite. ${DRY}`, secs: 0.5, variants: 2 },
  { id: 'boarGrunt', sfx: 'boarGrunt', prompt: `An angry wild boar grunting and huffing. ${DRY}`, secs: 1, variants: 2 },
  { id: 'boarSqueal', sfx: 'boarSqueal', prompt: `A wild boar squealing in pain. ${DRY}`, secs: 1 },
  { id: 'growl', sfx: 'growl', prompt: `A large wild beast growling low in its throat. ${DRY}`, secs: 1.5, variants: 2 },
  { id: 'creatureDie', sfx: 'creatureDie', prompt: `A large wild beast's dying groan as it collapses. ${DRY}`, secs: 1.5 },
  { id: 'clawSwipe', sfx: 'clawSwipe', prompt: `A beast's claws raking through the air. ${DRY}`, secs: 0.5, variants: 2 },
  { id: 'crabClack', sfx: 'crabClack', prompt: `A giant crab's pincers clacking, hard chitin. ${DRY}`, secs: 0.6, variants: 2 },
  { id: 'skitter', sfx: 'skitter', prompt: `A big spider's legs skittering fast over stone. ${DRY}`, secs: 1 },
  { id: 'squelch', sfx: 'squelch', prompt: `A big wet jelly creature squelching and wobbling. ${DRY}`, secs: 1, variants: 2 },
  { id: 'blorp', sfx: 'blorp', prompt: `A slime creature being struck, a wet gloopy blorp. ${DRY}`, secs: 0.6, variants: 2 },
  // People with knives
  { id: 'shout', sfx: 'shout', prompt: `A rough bandit shouting a wordless battle cry. ${DRY}`, secs: 1, variants: 2 },
  { id: 'grunt', sfx: 'grunt', prompt: `A man grunting in pain when hit, no words. ${DRY}`, secs: 0.6, variants: 3 },
  { id: 'manDie', sfx: 'manDie', prompt: `A man's dying groan as he falls, no words. ${DRY}`, secs: 1.2, variants: 2 },
];

const LOOP = 'Seamless loop, no music, no clear voices.';

export const AMB_RECS: AmbRec[] = [
  // Each land's bed (systems/Audio.ts BEDS), under the live wind, birds and calls
  { id: 'bed-vale', layer: 'vale', prompt: `A gentle English valley in summer: songbirds near and far, a soft breeze in long grass, a brook somewhere off. ${LOOP}` },
  { id: 'bed-farm', layer: 'farm', prompt: `Open English farmland on a warm day: skylarks high up, bees in a hedgerow, sheep far off across the fields. ${LOOP}` },
  { id: 'bed-wood', layer: 'wood', prompt: `Deep old oak woodland: leaves stirring high overhead, a woodpecker far off, a bough creaking, small birds. ${LOOP}` },
  { id: 'bed-autumn', layer: 'autumn', prompt: `An autumn wood: dry leaves skittering in gusts, rooks cawing far off, a few drips. ${LOOP}` },
  { id: 'bed-moor', layer: 'moor', prompt: `A high windswept moor: wind combing heather, curlews calling far away, a grouse. ${LOOP}` },
  { id: 'bed-barrens', layer: 'barrens', prompt: `Dry scrubland by old mine workings: a warm dusty wind, insects ticking, a pick striking rock far off now and then. ${LOOP}` },
  { id: 'bed-glass', layer: 'glass', prompt: `A still, cold stone valley: very quiet air, a faint high crystalline ringing that comes and goes, a distant bird. ${LOOP}` },
  { id: 'bed-cliffs', layer: 'cliffs', prompt: `High sea cliffs: gulls and kittiwakes wheeling, steady wind, surf booming far below. ${LOOP}` },
  { id: 'bed-marsh', layer: 'marsh', prompt: `Coastal marshland: reeds rustling, frogs, a bittern booming far off, water lapping at mud. ${LOOP}` },
  { id: 'bed-works', layer: 'works', prompt: `An old mining works heard from nearby: a steam pump thudding slowly, hammers on iron, cart wheels on stone, far off. ${LOOP}` },
  { id: 'bed-ice', layer: 'ice', prompt: `A frozen northern waste: bitter wind over ice and snow, snow hissing, ice creaking now and then. ${LOOP}` },
  { id: 'bed-isles', layer: 'isles', prompt: `High in the open sky on a floating island: strong wind gusting past rock, old ropes creaking, a sheep bell far below. ${LOOP}` },
  { id: 'bed-rift', layer: 'rift', prompt: `The bottom of a deep rocky rift: a low rumble from deep in the earth, eerie wind moaning, water dripping far off. ${LOOP}` },
  { id: 'bed-waste', layer: 'waste', prompt: `A bleak burial moor at dusk: thin wind through standing stones, a raven, grass hissing. ${LOOP}` },
  // The soundscape's layers
  { id: 'night', layer: 'night', prompt: `An English summer night in the country: crickets, a tawny owl calling far off, a light breeze. ${LOOP}` },
  { id: 'rain', layer: 'rain', prompt: `Steady rain falling on leaves and grass, no thunder. ${LOOP}` },
  { id: 'sea', layer: 'sea', prompt: `Waves breaking on a shingle beach and the stones dragging back, gulls far off. ${LOOP}` },
  { id: 'river', layer: 'river', prompt: `A shallow river running fast over stones, close by. ${LOOP}` },
  { id: 'fire', layer: 'fire', prompt: `A wood campfire crackling and popping close by. ${LOOP}` },
  { id: 'crowd', layer: 'crowd', prompt: `A busy old market town square: a murmuring crowd with no clear words, footsteps, a cart passing, a dog far off. ${LOOP}` },
  { id: 'cave', layer: 'cave', prompt: `Inside a deep cave: water dripping into pools, a low draught, a faint distant echo. ${LOOP}` },
];

/** George, Daniel, Alice and Lily: the account's ready-made British voices, for anyone a designed voice can't be saved for. */
export const PREMADE = { george: 'JBFqnCBsd6RMkjVDRZzb', daniel: 'onwK4e9ZLuTAKqWW03F9', alice: 'Xb7hH8MSUJpSbSDYk0k2', lily: 'pFZP5JQG7iQjIQuC4Bku' } as const;

/** The voiced characters, by the name they go by in the game (data/npcs.ts and the content files). */
const CORE_CAST: VoiceCast[] = [
  {
    key: 'lowen', story: true, land: 'counties', name: 'Lowen Pike', fallback: PREMADE.daniel,
    describe: 'A tired, dry-witted Cornish clerk in his fifties. Soft West Country accent, slow and precise, deadpan, quietly decent.',
    sample: 'Toll Office. If you\'re paying, the Corporal takes it. If you\'re complaining, I take it, and I take it slowly. I\'ve been here since the road was paved, and the road has been paid for twice.',
    lines: ['[sighs] Toll Office. What is it this time?', 'If it\'s a complaint, take a seat. Take two.'],
  },
  {
    key: 'hilda', story: true, land: 'counties', keep: true, name: 'Hilda Harrowgate', fallback: PREMADE.lily,
    describe: 'A cool, controlled businesswoman in her late forties from the north of England. Crisp, clipped, well-spoken, never raises her voice, faintly amused.',
    sample: 'We bought what the guilds wanted to sell. Debts are paid or they aren\'t, and I would like this one paid. If you have a contract, I\'ll read it. If you have a grievance, my sister has a notice for that.',
    lines: ['Be brief. I\'ll know if you aren\'t.', 'Harrowgate. What can I do for you, and what will it cost me?'],
  },
  {
    key: 'joan', story: true, land: 'counties', keep: true, name: 'Joan Harrowgate', fallback: PREMADE.alice,
    describe: 'A brisk, practical engineer in her thirties with a Yorkshire accent. Quick, blunt, warm underneath, talks like she\'s measuring something.',
    sample: 'A span of lift for every three feet of cap. I\'ve said ten feet, and I meant at least ten. Numbers, not adjectives. Write it down and send it to me, and don\'t round anything.',
    lines: ['Numbers first. Feelings after, if there\'s time.', 'Mind the stakes. They\'re there for a reason.'],
  },
  {
    key: 'ilse', story: true, land: 'counties', keep: true, name: 'Ilse Blewitt', fallback: PREMADE.alice,
    describe: 'An old woman in her seventies from the Scottish Borders. Sharp, dry, impatient, a little gravelly, a lifetime of watching the sky alone.',
    sample: 'Star crystal is light, like a cork held under water. The rock on top is all that keeps it down. I\'ve written to the Speaker about it, and nobody read the letter except a clerk.',
    lines: ['You\'re in my light.', 'Sit, if you\'re stopping. Don\'t touch the glass.'],
  },
  {
    key: 'wenna', story: true, land: 'counties', keep: true, name: 'Wenna Hale', fallback: PREMADE.lily,
    describe: 'A guarded woman in her late twenties, a former road patrol rider, with a soft Cornish accent. Low, steady, few words, dry humour.',
    sample: 'I rode the Turnpike for six years in that coat. I know what the Riders are paid for, and I know what they aren\'t. Look in the back of the wagon. Then tell me I\'m wrong.',
    lines: ['Road\'s quiet. I don\'t trust it.', 'I\'m listening.'],
  },
  {
    key: 'tam', story: true, land: 'counties', keep: true, name: 'Tam Reddick', fallback: PREMADE.george,
    describe: 'A charming, quick-talking card sharp in his thirties from a northern English port town. Light, teasing, warm, always half laughing.',
    sample: 'Cut the deck. No? Your loss, friend. I won a boat last night, which is more than I can say for the man who owned it. Don\'t look at me like that, I gave him odds.',
    lines: ['Cut the deck? No? Your loss.', 'Here\'s trouble. Good, I was bored.'],
  },
  {
    key: 'ottilie', story: true, land: 'counties', keep: true, name: 'Ottilie Fenn', fallback: PREMADE.alice,
    // (ElevenLabs won't design a child's voice; like a game casting a young actress for a teenager, she's voiced as a young woman)
    describe: 'An eager, precise surveyor\'s apprentice, a young woman of about twenty from the English Midlands. Bright, quick, earnest, slightly breathless.',
    sample: 'A quarter of an inch by the star, an inch and a quarter at the stakes. The floor is rising where they bored. I\'ve checked it three times, and I\'d like to check it a fourth.',
    lines: ['Hold still, I\'m counting... Right. Hello.', 'The floor\'s up another eighth. Sorry. Hello.'],
  },
  {
    key: 'pryce', story: true, land: 'counties', keep: true, name: 'Aubrey Pryce', fallback: PREMADE.daniel,
    describe: 'A smooth, soft-spoken London buyer in his fifties. Polite, unhurried, quietly amused, every word sounds like a price.',
    sample: 'I buy low and I sell high, and I write both prices down. That isn\'t a crime. It\'s a ledger. Everyone owes someone, and someone always owes someone further south.',
    lines: ['Ah. Shall we do business, or shall we only talk?', 'Everything has a price. I write mine down twice.'],
  },
  {
    key: 'marta', story: true, land: 'morrow', name: 'Marta Vidal', fallback: PREMADE.alice,
    describe: 'A commanding woman in her fifties with a Catalan accent, warden of a city\'s old towers. Firm, fast, tired, proud.',
    sample: 'I keep the towers standing. This year that means keeping them sitting down. Read my gauges, all three of them, and then tell me the Assembly knows what it is doing.',
    lines: ['Quickly, please. The towers don\'t wait.', 'If you\'ve come to tell me they\'re moving, I know.'],
  },
  {
    key: 'nessa', story: true, land: 'counties', name: 'Nessa Crane', fallback: PREMADE.lily,
    describe: 'A weathered harbourmaster in her forties from the English north-east coast. Loud over wind, practical, kind, no patience for fuss.',
    sample: 'Every boat to the smelter passes over that bell. If it\'s ringing, something under the Gulf is moving, and I want to know what before it moves a keel.',
    lines: ['Mind the ropes, they\'re wet.', 'Harbour\'s busy. Say it quick.'],
  },
  {
    key: 'sela', story: true, land: 'counties', name: 'Sela Orme', fallback: PREMADE.lily,
    describe: 'A gentle, quietly steadfast woman in her sixties from Northumberland, keeper of an old church. Soft, slow, warm, a little hoarse, never hurried.',
    sample: 'I\'ve stood on this floor every morning for thirty years. The pilgrims put their hands on the star and tell me their names, and I write them in the book. That\'s all the keeping there is.',
    lines: ['Softly, please. People are praying.', 'Welcome to the Kirk. Hand on the star, if you like.'] },
  {
    key: 'delia', story: true, land: 'counties', name: 'Delia Harrowgate', fallback: PREMADE.alice,
    describe: 'The eldest of three sisters who run a mining company, in her fifties, from the north of England. Low, gruff, tired, plain-spoken, honest to a fault.',
    sample: 'My father built the Works and died before he could change the sign. I run it the way he did: a fair rate for an honest day. If someone\'s put my name on something crooked, I want to know before the town does.',
    lines: ['Sit down. You\'ll want to.', 'If it\'s about the Works, I\'m listening.'] },
  {
    key: 'wynn', story: true, land: 'counties', name: 'Wynn Carrow', fallback: PREMADE.george,
    describe: 'An elderly Welsh scholar in his seventies who has studied old ruins alone for years. Lilting Welsh accent, eager, fussy, delighted to have someone to talk to.',
    sample: 'Gates don\'t have rope grooves. Moorings do. I\'ve been right about that on my own for eleven years, and I\'d dearly love someone to tell me I\'m wrong.',
    lines: ['Mind the arch. Any of them.', 'Eleven years, and they still surprise me.'] },
];

/** Everyone with a voice: the first thirteen, then the story's other people and every quest giver (data/voices/). */
export const VOICE_CAST: VoiceCast[] = [...CORE_CAST, ...CAST_0, ...CAST_1, ...CAST_2, ...CAST_3, ...CAST_4, ...CAST_5, ...CAST_6, ...CAST_7, ...CAST_8, ...CAST_9, ...CAST_ROLES];

/** Where a recording lives under public/ (and is served from). */
export const soundFile = (kind: 'sfx' | 'amb' | 'voice', id: string, n = 0) => `audio/el/${kind}/${id}${n ? '-' + (n + 1) : ''}.mp3`;
/** The index the script writes: every recording that exists, by kind and id. */
export interface SoundIndex {
  sfx: Record<string, string[]>; amb: Record<string, string>; voice: Record<string, string[]>;
  /** The same, by the NPC's id (a cast entry's key): two different people who share a name each have their own. */
  byId?: Record<string, string[]>;
  /** A designed take holding several greetings: how many lines it holds, for the game to split it at its pauses. */
  split?: Record<string, number>;
  /** Conversation recorded a line at a time (scripts/voicelines.ts): the file for each line, by lineHash of its words.
   *  Found by the words themselves, so a line rewritten since it was recorded goes quiet rather than say the old words. */
  lines?: Record<string, string>;
}

/** A line's words, hashed (FNV-1a), to find its recording: the same in the game and in the scripts. */
export function lineHash(text: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  return h.toString(16).padStart(8, '0');
}

/** Between the greetings in a designed take: a long enough pause that the game can find the seams. */
export const DESIGN_PAUSE = '\n\n... ...\n\n';
/**
 * What a person says in their designed take: their greetings, and if those come to less than the hundred characters
 * a design needs, the start of their sample too (as one more thing they might say on meeting you).
 */
export function designLines(c: VoiceCast): string[] {
  const out = [...c.lines];
  if (out.join(DESIGN_PAUSE).length < 100 && c.sample) {
    const sentences = c.sample.match(/[^.!?]+[.!?]+/g) ?? [c.sample];
    let extra = '';
    for (const x of sentences) { extra += x; if (out.join(DESIGN_PAUSE).length + DESIGN_PAUSE.length + extra.trim().length >= 100) break; }
    out.push(extra.trim());
  }
  return out;
}
