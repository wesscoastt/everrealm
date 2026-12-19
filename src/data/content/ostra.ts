import type { DNode, DialogueTree, GameApi } from '../../game/api';
import type { ItemDef } from '../items';
import type { NpcDef } from '../npcs';
import type { QuestDef } from '../quests';
import type { ShopDef } from '../shops';
import { at, type Marks } from './kit';
import type { RegionContent } from './types';
import { ARCHIVE, LOT_HALL, STEPS } from '../../world/ostra';
import { SABE_PLAY_NODES, sabePlayStart } from './ostraTheatre';
import { LINO_SPONGE_NODES, linoSpongeStart, NESSO_SPONGE_NODES, nessoSpongeAsk, nessoSpongeStart } from './ostraSponge';
import { UGO_TABLE_NODES, ugoTableStart } from './ostraTable';
import { DENA_LAMP_NODES, denaLampAsk, denaLampStart, SABE_LAMP_NODES, sabeLampDone, sabeLampStart } from './ostraLamp';

// OSTRA, its people (docs/SERRA_CITIES.md, build step 4). The city is in world/sites.ts (buildOstra and the ostra*
// builders after it); its ground and where things stand in world/ostra.ts.
//
// Iro Menos is Officer of the Lot this year: the Stone is hers. Sabe Orrin keeps the archive. Lino clerks at the
// customs porch for the Warden of the Harbour, Galla Kallo. Nesso dives for sponge off the Point. Ugo Pella keeps the
// Pella bank's small table in the Agora (Ambry's Table, a later quest, is his). Dena Asteri keeps the Lamp this year,
// her family's turn. Ketta sells octopus and flatbread by the water clock.
//
// osLot (Iro Menos), "Drawn by Lot": at the spring Lot a tile with your name on it came out of the Lot Stone, for
// Warden of the Harbour. Strangers don't have tiles.
//   'archive'  Sabe: the slot was Ama Thalla's, dead at midwinter and never struck from the roll (Iro's job, and Iro
//              sat up with her). The letters are punched, and only the customs porch owns punches.
//   'customs'  Lino: the customs punches (a nicked O, like the tile's) went home with the Warden and the strangers'
//              book three nights ago. The dues book: the divers' lines blank since the autumn.
//   'divers'   Nesso: the beds off the Point died after the autumn storm; Galla let the divers off the dues and wrote
//              nothing down. A new Warden reads the book on the first morning, and nine boats would be sold.
//   'galla'    Galla: she did it. A name that can't serve voids the Lot for that office, and the Warden in place stays.
//   'vote'     Iro takes you to the council house: tell the Assembly it was Galla ('truth'), say you don't know and let
//              the Lot stand void ('void'), or ask to be made a citizen for a year and serve ('serve').
//   'back'     Iro, after: the last word. What you chose shows in Sabe's roll, Lino's book, Nesso's boat, Galla.
const Q = 'osLot';
const S = (i: number) => STEPS[i].h;
const H = S(4), TOP = S(5), HARB = S(0), AG = S(2);

const food = (id: string, name: string, value: number, heal: number, shape: 'bread' | 'cooked' | 'gel', a: string, desc: string, b?: string): ItemDef =>
  ({ id, name, kind: 'food', rarity: 'common', stack: true, value, icon: { shape, a, b }, heal, desc, stats: `Restores ${heal} health.` });

const items: ItemDef[] = [
  food('os_octopus', 'Grilled octopus', 9, 26, 'cooked', '#a85a4a', 'A curled arm of octopus, beaten soft on the quay stones, dried a day in the sun and charred on the coals. Ketta squeezes a bitter orange over it and won’t give you a fork.', '#3a2a22'),
  food('os_flatbread', 'Thyme flatbread', 3, 12, 'bread', '#d8b878', 'Bread slapped flat and baked on the side of a clay oven, then brushed with oil and wild thyme from the Shelves. Folded once, it holds anything.'),
  food('os_figcake', 'Fig cake', 4, 16, 'bread', '#6a3a3a', 'Dried figs pressed into a wheel with almonds and a little honey, and sliced like cheese. Shepherds carry a wheel up the Shelves for the summer.', '#c8a060'),
  { id: 'os_tile', name: 'A bronze name-tile', kind: 'quest', rarity: 'uncommon', stack: false, value: 0, icon: { shape: 'coin', a: '#b08a40', b: '#6a4c20' },
    desc: 'A citizen’s tile from the Lot Stone, the size of a thumb, new bronze. Your name is punched into it in capitals, with no family name and “from over the sea” after it. Every O has a nick out of its rim.' },
];

