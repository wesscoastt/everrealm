import type { DialogueTree, DNode, GameApi } from '../../game/api';
import type { ItemDef } from '../items';
import type { NpcDef } from '../npcs';
import type { QuestDef } from '../quests';
import type { WorldThing } from '../places_regional';
import { addOption, at, hook, type Marks } from './kit';
import type { RegionContent } from './types';
import { GAMMER_CALLS } from '../gammerCourse';
import { GAMMER_QUAYS } from '../gammerQuays';
import { COLD_TALLY } from '../../world/morrow';
import { callIndex, gammerPose, homecoming, live, liveY, nextCall } from '../../world/gammer';

// Gammer, the great turtle who swims round Morrow with a village on her back (docs/GAMMER.md; world/gammer.ts).
//
// The Backfolk keep to their posts aboard her (NpcDef.aboard): their places are live ones, read as she swims. A Back's
// rower stands on the quay at each of her four calls, tells her time, and rows you out while she's in. Dunstan Rook on
// her landing rows you ashore at whichever harbour she's lying off.
//
// gmHigh, RIDING HIGH (Agnes Scutt, the Trimmer): Gammer rides two hands high and can't get her head down to her kelp.
// The Back's custom: someone not of the Back counts the ballast, and Hep Bligh names the counter. 'hep' (what Gammer is)
// -> 'count' (the Hollow: eleven stones, seven bays scraped bright, a tag cut C.H.) -> 'agnes2' (she blames the
// Brethren's runners) -> 'fen' (her grandson rowed her and the black to Cold Harbour) -> 'cold' (the runners' tally:
// bought of A.S. at thirty, sold on to the Works at nine hundred) -> 'ines' (the Assembly's naturalist: cut the white
// out of her shell instead; her report is why there are dues) -> 'agnes3' -> done. Choice gmTrim = 'bought' | 'cut' |
// 'hearths'.
//
// gmLetters, LETTERS ON THE ROUND (Hep Bligh, after Riding High's count): Hep and Sal Mudge of Conch Key have written to
// each other every round for forty-one years and never met. Nan Tasker, Conch Key's rower, reads Hep's letters to Sal
// and writes down Sal's answers, and since Hep's husband died this winter she has written them kinder than Sal said
// them. 'sal' (read Hep's letter aloud to Sal) -> 'nan' -> 'decide' (Sal) -> done. Choice gmLetters = 'meet' | 'kept'.

const HIGH = 'gmHigh', LETTERS = 'gmLetters';

// ---------------------------------------------------------------- her time, told the way the rowers tell it
const span = (sec: number) => (sec < 50 ? `${Math.max(5, Math.round(sec / 5) * 5)} seconds` : `${Math.round(sec / 60)} minute${Math.round(sec / 60) === 1 ? '' : 's'}`);
/** Where Gammer is from this call's point of view, in a rower's words. */
function herTime(call: string): string {
  const n = nextCall(callIndex(call));
  if (n.there) return `She's lying off now. ${span(n.left)} and she's away again.`;
  if (n.wait <= 45) return 'She\'s coming in now. Look, past the point. Get in if you\'re coming.';
  return `She's due in ${span(n.wait)}. She's never late. She's never early, either.`;
}
const callName = (i: number) => GAMMER_CALLS[i]?.name ?? 'the next harbour';

// ---------------------------------------------------------------- people
const BACK = { skin: '#c89070', eyes: '#3a3a2a', boots: '#2a2018' };
type Anim = NpcDef['schedule'][number]['anim'];
/**
 * One of the Back, at a live post aboard, all day; and, given `home`, in the Long Room for the Homecoming at the end of
 * each round (data/content/gammerHome.ts), with what they say there. Her people ride their slot, read every frame
 * (entities/Npc.ts ride), so the slot's getters move them in and out with no second copy of anyone.
 */
const aboard = (o: Omit<NpcDef, 'schedule' | 'land' | 'aboard'> & { spot: string; face: [number, number]; anim?: Anim; home?: { spot: string; anim?: Anim; barks: string[] } }): NpcDef => {
  const at = live(o.spot), h = o.home, hat = h ? live(h.spot) : at, hface = live('hcMiddle');
  const on = () => !!h && homecoming().on;
  const slot = {
    from: 0, to: 24,
    get at() { return on() ? hat : at; },
    get face() { return on() ? hface : o.face; },
    get anim() { return on() ? h!.anim ?? 'idle' : o.anim ?? 'idle'; },
    get y() { return liveY(on() ? h!.spot : o.spot); },
  };
  const { spot: _s, face: _f, anim: _a, home: _h, ...rest } = o;
  const def: NpcDef = { land: 'morrow', ...rest, aboard: true, schedule: [slot as NpcDef['schedule'][number]] };
  if (h) { const away = o.barks ?? []; Object.defineProperty(def, 'barks', { get: () => (on() ? h.barks : away), enumerable: true }); }
  return def;
};
/** A rower on a quay, by the steps where the Back's boat ties up. */
const rower = (id: string, name: string, call: string, look: NpcDef['look'], barks: string[]): NpcDef => {
  const q = GAMMER_QUAYS[call];
  return { land: 'morrow', id, name, title: 'The Back\'s boat', look, barks, schedule: [{ from: 0, to: 24, at: [q[0], q[1]], face: [q[0] + 4, q[1]], anim: 'idle' }] };
};

