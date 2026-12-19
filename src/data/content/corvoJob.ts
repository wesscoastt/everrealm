import type { DNode, DialogueTree, GameApi } from '../../game/api';
import type { NpcDef } from '../npcs';
import type { QuestDef } from '../quests';
import { at, type Marks } from './kit';
import type { RegionContent } from './types';
import type { WorldThing } from '../places_regional';
import { AX, AZ } from '../../world/ambry';

// THE CORVO JOB (docs/HEIST.md; OWED 4x, the roadmap's January): the heist on the Corvo counting house, planned from
// Nanne Corsini's safe house in the old drying loft at the tanyard on the Far Bank (world/sites.ts, buildAmbryFarBank).
//
// cjPlan (Nanne), "The Corvo Job": Nanne kept the Corvo vault for twenty-two years, until she refused to sign for a
// sealed delivery she wasn't allowed to see, and looked anyway. She wants it out of the vault. You join the crew.
//
// The setup jobs, one at a time from Nanne's board, each a flag on the board ('cj:key', 'cj:plans', 'cj:rota',
// 'cj:cloth', 'cj:boat') that the run reads:
//   cjKey, "Wax and a Key": Master Joos Ruys's key to the clock tower stair, pressed in wax.
//     'ruys'  ask Ruys (ambryPiazza.ts). If you told him the truth in "Two Minutes Fast", he can be asked to look the
//             other way. Otherwise:
//     'nico'  Nico at the fountain falls in for the silver coin he can't reach, and Ruys runs to pull him out.
//     'back'  the wax to Nanne.
//   cjPlans, "The Builders’ Book": Abel Fyfe rebound the counting house's builders' book forty years ago and kept a
//   copy. His price is one night's printing with no Watch on the Rope Walk.
//     'abel'    ask Abel (ambryFarBank.ts).
//     'supper'  the Watch finish their night round at the Last Mile: Marjolein keeps them there all night, for nothing
//               if you found Hendrik for her ("The Dog at the Last Mile"), or for 60 marks of supper and ale.
//     'print'   back to Abel, and the night at the press.
//     'back'    the book to Nanne.
//   cjRota, "The Night Rota": the Corvo night guard drink at the Last Mile on their night off. Gerolf Stam, sergeant
//   of the second watch, keeps the rota in his hat. 'stam' get it by cards (20 marks), by drink (30 marks, and
//   take it from his hat while he sleeps), or by kindness (pay the 45 marks the Corvo are naming him for at the
//   cross; he gives it, and the run can read 'cj:rotaHow' 'kind': he'll be on the door that night). 'back' to Nanne.
//   cjCloth, "Four Gowns": four Corvo clerks' gowns, cut by Cornelis Ploeg, who cuts the Corvo's own every year
//   (ambryWeavers.ts). 'ploeg' ask him; his price follows "Three Ells Short": nothing if you kept his looms going
//   ('quiet'), 60 marks if you had his seal struck ('named'), 120 if you never met. 'gown' the Corvo changed the
//   pattern in the spring, so he needs a gown to copy: the clerks bathe after the counting house shuts and leave
//   their gowns on Pim's pegs at the Baths (ambryBaths.ts): hire one for an hour, or take Lapo Sarti's off the peg.
//   'cut' back to Ploeg. 'back' to Nanne.
//   cjBoat, "Blue Water": the getaway by river, in the Woad House barge (moored below its steps, world/sites.ts).
//   'brecht'   Brecht lends it (ambryDyers.ts); her price follows "The Green Thursday": nothing if her name was
//              cleared ('public'), 40 marks if Wout paid her in private ('private'), 100 if you never met.
//   'wendela'  the barge only hides on a blue day, and the Dyers' river book says whose day is whose: Wendela keeps
//              it, and moves a blue day onto the crew's night, for nothing if you sorted out the swans, else 40 marks.
//   'back'     to Nanne. With all five on the board, the board is full: the run itself is build order 3 on.
//
// cjChart, "What Was in the Vault": each member comes out of the run with the chart and its green stone ('cj_chart',
// data/dungeons.ts Heist.prize), until they've settled it ('cj:end'). Nanne unrolls it in the loft, pays out the
// crew's share, and asks for it. Each member's own choice, in their own book of deeds:
//   'gazette'  give it to Nanne, for Abel Fyfe's press: the Lisse Gazette prints it, and the city reads it Thursday.
//   'bassa'    sell it to the Bassa across the square, through Fenna Vos at the foot of their tower (ambryPiazza.ts).
//   'kept'     keep it, and the stone stays warm in your bag. Nanne is done with you.

// Rewritten 2026-12-12 (side quest bar): Nanne asks why you're in (cj:why = 'coin' | 'vault' | 'nanne'), and the
// chart scene answers it. The wax shows two keys on Ruys's cord: the stair lock was changed the week she was put out.
// A leaf of the vault book is stitched into the pattern gown's lining: Lapo Sarti signed for the sealed crate. The
// barge's hire book shows the Corvo hired it one spring night for "one crate, sealed, from upriver".
// Regraded 2026-12-18 (Blue Water): you read the hire book yourself on the Woad House shelf ('book'), and the line is
// in Tibbe Aelst's hand: Brecht's boy poled the crate for five marks. Tell Brecht ('tell' -> cjTibbe 'told'): she burns
// the page and sends him upriver, and Nanne has your word only. Keep it (cjTibbe 'kept'): Nanne gets the page, and
// Tibbe poles the getaway.
// Regraded 2026-12-18 (The Corvo Job): Nanne's own secret. She says she looked and didn't sign. The leaf in the gown
// lining has her signature too, a spring earlier, on the first crate: she signed that one blind. Ask her about it
// (cj:nanneSigned) and she owns it.
const PLAN = 'cjPlan';
const KEY = 'cjKey';
const PLANS = 'cjPlans';
const ROTA = 'cjRota';
const CLOTH = 'cjCloth';
const BOAT = 'cjBoat';
const HIRE_BOOK = { x: AX - 234.5, z: AZ + 313.5 };
const CHART = 'cjChart';
/** The chart, and how it was settled. */
export const CJ_CHART = 'cj_chart';
export const CJ_END = 'cj:end';
/** The crew's share, paid out at the loft, and what the Bassa pay for the chart on top of it. */
const SHARE = 250;
export const CJ_BASSA = 600;
const P = (dx: number, dz: number): [number, number] => [AX + dx, AZ + dz];