// ---- Where they stand
const L = LOT_HALL, LZC = Math.floor(L.z0 + (L.d - 1) / 2);
const A = ARCHIVE, AZC = Math.floor(A.z0 + (A.d - 1) / 2);
const IRO: [number, number] = [L.x0 + 3.5, LZC + 0.5];        // in the Lot hall, between the Stone and her table
const SABE: [number, number] = [A.x0 + 8.5, AZC - 1.5];       // at his desk inside the archive door
const LINO: [number, number] = [3007.5, 6030.5];               // under the customs porch, at the clerks' desk
const NESSO: [number, number] = [3045.5, 6017.5];              // in the second divers' shed
const GALLA: [number, number] = [3010.5, 6037.5];              // on the quay by the basin, watching the mole
const UGO: [number, number] = [2919.5, 6058.5];                // behind the Pella table in the Agora
const DENA: [number, number] = [2805.5, 6080.5];               // in the cella, before the Lamp
const KETTA: [number, number] = [2934.5, 6036.5];              // by the water clock

const LOOK = {
  iro: { frame: 'f' as const, skin: '#c89a74', hair: '#2a1e18', hairStyle: 4, eyes: '#3a2e22', tunic: '#8a8a86', trim: '#e8e4da', trousers: '#4a4640', boots: '#3a2a1e', hat: 'kerchief' as const, hatColor: '#d8d4cc', lashes: true, build: 0.95, age: 0.45 },
  sabe: { skin: '#d8b090', hair: '#8a8478', hairStyle: 0, eyes: '#4a4a3e', tunic: '#e8e2d4', trim: '#4a6a8a', shirt: '#f0ece2', trousers: '#5a5448', boots: '#3a2e22', build: 0.7, age: 0.7 },
  lino: { skin: '#c8946a', hair: '#1e1612', hairStyle: 3, eyes: '#3a2a1e', tunic: '#e8e4da', trim: '#2c5a92', trousers: '#3a3a3e', boots: '#2a1e14', build: 0.8, age: 0.25 },
  nesso: { skin: '#9a6a48', hair: '#1a1410', hairStyle: 1, facial: 1, eyes: '#2a1e14', tunic: '#c8bca4', trim: '#6a5a3a', trousers: '#4a3e2e', boots: '#2a1e14', build: 1.05, age: 0.5 },
  galla: { frame: 'f' as const, skin: '#d0a07a', hair: '#3a2a20', hairStyle: 5, eyes: '#3a4a5a', tunic: '#2c5a92', trim: '#e8dcc4', trousers: '#2a3240', boots: '#2a1e14', earring: '#d8b04a', lashes: true, build: 1.1, age: 0.55 },
  ugo: { skin: '#e0b494', hair: '#4a3020', hairStyle: 2, eyes: '#4a3a2a', tunic: '#5a2a3a', trim: '#c8a040', shirt: '#e8e0d0', trousers: '#2a2226', boots: '#1e1a16', hat: 'coif' as const, hatColor: '#2a2226', build: 1.0, age: 0.4 },
  dena: { frame: 'f' as const, skin: '#c89070', hair: '#1e1612', hairStyle: 4, eyes: '#2a2a2e', tunic: '#f0ece2', trim: '#c8a040', trousers: '#e8e2d4', boots: '#6a4a2a', lashes: true, build: 0.9, age: 0.35 },
  ketta: { frame: 'f' as const, skin: '#a87050', hair: '#2a1e14', hairStyle: 4, eyes: '#2a1e14', tunic: '#c08a2e', trim: '#e8dcc4', trousers: '#4a3a2a', boots: '#2a1e14', apron: true, hat: 'kerchief' as const, hatColor: '#2c5a92', lashes: true, build: 1.2, age: 0.5 },
};
const stand = (p: [number, number], face: [number, number], y: number) => [{ from: 0, to: 24, at: p, face, anim: 'idle' as const, y }];

const npcs: NpcDef[] = [
  { land: 'serra', id: 'os_iro', name: 'Iro Menos', title: 'Officer of the Lot', look: LOOK.iro, schedule: stand(IRO, [IRO[0] + 6, IRO[1]], H),
    barks: ['Tiles in the Stone, names in the roll.', 'The Lot is drawn at the spring and not before.', 'Every citizen over twenty. Every one.'] },
  { land: 'serra', id: 'os_sabe', name: 'Sabe Orrin', title: 'Keeper of the archive', look: LOOK.sabe, schedule: stand(SABE, [SABE[0] + 4, SABE[1]], H),
    barks: ['Don’t lick your fingers to turn the rolls.', 'Every Lot since the first.', 'No lamps near the shelves.'] },
  { land: 'serra', id: 'os_lino', name: 'Lino', title: 'Clerk of the customs', look: LOOK.lino, schedule: stand(LINO, [LINO[0], LINO[1] + 4], HARB),
    barks: ['Weighed and written.', 'Mind the bale.', 'Strangers sign the book. Yes, you.'] },
  { land: 'serra', id: 'os_nesso', name: 'Nesso', title: 'Sponge diver', look: LOOK.nesso, schedule: stand(NESSO, [NESSO[0] + 4, NESSO[1]], HARB),
    barks: ['Forty feet on one breath.', 'Nothing off the Point this year.', 'Mind the stone. It’s my good stone.'] },
  { land: 'serra', id: 'os_galla', name: 'Galla Kallo', title: 'Warden of the Harbour', look: LOOK.galla, schedule: stand(GALLA, [3004, 6064], HARB),
    barks: ['Every boat in that basin answers to me.', 'Watch the mouth. The swell sets in on the ebb.', 'Dues at the porch, not to me.'] },
  { land: 'serra', id: 'os_ugo', name: 'Ugo Pella', title: 'The Pella bank, Ostra', look: LOOK.ugo, schedule: stand(UGO, [UGO[0] + 6, UGO[1]], AG),
    barks: ['Rates on the board.', 'Ambry’s money, Ostra’s welcome.', 'The Assembly measured my table. Twice.'] },
  { land: 'serra', id: 'os_dena', name: 'Dena Asteri', title: 'Keeper of the Lamp', look: LOOK.dena, schedule: stand(DENA, [DENA[0] - 4, DENA[1]], TOP + 3),
    barks: ['Oil from every house in turn.', 'Mind the flame. It’s older than your family.', 'The Asteri keep it this year.'] },
  { land: 'serra', id: 'os_ketta', name: 'Ketta', title: 'Octopus and bread', look: LOOK.ketta, schedule: stand(KETTA, [KETTA[0], KETTA[1] + 4], AG),
    barks: ['Octopus off the coals!', 'Bread with oil and thyme!', 'Fig cake for the Shelves!'] },
];

