import type { DNode, DialogueTree, GameApi } from '../../game/api';
import type { ItemDef } from '../items';
import type { NpcDef } from '../npcs';
import type { ShopDef } from '../shops';
import type { RegionContent } from './types';
import { ROSTRA, VERRUM, VERRUM_Y } from '../../world/verrum';

// VERRUM, its people (docs/SERRA_CITIES.md, build step 7): the townsfolk with something to say, who aren't in a
// quest. The quests' people are in verrumFountains, verrumLegion, verrumBread, verrumVilla, verrumCard and
// verrumArena. Names are long and formal, as Verrum's are.
//
// Cassius Brand, advocate, speaks from the Rostra every morning to whoever stops. Aurea Vell sits in the Senate and
// waits outside it for the vote. Livia Corro hears everything at the Baths and repeats it (what she repeats follows
// how the city's five stories ended). Sesta Galen keeps a hot-food stall on the Long Street. Optio Lucan Ferro keeps
// the Ambry Gate. Tertia Mavo trims the lamps at the crossroads shrines. Felix Arrun teaches boys their letters in
// the Forum, mostly from the Dominion's road-books. Danno Sabell is three months into the First Cohort. Matho Grell
// surveys the roads, and has been to the end of every one of them.
const Y = VERRUM_Y;
const LONG = VERRUM.x, CROSS = VERRUM.z; // the two great streets

const food = (id: string, name: string, value: number, heal: number, shape: 'bread' | 'cooked' | 'gel', a: string, desc: string, b?: string): ItemDef =>
  ({ id, name, kind: 'food', rarity: 'common', stack: true, value, icon: { shape, a, b }, heal, desc, stats: `Restores ${heal} health.` });
const items: ItemDef[] = [
  food('vr_lentils', 'Pork and lentils', 8, 24, 'cooked', '#7a5a3a', 'Lentils stewed down with a knuckle of salt pork, a leek and a bay leaf, ladled into a clay bowl you give back. The legion has eaten it for four hundred years and calls it rations.', '#c8a060'),
  food('vr_puls', 'Spelt porridge', 3, 12, 'gel', '#d8c8a0', 'Spelt boiled thick with milk and a crumble of sheep’s cheese. Every child in Verrum is raised on it, and most of them never forgive it.'),
  food('vr_sausage', 'Smoked sausage', 6, 18, 'cooked', '#8a3a2a', 'A coil of pork sausage, peppered and smoked over vine prunings, cut off the hook to your length. The pepper comes from the Cane Coast and costs more than the pork.'),
  food('vr_dates', 'Dates in honey', 5, 14, 'bread', '#6a3a1a', 'Dates stoned, stuffed with a walnut, rolled in salt and fried in honey. Sold in fives, wrapped in a vine leaf, at every feast and most funerals.', '#c89a40'),
];