// ---- Where she stands: in the loft, in front of the board (the loft floor stands at 35)
const NANNE = P(174.5, 402.5);
// ---- Gerolf Stam: at the west table by the hearth in the Last Mile's taproom (its floor stands at 27)
const STAM = P(59.5, 431.5);

const LOOK = {
  stam: { skin: '#d8a888', hair: '#6a4a2e', hairStyle: 2, facial: 2, eyes: '#4a3a2a', tunic: '#2a2a3a', trim: '#b8902a', shirt: '#d8d0c0', trousers: '#2a2a2e', boots: '#1e1a16', build: 1.15, age: 0.45 },
  nanne: { frame: 'f' as const, skin: '#e0b494', hair: '#a8a098', hairStyle: 5, eyes: '#3a3a3e', tunic: '#5a5a5e', trim: '#2a2a2e', shirt: '#e8e0d0', trousers: '#2a2a2e', boots: '#1e1a16', gloves: '#2a2a2e', lashes: true, build: 0.9, age: 0.62 },
};
const stand = (p: [number, number], face: [number, number], y?: number) => [{ from: 0, to: 24, at: p, face, anim: 'idle' as const, ...(y !== undefined ? { y } : {}) }];

const npcs: NpcDef[] = [
  { land: 'serra', id: 'cj_nanne', name: 'Nanne Corsini', title: 'Once keeper of the Corvo vault', look: LOOK.nanne, schedule: stand(NANNE, [NANNE[0], NANNE[1] - 4], 35),
    barks: ['Wipe your feet. Not for me. For the chalk.', 'Twenty-two years. I could walk it blind.', 'The key, the plans, the rota, the cloth, the boat.'] },
  { land: 'serra', id: 'cj_stam', name: 'Gerolf Stam', title: 'Sergeant of the Corvo night guard', look: LOOK.stam, schedule: stand(STAM, [STAM[0] - 2, STAM[1]], 27),
    barks: ['Night off. Don’t say the word “bank” to me.', 'Deal me in or leave me be.', 'Second bell comes round soon enough.'] },
];

/** The setup jobs that can be done now (the rest are still being arranged). */
const LIVE = ['cj:key', 'cj:plans', 'cj:rota', 'cj:cloth', 'cj:boat'];
/** What the board says of each setup job. */
const BOARD: [string, string, string][] = [
  ['cj:key', 'The key', 'the clock tower stair'],
  ['cj:plans', 'The plans', 'the builders’ book'],
  ['cj:rota', 'The rota', 'the night guard'],
  ['cj:cloth', 'The cloth', 'four clerks’ gowns'],
  ['cj:boat', 'The boat', 'the getaway'],
];
const boardText = (g: GameApi) => (BOARD.every(([f]) => g.flag(f))
  ? 'Every slot is full: the key, the plans, the rota, the cloth and the boat.'
  : BOARD.map(([f, name, what]) => `${name}, ${what}: ${g.flag(f) ? 'done' : LIVE.includes(f) ? 'not yet' : 'still being arranged'}.`).join(' '));