const flagIs = (g: GameApi, v: string) => g.flag(Q) === v;
const looking = (g: GameApi) => { const s = at(g, Q); return !!s && s !== 'done' && s !== 'back'; };

// ---- Drawn by Lot: Iro Menos
const iroNodes: Record<string, DNode> = {
  ir1: { speaker: 'narrator', text: 'The Lot hall is full and loud. Citizens stand on the benches to see over each other. At the Lot Stone a woman in a grey mantle holds up a bronze tile between two fingers. When you come in, the hall goes quiet and turns round to look at you.', next: 'ir2' },
  ir2: { text: 'Is it you? It is. Your name came out of the Stone this morning, for Warden of the Harbour. Out of a citizen’s slot, in front of four hundred people.', next: 'ir3' },
  ir3: { text: 'Iro Menos. I’m Officer of the Lot this year, so it’s my Stone, and somebody has been in it. Strangers don’t have tiles. Somebody cut one for you.', next: 'ir4' },
  ir4: { text: 'The law says the Lot can’t be wrong, so the Assembly has to vote: is the tile false, or are you a citizen of Ostra for a year? They vote when the water clock empties tonight. I want to tell them who did this.', next: 'ir5' },
  ir5: { text: 'Will you find out? You’ve more right to ask than anyone.', options: [
    { text: 'What can you tell me about the tile?', next: 'irTile' },
    { text: 'Who would want a stranger for Warden?', next: 'irWho' },
    { text: 'I’ll find out who did it.', effect: (g) => { g.give('os_tile', 1); g.setStage(Q, 'archive'); } },
    { text: 'Not my business.' },
  ] },
  irTile: { text: 'New bronze. Your name’s written the way strangers are written at the customs porch: capitals, no family, “from over the sea”. It came out of the third row, ninth along. Whose slot that is, the archive knows. Ask Sabe Orrin.', next: 'ir5' },
  irWho: { text: 'A Warden sets the harbour dues and keeps the customs. A stranger can be lent money. Ambry’s man has a table in the Agora. Ask him, if you want to watch him smile.', next: 'ir5' },
  irWait: { text: (g: GameApi) => {
    const s = at(g, Q);
    if (s === 'archive') return 'The archive is across the stair head, behind the two columns. Sabe Orrin. He’ll have the roll out before you ask.';
    if (s === 'customs') return 'The customs porch is on the quay by the basin. All the way down the Lamp Stair.';
    if (s === 'divers') return 'The divers’ sheds are at the end of the quay, by the mole.';
    return 'The Warden stands on the quay most evenings, watching the boats in. You’ll know her. Everyone moves out of her way.';
  }, options: [
    { text: 'Why was Ama Thalla’s tile never taken out?', cond: (g: GameApi) => ['customs', 'divers', 'galla'].includes(at(g, Q) ?? ''), next: 'irAma' },
    { text: 'I’ll keep looking.' },
  ] },
  irAma: { text: 'Sabe told you. Of course he did. I meant to. Every day since midwinter I meant to go up there with the chisel. I’ll do it tonight, after the vote. Ask your questions about somebody else.' },
  // The vote, in the council house
  vt1: { speaker: 'narrator', text: 'Iro Menos walks you across the Agora to the council house. The benches are full in three rings, and Galla Kallo sits on the top one, at the back. The last cup of water runs out of the water clock as you come in. The hall goes quiet.', next: 'vt2' },
  vt2: { text: 'Citizens. The stranger has been up and down the city all day asking questions. Before we vote, we’ll hear what they found.', options: [
    { text: 'Galla Kallo put my tile in Ama Thalla’s slot, to stay Warden and cover the divers’ dues.', next: 'vtTruth',
      moral: { id: 'osLot:truth', a: 2, tr: { honesty: 3, courage: 1 }, npc: { os_galla: -20, os_nesso: -15, os_sabe: 10, os_iro: 5 } } },
    { text: 'I don’t know how it got there. A stranger can’t serve. Let the law stand.', next: 'vtVoid',
      moral: { id: 'osLot:void', a: 1, tr: { compassion: 2, deception: 2 }, npc: { os_galla: 20, os_nesso: 15, os_iro: 5 }, note: 'Told Ostra’s Assembly I didn’t know who put my tile in the Lot Stone, to keep the divers’ boats.' } },
    { text: 'Make me a citizen for the year, and I’ll serve as Warden.', next: 'vtServe',
      moral: { id: 'osLot:serve', a: 3, tr: { courage: 2, compassion: 1 }, npc: { os_nesso: 20, os_galla: 10, os_ugo: 10 } } },
  ] },
  vtTruth: { speaker: 'narrator', text: 'The hall is loud for a long time. Galla stands up at the back and says it was her, every word of it, before anyone can ask her. Then a man on the front bench asks why Ama Thalla’s tile was still in the Stone at all. Iro Menos stands up too.', next: 'vtTruth2' },
  vtTruth2: { speaker: 'narrator', text: 'The Assembly strikes Galla Kallo from the Stone for ten years. Iro gives up her office before they can vote on it. The Lot is drawn again for Warden of the Harbour, and Doros the potter’s tile comes out. He’ll read the dues book on his first morning, as the law says.', options: [
    { text: 'Go back to the Lot hall with Iro.', effect: (g) => { g.setFlag(Q, 'truth'); g.take('os_tile', 1); g.setStage(Q, 'back'); } },
  ] },
  vtVoid: { speaker: 'narrator', text: 'You tell them you don’t know. A stranger can’t serve, and the law says the Lot is void and the Warden in office stays. Galla sits very still at the back. Iro looks at you a moment longer than she needs to.', next: 'vtVoid2' },
  vtVoid2: { speaker: 'narrator', text: 'The Assembly votes the tile false, four hundred and eleven to thirty. The Lot for Warden of the Harbour is void, and Galla Kallo keeps the office for another year. Nobody asks how the tile got there. Everyone goes home to supper.', options: [
    { text: 'Go back to the Lot hall with Iro.', effect: (g) => { g.setFlag(Q, 'void'); g.take('os_tile', 1); g.setStage(Q, 'back'); } },
  ] },
  vtServe: { speaker: 'narrator', text: 'Someone gasps, and someone laughs. Then an old man on the front bench stands up and says the Stone gave the name, and the Stone has never been wrong. They vote. It’s closer than you’d think.', next: 'vtServe2' },
  vtServe2: { speaker: 'narrator', text: 'By nineteen votes you are a citizen of Ostra for a year, and Warden of the Harbour. Galla Kallo comes down from the back and gives you the customs seal herself. Your first act as Warden goes into the dues book under the divers’ lines: their dues remitted for the year, with your name under it.', options: [
    { text: 'Go back to the Lot hall with Iro.', effect: (g) => { g.setFlag(Q, 'serve'); g.take('os_tile', 1); g.setStage(Q, 'back'); } },
  ] },
  irBack: { text: (g: GameApi) => {
    if (flagIs(g, 'truth')) return 'I’m not Officer of the Lot any more. I gave it up before they could take it. Ama Thalla taught me my letters on her doorstep with a stick in the dust. I couldn’t take her out of the Stone. That was my part in it, and you saw it, and you said it.';
    if (flagIs(g, 'void')) return 'Ama Thalla’s slot is empty now. I struck her name myself, an hour ago. You didn’t tell them why it was still full. You knew. I won’t ask why you kept quiet, and I won’t thank you for it either.';
    return 'Citizen. Warden. Sabe says there’s been one stranger in the roll before, four hundred years ago. I struck Ama Thalla’s name before we came back across. I should have done it at midwinter. You have a slot of your own now. Third row, ninth along.';
  }, next: 'irBack2' },
  irBack2: { text: 'The Assembly pays its witnesses. Here. Sixty marks, counted by two officers, which is how we do everything.', options: [
    { text: 'Take it.', effect: (g) => { g.addMarks(60); g.setStage(Q, 'done'); } },
  ] },
  irAfter: { text: (g: GameApi) => {
    if (flagIs(g, 'truth')) return 'Iro Menos. Just a citizen now. I come and sit in here anyway. Habit. The new officer doesn’t mind.';
    if (flagIs(g, 'void')) return 'Iro Menos. Officer of the Lot until spring. Every slot in that Stone has a living citizen behind it now. I checked them all, twice.';
    return 'Warden. Your tile’s in the Stone with everyone else’s. If it comes out for anything else this year, I’m resigning.';
  } },
  irHi: { text: 'Iro Menos, Officer of the Lot. Every citizen over twenty has a tile in that Stone, and at the spring the Stone gives us our officers. Nobody campaigns. Nobody gets to want it.' },
};
const iro: DialogueTree = {
  start: (g) => {
    const s = at(g, Q);
    if (!s) return 'ir1';
    if (s === 'vote') return 'vt1';
    if (s === 'back') return 'irBack';
    if (s === 'done') return 'irAfter';
    return 'irWait';
  },
  nodes: iroNodes,
};