const LOOK = {
  cassius: { skin: '#d8ae88', hair: '#e0dcd4', hairStyle: 0, eyes: '#3a3428', tunic: '#ece8dc', trim: '#8a2a2a', shirt: '#ece8dc', trousers: '#5a5248', boots: '#3a2e22', build: 1.05, age: 0.8 },
  aurea: { frame: 'f' as const, skin: '#d4a47c', hair: '#3a2a20', hairStyle: 6, eyes: '#4a3a2a', tunic: '#ece8dc', trim: '#6a2a5a', trousers: '#5a4a5a', boots: '#2a1e1a', lashes: true, earring: '#e8d8a0', build: 0.95, age: 0.55 },
  livia: { frame: 'f' as const, skin: '#e0b48e', hair: '#8a4a2a', hairStyle: 5, eyes: '#3a4a3a', tunic: '#c89aa0', trim: '#e8d8a0', trousers: '#7a5a6a', boots: '#4a3a3a', lashes: true, earring: '#e8d8a0', build: 1.0, age: 0.4 },
  sesta: { frame: 'f' as const, skin: '#b8865e', hair: '#2a2420', hairStyle: 3, eyes: '#2a2018', tunic: '#a89070', trim: '#5a4a32', trousers: '#5a4a32', boots: '#3a2a1a', lashes: true, build: 1.3, age: 0.5 },
  lucan: { skin: '#c8966e', hair: '#4a3a2a', hairStyle: 1, facial: 2, eyes: '#2a2018', tunic: '#8a2a2a', trim: '#c8a050', shirt: '#8a2a2a', trousers: '#4a3424', boots: '#2a1e14', build: 1.2, age: 0.45 },
  tertia: { frame: 'f' as const, skin: '#c89a74', hair: '#d8d4cc', hairStyle: 4, eyes: '#4a4030', tunic: '#3a3430', trim: '#6a5a4a', trousers: '#3a3430', boots: '#2a2420', lashes: true, build: 0.8, age: 0.95 },
  felix: { skin: '#d0a07a', hair: '#6a5a4a', hairStyle: 2, facial: 5, eyes: '#3a3020', tunic: '#7a6a50', trim: '#4a4030', shirt: '#7a6a50', trousers: '#4a4030', boots: '#3a2e22', build: 0.9, age: 0.6 },
  danno: { skin: '#e0b48e', hair: '#7a5030', hairStyle: 1, eyes: '#3a4a5a', tunic: '#8a2a2a', trim: '#a8946a', shirt: '#8a2a2a', trousers: '#4a3424', boots: '#2a1e14', build: 0.95, age: 0.1 },
  matho: { skin: '#a87450', hair: '#3a3028', hairStyle: 3, facial: 3, eyes: '#2a2018', tunic: '#6a7a5a', trim: '#4a3a2a', shirt: '#6a7a5a', trousers: '#4a3a2a', boots: '#3a2a1a', build: 1.05, age: 0.65 },
};
type P = [number, number];
const stand = (p: P, face: P) => [{ from: 0, to: 24, at: p, face, anim: 'idle' as const, y: Y }];
const RO: P = [ROSTRA.x1 + 1.5, Math.floor((ROSTRA.z0 + ROSTRA.z1) / 2) + 0.5];
const AUREA: P = [1860.5, CROSS - 2.5];           // on the Cross Street, outside the Curia's south front
const LIVIA: P = [1950.5, CROSS + 2.5];           // on the Cross Street, at the Baths' doors
const SESTA: P = [LONG + 2.5, 8090.5];            // at her stall on the Long Street, inside the Arena Gate
const LUCAN: P = [1791.5, CROSS - 2.5];           // inside the Ambry Gate
const TERTIA: P = [1812.5, 7944.5];               // at a crossroads shrine in the north-west of the city
const FELIX: P = [1914.5, 7965.5];                // in the Forum's north end, with his pupils' tablets
const DANNO: P = [LONG - 2.5, 7893.5];            // on the Long Street, inside the Legion Gate
const MATHO: P = [2005.5, CROSS + 2.5];           // on the Cross Street, by the water castle, inside the Water Gate