const npcs: NpcDef[] = [
  aboard({ id: 'gm_agnes', name: 'Agnes Scutt', title: 'The Trimmer', spot: 'agnes', face: live('agnes', 0, 3), look: { ...BACK, skin: '#c08a68', hair: '#a8a49c', hairStyle: 4, tunic: '#2a3a4a', trim: '#d8d0bc', trousers: '#2a2a2e', cape: '#3a2a22', lashes: true, build: 1.02, age: 0.8 }, barks: ['Mind the wet boards.', 'Two hands. Two hands high.'], home: { spot: 'hcPot', barks: ['Bowls by the door. Bring them back.', 'It\'s fish. It\'s always fish.', 'Sit down, you\'re in the light.'] } }),
  aboard({ id: 'gm_hep', name: 'Hep Bligh', title: 'On the Brow', spot: 'hep', face: live('hep', 6, 0), anim: 'seated', look: { ...BACK, skin: '#b88462', hair: '#e8e4dc', hairStyle: 2, tunic: '#5a4a3a', trim: '#8aa0a8', trousers: '#3a3430', apron: true, lashes: true, build: 0.9, height: 0.92, age: 1 }, barks: ['Sit, if you\'re stopping.', 'There. She\'s looking at you.'], home: { spot: 'hcHep', anim: 'seated', barks: ['Another round. I\'ve seen more than anyone.', 'Louder, Cass. Jory could hear it from the stern.'] } }),
  aboard({ id: 'gm_fen', name: 'Fen Scutt', title: 'The lookout', spot: 'fen', face: live('fen', 6, 0), look: { ...BACK, hair: '#6a4a2a', hairStyle: 3, tunic: '#4a6a7a', trim: '#d8d0bc', trousers: '#3a3a3a', freckles: true, build: 0.92, age: 0.15 }, barks: ['Weed off the port bow.', 'Callis has towers. Did you know that?'], home: { spot: 'hcFen', barks: ['Nobody\'s on the lookout. Don\'t tell Gran.', 'She always comes home. That\'s the point of her.'] } }),
  aboard({ id: 'gm_dunstan', name: 'Dunstan Rook', title: 'The landing', spot: 'dunstan', face: live('dunstan', 0, 6), look: { ...BACK, skin: '#a87a58', hair: '#2a221c', hairStyle: 0, facial: 4, tunic: '#3a4a3a', trim: '#8a7a5a', trousers: '#2a2a26', hat: 'cap', hatColor: '#2a3a4a', build: 1.2, age: 0.55 }, barks: ['Everyone back aboard before she goes.', 'Boat\'s here.'] }),
  aboard({ id: 'gm_mercy', name: 'Mercy Holloway', title: 'The schoolroom', spot: 'mercy', face: live('mercy', 0, 3), look: { ...BACK, skin: '#d8a888', hair: '#3a2a1e', hairStyle: 2, tunic: '#7a5a3a', trim: '#e0c890', trousers: '#3a3028', lashes: true, age: 0.4 }, barks: ['Callis for the rope.', 'From the top. All of it.'], home: { spot: 'hcMercy', barks: ['Callis for the rope!', 'Cold Harbour for the stone!', 'Saltpenny for the salt!', 'Conch Key for home!'] } }),
  aboard({ id: 'gm_ines', name: 'Ines Coll', title: 'Naturalist, the Assembly of Callis', spot: 'ines', face: live('ines', 0, 3), look: { ...BACK, skin: '#e0b898', hair: '#1e1a16', hairStyle: 4, tunic: '#e8e0cc', trim: '#2a4a6a', trousers: '#2a2a30', boots: '#1e1a16', hat: 'wide', hatColor: '#d8c8a0', lashes: true, age: 0.35 }, barks: ['Don\'t touch the callipers.', 'Thirteen and a half. Again.'] }),
  rower('gm_wat', 'Wat Penny', 'callis', { ...BACK, hair: '#8a6a4a', hairStyle: 1, facial: 2, tunic: '#4a5a6a', trim: '#c8b070', trousers: '#2a2a2e', hat: 'cap', hatColor: '#3a3a3a', build: 1.1, age: 0.5 }, ['Gammer\'s boat.', 'Out to the Back?']),
  rower('gm_ruth', 'Ruth Hender', 'cold', { ...BACK, hair: '#4a3a2a', hairStyle: 4, tunic: '#3a3a3a', trim: '#7a8a8a', trousers: '#2a2a2a', hat: 'kerchief', hatColor: '#6a2a2a', lashes: true, build: 1.05, age: 0.6 }, ['Gammer\'s boat.', 'Cold out here. Colder on the water.']),
  rower('gm_joby', 'Joby Kemp', 'salt', { ...BACK, skin: '#a87050', hair: '#1e1a16', hairStyle: 3, tunic: '#6a4a2a', trim: '#e0d4b0', trousers: '#3a3028', build: 0.95, age: 0.25 }, ['Gammer\'s boat!', 'Mind the oars.']),
  rower('gm_nan', 'Nan Tasker', 'conch', { ...BACK, skin: '#b07a50', hair: '#c8b8a0', hairStyle: 2, tunic: '#2a6a7a', trim: '#e0d4b0', trousers: '#3a5a6a', hat: 'straw', lashes: true, freckles: true, age: 0.5 }, ['Gammer\'s boat.', 'Letters for the Back?']),
];

// ---------------------------------------------------------------- items
const items: ItemDef[] = [
  { id: 'gm_tag', name: 'A tin tag, cut C.H.', kind: 'quest', rarity: 'common', stack: false, value: 0, icon: { shape: 'letter', a: '#a8a8a0', b: '#2a2a2a' }, desc: 'A runners\' tally tag on a loop of wire, from the dust of an empty ballast bay in Gammer\'s Hollow. C.H. for Cold Harbour.' },
  { id: 'gm_letter', name: 'Hep Bligh\'s letter', kind: 'quest', rarity: 'common', stack: false, value: 0, icon: { shape: 'letter', a: '#e8dcc0', b: '#2a4a6a' }, desc: 'Folded small and tied with net twine. To Sal Mudge, Conch Key. By Gammer.' },
  { id: 'gm_smoked_kelp', name: 'Smoked kelp', kind: 'food', rarity: 'common', stack: true, value: 26, icon: { shape: 'bread', a: '#3a4a2a', b: '#8a8a4a' }, desc: 'Cut from Gammer\'s grazing on the coasts, smoked on the Back. Salt and dark, and it keeps a month.', heal: 200, stats: 'Restores 200 health.' },
];