// ---- Sabe Orrin, in the archive
const sabeNodes: Record<string, DNode> = {
  sb1: { speaker: 'narrator', text: 'The archive is cool and smells of dust and lamp oil. Pigeonholes of rolls run from the floor to the ceiling. A small, neat man at the desk inside the door is already unrolling something before you say what you want.', next: 'sb2' },
  sb2: { text: 'Sabe Orrin. Third row, ninth along? Half the city has been in asking. Here’s the roll of slots.', next: 'sb3' },
  sb3: { text: 'Ama Thalla. A shepherd’s widow, eighty-one, a citizen sixty years. She died at midwinter. When a citizen dies, the Officer of the Lot comes up here, strikes the name in this roll and takes the tile out of the Stone. There’s no stroke through Ama.', next: 'sb4' },
  sb4: { text: 'So her tile sat in the Stone all winter, until somebody took it out and put yours in. Who holds the key to the Stone this year? The Officer. I only keep the rolls. I’m not saying anything.', next: 'sb5' },
  sb5: { text: 'Two more things, since you’re standing there. The letters on your tile are punched, not cut. Nobody up here owns letter punches. The customs porch seals bales with them.', next: 'sb6' },
  sb6: { text: 'And the only person who asked to read the roll of slots this winter was the Warden of the Harbour, at the new year. For the dues, she said. The dues are kept on a different roll.', options: [
    { text: 'I’ll go down to the customs porch.', effect: (g) => g.setStage(Q, 'customs') },
  ] },
  sbWait: { text: 'The customs porch is on the quay by the basin. Lino keeps the book. Don’t let him explain the dues to you. He’ll go on until dark.' },
  sbHi: { text: 'Sabe Orrin. Every Lot drawn since the first is on these shelves, and the minutes of every Assembly, and the Lamp’s own book. Citizens may read them on any day but a Lot day.', options: [
    { text: 'What’s in the Lamp’s book?', next: 'sbLamp' },
    { text: 'Good day.' },
  ] },
  sbLamp: { text: 'Every keeper since the first, a year to a line, and the oil each house brought. And one page nobody likes to read: the year it went out. Two hundred and six years ago. Not today.' },
  sbAfter: { text: (g: GameApi) => {
    if (flagIs(g, 'truth')) return 'Galla Kallo, struck from the Stone ten years. Iro Menos, resigned. I wrote both lines in the roll myself. Someone will read them in a hundred years and wonder why.';
    if (flagIs(g, 'void')) return 'I wrote “a stranger’s tile, cause not found” in the margin of this year’s Lot. It is the first thing in this archive that I know to be untrue. I keep thinking about that.';
    return 'A stranger in the roll of citizens, for one year. There’s one before you. A sailmaker, four hundred years ago. He married a Kallo, which I mention for no reason at all.';
  } },
};
const sabe: DialogueTree = {
  // Drawn by Lot first, then the Fourth Play (data/content/ostraTheatre.ts) and the Lamp (ostraLamp.ts), then his own lines
  start: (g) => {
    const s = at(g, Q);
    if (s === 'archive') return 'sb1';
    if (s === 'customs') return 'sbWait';
    return sabePlayStart(g) ?? sabeLampStart(g) ?? (s === 'done' || s === 'back' ? 'sbAfter' : sabeLampDone(g) ? 'slmAfter' : 'sbHi');
  },
  nodes: { ...sabeNodes, ...SABE_PLAY_NODES, ...SABE_LAMP_NODES },
};