const npcs: NpcDef[] = [
  { land: 'serra', id: 'vr_cassius', name: 'Cassius Brand', title: 'Advocate', look: LOOK.cassius, schedule: stand(RO, [RO[0] + 4, RO[1]]),
    barks: ['Citizens! Two minutes of your morning. One, then.', 'The law is older than the bank. Remember that.', 'No, I don’t take cases about goats. Not any more.'] },
  { land: 'serra', id: 'vr_aurea', name: 'Aurea Vell', title: 'Senator', look: LOOK.aurea, schedule: stand(AUREA, [AUREA[0], AUREA[1] - 4]),
    barks: ['They’ll be another hour. They’re always another hour.', 'Good morning. Yes, that Vell.', 'If you’re here to petition, the porter at the door takes names.'] },
  { land: 'serra', id: 'vr_livia', name: 'Livia Corro', title: 'Of the Corro family', look: LOOK.livia, schedule: stand(LIVIA, [LIVIA[0] - 4, LIVIA[1]]),
    barks: ['Have you heard? No? Come here.', 'The hot room’s full of senators. I can’t breathe in there.', 'I never repeat anything. I simply remember it aloud.'] },
  { land: 'serra', id: 'vr_sesta', name: 'Sesta Galen', title: 'Hot food', look: LOOK.sesta, schedule: stand(SESTA, [SESTA[0] - 4, SESTA[1]]),
    barks: ['Lentils! Hot lentils! Bring the bowl back!', 'Sausage by the hand, dates by the five.', 'Fighting at the arena? Eat after. Trust me.'] },
  { land: 'serra', id: 'vr_lucan', name: 'Lucan Ferro', title: 'Optio of the Ambry Gate', look: LOOK.lucan, schedule: stand(LUCAN, [LUCAN[0] - 4, LUCAN[1]]),
    barks: ['Keep left. Carts keep right. It’s not difficult.', 'Ambry road, three hours on foot. Two if you’re late.', 'No toll. We’re not Ambry.'] },
  { land: 'serra', id: 'vr_tertia', name: 'Tertia Mavo', title: 'Keeps the crossroads lamps', look: LOOK.tertia, schedule: stand(TERTIA, [TERTIA[0] + 2, TERTIA[1] - 1]),
    barks: ['Mind the candles, dear.', 'One for the road, one for the house, one for whoever’s walking it.', 'Seventy years I’ve done this corner.'] },
  { land: 'serra', id: 'vr_felix', name: 'Felix Arrun', title: 'Schoolmaster', look: LOOK.felix, schedule: stand(FELIX, [FELIX[0] - 4, FELIX[1]]),
    barks: ['Again. From the beginning. Slowly.', 'The road to Ostra, boys. Every mile-stone. Go.', 'No, Tito, the Dominion did not have dragons. Sit down.'] },
  { land: 'serra', id: 'vr_danno', name: 'Danno Sabell', title: 'Recruit, First Cohort', look: LOOK.danno, schedule: stand(DANNO, [DANNO[0], DANNO[1] - 4]),
    barks: ['Sorry. Sorry. I’m on guard. I think.', 'My feet have stopped bleeding. That’s good, isn’t it?', 'Have you seen a sergeant? Big. Loud. Don’t tell him where I am.'] },
  { land: 'serra', id: 'vr_matho', name: 'Matho Grell', title: 'Surveyor of the roads', look: LOOK.matho, schedule: stand(MATHO, [MATHO[0] + 4, MATHO[1]]),
    barks: ['Straight as a spear. That’s a Dominion road.', 'Four hundred years and the drains still run. Ambry’s don’t.', 'If you’re walking south, take water. Lots.'] },
];

// What the eagle, the fountains, the bread, the villa and the card came to: Livia has heard all of it.
const ended = (g: GameApi, q: string) => g.stage(q) === 'done' ? (g.flag(q) as string | undefined) : undefined;

// ---- Cassius Brand, at the Rostra
const cassiusNodes: Record<string, DNode> = {
  cb1: { speaker: 'narrator', text: 'A white-haired man in a red-bordered gown is speaking from the steps of the Rostra to a crowd of two: a boy and a dog. He stops when he sees you.', next: 'cb2' },
  cb2: { text: 'A citizen! Or near enough. Cassius Brand, advocate. I speak here every morning. It is every citizen’s right to stand on these steps and be ignored.', next: 'cbHub' },
  cbHub: { text: 'Ask me anything. I charge for answers in the Basilica. Out here they’re free, and worth it.', options: [
    { text: 'What are you speaking about?', next: 'cbAbout' },
    { text: 'What’s it like, being a citizen of Verrum?', next: 'cbCitizen' },
    { text: 'What does the Senate actually do?', next: 'cbSenate' },
    { text: 'Good day.' },
  ] },
  cbAbout: { text: 'Today? The Corvo Bank owns a third of the villas round this city, by lending to families who can’t pay. Every one of those families has a seat in the Senate.', next: 'cbAbout2' },
  cbAbout2: { text: 'So who governs Verrum? The Senate, says the law. Ambry, says the ledger. I say it every morning. The boy says it with me now. The dog is undecided.', next: 'cbHub' },
  cbCitizen: { text: 'It means the law can’t touch you without a trial, the arena can’t take you without your name on the card, and the city owes you bread in a bad year.', next: 'cbCitizen2' },
  cbCitizen2: { text: 'It doesn’t mean anyone listens to you. That part the Dominion never wrote down.', next: 'cbHub' },
  cbSenate: { text: 'Three hundred seats, a hundred and ninety filled. It meets in the Curia across the Forum, argues until dark and passes nothing. It used to govern half of Serra.', next: 'cbSenate2' },
  cbSenate2: { text: 'Now it governs the price of bread, the legion’s boots and the opening hours of the Baths. It is very good at the Baths.', next: 'cbHub' },
};
const cassius: DialogueTree = { start: (g) => (g.flag('vr_cassius:met') ? 'cbHub' : 'cb1'), nodes: cassiusNodes };
cassiusNodes.cb1.effect = (g) => g.setFlag('vr_cassius:met', 1);