const nanneNodes: Record<string, DNode> = {
  nc1: { speaker: 'narrator', text: 'The loft smells of the tanyard, like everything here. Somebody has swept it. On the boards, in chalk, a building is drawn floor by floor, with arrows and times and names. A woman of about sixty in a good grey coat gone shiny at the elbows stands in front of it with the chalk in her hand.', next: 'nc2' },
  nc2: { text: 'You came up the stair, so you’re a tanner, or you’re interested. You aren’t a tanner. Nanne Corsini. For twenty-two years I kept the Corvo vault. I know every lock in it, every guard by name, and where each of them likes to stand when he thinks nobody’s counting.', next: 'nc3' },
  nc3: { text: 'In the spring a delivery came down into the vault under seal, and I was told to sign the vault book for it without looking. I looked. I didn’t sign. They put me out the same week, with a pension I keep as long as I keep quiet.', next: 'nc4' },
  nc4: { text: 'I’m going to take it back out. Whatever the Corvo would turn out a keeper of twenty-two years to hide. And as much coin as we can carry, which I’m told is the part most people like.', next: 'nc5' },
  nc5: { text: 'Not tonight. A job like this is done before it’s done. A key. The plans. The guard’s rota. The right clothes. A boat. Each of those makes the night easier. I need people the city trusts, and the city seems to trust you.', options: [
    { text: 'I’m in. For the coin. Most people like that part, you said.', effect: (g) => { g.setFlag('cj:why', 'coin'); g.setStage(PLAN, 'done'); }, next: 'ncWhy' },
    { text: 'I’m in. I want to see what you saw under that seal.', effect: (g) => { g.setFlag('cj:why', 'vault'); g.setStage(PLAN, 'done'); }, next: 'ncWhy' },
    { text: 'I’m in. Twenty-two years, and they put you out for looking.', effect: (g) => { g.setFlag('cj:why', 'nanne'); g.setStage(PLAN, 'done'); }, next: 'ncWhy' },
    { text: 'Not yet.' },
  ] },
  ncWhy: { text: (g: GameApi) => (g.flag('cj:why') === 'coin' ? 'Honest. I can work with honest. The board, then.' : g.flag('cj:why') === 'vault' ? 'Careful what you want to see. I looked once. It was warm through the canvas. The board, then.' : 'Don’t do it for me. I’ll only disappoint you. The board, then.'), next: 'board' },
  board: { text: (g: GameApi) => (BOARD.every(([f]) => g.flag(f))
    ? `Here’s the board. ${boardText(g)} We could go in tonight, the loud way: through the strongroom door in the banking hall, and fight the whole way down. I’d rather we didn’t. Give me time, and the quiet way will be ready.`
    : `Here’s the board. ${boardText(g)}`), options: [
    { text: 'Tell me about the key.', cond: (g: GameApi) => !at(g, KEY), next: 'key1' },
    { text: 'About the key.', cond: (g: GameApi) => at(g, KEY) === 'ruys' || at(g, KEY) === 'nico', next: 'keyWait' },
    { text: 'I have the wax.', cond: (g: GameApi) => at(g, KEY) === 'back', next: 'keyBack' },
    { text: 'Tell me about the plans.', cond: (g: GameApi) => !at(g, PLANS), next: 'pl1' },
    { text: 'About the plans.', cond: (g: GameApi) => ['abel', 'supper', 'print'].includes(at(g, PLANS) ?? ''), next: 'plWait' },
    { text: 'I have the builders’ book.', cond: (g: GameApi) => at(g, PLANS) === 'back', next: 'plBack' },
    { text: 'Tell me about the rota.', cond: (g: GameApi) => !at(g, ROTA), next: 'rt1' },
    { text: 'About the rota.', cond: (g: GameApi) => at(g, ROTA) === 'stam', next: 'rtWait' },
    { text: 'I have the rota.', cond: (g: GameApi) => at(g, ROTA) === 'back', next: 'rtBack' },
    { text: 'Tell me about the cloth.', cond: (g: GameApi) => !at(g, CLOTH), next: 'cl1' },
    { text: 'About the gowns.', cond: (g: GameApi) => ['ploeg', 'gown', 'cut'].includes(at(g, CLOTH) ?? ''), next: 'clWait' },
    { text: 'I have the gowns.', cond: (g: GameApi) => at(g, CLOTH) === 'back', next: 'clBack' },
    { text: 'Tell me about the boat.', cond: (g: GameApi) => !at(g, BOAT), next: 'bt1' },
    { text: 'About the boat.', cond: (g: GameApi) => at(g, BOAT) === 'brecht' || at(g, BOAT) === 'wendela', next: 'btWait' },
    { text: 'The boat’s ready.', cond: (g: GameApi) => at(g, BOAT) === 'back', next: 'btBack' },
    { text: 'Good day.' },
  ] },
  // ---- What was in the vault: the chart, the crew's share, and what's to be done with it
  ch1: { speaker: 'narrator', text: 'Nanne unrolls the chart on the loft floor and weights its corners with whatever comes to hand: the chalk box, a boot, the stone. It is the Hill drawn from underneath, as if the ground were glass. Every forge and furnace the Corvo have bought in the last ten years is marked in red, and a line runs down from each of them to a seam inked in green, far below the city.', next: 'ch2' },
  ch2: { text: 'So that’s what came down under seal in the spring. They’re buying the city’s fires, one at a time, and every one of them sits on that green.', next: 'ch3' },
  ch3: { speaker: 'narrator', text: 'She picks up the stone to move the chart, and puts it down again quickly, and looks at her hand.', next: 'ch4' },
  ch4: { text: (g: GameApi) => (g.flag('cj:why') === 'vault' ? 'It’s warm. It was warm through the canvas, too. You wanted to see it. There it is. Your share is by the stair. The chart is another matter.' : g.flag('cj:why') === 'nanne' ? 'It’s warm. I told myself it was the lamps. You did this for me, you said. Then hear me out on the chart. Your share is by the stair.' : 'It’s warm. I told myself it was the lamps. Your share is in the bag by the stair, as promised. The chart is another matter.'), next: 'ch5' },
  ch5: { text: 'Abel Fyfe prints the Gazette in his cellar. Give it to me, and by Thursday every house in Ambry knows what the Corvo are doing under it. Or the Bassa, across the square, would pay more for it than we took out of the vault, and use it against the Corvo in ways nobody will ever print. Or you keep it. Your hands carried it out. I won’t pretend I’d like either of the last two.', options: [
    { text: 'Take it to Abel. Let the city read it.', next: 'chG',
      effect: (g) => { g.take(CJ_CHART, 1); g.addMarks(SHARE); g.setFlag(CJ_END, 'gazette'); g.setStage(CHART, 'done'); },
      moral: { id: 'cjChart:gazette', a: 8, tr: { honesty: 3, courage: 2 }, npc: { cj_nanne: 30, fb_abel: 15 }, note: 'Gave the Corvo chart to the Lisse Gazette.', major: true } },
    { text: 'The Bassa will pay for it. I’ll sell it to them.', next: 'chB',
      effect: (g) => { g.addMarks(SHARE); g.setStage(CHART, 'bassa'); } },
    { text: 'I’m keeping it.', next: 'chK',
      effect: (g) => { g.addMarks(SHARE); g.setFlag(CJ_END, 'kept'); g.setStage(CHART, 'done'); },
      moral: { id: 'cjChart:kept', a: -2, tr: { loyalty: -3 }, npc: { cj_nanne: -30 }, note: 'Kept the Corvo chart and its green stone.', major: true } },
    { text: 'Let me think about it.' },
  ] },
  chG: { speaker: 'narrator', text: 'Nanne rolls the chart up round the stone, slowly, and ties it with the string off the chalk box. For the first time since you met her, she looks her age.', next: 'chG2' },
  chG2: { text: 'Thursday, then. They’ll know it was me, and I don’t care. Twenty-two years I kept their door. Somebody should keep the city’s.' },
  chB: { text: 'Then you’ll sell it without me. Fenna Vos rings the Bassa bell, at the foot of their tower on the Piazza. She carries more than the time across that square. Take your share. Don’t tell me what they paid.' },
  chK: { speaker: 'narrator', text: 'Nanne looks at you for a long moment. Then she rolls the chart up round the stone and holds it out to you at arm’s length, the way you’d hand someone a lamp you didn’t trust.', next: 'chK2' },
  chK2: { text: 'Take your share and go. I hope you know what you’re carrying. I don’t, and I kept that vault for twenty-two years.' },
  afterG: { text: (g: GameApi) => (g.flag('cj:endSeen') ? 'The Gazette sold out by noon on Thursday. The Corvo had men buying up every copy on the Piazza by one. They were too late. Half the city had read it aloud to the other half.' : 'The board’s wiped. Abel has the chart in his cellar, setting it in type, a line at a time. Come back after Thursday.'),
    options: [{ text: 'Good day.', effect: (g) => g.setFlag('cj:endSeen', 1) }] },
  afterB: { text: 'The board’s wiped. There’s nothing on it for you now.' },
  afterK: { speaker: 'narrator', text: 'Nanne is wiping the board. She doesn’t turn round.' },
  key1: { text: 'The clock tower on the Piazza has a stair inside it that goes down into the counting house, the clerks’ way up to wind the clock. One key. Master Joos Ruys wears it on a cord round his neck and has done for forty years.', next: 'key2' },
  key2: { text: 'I don’t need the key. I need its shape. Press it into this, both sides, and bring it back. Ruys is a decent old man. I’d rather he never knew. Do it however you can.', options: [
    { text: 'I’ll get the shape of it.', effect: (g) => { g.give('cj_wax', 1); g.setStage(KEY, 'ruys'); } },
    { text: 'Later.' },
  ] },
  keyBack: { speaker: 'narrator', text: (g: GameApi) => (g.flag('cj:keyHow') === 'lent'
    ? 'Nanne turns the wax to the light. “Clean. Both sides. He let you, didn’t he? He’d have done it for nobody else.” She writes something on the board and rubs out something else.'
    : 'Nanne turns the wax to the light. “Clean. Both sides. A boy in the fountain. I heard it from here, I think.” She writes something on the board and rubs out something else.'), next: 'keyBack2' },
  keyBack2: { text: 'Two keys. There were two on his cord, and you pressed both. Good. The old one’s mine. This one has the crow on the bow.', next: 'keyBack3' },
  keyBack3: { text: 'They changed the stair lock the week they put me out. You’d have stood at the foot of that stair with my old key in your hand.', next: 'keyBack4' },
  keyBack4: { text: 'I’ll have it cut tonight, by someone who doesn’t ask. That’s the way in, if we go in quietly. The rest of the board is coming. Come back when there’s more chalk on it.', options: [
    { text: 'Good.', effect: (g) => { g.take('cj_wax', 1); g.setFlag('cj:key', 1); g.addMarks(40); g.setStage(KEY, 'done'); } },
  ] },
  bt1: { text: 'When the bells go, the Watch shut the gates and put a guard on every bridge. They can’t shut the river. And nobody stops a dye barge, because nobody wants to stand downwind of one.', next: 'bt2' },
  bt2: { text: 'The Woad House barge goes down to the fields with the spent woad. On a blue day the water is so dark you can’t see a hand under it, never mind four people under a tarpaulin. Brecht Aelst, on Madder Lane. Ask her for the barge.', options: [
    { text: 'I’ll ask Brecht.', effect: (g) => g.setStage(BOAT, 'brecht') },
    { text: 'Later.' },
  ] },
  btWait: { text: (g: GameApi) => (at(g, BOAT) === 'brecht'
    ? 'Brecht Aelst, at the Woad House on Madder Lane. The barge is moored below her steps.'
    : 'Wendela Garance keeps the Dyers’ river book. If the book says our night is blue, the river is blue.') },
  btBack: { speaker: 'narrator', text: (g: GameApi) => (g.flag('cjTibbe') === 'told'
    ? 'You tell Nanne what the hire book said, word for word. The page itself is at the bottom of a woad vat.'
    : 'You give Nanne the page from the hire book. She reads it twice: “The Corvo, by night. One crate, sealed, from upriver, to the water gate. Poled by T. Aelst.”'), next: 'btBack1' },
  btBack1: { text: (g: GameApi) => (g.flag('cjTibbe') === 'told'
    ? 'Your word, then. I’ll take it. A page would have looked better in Abel’s press. A boy’s name would have looked worse.'
    : 'T. Aelst. Brecht’s boy, and he’ll pole for us on the night, and know the way to the water gate because he’s been there. I’ll keep this somewhere the Corvo don’t look.'), effect: (g) => g.take('cj_hirepage', 1), next: 'btBack1b' },
  btBack1b: { text: 'That’s how it came in. On a dye barge, under the stink, where nobody looks. So it goes out the same way. I like that more than I should.', next: 'btBack2' },
  btBack2: { text: 'There’s an old bullion drain out of the vault that comes out at the water gate under the Goldsmiths’ Bridge. The barge waits under the arch, and we go away on the blue water while the Watch stand on the bridge looking for us in the street. That’s the last of it. Everything’s on the board.', options: [
    { text: 'Good.', effect: (g) => { g.setFlag('cj:boat', 1); g.addMarks(40); g.setStage(BOAT, 'done'); } },
  ] },
  cl1: { text: 'Every clerk in the counting house wears the Corvo black: a long gown cut to their pattern, with a brass crow on the breast. A man in that gown can walk past any guard in the building, because guards don’t look at clerks. Nobody does.', next: 'cl2' },
  cl2: { text: 'Four of them. Cornelis Ploeg cuts the Corvo’s gowns every year, at his stall in the Cloth Hall on Loom Street. Whether he’ll cut four more for us depends on what he thinks of you.', options: [
    { text: 'I’ll talk to Ploeg.', effect: (g) => g.setStage(CLOTH, 'ploeg') },
    { text: 'Later.' },
  ] },
  clWait: { text: (g: GameApi) => {
    const s = at(g, CLOTH);
    if (s === 'ploeg') return 'Cornelis Ploeg, at his stall in the Cloth Hall arcade, on Loom Street.';
    if (s === 'gown') return 'The clerks bathe at the Great Bath when the counting house shuts, and their gowns hang on pegs on the loggia. The towel boy minds them.';
    return 'You have a gown? Then Ploeg has some cutting to do.';
  } },
  clBack: { speaker: 'narrator', text: 'Nanne holds one of the gowns up against herself and finds the lining stiff. Ploeg copied the pattern gown stitch for stitch, pocket and all, and what was in its pocket: a leaf of the vault book.', next: 'clBack1b' },
  clBack1b: { speaker: 'narrator', text: '“Received, under seal, one crate. Not opened. L. Sarti, night clerk.” Above it, a spring earlier, the same words in a firmer hand: “N. Corsini, keeper.”', next: 'clBack1c' },
  clBack1c: { text: 'Lapo. I trained him. He signed what I wouldn’t. Of course he did. He has four children and a pension coming.', options: [
    { text: 'There’s a line above his, Nanne. In your hand.', next: 'clN1' },
    { text: 'Go on.', next: 'clBack2' },
  ] },
  clN1: { speaker: 'narrator', text: 'She doesn’t look at the leaf again. She knows what it says.', next: 'clN2' },
  clN2: { text: 'The first one I signed. Twenty-two years, and you sign what the Corvo send down. That’s the job. I didn’t look, and I didn’t think about it, and I slept.', next: 'clN3' },
  clN3: { text: 'The second one was warm through the canvas, the same as the first had been. I looked because I’d already signed for its brother. So. Now you know what I’m taking back out, and why it’s me taking it.', effect: (g) => g.setFlag('cj:nanneSigned'), next: 'clBack2' },
  clBack2: { text: 'Right to the stitch. The night clerk sits at the foot of the vault stair and looks up when anyone passes, and he’ll see four clerks working late. He’ll grumble about it. Then he’ll go back to his book. That’s a fight we don’t have.', options: [
    { text: 'Good.', effect: (g) => { g.take('cj_gowns', 1); g.setFlag('cj:cloth', 1); g.addMarks(40); g.setStage(CLOTH, 'done'); } },
  ] },
  rt1: { text: 'The night guard change at the second bell, and the rota says who walks the counting floor and when. It changes every month. Every sergeant keeps the month’s copy in his hat, because the Corvo fine any man who loses one.', next: 'rt2' },
  rt2: { text: 'On their night off they drink at the Last Mile, because nobody from the Hill will see them there. Gerolf Stam, sergeant of the second watch. He’s not a bad man. He plays cards badly and drinks well. Get the rota out of his hat, however you like.', options: [
    { text: 'I’ll find him.', effect: (g) => g.setStage(ROTA, 'stam') },
    { text: 'Later.' },
  ] },
  rtWait: { text: 'Gerolf Stam, at the Last Mile on the market square. The table by the hearth. The rota’s in his hat.' },
  rtBack: { speaker: 'narrator', text: (g: GameApi) => (g.flag('cj:rotaHow') === 'kind'
    ? 'Nanne reads the rota twice, then looks at you. “He gave you this? Gerolf Stam?” You tell her about the cross. She is quiet for a while. “Then he’ll be on the door. Good. I’d rather it was him.”'
    : 'Nanne reads the rota twice and chalks the second bell on the board, ringed. “The change of the watch. For a quarter of an hour, half the night guard are on the stair going home and the other half aren’t down yet.”'), next: 'rtBack2' },
  rtBack2: { text: 'That’s our window. We go in at the second bell, and the counting floor has half its guard. Fewer lanterns to walk round, and fewer swords if it goes wrong.', options: [
    { text: 'Good.', effect: (g) => { g.take('cj_rota', 1); g.setFlag('cj:rota', 1); g.addMarks(40); g.setStage(ROTA, 'done'); } },
  ] },
  pl1: { text: 'When the counting house was built, the builders drew every floor, wall and drain of it in a book for the Corvo. Forty years ago the book came apart, and the Corvo sent it out to be rebound, to a young bookbinder on the Far Bank.', next: 'pl2' },
  pl2: { text: 'He copied every page before he sent it back. He has never told anybody, so of course everybody knows. Abel Fyfe, on the Rope Walk. He’ll want something for it. Abel always wants something, and it’s never money.', options: [
    { text: 'I’ll talk to Abel.', effect: (g) => g.setStage(PLANS, 'abel') },
    { text: 'Later.' },
  ] },
  plWait: { text: (g: GameApi) => {
    const s = at(g, PLANS);
    if (s === 'abel') return 'Abel Fyfe, the bookbinder on the Rope Walk. Ask him about the builders’ book.';
    if (s === 'supper') return 'Abel wants a night without the Watch on the Rope Walk? Then the Watch need somewhere better to be. Where do they finish their round?';
    return 'The Watch are taken care of? Then Abel has a night’s printing to do. Go and help him turn the press.';
  } },
  plBack: { speaker: 'narrator', text: 'Nanne opens the book on the table and turns the pages slowly: the counting floor, the vault stair, the drains, the walls marked in their thicknesses. She stops at one page for a long time, then rubs out half the board and draws it again.', next: 'plBack2' },
  plBack2: { text: 'Forty years, and they’ve moved nothing but the furniture. The guards walk the counting floor with lanterns, and now I can tell you where every one of them walks. And the vault lock. Half of it’s in here. Abel never could leave a thing alone.', options: [
    { text: 'Good.', effect: (g) => { g.take('cj_book', 1); g.setFlag('cj:plans', 1); g.addMarks(40); g.setStage(PLANS, 'done'); } },
  ] },
  keyWait: { text: (g: GameApi) => (at(g, KEY) === 'ruys'
    ? 'Joos Ruys, under the clock on the Piazza. The key’s on a cord round his neck. However you can.'
    : 'Ruys won’t take his eyes off you for long. If you can’t ask, find something that will make him run.') },
};
const nanne: DialogueTree = {
  start: (g) => {
    if (at(g, PLAN) !== 'done') return 'nc1';
    if (g.has(CJ_CHART) && !g.flag(CJ_END) && at(g, CHART) !== 'bassa') return 'ch1';
    const end = g.flag(CJ_END);
    return end === 'gazette' ? 'afterG' : end === 'bassa' ? 'afterB' : end === 'kept' ? 'afterK' : at(g, CHART) === 'bassa' ? 'afterB' : 'board';
  },
  nodes: nanneNodes,
};