// ---- Lino, at the customs porch
const linoNodes: Record<string, DNode> = {
  ln1: { speaker: 'narrator', text: 'Under the customs porch a young man is weighing a bale of wool and writing as he goes. He sees the bronze tile in your hand and puts his pen down very carefully.', next: 'ln2' },
  ln2: { text: 'Lino. Clerk of the customs. You’re the Warden. The stranger, I mean. Everyone’s heard.', next: 'ln3' },
  ln3: { speaker: 'narrator', text: 'On the bench beside him lies a wooden case of letter punches, for the lead seals on the bales. The O in the case has a nick out of its rim. So does every O on your tile.', next: 'ln4' },
  ln4: { text: 'Those are the customs punches. The O’s been chipped since the summer. I’ve asked for a new one. They went up to the Warden’s house three nights ago, with the strangers’ book. She takes them every quarter, for the seals.', options: [
    { text: 'Show me the dues book.', next: 'ln5' },
  ] },
  ln5: { speaker: 'narrator', text: 'He doesn’t want to. He does. The dues book is neat, line after line, boat after boat, until the divers’ sheds. From the autumn on, the divers’ lines are blank.', next: 'ln6' },
  ln6: { text: 'That isn’t irregular. Dues on sponge are assessed on the landed dry weight, and with no landed weight there’s nothing to assess, and the Warden may defer, there’s a provision in the harbour law, the section, I’d have to look the section up.', next: 'ln7' },
  ln7: { text: 'Ask the divers. Don’t ask me. I’m the clerk.', options: [
    { text: 'I’ll ask the divers.', effect: (g) => g.setStage(Q, 'divers') },
  ] },
  lnWait: { text: 'The divers’ sheds are at the end of the quay, by the mole. Nesso’s the one who’ll talk. The others won’t.' },
  lnHi: { text: 'Lino, clerk of the customs. Everything that comes into Ostra goes over that beam and into this book. Mind the bale.' },
  lnAfter: { text: (g: GameApi) => {
    if (flagIs(g, 'truth')) return 'The new Warden read the book on his first morning, like the law says. He read it twice. I had to stand there.';
    if (flagIs(g, 'void')) return 'Same book. Same blank lines. Nobody’s asked. I’ve had a new O punch made. It cost me four marks of my own.';
    return 'You signed the remission in the book, under the divers’ lines. It’s the neatest page in the whole book now, Warden.';
  } },
};
const lino: DialogueTree = {
  // Drawn by Lot first, then Sponge and Salt (data/content/ostraSponge.ts), then his own lines
  start: (g) => { const s = at(g, Q); return s === 'customs' ? 'ln1' : s === 'divers' ? 'lnWait' : linoSpongeStart(g) ?? (s === 'done' || s === 'back' ? 'lnAfter' : 'lnHi'); },
  nodes: { ...linoNodes, ...LINO_SPONGE_NODES },
};