// ---- Aurea Vell, outside the Curia
const aureaNodes: Record<string, DNode> = {
  av1: { speaker: 'narrator', text: 'A woman in a gown with a purple border is standing in the street outside the Curia, with her back to its doors, eating a fig.', next: 'av2' },
  av2: { text: 'Aurea Vell. Senator, for my sins and my father’s. They’re debating the arena’s sand in there. Whether it should be raked before or after the beasts.', next: 'avHub' },
  avHub: { text: 'I come out here when I can’t stand it, and come back in for the vote. Is there something you wanted?', options: [
    { text: 'Tell me about the old families.', next: 'avFamilies' },
    { text: 'What happened to the Dominion?', next: 'avDominion' },
    { text: 'Your family has a villa?', next: 'avVilla' },
    { text: 'Good day, Senator.' },
  ] },
  avFamilies: { text: 'Corro, Tullo, Vell, Oster, Messor, Calder, and a few more. We were generals once. Now we own olive trees and argue about sand.', next: 'avFamilies2' },
  avFamilies2: { text: 'The Tullos are rich, the Messors are richer, and the Calders owe Ambry everything they have. The rest of us are somewhere between and pretend not to be.', next: 'avHub' },
  avDominion: { text: 'Plague, first. A third of the city in two summers. Then the green: the families over the best of it broke away and called themselves free towns.', next: 'avDominion2' },
  avDominion3: { text: 'Then Ambry’s banks lent us the money to stay grand, and we spent it. That was three hundred years ago. We’re still spending it.', next: 'avHub' },
  avVilla: { text: 'North-west of the walls, on the Ambry road. Olives, a press, a dovecote. My grandmother planted half of those trees. They’ll outlive us all.', next: 'avVilla2' },
  avVilla2: { text: 'We owe nobody for them. I check that every spring, the way some people check for lumps.', next: 'avHub' },
};
aureaNodes.avDominion2 = { text: 'The legion stayed home to hold the walls. It’s been holding them ever since. Nobody has ever attacked them.', next: 'avDominion3' };
const aurea: DialogueTree = { start: (g) => (g.flag('vr_aurea:met') ? 'avHub' : 'av1'), nodes: aureaNodes };
aureaNodes.av1.effect = (g) => g.setFlag('vr_aurea:met', 1);