// ---------------------------------------------------------------- Riding High: Agnes
const agnesNodes: Record<string, DNode> = {
  ag0: {
    text: 'You came out on the Back\'s boat. Mind the boards by the rail, they\'re wet till noon.',
    options: [
      { text: 'What is this place?', next: 'agWhat' },
      { text: 'Something\'s wrong. I can see it on you.', next: 'ag1', cond: (g) => !at(g, HIGH) },
      { text: 'Bye.' },
    ],
  },
  agWhat: { text: 'Scutton. The Back, if you were born on it. We\'re on Gammer. She\'s a turtle, before you ask. All of her.', next: 'agWhat2' },
  agWhat2: { text: 'She was swimming round Morrow before Callis had a name. Sit on the Brow with Hep Bligh if you want the long version. Take a cushion.', next: 'ag0' },
  ag1: { text: 'She\'s riding high. Lean over the bow and look at the marks, if you\'ve the stomach. Two hands over mine. She can\'t get her head down to the kelp.', next: 'ag2' },
  ag2: { text: 'The Assembly\'s woman says it\'s the white in her settling. Like the towers in Callis. She\'s measured it, so it must be so.', next: 'ag3' },
  ag3: {
    text: 'When the trim\'s off, it\'s the Back\'s custom that someone not of the Back counts the bays. So nobody can say a Scutt counted short. Hep Bligh names the counter. She\'s on the Brow.',
    options: [
      { text: 'I\'ll go and see Hep.', effect: (g) => g.setStage(HIGH, 'hep') },
      { text: 'Not now.' },
    ],
  },
  agWait: {
    text: (g) => {
      const s = at(g, HIGH);
      return s === 'hep' ? 'Hep\'s on the Brow, over her neck. You\'ll hear the brush before you see her.'
        : s === 'count' ? 'The Hollow\'s under this floor. The stair\'s at the back. Count, and come and tell me.'
          : s === 'fen' ? 'Fen\'s up the lookout. Don\'t let him talk you deaf.'
            : s === 'cold' ? 'Cold Harbour? What would you want with Cold Harbour?'
              : 'The Assembly\'s woman is at the tail with her callipers. She measures everything but the time.';
    },
  },
  ag4: { text: 'Well? Eighteen bays.', options: [{ text: 'Eleven stones. Seven bays scraped clean. And this was under the dust.', next: 'ag5' }] },
  ag5: { speaker: 'narrator', text: 'She takes the tag and turns it to the light. C.H., cut into tin. She looks at it longer than it takes to read.', next: 'ag6' },
  ag6: { text: 'Cold Harbour. So the Brethren\'s runners have been aboard. At night, while we lay off. They\'d take the black out of your teeth.', next: 'ag7' },
  ag7: { text: 'And Fen\'ll tell you he\'s leaving. He\'s told me since he was nine. Callis has towers. Don\'t let him make you a reason for anything.', options: [{ text: 'I\'ll talk to Fen.', effect: (g) => g.setStage(HIGH, 'fen') }] },
  // The choice
  ag8: { speaker: 'narrator', text: 'You lay the runners\' tally on her table. She reads it without her glasses. She doesn\'t need them for this.', next: 'ag9' },
  ag9: { text: 'Thirty a weight. I thought I\'d done well out of them. If I\'d known Callis was buying I\'d have rowed it there myself.', next: 'ag10' },
  ag10: { text: 'Forty marks, every time we lie off Callis. The Back\'s never paid anyone for the sea. We had nothing they wanted but the black.', next: 'ag11' },
  ag11: {
    text: 'So. You counted. What does the counter say?',
    options: [
      { text: 'I\'ll buy the stones back. (300 marks)', cond: (g) => g.marks >= 300, next: 'agBought', moral: { id: 'gmTrim:bought', tr: { generosity: 2, compassion: 1 }, npc: { gm_agnes: 20, gm_ines: -5 } } },
      { text: 'Let Ines cut the white. No dues, and no black.', next: 'agCut', moral: { id: 'gmTrim:cut', tr: { greed: 1 }, npc: { gm_ines: 20, gm_hep: -10 } } },
      { text: 'Tell the Back. Every house has a stone to give.', next: 'agHearths', moral: { id: 'gmTrim:hearths', a: 2, tr: { honesty: 2, courage: 1 }, npc: { gm_fen: 20, gm_agnes: 5 } } },
      { text: 'I need to think.' },
    ],
  },
  agBought: {
    text: 'Dunstan can fetch them back from Cold Harbour next round. And the dues are still owed, so we\'ll stop calling at Callis Roads. She won\'t mind. The kelp\'s poor there.',
    next: 'agBought2',
  },
  agBought2: { text: 'Nobody needs to know where they went, then. Thank you. I don\'t say that often. Ask Fen.', options: [{ text: 'Goodbye, Agnes.', effect: (g) => end(g, 'bought') }] },
  agCut: { text: 'A sixth of her. For forty marks a call.', next: 'agCut2' },
  agCut2: { speaker: 'narrator', text: 'She looks at the floor, at what\'s under it.' },
  agCut3: { text: 'She won\'t feel it, they say. That\'s what they say about everything. I\'ll tell Ines she can start at the crown. The Back\'s trim is the Assembly\'s business now.', options: [{ text: 'It was that or the dues.', effect: (g) => end(g, 'cut') }] },
  agHearths: { text: 'Every hearth on the Back is a stone of black. My grandmother\'s grandmother had them laid that way. In case.', next: 'agHearths2' },
  agHearths2: { text: 'I\'ll tell them in the Long Room tonight. All of it. Then Fen can have the marks. He\'ll read them wrong for a year. That\'s how you learn.', options: [{ text: 'He\'ll be good at it.', effect: (g) => end(g, 'hearths') }] },
  agAfter: {
    text: (g) => (g.flag(HIGH) === 'bought' ? 'Seven stones back in the Hollow. She\'s down to my mark and eating like a horse. We don\'t call at Callis now. Fen sulks about it.'
      : g.flag(HIGH) === 'cut' ? 'She\'s down to her kelp. There\'s a scar on her crown the size of my kitchen, and a man from the Collegium in my best chair. I\'m told it\'s progress.'
        : 'The marks are Fen\'s. I sit in the Long Room and tell him he\'s doing it wrong. Every house on the Back cooks on the floor now. Nobody minds. Well. Nobody says.'),
  },
};
function end(g: GameApi, how: 'bought' | 'cut' | 'hearths'): void {
  if (how === 'bought') g.addMarks(-300);
  g.setFlag(HIGH, how);
  g.setFlag('gmTrim', how);
  g.addMarks(how === 'bought' ? 200 : 420);
  g.give('gm_smoked_kelp', 3);
  g.take('gm_tag');
  g.setStage(HIGH, 'done');
}
agnesNodes.agCut2.next = 'agCut3';