// ---- Nesso, in the divers' sheds
const nessoNodes: Record<string, DNode> = {
  ns1: { speaker: 'narrator', text: 'In the second divers’ shed a lean man is mending a net bag, a stone on a rope coiled at his feet. His fingers are white and wrinkled to the knuckle.', next: 'ns2' },
  ns2: { text: 'Nesso. You’re the Warden that isn’t a Warden. Sit if you like. There’s no sponge to sit on.', next: 'ns3' },
  ns3: { text: 'The beds off the Point came up dead after the big storm in the autumn. We go down and the sponges are grey and come apart in your hand. No sponge, no landed weight, no dues. That’s how Lino puts it.', next: 'ns4' },
  ns4: { text: 'That isn’t the law, though. The law’s forty marks a boat a year to keep the berth, sponge or no sponge. Galla let us off. She never wrote it down. If she had, the Assembly would have voted on it, and the Assembly’s never voted to let anyone off anything.', next: 'ns5' },
  ns5: { text: 'A new Warden reads the book on the first morning. Forty marks a boat, nine boats. We’d sell the boats to pay, and then we’re not divers. Did she do something? Galla? Is that what this is?', options: [
    { text: 'I’ll ask her.', effect: (g) => g.setStage(Q, 'galla') },
  ] },
  nsWait: { text: 'Galla stands on the quay by the basin every evening, watching the boats come in. Ours don’t.' },
  nsHi: { text: 'Nesso. I dive for sponge off the Point. When there’s sponge.', options: [
    { text: 'Show me the chips again.', cond: nessoSpongeAsk, next: 'sp2' },
    { text: 'Good day.' },
  ] },
  nsAfter: { text: (g: GameApi) => {
    if (flagIs(g, 'truth')) return 'Doros bought my boat. Paid fair. I carry bales on the quay now. Don’t look at me like that. You did the right thing. I’d still rather have the boat.';
    if (flagIs(g, 'void')) return 'Galla’s still Warden and nobody’s said a word. The beds look better this spring. Two green ones off the Point yesterday. Two.';
    return 'Remitted, in writing. Lino showed me the page. I can’t read, so I had him read it out to me twice.';
  } },
};
const nesso: DialogueTree = {
  // Drawn by Lot first, then Sponge and Salt (data/content/ostraSponge.ts), then his own lines
  start: (g) => { const s = at(g, Q); return s === 'divers' ? 'ns1' : s === 'galla' ? 'nsWait' : nessoSpongeStart(g) ?? (s === 'done' || s === 'back' ? 'nsAfter' : 'nsHi'); },
  nodes: { ...nessoNodes, ...NESSO_SPONGE_NODES },
};