// ---- Livia Corro, at the Baths: her news is what you did
const gossip = (g: GameApi): string[] => {
  const out: string[] = [];
  const f = ended(g, 'vrFountains');
  if (f === 'senate') out.push('Marcen Tullo had to stand up in the Senate and say sorry for his fish pond. He was purple. I was in the gallery. I took a cushion.');
  if (f === 'fountain') out.push('Marcen Tullo paid for a new fountain on Bakers’ Row. With his name on it. In letters this high. So that’s what conscience costs.');
  if (f === 'leak') out.push('They say the fountains failed because a pier cracked on the aqueduct. Funny. The Tullos’ fish pond has never been fuller.');
  const l = ended(g, 'vrLegion');
  if (l === 'pay' || l === 'threat') out.push('The eagle was back in the shrine for the inspection. Polished. The Legate smiled at the Senate. Nobody has ever seen him smile.');
  if (l === 'steal') out.push('Someone broke into the Ferrant house by the back door and took nothing at all. Tessa Ferrant won’t say a word. Isn’t that interesting?');
  const b = ended(g, 'vrBread');
  if (b === 'release') out.push('Full loaves for the feast, and the Messors’ carts at the granary. Dama Messor came in here afterwards and sat in the cold pool for an hour.');
  if (b === 'row') out.push('The bakers marched on the Messor villa and carried the wheat home on their backs. My cook went. She brought me a sack.');
  if (b === 'paid') out.push('Half loaves at the feast and soldiers on Bakers’ Row. Blight, they say. Strange blight. It only ate the poor quarter’s bread.');
  const v = ended(g, 'vrVilla');
  if (v === 'spada') out.push('The Corvo Bank found a mistake in the Calders’ favour. A bank, finding a mistake against itself. I’ve had to lie down twice.');
  if (v === 'judge') out.push('Judge Oster has the Calders’ case and he’s enjoying it. He’ll make it last until his grandchildren inherit it.');
  if (v === 'take') out.push('The Calders have lost their villa to the Corvo Bank. Junia’s moved into a flat over a grain shop. I sent a basket. She sent it back.');
  const c = ended(g, 'vrCard');
  if (c === 'thrown') out.push('The champion won this week, and somebody in Ambry made a fortune on it. People are saying the bout was bought. People always say that.');
  if (c === 'told') out.push('Fausto Renn has been barred from the arena. Corvin Daro did it himself, at the gate, in front of everyone. Lovely.');
  if (c === 'crossed') out.push('Fausto Renn left on the evening coach with no luggage. Somebody in Ambry has lost a great deal of money, and he doesn’t want to be asked about it.');
  return out;
};
const liviaNodes: Record<string, DNode> = {
  lc1: { speaker: 'narrator', text: 'A woman in rose-coloured linen, her hair still damp from the Baths, takes your arm as if you’d come to meet her.', next: 'lc2' },
  lc2: { text: 'Livia Corro. Of the Corros. You’re new. I can tell, you’re looking at the buildings. Nobody from Verrum looks at the buildings.', next: 'lcHub' },
  lcHub: { text: 'Well? Ask me something. I know everything that’s said in the hot room, and quite a lot that isn’t.', options: [
    { text: 'What’s the news?', next: 'lcNews' },
    { text: 'What should I see in the Baths?', next: 'lcBaths' },
    { text: 'Who matters in this city?', next: 'lcWho' },
    { text: 'Good day.' },
  ] },
  lcNews: { text: (g: GameApi) => {
    const n = gossip(g);
    if (!n.length) return 'Nothing. Nothing at all. The Senate is debating sand. If something doesn’t happen soon I shall have to start it myself.';
    return n[Math.floor(Date.now() / 60000) % n.length];
  }, next: 'lcHub' },
  lcBaths: { text: 'Cold hall first, then the warm, then the hot over the furnace, then the cold again if you’re brave. Wrestling in the yard. Don’t watch the senators wrestle.', next: 'lcBaths2' },
  lcBaths2: { text: 'And never leave your clothes with the boy at the door. Pay the old woman. The boy sells them.', next: 'lcHub' },
  lcWho: { text: 'The Legate, because he has soldiers. The Messors, because they have bread. The Corvo Bank, because it has everyone else.', next: 'lcWho2' },
  lcWho2: { text: 'And me, a little, because I know which of them owes which. Don’t look like that. It’s a perfectly respectable hobby.', next: 'lcHub' },
};
const livia: DialogueTree = { start: (g) => (g.flag('vr_livia:met') ? 'lcHub' : 'lc1'), nodes: liviaNodes };
liviaNodes.lc1.effect = (g) => g.setFlag('vr_livia:met', 1);

// ---- Sesta Galen, hot food
const sestaNodes: Record<string, DNode> = {
  sg1: { text: 'Sesta Galen. Lentils, sausage, porridge, dates. The lentils have been on since before light. You can smell them from the Arena Gate. That’s the idea.', options: [
    { text: 'What have you got?', effect: (g) => g.openShop('vr_sesta') },
    { text: 'Who eats here?', next: 'sgWho' },
    { text: 'Not just now.' },
  ] },
  sgWho: { text: 'The arena crowd on fight days. The bakers at noon. Soldiers, always. Senators’ cooks, who say it’s for the kitchen and eat it on the way home.', next: 'sgWho2' },
  sgWho2: { text: 'Bring the bowl back. Everyone forgets the bowl. I’ve lost more bowls than the Dominion lost provinces.', options: [
    { text: 'What have you got?', effect: (g) => g.openShop('vr_sesta') },
    { text: 'Good day.' },
  ] },
};
const sesta: DialogueTree = { start: () => 'sg1', nodes: sestaNodes };

// ---- Optio Lucan Ferro, at the Ambry Gate
const lucanNodes: Record<string, DNode> = {
  lf1: { text: 'Optio Lucan Ferro, the Ambry Gate. In or out? Either way, keep left. What do you need?', options: [
    { text: 'How do I get around Verrum?', next: 'lfWay' },
    { text: 'Where does this road go?', next: 'lfRoad' },
    { text: 'What’s outside the walls?', next: 'lfOut' },
    { text: 'Nothing. Good day.' },
  ] },
  lfWay: { text: 'It’s a grid. The Long Street runs north to south, the Cross Street east to west, and they meet in the Forum. You cannot get lost.', next: 'lfWay2' },
  lfWay2: { text: 'People still do. Mostly Ambry people. Their streets curl.', next: 'lf1' },
  lfRoad: { text: 'West, over the fields to the Ambry south road, then north up to Ambry. Mile-stones every thousand paces. The Dominion put them in, and we still repaint them.', next: 'lf1' },
  lfOut: { text: 'The arena, outside the Arena Gate, south. The aqueduct, coming in from the east. And the families’ villas, one off each corner of the walls.', next: 'lfOut2' },
  lfOut2: { text: 'The Tullos to the north-east, the Vells north-west, the Messors south-east. The Calders’ place, south-west. Don’t expect a welcome there. The bank’s man is counting the trees.', next: 'lf1' },
};
const lucan: DialogueTree = { start: () => 'lf1', nodes: lucanNodes };