// ---------------------------------------------------------------- Hep, on the Brow
const hepNodes: Record<string, DNode> = {
  hp1: { speaker: 'narrator', text: 'An old woman sits on the worn shell over Gammer\'s neck, with a bucket and a scrubbing brush. Below her an eye the size of a cartwheel opens, looks at you, and shuts.', next: 'hp2' },
  hp2: { text: 'She does that. Sit down. Agnes sent you to count, did she? Then you\'d better know what you\'re counting.', next: 'hp3' },
  hp3: { text: 'Her kind grazed the white. It comes down the rivers out of the Sunder in chips, and it floats. A young one eats it and grows her shell round it. The white lifts. So she grew, and she never sank.', next: 'hp4' },
  hp4: { text: 'And she can\'t dive, and she can\'t stop. She eats kelp along the coasts. Riding high, she can\'t get her head down to it.', next: 'hp5' },
  hp5: { text: 'Four hundred years ago the first of us found her starving. Riding like a cork. They laid black in the hollows of her shell to bring her down. Eighteen bays. She\'s carried us since.', options: [{ text: 'That\'s a bargain.', next: 'hp6' }, { text: 'Did anyone ask her?', next: 'hp6b' }] },
  hp6: { text: 'It is. We keep her trim and she keeps us. Nobody\'s written it down. Nobody\'s needed to.', next: 'hp7' },
  hp6b: { text: 'She opened that eye at them, the story goes, and shut it again. Same as she did at you. Take that how you like.', next: 'hp7' },
  hp7: { text: 'The Hollow\'s under the Trim House. Count the bays and count the stones. Then tell Agnes, and nobody else.', options: [{ text: 'I\'ll count them.', effect: (g) => { g.setFlag('gmHepMet', 1); g.setStage(HIGH, 'count'); } }] },
  hpChat: {
    text: (g) => (at(g, HIGH) === 'done' ? (g.flag(HIGH) === 'cut' ? 'She\'s eating. That\'s what matters, they tell me. I scrub round the scar. She doesn\'t seem to notice it. I do.' : 'She\'s eating. Hear that? Like a cart going over gravel. Best sound on the sea.') : 'Barnacles grow on her eyelids if nobody scrubs them. So somebody scrubs them.'),
    options: [
      { text: 'Whose is the brass in the Trim House doorframe?', next: 'hpGale' },
      { text: 'Who fished off the stern?', next: 'hpJory' },
      { text: 'Bye.' },
    ],
  },
  hpJory: { text: 'Jory. Forty years on that stage, in all weathers. He said if you sat still long enough she\'d carry you past every fish in the sea.', next: 'hpJory2' },
  hpJory2: { text: 'Use it. He\'d sooner it was used than kept. Mind his stool, the leg\'s loose. It always was.', next: 'hpChat' },
  hpGale: { text: 'A south point, off a compass. Someone nailed it there so the Back would know which way south was. As if we didn\'t. She was a girl when she did it, whoever she was.', next: 'hpChat' },
  // Letters on the Round
  lt1: { text: 'You\'re going round with her a while? Then you\'ll pass Conch Key. Would you take a letter? Nan Tasker\'s boat brings them, but I\'d sooner it went by hand this time.', next: 'lt2' },
  lt2: { text: 'Sal Mudge. We\'ve written every round for forty-one years. Never met. She can\'t leave her beach and I can\'t leave this one.', next: 'lt3' },
  lt3: { text: 'Her last was the kindest thing anyone\'s sent me. About Jory. My husband. He went in the winter. Sal never had a good word for Jory in forty years, and now this. Fen read it me twice.', options: [{ text: 'I\'ll take it to her.', effect: (g) => { g.give('gm_letter'); g.setStage(LETTERS, 'sal'); } }, { text: 'Not this round.' }] },
  ltWait: { text: (g) => (at(g, LETTERS) === 'sal' ? 'Conch Key. Sal sits by the turtle beach. Read it to her if Nan\'s not about. Her eyes are worse than mine.' : 'Is she well? Don\'t tell me if she isn\'t.') },
  ltAfter: {
    text: (g) => (g.flag(LETTERS) === 'meet'
      ? 'She came out on Nan\'s boat. Sat where you\'re sitting. Called Jory a fool to my face. First time anyone\'s said his name to me since the winter. I laughed till I had to hold the rail.'
      : 'Sal\'s last was kind again. She\'s gone soft in her old age. I\'ve kept them all in a tin. I read the old sharp ones, some nights, when I want to hear her.'),
  },
};