// ---- Galla Kallo, on the quay
const gallaNodes: Record<string, DNode> = {
  gk1: { speaker: 'narrator', text: 'A tall woman in a sea-blue mantle stands on the quay with her arms folded, watching the boats come in round the mole. She looks at the tile in your hand and doesn’t look away from it.', next: 'gk2' },
  gk2: { text: 'Galla Kallo. You’ve been to the archive, and to Lino, and to Nesso. I watched you go down the stair. Ask, then.', options: [
    { text: 'You put my tile in the Stone.', next: 'gk3' },
  ] },
  gk3: { text: 'I did. I punched your name out of the strangers’ book with the customs punches, took Ama Thalla’s tile out of her slot and put yours in. It was easy. Iro never struck Ama. Everyone knew. Iro was the one who sat up with her.', next: 'gk4' },
  gk4: { text: 'Here’s the law. If the Stone gives a name that can’t serve, the Lot for that office is void, and the Warden in office stays a year. A stranger can’t serve. So I stay, nobody new reads that book, the divers keep their boats, and by next spring the beds come back or they don’t.', next: 'gk5' },
  gk5: { text: 'I’m a Kallo. My family has had tiles in that Stone for four hundred years. I know what I did to it.', next: 'gk6' },
  gk6: { text: 'They vote when the water clock empties. Say what you like. If you tell them it was me, I won’t lie in the council house. Iro’s waiting for you in the Lot hall.', options: [
    { text: 'I’ll go to the vote.', effect: (g) => g.setStage(Q, 'vote') },
  ] },
  gkWait: { text: 'Iro will take you across to the council house. I’ll be on the back bench.' },
  gkHi: { text: 'Galla Kallo, Warden of the Harbour. Every boat that ties up in that basin pays me, or answers to me.' },
  gkAfter: { text: (g: GameApi) => {
    if (flagIs(g, 'truth')) return 'Ten years out of the Stone. My grandmother’s name is on the first roll in the archive. I’ll be sixty before I’m drawn for anything again. Nesso won’t look at me. I’d do it again.';
    if (flagIs(g, 'void')) return 'Another year as Warden. Every time the water clock empties I think: tonight somebody works it out. Thank you. I mean it, and I hate that I mean it.';
    return 'Warden. You remitted their dues in writing, the first morning. It’s what I should have done. I’d have lost the vote. You can’t lose a vote you never had to win.';
  } },
};
const galla: DialogueTree = {
  start: (g) => { const s = at(g, Q); return s === 'galla' ? 'gk1' : s === 'vote' ? 'gkWait' : s === 'done' || s === 'back' ? 'gkAfter' : 'gkHi'; },
  nodes: gallaNodes,
};

// ---- Ugo Pella, Ambry's man in the Agora
const ugo: DialogueTree = {
  // Ambry's Table (data/content/ostraTable.ts) first, then his own lines
  start: (g) => ugoTableStart(g) ?? (at(g, Q) === 'done' && flagIs(g, 'serve') ? 'warden' : 'hi'),
  nodes: {
    ...UGO_TABLE_NODES,
    hi: { text: 'Ugo Pella. The Pella bank keeps a table in Ostra. A small one. The Assembly measured it. Rates are on the board. I’d shake your hand, but the Shelvers think that’s how we steal rings.', options: [
      { text: 'Did you put my name in the Lot Stone?', cond: looking, next: 'stone' },
      { text: 'Why is the table so small?', next: 'small' },
      { text: 'Good day.' },
    ] },
    stone: { text: 'Me? I’d have put it in the urn, if I’d thought of it. A Warden of the Harbour who owes Ambry money. Imagine. No. But if they make you a citizen, come and see me. The Warden’s pay is a joke, and you’ll want a house on the High Town.' },
    small: { text: 'Because the Assembly voted it small. Six feet by three, no chairs, no awning in summer. They don’t borrow from banks here. They borrow from each other and argue about it for forty years. It’s very inefficient. I admire it.' },
    warden: { text: 'Warden! The Pella rate for officers of the Assembly is very good. Very good. You don’t have to decide today. Nobody here decides anything today.' },
  },
};

// ---- Dena Asteri, keeper of the Lamp
const dena: DialogueTree = {
  start: (g) => denaLampStart(g) ?? 'hi', // The Night the Lamp Went Out (data/content/ostraLamp.ts) opens her tree
  nodes: {
    ...DENA_LAMP_NODES,
    hi: { text: 'Dena Asteri. The old families keep the Lamp in turn, a year each, and this year is ours. Every house in Ostra brings a jar of oil on its day. Eight hundred years. It went out once.', options: [
      { text: 'When did it go out?', next: 'out' },
      { text: 'You said the Lamp went down to a bead.', cond: denaLampAsk, next: 'lm2' },
      { text: 'Has the Stone ever given a stranger before?', cond: looking, next: 'stone' },
      { text: 'Good day.' },
    ] },
    out: { text: 'Two hundred and six years ago, the year of the long rain. It’s in the Lamp’s book at the archive. Nobody likes to read that page, and I’ve never asked why.' },
    stone: { text: 'Some of the old ones say the Stone gives whatever name the Lamp wants. I keep the Lamp. It doesn’t want anything. It wants oil, and someone awake at three in the morning to trim it.' },
  },
};