// ---- Tertia Mavo, at a crossroads shrine
const tertiaNodes: Record<string, DNode> = {
  tm1: { speaker: 'narrator', text: 'A tiny old woman in black is trimming the wicks of three candles on the kerb at the street corner, with a pair of scissors on a string round her neck.', next: 'tm2' },
  tm2: { text: 'Tertia Mavo. I keep the lamps at the crossroads, this one and the nine between here and the Long Street. My mother kept them, and her mother. Hold this.', next: 'tmHub' },
  tmHub: { text: 'There. You can let go now. Did you want to ask me something, or did you just want to stand there?', options: [
    { text: 'Who are the lamps for?', next: 'tmFor' },
    { text: 'You remember a long time.', next: 'tmLong' },
    { text: 'I’ll let you work.' },
  ] },
  tmFor: { text: 'The lares. The spirits of the crossroads, who see you home. Three candles: one for the road, one for the house, one for whoever’s walking it.', next: 'tmFor2' },
  tmFor2: { text: 'The priests stopped believing in them when the temple became a granary. The lares didn’t notice. Neither did I.', next: 'tmHub' },
  tmLong: { text: 'Ninety-one years. My grandmother remembered the last of the plague. Carts in this street every morning. She lit these for the people on the carts.', next: 'tmLong2' },
  tmLong2: { text: 'Somebody has to remember them. Nobody else is going to. That’s what the third candle is for, if you want to know.', next: 'tmHub' },
};
const tertia: DialogueTree = { start: (g) => (g.flag('vr_tertia:met') ? 'tmHub' : 'tm1'), nodes: tertiaNodes };
tertiaNodes.tm1.effect = (g) => g.setFlag('vr_tertia:met', 1);

// ---- Felix Arrun, schoolmaster, in the Forum
const felixNodes: Record<string, DNode> = {
  fa1: { speaker: 'narrator', text: 'A thin man with ink on his fingers is standing in the Forum over six boys sitting on the paving with wax tablets. One of them is asleep.', next: 'fa2' },
  fa2: { text: 'Felix Arrun. I teach letters and figures and the road-books. Tito, wake up. Do you want something, or are you somebody’s father?', next: 'faHub' },
  faHub: { text: 'Ask quickly. They forget everything the moment I stop looking at them.', options: [
    { text: 'What are the road-books?', next: 'faRoads' },
    { text: 'Who were the Old Dominion?', next: 'faDominion' },
    { text: 'Why do the boys learn the Dominion?', next: 'faWhy' },
    { text: 'I’ll leave you to it.' },
  ] },
  faRoads: { text: 'Every road the Dominion built, with every mile-stone, inn and river. Ostra, Ambry, the Cane Coast, the old forts in the north. The boys learn them by heart.', next: 'faRoads2' },
  faRoads2: { text: 'Most of those inns are rubble. Some of the rivers have moved. The books haven’t. That’s what makes them books.', next: 'faHub' },
  faDominion: { text: 'Soldiers and road-builders, from this city. Four hundred years ago they held half of Serra, from the Burnt Reach to the northern moors.', next: 'faDominion2' },
  faDominion2: { text: 'They never conquered the forests. The Sallows simply wouldn’t come out, and the legions wouldn’t go in. Both sides wrote it down as a victory.', next: 'faHub' },
  faWhy: { text: 'Because it was ours. Because the drains still run. And because if they learn how big Verrum was, perhaps one of them will make it big again.', next: 'faWhy2' },
  faWhy2: { text: 'Not Tito. Tito will be a baker. But one of them.', next: 'faHub' },
};
const felix: DialogueTree = { start: (g) => (g.flag('vr_felix:met') ? 'faHub' : 'fa1'), nodes: felixNodes };
felixNodes.fa1.effect = (g) => g.setFlag('vr_felix:met', 1);