// ---------------------------------------------------------------- Fen, up the lookout
const fenNodes: Record<string, DNode> = {
  fn1: { text: 'You\'ve been in the Hollow. It\'s on your knees.', next: 'fn2' },
  fn2: { text: 'Before you ask: no runners came aboard. Nobody comes aboard without Dunstan seeing, and Dunstan sees everything. It\'s his only joy.', next: 'fn3' },
  fn3: { text: 'I rowed her. Three nights at Cold Harbour, last spring. The boat so low I was bailing with my hat. She said it was for the dues.', options: [{ text: 'What dues?', next: 'fn4' }] },
  fn4: { text: 'Forty marks every time we lie off Callis. The Assembly calls Gammer a vessel now. Ask the woman at the tail why.', next: 'fn5' },
  fn5: { text: 'Gran\'s never asked anyone for anything. She\'d sooner sell the floor out from under herself. So she did.', options: [{ text: 'Who did she sell it to?', next: 'fn6' }] },
  fn6: { text: 'Somebody at the runners\' shed. I stayed in the boat. If you want it in writing, it\'ll be on their tally board. Ruth Hender rows from Cold Harbour when Gammer calls.', options: [{ text: 'I\'ll go and look.', effect: (g) => g.setStage(HIGH, 'cold') }] },
  fnChat: {
    text: (g) => (g.flag(HIGH) === 'hearths' ? 'Gran\'s marks. Mine, I mean. I read them twice a round and once more when nobody\'s looking. Callis can keep its towers.'
      : g.flag(HIGH) === 'bought' ? 'We don\'t call at Callis now. I watch it go by from up here. It looks smaller than I thought.'
        : 'Weed off the port bow, gulls on the starboard. That\'s the news. That\'s always the news.'),
  },
};

// ---------------------------------------------------------------- Ines, at the tail
const inesNodes: Record<string, DNode> = {
  in1: { text: 'You\'re the counter. Agnes told me. She tells me things in the hope I\'ll write them down wrong.', next: 'in2' },
  in2: { text: 'Here\'s something you can tell her. I can bring Gammer down two hands by next round without a stone of black. Cut a sixth of the white out of her shell, along the old seams. Her shell\'s dead, like a nail. She wouldn\'t feel it.', options: [{ text: 'And the white goes to Callis.', next: 'in3' }, { text: 'Why are there dues at all?', next: 'in4' }] },
  in3: { text: 'To the Collegium. And the Assembly waives the dues for a vessel that gave it the white. My paper gets written. Everyone\'s trim.', options: [{ text: 'Why are there dues at all?', next: 'in4' }] },
  in4: { text: 'Because the Works Committee read my report. "Carries goods and people between harbours." Which she does. I wrote what I saw.', next: 'in5' },
  in5: { text: 'I didn\'t think anyone would read it. Nobody reads them. Tell Agnes she can have the cut if she wants it.', options: [{ text: 'I\'ll tell her.', effect: (g) => g.setStage(HIGH, 'agnes3') }] },
  inChat: {
    text: (g) => (g.flag(HIGH) === 'cut' ? 'The paper went to the Collegium. They\'ve asked for more white. I\'ve told them she isn\'t a quarry. They\'ve asked again.' : 'Thirteen and a half blocks from the keel to the waterline. I measure it every call. I measure everything. It\'s easier than deciding things.'),
  },
};

// ---------------------------------------------------------------- Dunstan, at the landing
const dunstanTree: DialogueTree = {
  start: () => 'du1',
  nodes: {
    du1: {
      text: () => {
        const p = gammerPose();
        if (p.calling !== null) return `We're lying off ${callName(p.calling)}. ${span(p.secs)} and she's away. Want rowing in?`;
        return `We're between calls. ${callName(p.next)} next, in ${span(p.secs)}. You can always swim. People do. Then they climb up my steps dripping and I mop it.`;
      },
      options: [
        { text: 'Row me ashore.', cond: () => gammerPose().calling !== null, effect: (g) => { if (!g.gammerBoat('ashore')) g.toast('She\'s moving. Dunstan won\'t row out of a harbour she isn\'t lying off.'); } },
        { text: 'Where does she go?', next: 'du2' },
        { text: 'Bye.' },
      ],
    },
    du2: { text: 'Callis Roads, Cold Harbour, all the way round the top and down the far side to Saltpenny Key, then Conch Key, and back to Callis. Three days. Same every time. Same for four hundred years.', next: 'du3' },
    du3: { text: 'Nobody steers her. You don\'t steer a grandmother. You go where she\'s going.', next: 'du1' },
  },
};

// ---------------------------------------------------------------- Mercy, in the schoolroom
const mercyTree: DialogueTree = {
  start: () => 'me1',
  nodes: {
    me1: {
      text: 'They learn the Round before they learn their letters. Callis for the rope, Cold Harbour for the stone, Saltpenny for the salt, and Conch Key for home.',
      options: [{ text: 'Is that all of it?', next: 'me2' }, { text: 'Bye.' }],
    },
    me2: { text: 'There\'s a verse I don\'t teach. "And Whitlow for the bell." It\'s not on any chart. My grandmother sang it. When I asked her where Whitlow was, she said, "Where the bell is."', next: 'me3' },
    me3: { text: 'The children sing it anyway. Children always find the verse you didn\'t teach.' },
  },
};

// ---------------------------------------------------------------- the rowers
const rowerTree = (call: string, hello: string, more?: string): DialogueTree => ({
  start: (g) => (call === 'callis' && g.flag(HIGH) === 'bought' ? 'no' : 'r1'),
  nodes: {
    r1: {
      text: () => `${hello} ${herTime(call)}`,
      options: [
        { text: 'Row me out to her.', effect: (g) => { if (!g.gammerBoat('out', call)) g.toast('She isn\'t in yet. The Back\'s boat goes out when she\'s coming in or lying off.'); } },
        { text: 'What is she?', next: 'r2' },
        { text: 'Bye.' },
      ],
    },
    r2: { text: more ?? 'Gammer. A turtle with a village on her back, and she swims round Morrow every three days. I row for the Back. Somebody has to.', next: 'r1' },
    no: { text: 'She doesn\'t call here now. The dues. You\'ll want Cold Harbour, or the Keys. I row fish for the market these days. Fish don\'t talk to you.' },
  },
});