const stamNodes: Record<string, DNode> = {
  st1: { speaker: 'narrator', text: 'A big man in the dark blue and brass of the Corvo guard, with his collar undone, sits at the table by the hearth with a jug and a pack of cards. His hat is on the bench beside him, upside down, with a square of folded paper in the band.', next: 'st2' },
  st2: { text: 'Night off. Gerolf Stam. If you want the bank, it opens at the eighth bell, and you can ask somebody else. If you want a game, sit down.', options: [
    { text: 'Deal me in. Sevens, for stakes.', cond: (g: GameApi) => g.marks >= 20, next: 'stCards' },
    { text: 'Let me buy the jug. And the next one.', cond: (g: GameApi) => g.marks >= 30, next: 'stDrink',
      moral: { id: 'cjRota:drink', a: -2, tr: { deception: 2 }, npc: { cj_stam: -10 } } },
    { text: 'You don’t look like a man enjoying his night off.', next: 'stKind1' },
    { text: 'Never mind.' },
  ] },
  stCards: { speaker: 'narrator', text: 'You lose three hands of Sevens and twenty marks, slowly. By the fourth he is cheerful and out of coin, and when you ask what he’ll put up, he laughs and throws the paper from his hat on the table. “That. Worth nothing to anybody but the Corvo.” You win the fourth hand.', next: 'stCards2' },
  stCards2: { text: 'Well played. Keep it. I’ll tell them it went in the river. They’ll fine me a mark, and I took twenty off you, so I’m nineteen up. Deal again some time.', options: [
    { text: 'Take the rota.', effect: (g) => { g.addMarks(-20); g.give('cj_rota', 1); g.setFlag('cj:rotaHow', 'cards'); g.setStage(ROTA, 'back'); } },
  ] },
  stDrink: { speaker: 'narrator', text: 'You buy the jug, and the next, and he tells you about every sergeant he has ever served under. Some time after the fourth jug his head goes down on his arms. You take the paper out of his hatband, and Marjolein watches you do it and says nothing.', options: [
    { text: 'Take the rota.', effect: (g) => { g.addMarks(-30); g.give('cj_rota', 1); g.setFlag('cj:rotaHow', 'drink'); g.setStage(ROTA, 'back'); } },
  ] },
  stKind1: { text: (g: GameApi) => (g.flag('cj:plans')
    ? 'I’m in the Gazette this week. Did you see it? Stam, Gerolf, forty-five marks. My wife borrowed against my wages when I was sick in the spring. The Corvo lent it at their rate, and they name me at the cross on Thursday. Their own sergeant.'
    : 'They’re naming me at the cross on Thursday. Forty-five marks. My wife borrowed against my wages when I was sick in the spring, and the Corvo lent it at their rate. Their own sergeant. Twelve years I’ve walked that floor for them.'), next: 'stKind2' },
  stKind2: { text: 'Once you’re named, nobody sells to you on credit. My girls will know it at school by Friday. And I’ll still be on the door on Saturday, guarding the Corvo’s money.', options: [
    { text: 'I’ll pay it. Forty-five marks, and you aren’t named.', cond: (g: GameApi) => g.marks >= 45, next: 'stKind3',
      moral: { id: 'cjRota:kind', a: 4, tr: { compassion: 2, generosity: 2 }, npc: { cj_stam: 25 } } },
    { text: 'I’m sorry. I can’t help.' },
  ] },
  stKind3: { speaker: 'narrator', text: 'He looks at the coins for a long time. Then he takes the paper out of his hatband and lays it on top of them, and pushes the whole pile across the table to you, and takes back only the coins.', next: 'stKind4' },
  stKind4: { text: 'I can guess who sent you, and I won’t ask. I’m on the door at the second bell, all next month. If I hear anything on the clerks’ stair, it’ll be rats.', options: [
    { text: 'Take the rota.', effect: (g) => { g.addMarks(-45); g.give('cj_rota', 1); g.setFlag('cj:rotaHow', 'kind'); g.setStage(ROTA, 'back'); } },
  ] },
  stHi: { text: (g: GameApi) => {
    const h = g.flag('cj:rotaHow');
    if (h === 'kind') return 'There’s a seat by the fire with your name on it, friend. My girls asked who you were. I said a friend of the family.';
    if (h === 'cards') return 'You again. I’m still nineteen up. Deal?';
    if (h === 'drink') return 'I lost my rota the last night I drank here. The Corvo fined me a week. Don’t buy me a jug.';
    return 'Night off. If you want the bank, it opens at the eighth bell.';
  } },
};
const stam: DialogueTree = {
  start: (g) => (at(g, ROTA) === 'stam' ? 'st1' : 'stHi'),
  nodes: stamNodes,
};