// ---- Danno Sabell, recruit
const dannoNodes: Record<string, DNode> = {
  ds1: { text: (g: GameApi) => (ended(g, 'vrLegion')
    ? 'Danno Sabell, First Cohort. They let me carry the bucket at the inspection. The eagle looked at me. I swear it did.'
    : 'Danno Sabell, First Cohort. Three months. I’m on guard. I think I’m on guard. Nobody’s told me to stop.'), options: [
    { text: 'Why did you join the legion?', next: 'dsWhy' },
    { text: 'What does the legion do?', next: 'dsDo' },
    { text: 'Carry on, soldier.' },
  ] },
  dsWhy: { text: 'My father was legion, and his father. You get bread, boots and a pension at forty. And a girl on Bakers’ Row likes the red.', next: 'dsWhy2' },
  dsWhy2: { text: 'She says she likes the red. She hasn’t seen me march yet.', next: 'ds1' },
  dsDo: { text: 'We drill. We march to the arena and back for the games. We guard the gates. We polish everything. The sergeant says we’re the finest legion in Serra.', next: 'dsDo2' },
  dsDo2: { text: 'We’re the only legion in Serra. We haven’t fought anyone in three hundred years. The sergeant says that proves it works.', next: 'ds1' },
};
const danno: DialogueTree = { start: () => 'ds1', nodes: dannoNodes };

// ---- Matho Grell, surveyor
const mathoNodes: Record<string, DNode> = {
  mg1: { speaker: 'narrator', text: 'A broad, weathered man is sighting along the Cross Street with a wooden groma, a cross on a pole with four plumb-bobs hanging off it.', next: 'mg2' },
  mg2: { text: 'Matho Grell, surveyor of the roads. Checking the street’s still straight. It is. It was straight yesterday as well. It’s my job to be sure.', next: 'mgHub' },
  mgHub: { text: 'Something you want to know about? I’ve walked every Dominion road there is, to the end, and some past it.', options: [
    { text: 'Where do the roads go?', next: 'mgWhere' },
    { text: 'What’s the furthest you’ve been?', next: 'mgFar' },
    { text: 'Why keep the roads, if the Dominion’s gone?', next: 'mgWhy' },
    { text: 'Good day.' },
  ] },
  mgWhere: { text: 'North to Ambry and the coast. East along the aqueduct to the Shelves. South to the Cane Coast, where the road goes soft and the cane grows over it.', next: 'mgWhere2' },
  mgWhere2: { text: 'And north-west, to the Debatable Land. The old forts are there. Three armies are using them now, and none of them asked us.', next: 'mgHub' },
  mgFar: { text: 'The Burnt Reach, in the far south. Black rock and steam and nothing grows. The road goes on into it, dead straight, for a day after the last well.', next: 'mgFar2' },
  mgFar2: { text: 'There’s a mile-stone out there with nothing near it at all. I sat by it and ate my bread. I think they just liked counting.', next: 'mgHub' },
  mgWhy: { text: 'Because a road you don’t keep is a field in ten years and a forest in fifty. And because the Dominion is gone, but people still need to get places.', next: 'mgHub' },
};
const matho: DialogueTree = { start: (g) => (g.flag('vr_matho:met') ? 'mgHub' : 'mg1'), nodes: mathoNodes };
mathoNodes.mg1.effect = (g) => g.setFlag('vr_matho:met', 1);

const shops: Record<string, ShopDef> = {
  vr_sesta: { id: 'vr_sesta', name: 'Sesta Galen’s', owner: 'vr_sesta', stock: [
    { item: 'vr_puls', price: 3 }, { item: 'vr_dates', price: 5 }, { item: 'vr_sausage', price: 7 }, { item: 'vr_lentils', price: 9 },
  ], buyRate: () => 0.4, footer: () => 'Bring the bowl back.' } as ShopDef,
};

export const VERRUM_PEOPLE_CONTENT: RegionContent = {
  id: 'verrumPeople', items, npcs, shops,
  dialogue: { vr_cassius: cassius, vr_aurea: aurea, vr_livia: livia, vr_sesta: sesta, vr_lucan: lucan, vr_tertia: tertia, vr_felix: felix, vr_danno: danno, vr_matho: matho },
};