// ---------------------------------------------------------------- Letters on the Round: Sal and Nan
const salNodes: Record<string, DNode> = {
  sl1: { text: 'A letter by hand? Nobody brings them by hand. Nan\'s out with the boat. You\'ll have to read it me.', next: 'sl2' },
  sl2: { speaker: 'narrator', text: '"Sal. Thank you for what you said about Jory. You never had a good word for him in forty years and I know what it cost you. It\'s quiet on the Brow. She\'s eating well. Your friend, Hep."', next: 'sl3' },
  sl3: { text: 'What I said about Jory? I said he was a fool and I was sorry he was dead. I said it just like that, and Nan wrote it down.', options: [{ text: 'Then who wrote the kind part?', next: 'sl4' }] },
  sl4: { text: 'Ask Nan. She\'s on the quay when Gammer comes in. She\'s on the quay when Gammer isn\'t, come to that.', options: [{ text: 'I\'ll ask her.', effect: (g) => { g.take('gm_letter'); g.setStage(LETTERS, 'nan'); } }] },
  slWait: { text: (g) => (at(g, LETTERS) === 'nan' ? 'Nan\'s on the quay. Ask her what she wrote.' : 'Well? What did she say?') },
  sl5: { text: 'Well? What\'s she been writing?', options: [{ text: 'Kinder than you said it. Since Jory died.', next: 'sl6' }] },
  sl6: { text: 'Kinder.', next: 'sl7' },
  sl7: { speaker: 'narrator', text: 'She looks out at the beach. A long time.', next: 'sl8' },
  sl8: {
    text: 'Hep would know it wasn\'t me if she\'d her wits about her. She hasn\'t, I suppose. Grief does that. So what do I do? You tell me. You read the thing.',
    options: [
      { text: 'Go out to her. Say it to her face, the way you\'d say it.', next: 'slMeet', moral: { id: 'gmLetters:meet', a: 1, tr: { honesty: 2, courage: 1 }, npc: { sal_mudge: 15, gm_hep: 15, gm_nan: -5 } } },
      { text: 'Let Nan keep writing them. Hep needs kind ones this year.', next: 'slKept', moral: { id: 'gmLetters:kept', tr: { compassion: 2, deception: 1 }, npc: { gm_nan: 15, sal_mudge: 5 } } },
    ],
  },
  slMeet: { text: 'Forty-one years. Tonight\'s a hatching night. A nest\'ll come up with nobody counting it.', next: 'slMeet2' },
  slMeet2: { text: 'Well. Turtles managed before me. Tell Nan to wait for me with the boat.', options: [{ text: 'I\'ll tell her.', effect: (g) => lettersEnd(g, 'meet') }] },
  slKept: { text: 'Nan always did have the better hand. Tell her to go on, then. And tell her Hep still writes "Your friend". She can leave that bit as it is.', options: [{ text: 'I\'ll tell her.', effect: (g) => lettersEnd(g, 'kept') }] },
  slAfter: {
    text: (g) => (g.flag(LETTERS) === 'meet'
      ? 'I sat on that turtle\'s neck with Hep Bligh and we were rude to each other for an hour. Best hour I\'ve had in years. Missed a nest. Eleven of them reached the water without me. Nan counted. Nan says.'
      : 'Nan read me Hep\'s last. She says the sea\'s been kind. I said to tell her I\'m glad. Nan wrote something longer. I let her.'),
  },
};
function lettersEnd(g: GameApi, how: 'meet' | 'kept'): void {
  g.setFlag(LETTERS, how);
  g.addMarks(280);
  g.setStage(LETTERS, 'done');
}

const nanNodes: Record<string, DNode> = {
  nt1: { text: 'You took Hep\'s letter to Sal. I heard. Everybody on the Keys heard.', next: 'nt2' },
  nt2: { text: 'Hep buried Jory in the winter. Off the stern, the way the Back does it. Then Sal\'s letter came, and it said he was a fool. I couldn\'t row out with that. So I wrote what Sal would\'ve said if she could say it.', next: 'nt3' },
  nt3: { text: 'I\'ve done every one since. Kinder. Sal says "tell her she\'s old" and I write "I think of you". It\'s not a lie. It\'s what she means.', options: [{ text: 'Sal ought to decide that.', next: 'nt4' }, { text: 'It\'s still not hers.', next: 'nt4' }] },
  nt4: { text: 'Then go and let her. I\'ll row whatever she says, either way. I always have.', options: [{ text: 'I will.', effect: (g) => g.setStage(LETTERS, 'decide') }] },
};