const quests: Record<string, QuestDef> = {
  [CHART]: {
    id: CHART, name: 'What Was in the Vault', region: 'hill', depth: 'quest',
    notes: (g, s) => {
      if (s === 'bassa') return 'I told Nanne Corsini I would sell the Corvo chart to the Bassa. She sent me to Fenna Vos, who rings the Bassa bell at the foot of their tower on Piazza Nova.';
      const e = g.flag(CJ_END);
      if (e === 'gazette') return 'I gave the Corvo chart to Nanne Corsini, and Abel Fyfe is printing it in the Lisse Gazette. The whole city will know what the Corvo are buying under the Hill.';
      if (e === 'bassa') return 'I sold the Corvo chart to the Bassa, through Fenna Vos. What they do with it is their business.';
      if (e === 'kept') return 'I kept the Corvo chart and its green stone. Nanne Corsini wants nothing more to do with me. The stone is still warm.';
      return 'We came out of the Corvo vault with a chart of the Hill drawn from underneath, and a green stone that is warm to the touch. Nanne Corsini is waiting at the loft.';
    },
    objectives: (g, s) => (s === 'bassa' ? [{ text: 'Sell the chart to Fenna Vos', marker: 'pn_fenna' }]
      : !s && g.has(CJ_CHART) ? [{ text: 'Take the chart to Nanne Corsini', marker: 'cj_nanne' }] : []),
    marks: (g, s): Marks => (!s && g.has(CJ_CHART) && !g.flag(CJ_END) ? { cj_nanne: '?' } : s === 'bassa' ? { pn_fenna: '?' } : {}),
    walk: { cast: ['cj_nanne', 'pn_fenna'], from: { quests: { [PLAN]: 'done' }, items: [[CJ_CHART, 1]] } },
  },
  [PLAN]: {
    id: PLAN, name: 'The Corvo Job', region: 'hill', depth: 'quest',
    notes: (g, s) => (s === 'done'
      ? `Nanne Corsini, once keeper of the Corvo vault, is planning to rob it from a loft at the tanyard on Ambry’s Far Bank. I’m in her crew.${g.flag('cj:nanneSigned') ? ' She told me she looked and didn’t sign. She did sign, once: the first crate, a spring earlier, without looking.' : ''} The board: ${boardText(g)}`
      : 'A woman in the old drying loft at the tanyard on Ambry’s Far Bank is asking for people who can keep a secret.'),
    objectives: () => [],
    marks: (_g, s): Marks => (!s ? { cj_nanne: '!' } : {}),
    walk: { cast: ['cj_nanne'] },
  },
  [KEY]: {
    id: KEY, name: 'Wax and a Key', region: 'hill', depth: 'quest',
    notes: (g, s) => {
      if (s === 'ruys') return 'Nanne Corsini needs the shape of the key to the Corvo clock tower stair, pressed in wax. Master Joos Ruys wears it round his neck, under his clock on the Piazza Nova.';
      if (s === 'nico') return 'Joos Ruys won’t let the key out of his sight. Nico, the boy who fishes coins out of the Lisse fountain, might give him a reason to run.';
      if (s === 'back') return 'I have the key’s shape in wax. I should take it back to Nanne Corsini at the loft.';
      return g.flag('cj:keyHow') === 'lent' ? 'Joos Ruys looked the other way while I pressed his key. Nanne is having it cut.' : 'Nico fell in the fountain, Ruys ran, and I pressed his key. Nanne is having it cut.';
    },
    objectives: (_g, s) => (s === 'ruys' ? [{ text: 'Get the shape of Joos Ruys’s key', marker: 'pn_ruys' }]
      : s === 'nico' ? [{ text: 'Talk to Nico at the Lisse fountain', marker: 'pn_nico' }]
        : s === 'back' ? [{ text: 'Take the wax to Nanne Corsini', marker: 'cj_nanne' }] : []),
    marks: (g, s): Marks => (!s && at(g, PLAN) === 'done' ? { cj_nanne: '!' } : s === 'ruys' ? { pn_ruys: '?' } : s === 'nico' ? { pn_nico: '?' } : s === 'back' ? { cj_nanne: '?' } : {}),
    walk: { cast: ['cj_nanne', 'pn_ruys', 'pn_nico'], from: { quests: { [PLAN]: 'done', pnClock: 'done' }, flags: { pnClock: 'true' } } },
  },
  [PLANS]: {
    id: PLANS, name: 'The Builders’ Book', region: 'hill', depth: 'quest',
    notes: (g, s) => {
      if (s === 'abel') return 'Nanne Corsini says Abel Fyfe, the bookbinder on the Rope Walk on Ambry’s Far Bank, kept a copy of the Corvo counting house’s builders’ book when he rebound it forty years ago. He’ll want something for it.';
      if (s === 'supper') return 'Abel Fyfe will give me his copy of the builders’ book for one night’s printing with no Watch on the Rope Walk. The Watch finish their night round at the Last Mile. Marjolein Dekker might keep them there.';
      if (s === 'print') return 'The Watch will spend the night at the Last Mile. I should go back to Abel Fyfe for the night’s printing.';
      if (s === 'back') return 'I have Abel Fyfe’s copy of the counting house’s builders’ book. I should take it to Nanne Corsini at the loft.';
      return g.flag('cj:plansHow') === 'owed' ? 'Marjolein kept the Watch at the Last Mile all night for nothing, the Gazette went out, and Nanne has the builders’ book.' : 'I paid for the Watch’s supper at the Last Mile, the Gazette went out, and Nanne has the builders’ book.';
    },
    objectives: (_g, s) => (s === 'abel' ? [{ text: 'Ask Abel Fyfe about the builders’ book', marker: 'fb_abel' }]
      : s === 'supper' ? [{ text: 'Keep the Watch off the Rope Walk for a night', marker: 'fb_marjolein' }]
        : s === 'print' ? [{ text: 'Help Abel Fyfe with the night’s printing', marker: 'fb_abel' }]
          : s === 'back' ? [{ text: 'Take the builders’ book to Nanne Corsini', marker: 'cj_nanne' }] : []),
    marks: (g, s): Marks => (!s && at(g, PLAN) === 'done' ? { cj_nanne: '!' } : s === 'abel' || s === 'print' ? { fb_abel: '?' } : s === 'supper' ? { fb_marjolein: '?' } : s === 'back' ? { cj_nanne: '?' } : {}),
    walk: { cast: ['cj_nanne', 'fb_abel', 'fb_marjolein'], from: { quests: { [PLAN]: 'done', fbDog: 'done' } } },
  },
  [BOAT]: {
    id: BOAT, name: 'Blue Water', region: 'hill', depth: 'quest',
    notes: (g, s) => {
      if (s === 'brecht') return 'Nanne Corsini wants the getaway by river, in the Woad House barge on a blue day. Brecht Aelst keeps the Woad House on Madder Lane.';
      if (s === 'book') return 'Brecht will lend the barge. She wants the night signed into the barge’s hire book, on the shelf by the Woad House door, so the Company’s man doesn’t fine her.';
      if (s === 'tell') return 'In the hire book, one spring night in a boy’s careful hand: “The Corvo, by night. One crate, sealed, from upriver, to the water gate. Poled by T. Aelst. Five marks.” Tibbe is Brecht’s son. I tore the page out.';
      if (s === 'wendela') return 'Brecht will lend the barge. But the barge only hides on a blue day, and Wendela Garance keeps the Dyers’ river book that says whose day is whose.';
      if (s === 'back') return 'The Woad House barge is ours on the night, and the river will run blue. I should tell Nanne Corsini at the loft.';
      return 'The Woad House barge will be waiting below the steps on the night, on blue water. Nanne’s board is full.';
    },
    objectives: (_g, s) => (s === 'brecht' ? [{ text: 'Ask Brecht Aelst for the Woad House barge', marker: 'dy_brecht' }]
      : s === 'book' ? [{ text: 'Sign the night into the barge’s hire book', marker: 'cjHireBook' }]
      : s === 'tell' ? [{ text: 'Talk to Brecht Aelst', marker: 'dy_brecht' }]
      : s === 'wendela' ? [{ text: 'Ask Wendela Garance for a blue day', marker: 'dy_wendela' }]
        : s === 'back' ? [{ text: 'Tell Nanne Corsini the boat is ready', marker: 'cj_nanne' }] : []),
    marks: (g, s): Marks => (!s && at(g, PLAN) === 'done' ? { cj_nanne: '!' } : s === 'brecht' || s === 'tell' ? { dy_brecht: '?' } : s === 'wendela' ? { dy_wendela: '?' } : s === 'back' ? { cj_nanne: '?' } : {}),
    walk: { cast: ['cj_nanne', 'dy_brecht', 'dy_wendela'], from: { quests: { [PLAN]: 'done', dyGreen: 'done' }, flags: { dyGreen: 'public' } } },
  },
  [CLOTH]: {
    id: CLOTH, name: 'Four Gowns', region: 'hill', depth: 'quest',
    notes: (g, s) => {
      if (s === 'ploeg') return 'Nanne Corsini needs four Corvo clerks’ gowns. Cornelis Ploeg cuts the Corvo’s own every year, at his stall in the Cloth Hall on Loom Street.';
      if (s === 'gown') return 'Cornelis Ploeg needs a Corvo clerk’s gown to copy. The clerks bathe at the Great Bath when the counting house shuts and leave their gowns on the pegs on the loggia. Pim, the towel boy, minds them.';
      if (s === 'cut') return 'I have a Corvo clerk’s gown. I should take it to Cornelis Ploeg at the Cloth Hall.';
      if (s === 'back') return 'I have four Corvo clerks’ gowns. I should take them to Nanne Corsini at the loft.';
      return g.flag('cj:clothHow') === 'took' ? 'Lapo Sarti walked home from the Baths in a towel, and Nanne has four clerks’ gowns.' : 'Pim hired me a gown for an hour, and Nanne has four clerks’ gowns.';
    },
    objectives: (_g, s) => (s === 'ploeg' || s === 'cut' ? [{ text: s === 'ploeg' ? 'Ask Cornelis Ploeg about the gowns' : 'Take the gown to Cornelis Ploeg', marker: 'we_ploeg' }]
      : s === 'gown' ? [{ text: 'Get a clerk’s gown at the Great Bath', marker: 'ba_pim' }]
        : s === 'back' ? [{ text: 'Take the gowns to Nanne Corsini', marker: 'cj_nanne' }] : []),
    marks: (g, s): Marks => (!s && at(g, PLAN) === 'done' ? { cj_nanne: '!' } : s === 'ploeg' || s === 'cut' ? { we_ploeg: '?' } : s === 'gown' ? { ba_pim: '?' } : s === 'back' ? { cj_nanne: '?' } : {}),
    walk: { cast: ['cj_nanne', 'we_ploeg', 'ba_pim'], from: { quests: { [PLAN]: 'done', weShort: 'done' }, flags: { weShort: 'quiet' } } },
  },
  [ROTA]: {
    id: ROTA, name: 'The Night Rota', region: 'hill', depth: 'quest',
    notes: (g, s) => {
      if (s === 'stam') return 'The Corvo night guard’s rota is in every sergeant’s hat. Gerolf Stam, sergeant of the second watch, drinks at the Last Mile on Ambry’s Far Bank on his night off. Nanne Corsini wants his rota.';
      if (s === 'back') return 'I have the Corvo night guard’s rota. I should take it to Nanne Corsini at the loft.';
      const h = g.flag('cj:rotaHow');
      return h === 'kind' ? 'I paid Gerolf Stam’s debt to the Corvo, and he gave me the rota. He’ll be on the door at the second bell.'
        : h === 'cards' ? 'I won Gerolf Stam’s rota at cards. Nanne has it: we go in at the second bell.'
          : 'I took Gerolf Stam’s rota from his hat while he slept. Nanne has it: we go in at the second bell.';
    },
    objectives: (_g, s) => (s === 'stam' ? [{ text: 'Get the rota from Gerolf Stam at the Last Mile', marker: 'cj_stam' }]
      : s === 'back' ? [{ text: 'Take the rota to Nanne Corsini', marker: 'cj_nanne' }] : []),
    marks: (g, s): Marks => (!s && at(g, PLAN) === 'done' ? { cj_nanne: '!' } : s === 'stam' ? { cj_stam: '?' } : s === 'back' ? { cj_nanne: '?' } : {}),
    walk: { cast: ['cj_nanne', 'cj_stam'], from: { quests: { [PLAN]: 'done' } } },
  },
};