// ---- Ketta, by the water clock
const ketta: DialogueTree = {
  start: () => 'hi',
  nodes: {
    hi: { text: 'Ketta. Octopus off the coals, bread with oil and thyme, fig cake. Eat it standing up, like a citizen.', options: [
      { text: 'What do you have?', effect: (g) => g.openShop('os_ketta') },
      { text: 'What’s the water clock for?', next: 'clock' },
      { text: 'Good day.' },
    ] },
    clock: { text: 'The Assembly talks while it runs. When it’s empty, they stop talking and vote. Best thing anybody ever made in this city. Don’t tell the potters I said so.' },
  },
};

const quests: Record<string, QuestDef> = {
  [Q]: {
    id: Q, name: 'Drawn by Lot', region: 'shelves', depth: 'quest',
    notes: (g, s) => {
      if (s === 'archive') return 'At Ostra’s spring Lot, a bronze tile with my name on it came out of the Lot Stone for Warden of the Harbour. Strangers don’t have tiles. Iro Menos, the Officer of the Lot, wants to know who put it there before the Assembly votes tonight. The archive knows whose slot it came out of: Sabe Orrin keeps it.';
      if (s === 'customs') return 'The slot was Ama Thalla’s. She died at midwinter and her tile was never taken out, which was Iro’s job. The letters on my tile are punched, and the customs porch owns the only punches in the city. The Warden of the Harbour read the roll of slots this winter.';
      if (s === 'divers') return 'The customs punches match my tile, and they went home with the Warden, Galla Kallo, three nights ago, with the strangers’ book. The divers’ dues have gone unwritten since the autumn. I should ask the divers why.';
      if (s === 'galla') return 'The sponge beds off the Point died in the autumn, and Galla Kallo let the divers off their dues without writing it down. A new Warden would read the book on the first morning, and they’d sell their boats to pay. I should ask Galla.';
      if (s === 'vote') return 'Galla Kallo put my tile in the Stone. If a name that can’t serve comes out, the Lot is void and the Warden stays a year, and nobody new reads the dues book. The Assembly votes tonight. Iro Menos is waiting in the Lot hall.';
      if (s === 'back') return flagIs(g, 'truth') ? 'I told the Assembly it was Galla. She is struck from the Stone for ten years, Iro has resigned, and a new Warden will read the divers’ dues. I should go back to the Lot hall with Iro.'
        : flagIs(g, 'void') ? 'I told the Assembly I didn’t know. The Lot is void, Galla stays Warden, and the divers keep their boats. I should go back to the Lot hall with Iro.'
          : 'The Assembly made me a citizen of Ostra for a year, and Warden of the Harbour. I remitted the divers’ dues in writing. I should go back to the Lot hall with Iro.';
      return flagIs(g, 'truth') ? 'Galla Kallo is out of the Stone for ten years and Iro Menos is out of office. Nesso sold his boat to pay the dues.'
        : flagIs(g, 'void') ? 'Galla Kallo is Warden of the Harbour for another year, and the divers have their boats. Nobody knows how my tile got into the Stone but Galla, Iro and me.'
          : 'I am a citizen of Ostra and Warden of the Harbour for a year. The divers’ dues are remitted, in writing, over my name.';
    },
    objectives: (_g, s) => (s === 'archive' ? [{ text: 'Ask Sabe Orrin at the archive whose slot it was', marker: 'os_sabe' }]
      : s === 'customs' ? [{ text: 'Go down to the customs porch on the quay', marker: 'os_lino' }]
        : s === 'divers' ? [{ text: 'Ask the divers at their sheds', marker: 'os_nesso' }]
          : s === 'galla' ? [{ text: 'Find Galla Kallo on the quay', marker: 'os_galla' }]
            : s === 'vote' ? [{ text: 'Go to the vote with Iro Menos', marker: 'os_iro' }]
              : s === 'back' ? [{ text: 'Talk to Iro Menos', marker: 'os_iro' }] : []),
    marks: (_g, s): Marks => (!s ? { os_iro: '!' } : s === 'archive' ? { os_sabe: '?' } : s === 'customs' ? { os_lino: '?' } : s === 'divers' ? { os_nesso: '?' }
      : s === 'galla' ? { os_galla: '?' } : s === 'vote' || s === 'back' ? { os_iro: '?' } : {}),
    walk: { cast: ['os_iro', 'os_sabe', 'os_lino', 'os_nesso', 'os_galla', 'os_ugo', 'os_dena'] },
  },
};

const shops: Record<string, ShopDef> = {
  os_ketta: { id: 'os_ketta', name: 'Ketta’s', owner: 'os_ketta', stock: [
    { item: 'os_flatbread', price: 3 }, { item: 'os_figcake', price: 5 }, { item: 'os_octopus', price: 10 },
  ], buyRate: () => 0.4, footer: () => 'Eat it standing up, like a citizen.' } as ShopDef,
};

export const OSTRA_CONTENT: RegionContent = {
  id: 'ostra', items, npcs, quests, shops,
  dialogue: { os_iro: iro, os_sabe: sabe, os_lino: lino, os_nesso: nesso, os_galla: galla, os_ugo: ugo, os_dena: dena, os_ketta: ketta },
};