// ---------------------------------------------------------------- quests
const quests: Record<string, QuestDef> = {
  [HIGH]: {
    id: HIGH, name: 'Riding High', region: 'morrow', depth: 'quest',
    notes: (g, s) => {
      if (s === 'hep') return 'Gammer, the great turtle the Backfolk live on, is riding two hands high and can\'t get her head down to her kelp. Agnes Scutt, the Trimmer, wants someone not of the Back to count the ballast. Hep Bligh, on the Brow over Gammer\'s neck, names the counter.';
      if (s === 'count') return 'Hep Bligh told me what Gammer is: a turtle who grew round the white she ate, so she floats too high to feed unless she carries ballast. The Back laid black in eighteen bays in her shell to bring her down. The Hollow is under the Trim House. Count the bays and the stones.';
      if (s === 'agnes2') return 'Eighteen bays. Eleven stones of black. Seven bays scraped bright, and in one of them a tin tag cut C.H. Agnes Scutt should hear it first.';
      if (s === 'fen') return 'Agnes blamed the Brethren\'s runners at Cold Harbour, and talked a great deal about her grandson Fen wanting to leave. Fen is up the lookout.';
      if (s === 'cold') return 'Fen rowed Agnes and the black to Cold Harbour three nights last spring, to pay the Assembly\'s anchorage dues. The runners\' tally board at Cold Harbour will say who bought it. Ruth Hender rows the Back\'s boat there when Gammer calls.';
      if (s === 'ines') return 'The runners\' tally: "Back black, 7 wt @ 30, A.S.", and under it, "to the Works, Callis, @ 900". The Assembly\'s dues were paid with black the Assembly bought. Ines Coll, the Assembly\'s naturalist, is aboard at Gammer\'s tail.';
      if (s === 'agnes3') return 'Ines Coll can bring Gammer down without black by cutting a sixth of the white from her shell; the Assembly would waive the dues. Her own report is why there are dues. Agnes Scutt is waiting in the Trim House.';
      const f = g.flag(HIGH);
      return f === 'bought' ? 'I bought the seven stones back for the Back. Gammer is down to her kelp. The dues are still owed, so she no longer calls at Callis Roads.'
        : f === 'cut' ? 'Ines Coll cut the white from Gammer\'s shell. The dues are waived, Gammer feeds, and the Back\'s trim is the Assembly\'s business now.'
          : 'Agnes told the Long Room, and every house on the Back carried its hearthstone down to the Hollow. Fen Scutt reads the marks now.';
    },
    objectives: (g, s) => (s === 'hep' ? [{ text: 'Find Hep Bligh on the Brow', marker: 'gm_hep' }]
      : s === 'count' ? [{ text: 'Count the bays in the Hollow, under the Trim House', marker: 'gmBays' }]
        : s === 'agnes2' ? [{ text: 'Tell Agnes Scutt what you counted', marker: 'gm_agnes' }]
          : s === 'fen' ? [{ text: 'Talk to Fen Scutt at the lookout', marker: 'gm_fen' }]
            : s === 'cold' ? [{ text: 'Read the runners\' tally at Cold Harbour', marker: 'gmColdTally' }]
              : s === 'ines' ? [{ text: 'Find Ines Coll at Gammer\'s tail', marker: 'gm_ines' }]
                : s === 'agnes3' ? [{ text: 'Go back to Agnes Scutt in the Trim House', marker: 'gm_agnes' }] : []),
    marks: (g, s): Marks => (!s ? { gm_agnes: '!' } : s === 'hep' ? { gm_hep: '?' } : s === 'agnes2' || s === 'agnes3' ? { gm_agnes: '?' } : s === 'fen' ? { gm_fen: '?' } : s === 'ines' ? { gm_ines: '?' } : {}),
    walk: { cast: ['gm_agnes', 'gm_hep', 'gm_fen', 'gm_ines'] },
  },
  [LETTERS]: {
    id: LETTERS, name: 'Letters on the Round', region: 'morrow', depth: 'quest',
    notes: (g, s) => {
      if (s === 'sal') return 'Hep Bligh and Sal Mudge of Conch Key have written every round for forty-one years and never met. Sal\'s last letter, about Hep\'s husband Jory, was kinder than anything she\'s sent before. I\'m carrying Hep\'s answer to Sal at Conch Key.';
      if (s === 'nan') return 'Sal says she called Jory a fool, and Nan Tasker, Conch Key\'s rower, wrote it down. Somebody changed it. Nan is on the quay.';
      if (s === 'decide') return 'Nan has written Sal\'s letters kinder than Sal said them, ever since Jory died. Sal Mudge should decide what to do about it.';
      return g.flag(LETTERS) === 'meet' ? 'Sal Mudge went out on Nan\'s boat to meet Hep Bligh, at last. She missed a hatching night to do it.' : 'Nan Tasker goes on writing Sal\'s letters kinder than Sal says them. Hep keeps the old sharp ones in a tin.';
    },
    objectives: (g, s) => (s === 'sal' ? [{ text: 'Take Hep\'s letter to Sal Mudge on Conch Key', marker: 'sal_mudge' }]
      : s === 'nan' ? [{ text: 'Ask Nan Tasker on Conch Key\'s quay', marker: 'gm_nan' }]
        : s === 'decide' ? [{ text: 'Go back to Sal Mudge', marker: 'sal_mudge' }] : []),
    marks: (g, s): Marks => (!s && g.flag('gmHepMet') ? { gm_hep: '!' } : s === 'sal' || s === 'decide' ? { sal_mudge: '?' } : s === 'nan' ? { gm_nan: '?' } : {}),
    walk: { cast: ['gm_hep', 'sal_mudge', 'gm_nan'], from: { flags: { gmHepMet: 1 } } },
  },
};

// ---------------------------------------------------------------- things aboard (live: they go where she goes)
/** A thing at a spot aboard, its place and floor read as she swims. */
const onHer = (o: Omit<WorldThing, 'x' | 'z' | 'y' | 'land'> & { spot: string; dx?: number; dz?: number }): WorldThing => {
  const p = live(o.spot, o.dx ?? 0, o.dz ?? 0);
  const { spot, dx: _x, dz: _z, ...rest } = o;
  return { land: 'morrow', ...rest, get x() { return p[0]; }, get z() { return p[1]; }, get y() { return liveY(spot); } } as WorldThing;
};