const things: WorldThing[] = [
  { land: 'serra', id: 'cjHireBook', x: HIRE_BOOK.x, z: HIRE_BOOK.z, y: 29, label: 'Read the barge’s hire book', radius: 1.8, look: 'glint',
    when: (g) => at(g, BOAT) === 'book',
    use: (g) => {
      g.toast('The barge’s hire book. One spring night is written in a boy’s careful hand, and you tear the page out.');
      g.toast('“The Corvo, by night. One crate, sealed, from upriver, to the water gate. Poled by T. Aelst. Five marks.”');
      g.give('cj_hirepage', 1); g.setStage(BOAT, 'tell');
    } },
];

export const CORVO_JOB_CONTENT: RegionContent = {
  id: 'corvoJob',
  items: [
    { id: 'cj_wax', name: 'A cake of wax', kind: 'quest', rarity: 'uncommon', stack: false, value: 0, icon: { shape: 'bread', a: '#e8d070', b: '#c8a840' },
      desc: 'Beeswax in a tin, softened by the warmth of your hand. Press a key into it, both sides, and a locksmith who doesn’t ask questions can do the rest.' },
    { id: 'cj_gowns', name: 'Four clerks’ gowns', kind: 'quest', rarity: 'rare', stack: false, value: 0, icon: { shape: 'pelt', a: '#1e1e22', b: '#b8902a' },
      desc: 'Four long gowns of black kersey, cut to the Corvo’s new pattern, each with a brass crow on the shoulder. Folded, they fit in one bundle. Worn, they let you walk past a guard who doesn’t look at clerks.' },
    { id: 'cj_rota', name: 'The night rota', kind: 'quest', rarity: 'uncommon', stack: false, value: 0, icon: { shape: 'letter', a: '#e8dcc0', b: '#2a2a3a' },
      desc: 'A square of paper, folded small enough for a hatband: who walks the Corvo counting floor, where and when, every night this month. The change of the watch is at the second bell.' },
    { id: 'cj_book', name: 'The builders’ book, copied', kind: 'quest', rarity: 'rare', stack: false, value: 0, icon: { shape: 'book', a: '#5a4a3a', b: '#c8b890' },
      desc: 'Every floor, wall and drain of the Corvo counting house, copied by hand by a young bookbinder forty years ago, page by page, before he sent the original back. The vault lock is drawn on the last page, half finished.' },
    { id: 'costume_vaultkeeper', name: 'A vault-keeper’s blacks', kind: 'collectible', rarity: 'epic', stack: false, value: 0, icon: { shape: 'chest', a: '#1a1a1e', b: '#c8a040' }, costume: 'vaultkeeper',
      desc: 'The long black coat and kid gloves of a keeper of the Corvo vault, off a peg in the Warden’s room. Nanne wore one like it for twenty-two years.', stats: 'Use it to add it to your wardrobe for good, and wear it at once if you like (/costume changes or takes it off).' },
    { id: 'costume_lookout', name: 'A lookout’s hood and coat', kind: 'collectible', rarity: 'epic', stack: false, value: 0, icon: { shape: 'chest', a: '#2e3238', b: '#4a4e54' }, costume: 'lookout',
      desc: 'Grey on grey, a deep hood and a short cape, the colour of a wet street at night. Nobody on the Piazza remembers seeing anyone in it.', stats: 'Use it to add it to your wardrobe for good, and wear it at once if you like (/costume changes or takes it off).' },
    { id: 'halter_corvodray', name: 'The Corvo dray horse', kind: 'collectible', rarity: 'legendary', stack: false, value: 0, icon: { shape: 'shoe', a: '#141216', b: '#b8902a' }, mount: { coat: '#141216', mane: '#0a0a0c', cloth: '#b8902a', breed: 'shire', male: true },
      desc: 'A black shire from the Corvo’s own stable, the kind that pulls the bullion dray from the counting house to the quay on ship days, with the Corvo brass on every strap of his harness. Somebody will notice he’s gone. Nobody will say so.', stats: 'Use it, or press G, to ride. Every horse keeps the same pace.' },
    { id: 'cj_hirepage', name: 'A page from the hire book', kind: 'quest', rarity: 'uncommon', stack: false, value: 0, icon: { shape: 'letter', a: '#d8d0b8', b: '#22336e' },
      desc: 'Torn from the Woad House barge’s hire book, blue at the edges: “The Corvo, by night. One crate, sealed, from upriver, to the water gate. Poled by T. Aelst. Five marks.”' },
    { id: CJ_CHART, name: 'The Corvo chart', kind: 'quest', rarity: 'epic', stack: false, value: 0, icon: { shape: 'letter', a: '#d8c8a0', b: '#3a9a5a' },
      desc: 'The Hill drawn from underneath, every Corvo forge and furnace marked in red, with lines going down from each to a seam inked in green. Rolled up inside it is a lump of green stone the size of a fist. It is warm, and it stays warm.' },
  ],
  npcs, quests, things, shops: {},
  dialogue: { cj_nanne: nanne, cj_stam: stam },
};