const things: WorldThing[] = [
  onHer({ id: 'gmBays', spot: 'bays', label: 'Count the ballast bays', radius: 4.5, when: (g) => at(g, HIGH) === 'count',
    use: (g) => {
      g.toast('Eighteen bays, nine down each side, boarded and dry. Eleven hold a stone of black, dull as coal and heavier than it looks. Seven are empty, the boards in them scraped bright where something was dragged out. In the dust of the last, a tin tag on a loop of wire: C.H.');
      g.give('gm_tag');
      g.setStage(HIGH, 'agnes2');
    } }),
  onHer({ id: 'gmMarks', spot: 'marks', label: 'Look at the waterline marks', radius: 3.5, read: 'gmMarks' }),
  onHer({ id: 'gmRoundBoard', spot: 'roundBoard', label: 'Read the board by the schoolroom door', radius: 2.4, read: 'gmRound' }),
  onHer({ id: 'gmSouth', spot: 'galePoint', label: 'Look at the brass in the doorframe', radius: 2, read: 'gmSouth' }),
  onHer({ id: 'gmJory', spot: 'jorySlate', label: 'Read the slate on the rail', radius: 2.2, read: 'gmJory' }),
  onHer({ id: 'gmDues', spot: 'dues', label: 'Read the Assembly\'s notice', radius: 2.4, read: 'gmDues' }),
  onHer({ id: 'gmEye', spot: 'eye', label: 'Look into Gammer\'s eye', radius: 4,
    use: (g) => g.toast(g.flag(HIGH) && at(g, HIGH) === 'done'
      ? 'The eye opens. Dark gold, very old. Below you her jaw works at a mouthful of kelp, slowly, like someone in no hurry at all.'
      : 'The eye opens. Dark gold, very old, and it looks at you as long as you look at it. Then it shuts, slowly, and she swims on.') }),
  { land: 'morrow', id: 'gmColdTally', x: COLD_TALLY.x + 2, z: COLD_TALLY.z, label: 'Look through the runners\' old tallies', radius: 2.2, when: (g) => at(g, HIGH) === 'cold',
    use: (g) => {
      g.toast('Under this season\'s chalk, older lines in ink, last spring\'s: "Back black, 7 wt @ 30, A.S." And under that, in a neater hand: "to the Works, Callis, @ 900." Somebody made a great deal of money between those two lines.');
      g.setStage(HIGH, 'ines');
    } },
];

const readables = {
  gmMarks: {
    title: 'The waterline marks',
    body: (g: GameApi) => 'Rings painted round her bow where the shell meets the sea, white and dark by turns, with initials beside each: H.S., M.S., W.S., down to A.S., the newest. '
      + (at(g, HIGH) === 'done' ? 'The sea laps at A.S. again.' : 'The sea is two hands below A.S.'),
  },
  gmRound: {
    title: 'Chalked by the schoolroom door',
    body: 'THE ROUND. Callis for the rope. Cold Harbour for the stone. Saltpenny for the salt. Conch Key for home.\n\nUnderneath, small, in a child\'s hand, rubbed out and written in again: and Whitlow for the bell.',
  },
  gmSouth: {
    title: 'In the Trim House doorframe',
    body: 'The south point off a brass compass, nailed into the frame with three copper tacks, its tip pointing down at the floor. Beside it someone has scratched a single letter, very small: Y.',
  },
  gmJory: {
    title: 'A slate on the stern rail',
    body: 'Chalked in a big square hand, and gone over so many times the old lines show through:\n\nOFF THE HELD: mackerel, sea bass. Cold hands.\nOFF CALLIS: flounder, shrimp. Not worth the bait.\nOFF THE KEYS: mahi-mahi, barracuda, stingray. The little striped ones for the children.\nTUNA: anywhere, if she\'s going slow and you\'re not.\n\nAt the bottom, smaller: HEP. FISH IN THE BOX.',
  },
  gmDues: {
    title: 'A notice on the landing',
    body: 'ASSEMBLY OF CALLIS. WORKS COMMITTEE.\nAnchorage, Callis Roads: forty marks a call, the vessel GAMMER. Payable on arrival. By order.\n\nUnder it, in pencil, a column of dates, each ticked "paid", and a gap where last spring should be.',
  },
};

export const GAMMER_CONTENT: RegionContent = {
  id: 'gammer', items, npcs, quests, things, readables,
  dialogue: {
    gm_agnes: { start: (g) => { const s = at(g, HIGH); return s === 'agnes2' ? 'ag4' : s === 'agnes3' ? 'ag8' : s === 'done' ? 'agAfter' : s ? 'agWait' : 'ag0'; }, nodes: agnesNodes },
    gm_hep: {
      start: (g) => {
        if (at(g, HIGH) === 'hep') return 'hp1';
        const l = at(g, LETTERS);
        if (!l && g.flag('gmHepMet')) return 'lt1';
        return l === 'done' ? 'ltAfter' : l ? 'ltWait' : 'hpChat';
      },
      nodes: hepNodes,
    },
    gm_fen: { start: (g) => (at(g, HIGH) === 'fen' ? 'fn1' : 'fnChat'), nodes: fenNodes },
    gm_ines: { start: (g) => (at(g, HIGH) === 'ines' ? 'in1' : 'inChat'), nodes: inesNodes },
    gm_dunstan: dunstanTree,
    gm_mercy: mercyTree,
    gm_wat: rowerTree('callis', 'The Back\'s boat, for Gammer.'),
    gm_ruth: rowerTree('cold', 'The Back\'s boat.', 'Gammer. She comes in under the cliffs, and the runners go quiet. Even they\'ve the sense to.'),
    gm_joby: rowerTree('salt', 'Back\'s boat! Gammer\'s!', 'Gammer! She\'s been swimming round since before the Brethren. Captain Uzzell said a Brethren ship once tried to board her. She just went on.'),
    gm_nan: {
      start: (g) => (at(g, LETTERS) === 'nan' ? 'nt1' : 'r1'),
      nodes: { ...rowerTree('conch', 'The Back\'s boat. Letters out, letters in.', 'The Big Mother, we call her. Old Shell on the beach was one of hers, Sal says. Sal says a lot.').nodes, ...nanNodes },
    },
  },
  hooks: (D) => {
    hook(D, 'sal_mudge', (g) => { const s = at(g, LETTERS); return s === 'sal' ? 'sl1' : s === 'nan' ? 'slWait' : s === 'decide' ? 'sl5' : undefined; }, salNodes);
    if (D.sal_mudge.nodes.ctAfter?.options) addOption(D, 'sal_mudge', 'ctAfter', { text: 'About Hep Bligh.', next: 'slAfter', cond: (g) => at(g, LETTERS) === 'done' });
  },
};
