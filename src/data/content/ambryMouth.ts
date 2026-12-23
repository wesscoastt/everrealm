import type { DialogueTree, GameApi } from '../../game/api';
import type { Appearance } from '../../entities/humanoid';
import type { ItemDef } from '../items';
import type { NpcDef } from '../npcs';
import type { QuestDef } from '../quests';
import type { ShopDef } from '../shops';
import { at, type Marks } from './kit';
import type { Readable, RegionContent } from './types';
import { before, QUAY, TOWERS, UPPER, WEIGH, within } from '../../world/ambryMouth';

// AMBRY MOUTH, its people (the town is world/ambryMouth.ts). Ambry folk, with salt on them. Three stories:
//
//   moMut, "The Politest Mutiny". The Salt Margaret's been in four days, and nobody's got off. If they step ashore, they've
//     deserted, and they lose a year's pay. If they stay, she sails again on Friday. So they've stopped where they are. Every
//     one of them was crimped (content/ambryFarBank.ts: Hendrik Vink, whose dog is Smout, is aboard if you've done that).
//     The articles were signed on the twelfth. She'd sailed on the eleventh.
//       rail -> agent -> ledger -> rule (`moMutEnd` = 'law' | 'pay' | 'gone') -> done
//   moPound, "An Honest Pound". Aaltje Prins says her sugar's short. Barend Loos, the Weigher, has never been a grain out in
//     thirty-one years, and he polishes the city's brass pound every single morning. That's what's wrong with it.
//       weigher -> twin -> scales -> tell (`moPoundEnd` = 'told' | 'swap' | 'hers') -> done
//   moCandle, "Two Candles". Once a year two people light a candle for the Constance, one at dawn and one at dusk. Oda Vennik
//     was her captain, and thinks her crew drowned. Harm Sluyter was her boy, and thinks the captain did. She's been a roof
//     for twenty-six years. (The Bassa paid out on her, so strictly she's the Bassa's.)
//       oda -> roof -> harm -> meet (`moCandleEnd` = 'dusk' | 'tell' | 'bank') -> done

const MU = 'moMut', PO = 'moPound', CA = 'moCandle';
const f = (g: GameApi, k: string) => g.flag(k);
const over = (g: GameApi, q: string) => at(g, q) === 'done';
const smout = (g: GameApi) => at(g, 'fbDog') === 'done';

const look = (o: Partial<Appearance>): Appearance => ({ skin: '#d8a888', hair: '#6a4a30', eyes: '#4a5a6a', trousers: '#4a4438', boots: '#2e241c', trim: '#c8b080', ...o }) as Appearance;
const LOOK = {
  saskia: look({ frame: 'f', skin: '#cc9470', hair: '#7a3a22', hairStyle: 5, tunic: '#3a5a4a', trim: '#e8d8a8', apron: true, lashes: true, build: 1.2, age: 0.45 }),
  dries: look({ skin: '#b87e5a', hair: '#2e2620', hairStyle: 1, facial: 2, tunic: '#6a5a48', trim: '#a8a090', build: 1.15, age: 0.4 }),
  evert: look({ skin: '#cc9878', hair: '#a8a298', hairStyle: 3, facial: 1, tunic: '#2a3444', trim: '#c8a050', cape: '#20283a', build: 1, age: 0.65 }),
  hendrik: look({ skin: '#c48a64', hair: '#8a6238', hairStyle: 2, facial: 1, tunic: '#7a6a44', trim: '#b8a070', build: 1.1, age: 0.35 }),
  dool: look({ skin: '#e0b498', hair: '#3a2a20', hairStyle: 0, tunic: '#5a2a3a', trim: '#d8b04a', cape: '#3a1e2a', build: 0.95, age: 0.35 }),
  barend: look({ skin: '#dcae90', hair: '#c8c4ba', hairStyle: 0, facial: 1, tunic: '#e8e4d8', trim: '#8a6a3a', build: 1, age: 0.75 }),
  aaltje: look({ frame: 'f', skin: '#dcb498', hair: '#f0ece4', hairStyle: 6, tunic: '#4a3a5a', trim: '#e8e4da', lashes: true, build: 0.8, age: 0.95 }),
  nel: look({ frame: 'f', skin: '#b8805a', hair: '#4a4640', hairStyle: 1, tunic: '#3a3a4a', trim: '#d8b04a', lashes: true, build: 1, age: 0.6 }),
  oda: look({ frame: 'f', skin: '#c48e6c', hair: '#dcd8ce', hairStyle: 3, tunic: '#2f3f52', trim: '#c8a050', cape: '#26323f', lashes: true, build: 1.05, age: 0.8 }),
  harm: look({ skin: '#cc9470', hair: '#8a7a62', hairStyle: 2, facial: 3, tunic: '#8a5a34', trim: '#e0c890', apron: true, build: 1.2, age: 0.5 }),
  jette: look({ frame: 'f', skin: '#dca884', hair: '#c8904a', hairStyle: 4, tunic: '#7a2a24', trim: '#f0e4c8', apron: true, lashes: true, build: 0.95, age: 0.25 }),
  joost: look({ skin: '#a8704e', hair: '#1e1a18', hairStyle: 1, facial: 1, tunic: '#2f528f', trim: '#e8e4da', build: 1.05, age: 0.4 }),
  ruud: look({ skin: '#d8a480', hair: '#b8582e', hairStyle: 0, facial: 3, tunic: '#4a4a4e', trim: '#8a8a8a', build: 1.3, age: 0.5 }),
};
type P3 = { x: number; y: number; z: number };
const who = (id: string, name: string, title: string, lk: Appearance, p: P3, to: [number, number], barks: string[], when?: (g: GameApi) => boolean): NpcDef =>
  ({ land: 'serra', id, name, title, look: lk, schedule: [{ from: 0, to: 24, at: [p.x, p.z], face: to, anim: 'idle', y: p.y }], barks, ...(when ? { when } : {}) }) as NpcDef;
const DECK = 18; // the Salt Margaret's
const SASKIA = { x: 3076.1, y: QUAY, z: 7494.6 }, DRIES = { x: 3086, y: DECK, z: 7476.4 }, EVERT = { x: 3081.6, y: DECK, z: 7476.2 }, HENDRIK = { x: 3089.4, y: DECK, z: 7475.8 };
const BAREND = { x: WEIGH.x1 - 1.4, y: UPPER, z: 7451 }, DOOL = { x: WEIGH.x1 - 4, y: UPPER, z: 7455.5 }, BOOKS = { x: WEIGH.x0 + 2.6, y: WEIGH.gallery, z: 7460 }, PAN = { x: 3053.5, y: UPPER, z: 7455 };
const AALTJE = within('magpie', 4, 3069.4), NEL = within('returned', 8.4, 3101.4), JETTE = within('constance', 4.8, 3079.4);
const ODA = { x: 3090.5, y: UPPER, z: 7416.4 }, LOOKOUT = { x: 3083.5, y: UPPER, z: 7416.8 }, HARM = { x: 3129.4, y: QUAY, z: 7486.2 }, JOOST = before('halibut', -2), RUUD = { x: TOWERS[0].x - 6, y: QUAY, z: 7437.6 };
const pages: Record<string, Readable> = {};

// ================================================================ The Politest Mutiny

const saskia: DialogueTree = {
  start: (g) => { const s = at(g, MU); return !s ? 'hi' : s === 'done' ? 'z1' : 'w1'; },
  nodes: {
    hi: { text: `Mind your head on the beams, they were cut for shorter people. Beds upstairs, soup down here. If you hear shouting from across the quay, that's the mutiny.`, options: [
      { text: `The mutiny?`, next: 'm1' },
      { text: `What have you got to eat?`, effect: (g) => g.openShop('mo_saskia') },
      { text: `Why is this one the right way up?`, next: 'd1' },
      { text: `I'll have a look round.` },
    ] },
    d1: { text: `My grandfather brought her up the slip himself, and he wouldn't let them turn her. He said she'd been through enough. So the rest of the town's got dry rooms and low ceilings, and I've got a leak and a poop deck.`, next: 'hi2' },
    hi2: { text: `What can I get you?`, options: [
      { text: `What's this about a mutiny?`, next: 'm1' },
      { text: `Something to eat.`, effect: (g) => g.openShop('mo_saskia') },
      { text: `Nothing just now.` },
    ] },
    m1: { text: `The Salt Margaret. She's tied up right outside. Black hull. She came in four days ago, and not one of them's got off. Nineteen men. They're not fighting anybody. They say good morning.`, next: 'm2' },
    m2: { text: `They let a basket down on a rope, with a note in it, and I put bread in it. They've had eleven loaves off me, and I've got eleven notes that say "thank you, we'll pay when we're paid". What sort of mutiny says thank you?`, options: [
      { text: `I'll go and ask them.`, next: 'm3' },
      { text: `A hungry one.`, next: 'm3' },
      { text: `It's not my business.` },
    ] },
    m3: { text: `Dries Mol does the talking. Stand on the quay and shout up. And take this loaf over with you. That's twelve.`, effect: (g) => g.setStage(MU, 'rail') },
    w1: { text: (g) => (at(g, MU) === 'rail' ? `Straight across the quay. You can't miss her. She smells of cod.` : `Any luck? I'm nearly out of flour. I've started putting barley in it, and they've written to say how nice it is.`), options: [
      { text: `Something to eat, please.`, effect: (g) => g.openShop('mo_saskia') },
      { text: `I'm working on it.` },
    ] },
    z1: { text: (g) => (f(g, 'moMutEnd') === 'gone' ? `Twelve loaves. And in the morning there's no ship, and the basket's sitting on my step with forty marks in it. Forty! I'd have baked them a cake.` : `They all came over the minute they were paid. Nineteen of them. They drank me dry, and they washed up. I've never seen anything like it.`), options: [
      { text: `Something to eat, please.`, effect: (g) => g.openShop('mo_saskia') },
      { text: `Good night, Saskia.` },
    ] },
  },
};
const dries: DialogueTree = {
  start: (g) => { const s = at(g, MU); return s === 'rail' ? 'd1' : s === 'done' ? 'z1' : s ? 'w1' : 'hi'; },
  nodes: {
    hi: { text: `Morning. Sorry, we can't ask you aboard. Nothing personal.` },
    d1: { text: `Is that bread? You're very kind. Kees, the basket. Mind the tar on that rope.`, options: [
      { text: `Is this a mutiny?`, next: 'd2' },
      { text: `Why don't you just get off?`, next: 'd3' },
    ] },
    d2: { text: `We had a talk about that. The captain says a mutiny's when you don't do what you're told, and nobody's told us anything yet. We're just standing here.`, next: 'd3' },
    d3: { text: `See, none of us signed on for this. We went out for a drink in Ambry, and we woke up at sea. All nineteen. The agent says we signed. For a year and a day. He says it's up on Saturday, and we sail on Friday.`, next: 'd4' },
    d4: { text: `So if we get off before then, we've deserted, and there's no pay. If we don't get off, she goes back out, and he says that starts a new year. He was very cheerful about it.`, next: 'd5' },
    d5: { text: `Well, we can't go ashore, and we won't go to sea. So that only leaves here.`, options: [
      { text: `What does it say, the paper you signed?`, next: 'd6' },
      { text: `What does the captain say?`, next: 'd7' },
    ] },
    d6: { text: `I couldn't tell you. There isn't one of us can read, bar Kees, and he only does names. Cornelis Dool's got it. The agent. He sits in the Weigh, on the bridge, where it's warm. He won't show us. He might show you, you've got a clean face.`, effect: (g) => g.setStage(MU, 'agent') },
    d7: { text: `He's locked in his cabin. He asked us to. He said if he was locked in, he couldn't order us to sail, and he's catching up on his reading. We let him out for some air.`, next: 'd6' },
    w1: { text: (g) => (at(g, MU) === 'agent' ? `Cornelis Dool, in the Weigh. Up the steps, and it's the big brick thing over the river. We'll be here.` : at(g, MU) === 'ledger' ? `The twelfth? I don't know what day it was. I had a sack on my head.` : `You've found something, haven't you? Kees, he's found something. She has. They have. Kees, put the kettle on.`) },
    z1: { text: (g) => (f(g, 'moMutEnd') === 'law' ? `They weighed us. All nineteen, on the big scales, like cheese. I'm two hundred and six pounds. And then they paid us by the day, and it comes to more than the year did. I'm going to buy a cow.` : `We've signed on again! Properly, and sober, for the same money as anybody. It turns out I like it. I like it a lot better now I'm allowed to leave.`) },
  },
};
const evert: DialogueTree = {
  start: (g) => { const s = at(g, MU); return s === 'rule' ? 'r1' : s === 'done' ? 'z1' : 'hi'; },
  nodes: {
    hi: { text: `Good day. I'm a prisoner. I've only come up for some air. If you see the agent, I'm being treated abominably.` },
    r1: { text: `You've got that look. What have you found?`, options: [
      { text: `The articles are dated the day after you sailed.`, next: 'r2' },
      { text: `Did you know they'd been crimped?`, next: 'r3' },
    ] },
    r2: { text: `Are they? The fool. I told him to check the tide table. Yes. I knew.`, next: 'r3' },
    r3: { text: `They come aboard asleep, you know. You're handed a list. I used to tell myself they'd signed it, and I went below. I've had three crews like that. This lot found out I had a bad back, on the second week, and one of them made me a chair.`, next: 'r4' },
    r4: { text: `It's a very good chair. I've not slept right since. Listen. You could take that paper to the Weigher, and the law'd grind along. Or there's the ebb, tonight. Ruud lets the chain down for the herring boats at four. I could be a hundred miles off by breakfast, with nineteen men who own a share each and a cargo of cod.`, options: [
      { text: `Take them, then. I'll talk to Ruud.`, next: 'g1', moral: { id: 'moMut:gone', a: 0, tr: { courage: 2, compassion: 1, deception: 2 }, npc: { mo_dries: 15, mo_evert: 15, mo_dool: -25 } } },
      { text: `They want to go home, not to sea.`, next: 'r5' },
    ] },
    r5: { text: `Yes. Most of them do. That's a fair point. I was thinking of what I'd like.` },
    g1: { speaker: 'narrator', text: `At four in the morning the chain goes down for the herring boats. The third herring boat's rather large. There's no lamp on her. Somebody's painted out SALT, so all it says is MARGARET. As she goes by the tower, nineteen men take off their hats to Ruud, who's looking very hard at a gull.`, next: 'g2' },
    g2: { speaker: 'narrator', text: (g) => `Three of them didn't go. They've climbed off onto the quay, with their boots round their necks, and they stand there and wave until there's nothing to wave at.${smout(g) ? ` One's a big man with straw-coloured hair. He's asking everybody the way to the Last Mile.` : ''}`, effect: (g) => { g.setFlag('moMutEnd', 'gone'); g.addMarks(40); g.setStage(MU, 'done'); } },
    z1: { text: (g) => (f(g, 'moMutEnd') === 'law' ? `I told the Weigher I'd known. He wrote it down. I've lost my ticket for two years. I'm going to stay at the Last Dry and finish that book. I'm keeping the chair.` : `He's out of the business, so he tells me. I asked them if they wanted another captain. They had a talk about it, and they said I'd do.`) },
  },
};
const hendrik: DialogueTree = {
  start: (g) => (over(g, MU) ? 'z1' : 'hi'),
  nodes: {
    hi: { text: `You wouldn't be going up to Ambry? There's an inn on the Far Bank, the Last Mile. I left a dog there. Grey, with a white ear. I said I'd be back by dark.`, options: [
      { text: `Smout. He waited for you.`, next: 'h1' },
      { text: `I'll look out for him.` },
    ] },
    h1: { text: `He did? He's all right? Who's been feeding him?`, next: 'h2' },
    h2: { text: (g) => (f(g, 'fbDogTaken') ? `You have. Well, then. Is he here? No, don't call him over, he'll jump, and he can't swim. Did he bite you? He bites people he's thinking about keeping.` : `Marjolein has. She said she wouldn't have him in the house. By the fire? Smout? He hates a fire.`), next: 'h3' },
    h3: { text: `I've thought about that gate every night for a year. I thought he'd think I just went.` },
    z1: { text: (g) => (f(g, 'fbDogTaken') ? `I've seen him. He knew me from the other end of the yard. He knocked me flat. And then he went back and sat by your boots. No, you have him. I've had a year of thinking about him, and he's had a year of you. I'll come and visit.` : `I'm off up the road as soon as my legs stop thinking they're at sea. He'll be at the gate. He's not very clever, but he's very sure of himself.`) },
  },
};
const dool: DialogueTree = {
  start: (g) => { const s = at(g, MU); return s === 'agent' ? 'a1' : s === 'rule' ? 'r1' : s === 'ledger' ? 'w1' : 'hi'; },
  nodes: {
    hi: { text: `Cornelis Dool, shipping agent. If it floats, I've got a finger in it. Do you need a berth? You look sturdy.` },
    a1: { text: `The Margaret's people sent you? How are they? Bored? They do love a sulk, sailors.`, options: [
      { text: `I'd like to see the articles.`, next: 'a2' },
      { text: `They say they never signed anything.`, next: 'a2' },
    ] },
    a2: { text: `They all say that. Here. Read it as much as you like. Nineteen names, nineteen crosses. I'm a careful man. It's all in order, and it's all dated.`, next: 'a3' },
    a3: { speaker: 'narrator', text: `It's a good clear hand. "For a year and a day. Signed of their own free will at Ambry Mouth, on the twelfth, and gone aboard that night." Under that, there are nineteen crosses in a column. They're very neat. They're all exactly the same size, and they all lean a little to the left.`, options: [
      { text: `They all lean the same way.`, next: 'a4' },
      { text: `The twelfth. You're sure of that?`, next: 'a4' },
    ] },
    a4: { text: `Of course I'm sure, I wrote it. I mean, I witnessed it. Was there anything else? No? Tell them Friday.`, next: 'a5' },
    a5: { speaker: 'narrator', text: `Everything that goes in or out at Ambry Mouth is weighed, and written down, and the books are up in the gallery over your head. Going back a hundred and ten years.`, effect: (g) => g.setStage(MU, 'ledger') },
    w1: { text: `Friday, tell them. On the ebb. And tell them to stop waving at people.` },
    r1: { text: `Back again? What is it now?`, options: [
      { text: `She sailed on the eleventh. You wrote the articles the day after.`, next: 'r2' },
      { text: `Nothing. I was looking for somebody else.` },
    ] },
    r2: { speaker: 'narrator', text: `He laughs. Then he looks up at the gallery, where the books are. Then he looks at Barend Loos, ten feet away, who's polishing something and hasn't heard.`, next: 'r3' },
    r3: { text: `Keep your voice down. A slip of the pen. Who hasn't done it? What do you want?`, options: [
      { text: `Pay them. A full year, and double it, today. And burn that.`, next: 'p1', moral: { id: 'moMut:pay', a: 0, tr: { deception: 1, courage: 1 }, npc: { mo_dries: 15, mo_dool: -10 } } },
      { text: `I want you to tell him. He's right there.`, next: 'r4' },
    ] },
    r4: { text: `Barend? He'd weigh his own mother. No. Absolutely not.` },
    p1: { text: `Double! I'll be ruined. All right. All right, stop looking at him.`, next: 'p2' },
    p2: { speaker: 'narrator', text: `It takes him an hour to fetch it, in three bags. He burns the articles himself, in the lamp, and he can't seem to get the last corner to catch. On the Margaret somebody starts cheering, and somebody else tells them to mind their manners.`, next: 'p3' },
    p3: { text: `I'm getting out of ships. There's no trust in it any more. I might go into insurance.`, effect: (g) => { g.setFlag('moMutEnd', 'pay'); g.addMarks(60); g.setStage(MU, 'done'); } },
  },
};
pages.moBooks = {
  title: 'The Weigh\'s books, a year ago',
  body: () => `They're all in the same small upright hand. Every ship, every cargo, every tide. Somebody's ruled the lines with a ruler, for thirty-one years.

THE ELEVENTH. OUT ON THE EVENING EBB: SALT MARGARET, E. BRANDT. SALT, 40 TUNS. BISCUIT. ROPE. CREW, 19, ASLEEP.

You read that twice. He's put "asleep". He'd seen it, so he wrote it down.

THE TWELFTH. IN: NOTHING. OUT: NOTHING. FOG.

She'd been at sea a whole day before anybody signed anything.`,
  effect: (g) => { if (at(g, MU) === 'ledger') g.setStage(MU, 'rule'); },
};

// ================================================================ An Honest Pound (and the Weigher's part in the mutiny)

const barend: DialogueTree = {
  start: () => 'hi',
  nodes: {
    hi: { text: (g) => (at(g, PO) === 'tell' ? `You've had both pans down. I heard them. Did you want something weighed?` : over(g, PO) && f(g, 'moPoundEnd') === 'told' ? `Good morning. You'll see there's a card on the counter. "This pound was light. Ask, and you'll be paid." I've had forty people. Nobody's shouted at me yet. I keep waiting for it.` : `Barend Loos, Weigher to the city of Ambry. Everything that crosses goes over the scales. You don't, unless you'd like to.`), options: [
      { text: `The Salt Margaret's articles are false, and it's in your own book.`, next: 'm1', cond: (g) => at(g, MU) === 'rule' },
      { text: `Aaltje Prins says her sugar's short.`, next: 'p1', cond: (g) => at(g, PO) === 'weigher' },
      { text: `There's something you need to know about your pound.`, next: 't1', cond: (g) => at(g, PO) === 'tell', moral: { id: 'moPound:told', a: 2, tr: { honesty: 3, compassion: 1 }, npc: { mo_barend: 10, mo_aaltje: 10 } } },
      { text: `Why's the customs house a bridge?`, next: 'b1' },
      { text: `Good day.` },
    ] },
    b1: { text: `Because people will go round. We had a proper bridge once, and the customs house was next to it, and there was a very well-trodden path behind the customs house. So they pulled them both down and built it once.` },
    m1: { text: `In my book? Show me.`, next: 'm2' },
    m2: { speaker: 'narrator', text: `He fetches it down himself. He puts his finger on the eleventh, and then he puts his finger on the twelfth. He takes off his spectacles.`, next: 'm3' },
    m3: { text: `"Asleep." I wrote that. I remember thinking, that's a lot of tired men. And I ruled a line under it, and I had my supper.`, next: 'm4' },
    m4: { text: `Cornelis. Would you come here, please? No. Leave your hat.`, options: [
      { text: `What happens to the crew?`, next: 'm5', moral: { id: 'moMut:law', a: 2, tr: { honesty: 2, courage: 1 }, npc: { mo_barend: 10, mo_dries: 15, mo_dool: -25 } } },
    ] },
    m5: { text: `There aren't any articles. So they aren't crew. And they're not passengers, because nobody paid. There's only one thing left in the book for something that's been put on a ship, and hasn't been declared. I'm afraid they're cargo.`, next: 'm6' },
    m6: { speaker: 'narrator', text: `So they're weighed. It takes all afternoon. Nineteen men in their socks go up on the great pan one by one, and Barend Loos calls out the figure, and half the town's come to watch. Then he works out the duty on two and a half thousand pounds of undeclared goods, and hands the bill to Cornelis Dool. Then he works out their wages by the day, as the law says you must when there's no paper, and hands him that.`, next: 'm7' },
    m7: { text: `I've written it all down. I've put "awake".`, effect: (g) => { g.setFlag('moMutEnd', 'law'); g.addMarks(60); g.setStage(MU, 'done'); } },
    p1: { text: `Mistress Prins has said so every week for some years. I've weighed it in front of her. I've let her hold it. She holds it, and she looks at me.`, next: 'p2' },
    p2: { text: `This is the Pound. Every pound in the Mouth's made from it. The city gave it to my master, and he gave it to me. Thirty-one years. I take it out every morning, first thing, before I've had anything to eat, and I polish it. You could shave in that.`, next: 'p3' },
    p3: { speaker: 'narrator', text: `You could. It's brass, and it shines like a little sun. It used to have a crown stamped on it. You can just about feel where it was.`, options: [
      { text: `Is there another one like it?`, next: 'p4' },
      { text: `How would you know if it was wrong?`, next: 'p4' },
    ] },
    p4: { text: `It can't be wrong. It's what right is. But they cast two, now you ask. The other one's hung up in the chapel. The first Weigher gave it, for getting home from Morrow. Nobody's touched it since. Ask Nel Visser, but she'll want it back.`, effect: (g) => g.setStage(PO, 'twin') },
    t1: { text: `Is it a scratch? I had it by the window on Tuesday, there was a cat.`, next: 't2' },
    t2: { speaker: 'narrator', text: `You put the two of them side by side on the counter. You don't have to say it. He's a weigher. He picks one up in each hand, and he stands there with his eyes shut, and you watch him know.`, next: 't3' },
    t3: { text: `I did that. I did it with a cloth.`, next: 't4' },
    t4: { text: `Every morning. I was so proud of it. A hundredth part, or thereabouts. Thirty-one years, and every sack that's ever, and all the bread. They've all been short. And she told me. She told me every week, and I let her hold it.`, options: [
      { text: `You didn't know.`, next: 't5' },
      { text: `What will you do?`, next: 't5' },
    ] },
    t5: { text: `I'll need a pencil. A pound a week, for thirty-one years, at a hundredth. That's sixteen pounds of sugar. We'll start there.`, next: 't6' },
    t6: { speaker: 'narrator', text: `He weighs it on the chapel's pound. Then he takes off his apron, and puts sixteen pounds of sugar on his shoulder, and carries it up to the Magpie himself. He's seventy. He won't let you take an end.`, effect: (g) => { g.setFlag('moPoundEnd', 'told'); g.addMarks(60); g.setStage(PO, 'done'); } },
  },
};
const aaltje: DialogueTree = {
  start: (g) => { const s = at(g, PO); return !s ? 'hi' : s === 'tell' ? 't1' : s === 'done' ? 'z1' : 'w1'; },
  nodes: {
    hi: { text: `Come in, and shut the door. Look at that jar. What do you see?`, options: [
      { text: `Sugar.`, next: 'h1' },
      { text: `A jar with a blue line on it.`, next: 'h1' },
    ] },
    h1: { text: `That's a pound of sugar. I've had a pound of sugar every week since I was married. When I was married it came up to the blue line. My husband painted that line. And now it doesn't. Get down and look. Get your eye level with it.`, next: 'h2' },
    h2: { speaker: 'narrator', text: `You get your eye level with it. It's under the line. It's under by about the thickness of a coin.`, next: 'h3' },
    h3: { text: `They say it's my eyes. They say it's the damp. My own daughter says, "Mother, it's a very small amount." I know it's a small amount! That's how it's done!`, options: [
      { text: `I'll ask at the Weigh.`, next: 'h4' },
      { text: `It might just have settled.`, next: 'h5' },
    ] },
    h4: { text: `Ask Barend Loos. He's as honest as a post. I've known him since he was in short trousers. That's what I can't get past.`, effect: (g) => g.setStage(PO, 'weigher') },
    h5: { text: `Settled. I'm eighty-one. I've settled. Sugar doesn't.` },
    w1: { text: (g) => (at(g, PO) === 'scales' ? `Nel gave you that? Out of the chapel? Well, go on, then! What are you showing it to me for?` : `Have you been? What did he say? Did he let you hold it?`) },
    t1: { text: `You've got a face like a wet sail. Well?`, options: [
      { text: `You're right. You've been right the whole time. Nobody else knows yet.`, next: 'c1', moral: { id: 'moPound:hers', a: 1, tr: { honesty: 2, compassion: 1 }, npc: { mo_aaltje: 20 } } },
      { text: `I haven't finished yet.` },
    ] },
    c1: { text: `Say it again.`, next: 'c2' },
    c2: { text: `Oh, that's lovely. That's better than sugar. Eleven years they've been telling me it's my eyes. How? What's he done?`, options: [
      { text: `He polishes it. Every morning. He's worn it away.`, next: 'c3' },
    ] },
    c3: { speaker: 'narrator', text: `She doesn't say anything for some time. She turns the jar round, so the blue line's at the back.`, next: 'c4' },
    c4: { text: `He brings my coal up, you know. Every Monday. Nobody's ever asked him to. I was going to stand in the middle of the Weigh and make him say it in front of everybody. I'd worked out which hat.`, next: 'c5' },
    c5: { text: `No. You put that chapel one in his box, and hang his up with the ships, and don't tell him. I'll know. I only ever wanted to know. And I'll have a full jar on Friday, and I'll look him right in the eye, and I'll say, "That's better, Barend."`, effect: (g) => { g.setFlag('moPoundEnd', 'hers'); g.addMarks(50); g.setStage(PO, 'done'); } },
    z1: { text: (g) => (f(g, 'moPoundEnd') === 'told' ? `Sixteen pounds! Look at it! What am I going to do with it? I've made jam. I've made jam for the whole bank. He stood there, and he cried, and I gave him a bun.` : f(g, 'moPoundEnd') === 'hers' ? `Right up to the line. I said it to him. "That's better, Barend." He went quite pink. He said he'd polished it specially.` : `It's come back up! Look at that, dead on the line. So it was the damp. I've had to say sorry to everybody. I didn't enjoy it.`) },
  },
};
pages.moScales = {
  title: 'Two pounds',
  body: () => `The great scales will weigh a horse, but they're so well hung that you can tip them with a feather. You put Barend's pound in one pan. It throws a spot of light on the ceiling. You put the chapel's pound in the other. It's nearly black, and there's a crown on it, and a hundred years of candle smoke.

They hang there, and you think, well, that's that.

Then the black one goes down. It goes very slowly. It goes down about as far as your thumb is wide, and it stops there.

It isn't much. It's about the weight of a wren. It's a soft cloth, and an honest man, every morning for thirty-one years.`,
  effect: (g) => { if (at(g, PO) === 'scales') g.setStage(PO, 'tell'); },
};
pages.moSwap = {
  title: 'Barend\'s box',
  body: () => `He's gone to look at a barge. The box is on the counter, with the lid up. There's a nest in the velvet, just the size.

You put the black pound in it, and give it a rub with your sleeve, so it won't be too much of a shock. You put the bright one in your pocket. In the chapel, when Nel's not looking, you hang it up where the other one was. It looks very fine there, among the ships.

You hear him, as you go back over the bridge. "Goodness," he's saying. "How did you get so dirty?" And then the squeak of the cloth.

It ought to be all right for another thirty years.`,
  effect: (g) => { if (at(g, PO) === 'tell') { g.setFlag('moPoundEnd', 'swap'); g.addMarks(50); g.setStage(PO, 'done'); } },
};

// ================================================================ Two Candles

const nel: DialogueTree = {
  start: () => 'hi',
  nodes: {
    hi: { text: (g) => (over(g, CA) ? (f(g, 'moCandleEnd') === 'dusk' ? `They came in together this morning, and they only bought the one. I've lost a ha'penny by it, and I couldn't be happier.` : `I've put the two ends of them in the drawer. The candles. I don't know why. I couldn't throw them out.`) : `Nel Visser. I look after the Returned. If you go to sea and you come home, you make a ship and hang it up. If you don't come home, somebody buys a candle.`), options: [
      { text: `You look as if something's bothering you.`, next: 'c1', cond: (g) => !at(g, CA) },
      { text: `Barend Loos says you've got a brass pound hung up in here.`, next: 'p1', cond: (g) => at(g, PO) === 'twin' },
      { text: `Who made all these?`, next: 'b1' },
      { text: `I'll leave you in peace.` },
    ] },
    b1: { text: `Whoever came back. You can tell who's a carpenter and who isn't. That one there's a boat, he says. I had it down as a loaf.` },
    p1: { text: `The first Weigher's. It's behind the big galleon. Nobody's ever asked for it. Take it, if it's for the Weigh, but I'll have it back. It got him home from Morrow. It's got a job to do.`, next: 'p2' },
    p2: { speaker: 'narrator', text: `It's been hanging in candle smoke for a hundred and ten years, and nobody's ever wiped it. It leaves a black ring on your hand. It's heavier than you were expecting.`, effect: (g) => g.setStage(PO, 'scales') },
    c1: { text: `I'm not supposed to say who buys what. I've been sexton for nineteen years, and I never have. But I've been a fool, and I've only just seen it, and I can't put it right myself without saying.`, next: 'c2' },
    c2: { text: `Once a year, on the same day, somebody comes in at dawn and lights a candle for a ship called the Constance. I sweep up, I ring the bell, I have my dinner. And at dusk, somebody comes in and lights a candle for a ship called the Constance. They've never met. They've been missing each other by nine hours for as long as I've been here.`, next: 'c3' },
    c3: { text: `Last night I had the two stubs in my hand, to melt down. And I thought, Nel, why are there two?`, options: [
      { text: `Who are they?`, next: 'c4' },
      { text: `It could be two ships.`, next: 'c4' },
    ] },
    c4: { text: `I can't tell you. I can tell you there's a good bench out there, at the edge of the bank, and you get a lovely view of the roofs. There's a captain sits on it. She comes down from Stair every year, just for the one night. Oda Vennik. I'm only telling you about the bench.`, effect: (g) => g.setStage(CA, 'oda') },
  },
};
const oda: DialogueTree = {
  start: (g) => { const s = at(g, CA); return s === 'oda' ? 'o1' : s === 'meet' ? 'm1' : s === 'done' ? 'z1' : s ? 'w1' : 'hi'; },
  nodes: {
    hi: { text: `It's a good bench, this. You can see every ship in the place, and half of them are houses.` },
    o1: { text: `Sit down, if you want to. I'm only looking.`, options: [
      { text: `What at?`, next: 'o2' },
      { text: `Did you have a ship here?`, next: 'o2' },
    ] },
    o2: { text: `That roof. The grey one, with the white stripe. It says Constance. I had a Constance. It's not her. It's a common enough name. But I like to look at it.`, next: 'o3' },
    o3: { text: `She went on the Bell Rocks twenty-six years ago, at night, in a northerly. There was a light where there shouldn't have been one. I got the boat over the side, and I got down in it, to hold it steady for the others. Four of them. And the line parted.`, next: 'o4' },
    o4: { text: `I rowed until it got light. I could hear the bell the whole time, and I couldn't get any nearer to it. When I could see, there wasn't any ship.`, options: [
      { text: `Who were they?`, next: 'o5' },
      { text: `You went back for them.`, next: 'o5' },
    ] },
    o5: { text: `Pieter Kool. Jan Kool, his brother. Old Wouter, who cooked. And Harm. He was fourteen. He couldn't swim. He was always whittling something, he'd have had the mast down to a toothpick. I say them every night. It doesn't take long.`, next: 'o6' },
    o6: { text: `The bank paid me for the ship, and I gave it to their mothers. I've never had another one. I run the herring store at Stair.`, options: [
      { text: `How do you know that isn't her?`, next: 'o7' },
    ] },
    o7: { text: `Because she's at the bottom of the sea. And mine had a patch on her. We hit the quay at Callis, and Wouter mended it, up by the keel, on the side you can't see from here. It came out the shape of a dog's head. You could see its ears. We laughed about it all the way home.`, next: 'o8' },
    o8: { text: `I've never gone round to look. I expect you think that's stupid.`, effect: (g) => g.setStage(CA, 'roof') },
    w1: { text: (g) => (at(g, CA) === 'roof' ? `I'll just sit here. You go and look at whatever you like. I'm not asking.` : `You've been to look. Don't tell me. I'll buy my candle at dusk, and I'll get the carter in the morning. Unless there's something you've got to tell me.`) },
    m1: { text: `You've been down at the yard a long time. What is it?`, options: [
      { text: `Come to the chapel at dusk, as you always do. That's all.`, next: 'd1', moral: { id: 'moCandle:dusk', a: 1, tr: { compassion: 3 }, npc: { mo_oda: 15, mo_harm: 15, mo_nel: 10 } } },
      { text: `Harm's alive, Oda. They all lived. She floated off.`, next: 't1', moral: { id: 'moCandle:tell', a: 1, tr: { honesty: 3, compassion: 1 }, npc: { mo_oda: 15, mo_harm: 10, mo_nel: 5 } } },
      { text: `Harm's alive. And there's the bank's money. I think it should all come out.`, next: 'b1', moral: { id: 'moCandle:bank', a: 2, tr: { honesty: 4, courage: 1 }, npc: { mo_oda: 15, mo_harm: 5, mo_jette: 5, mo_barend: 5 } } },
      { text: `I'm still thinking how to say it.` },
    ] },
    d1: { speaker: 'narrator', text: `She buys her candle. Nel takes the ha'penny, and drops it, and has to look for it under a bench for quite a long time. There's one already lit. It's been there since the morning, and it ought to be out, but somebody's stood a new one on the stub.`, next: 'd2' },
    d2: { speaker: 'narrator', text: `"That's mine," says a big man at the end of the row. "It's for the Constance. Sorry. Is it in your way?"`, next: 'd3' },
    d3: { speaker: 'narrator', text: `She looks at him. He's forty. He's got a beard. He's got a bit of wood in one hand and a knife in the other, in a chapel, and he hasn't noticed. She watches his hands for a while.`, next: 'd4' },
    d4: { text: `Harm. You put that knife away, you'll have the pew down.`, next: 'd5' },
    d5: { speaker: 'narrator', text: `He stands up. He knocks the bench over. Nel Visser goes outside, and takes you with her, and shuts the door, and the two of you sit on the step until it's properly dark.`, effect: (g) => { g.setFlag('moCandleEnd', 'dusk'); g.addMarks(70); g.setStage(CA, 'done'); } },
    t1: { text: `No.`, next: 't2' },
    t2: { text: `No, she went down. I'd have seen. I looked.`, options: [
      { text: `The tide lifted her off in the dark. They thought they'd lost you.`, next: 't3' },
    ] },
    t3: { text: `Pieter? And Jan?`, next: 't4' },
    t4: { speaker: 'narrator', text: `You tell her. Pieter's got a farm. Jan died in his bed, two winters ago, and Wouter long before that, of cheese, more or less. She nods at each one, as if she's ticking them off. She's crying, but she isn't taking any notice of it.`, next: 't5' },
    t5: { text: `Twenty-six years I've been drowning them. Every night. And they were just having their tea.`, next: 't6' },
    t6: { text: `Is he down there now? What do I say to him? No, don't come. I'll think of it on the stairs.`, effect: (g) => { g.setFlag('moCandleEnd', 'tell'); g.addMarks(70); g.setStage(CA, 'done'); } },
    b1: { text: `Alive.`, next: 'b2' },
    b2: { speaker: 'narrator', text: `It takes her a while to hear the rest of it. When she does, she gets up, and she blows her nose, and she's a captain. "They paid me for a ship that hadn't sunk," she says. "So that's the bank's roof. And there's a baby under it. Well, we'd better go and ask what it costs."`, next: 'b3' },
    b3: { speaker: 'narrator', text: `She finds Harm on the way. You hold the lantern and look at the river. After that the three of you go up to the Weigh, with Jette Tiele and the baby behind you, and you tell Barend Loos the lot.`, next: 'b4' },
    b4: { speaker: 'narrator', text: `He looks it up. It takes him until midnight. "A hull," he says, "wrecked, with no masts, twenty-six years ashore, and upside down." He licks his pencil. "The Bassa may have her back whenever they like. Or they may have her value. As firewood, by weight. That's nine marks."`, next: 'b5' },
    b5: { text: `I've got nine marks. No, Harm, put it away. I've waited a long time to buy that ship.`, effect: (g) => { g.setFlag('moCandleEnd', 'bank'); g.addMarks(61); g.setStage(CA, 'done'); } },
    z1: { text: (g) => (f(g, 'moCandleEnd') === 'bank' ? `She's mine. I've got a receipt. Jette Tiele pays me one ship's biscuit a year in rent, and I've told her I'll put it up if she's late.` : `He's got a daughter called Oda. She's twelve, and she's a menace. I'm not going back to Stair. They can sort their own herring.`) },
  },
};
pages.moRoof = {
  title: 'The far side of the Constance',
  body: () => `From up here on the bank you can see all of her, right up to the keel. She's been tarred so many times that she looks like a seal. You have to wait until the sun comes round.

There. High up, two strakes from the ridge, somebody's let in a piece of different wood. They weren't much of a carpenter. It's got a long nose. It's got two ears.

There's smoke coming out of the chimney. Under the dog's head, in the warm, you can hear somebody singing to a baby.`,
  effect: (g) => { if (at(g, CA) === 'roof') g.setStage(CA, 'harm'); },
};
const harm: DialogueTree = {
  start: (g) => { const s = at(g, CA); return s === 'harm' ? 'h1' : s === 'meet' ? 'w1' : s === 'done' ? 'z1' : 'hi'; },
  nodes: {
    hi: { text: `Harm Sluyter. Stand clear of the big one, she's not finished. That one's not finished either. Nothing's finished. It's a yard.` },
    h1: { text: `The Constance? She's the first roof I ever did. She's the first anything I ever did. What about her?`, options: [
      { text: `Where did she come from?`, next: 'h2' },
      { text: `There's a dog's head on her.`, next: 'h2' },
    ] },
    h2: { text: `You saw that? You've got good eyes. Wouter did that. I was ship's boy on her. We went on the Bell Rocks. The captain got the boat away, and she held it for us, and the line went. We saw it go over. It was a wave as big as a church.`, next: 'h3' },
    h3: { text: `And then the tide came up, and the old girl just lifted. She floated off. Half full of water, and no rudder. The four of us, we bailed with a soup pot for two days. And we fetched up here, on the mud.`, next: 'h4' },
    h4: { text: `The captain never fetched up anywhere. She'd have been all right, if she'd just rowed off. She was in the boat. She stayed there for us. I was fourteen. I've called my girl after her.`, options: [
      { text: `What was her name?`, next: 'h5' },
      { text: `Did nobody look for your family?`, next: 'h5' },
    ] },
    h5: { text: `Oda. Oda Vennik. When I got home to Corrie, my mother'd put a stone up for me. A good one. She fell down when she saw me. She said some kind person had sent money for it, and she never found out who. I light a candle, first thing, before work. For the captain. I don't suppose it does any good.`, next: 'h6' },
    h6: { text: `I'll tell you something else, and you can keep it to yourself. The Bassa insured that ship. If they'd paid out on her, she'd be theirs. So we never wrote to anybody to say she'd come in. We thought they'd take her off us, and there was nobody left to ask. And now there's Jette and her baby living in it. So I'd be obliged if you didn't shout about it.`, effect: (g) => g.setStage(CA, 'meet') },
    w1: { text: `Was there something else? You've gone a funny colour. Sit down on that plank. Not that one.` },
    z1: { text: (g) => (f(g, 'moCandleEnd') === 'dusk' ? `She told me off for whittling. In the chapel. I'm forty years old, and I said, "Sorry, Captain." I've not stopped smiling since. My face hurts.` : `She walked in here, and she said, "You've got that plank upside down." And I had. And then I looked at her.`) },
  },
};
const jette: DialogueTree = {
  start: () => 'hi',
  nodes: {
    hi: { text: (g) => (over(g, CA) && f(g, 'moCandleEnd') === 'bank' ? `Nine marks, and a biscuit a year. I've put it on the shelf already, look, for next Christmas. She came round to see the baby. She walked about looking at the ceiling, and she touched all the beams.` : `Rope, lamp oil, biscuit, and don't wake him, he's only just gone off. If it's anything heavy, you'll have to lift it yourself.`), options: [
      { text: `It's a good roof.`, next: 'h1' },
      { text: `I'll be quiet.` },
    ] },
    h1: { text: `She's a lovely old thing. She creaks when it blows from the north. My husband says it's the wood. I think she remembers.` },
  },
};
const joost: DialogueTree = {
  start: () => 'hi',
  nodes: {
    hi: { text: `I'm a pilot. I sit in a house shaped like a fish, and I look at the sea, and when somebody wants to come in, I go and stop them hitting it.`, options: [
      { text: `Hitting what?`, next: 'h1' },
      { text: `What's that island?`, next: 'h2' },
      { text: `Good luck with it.` },
    ] },
    h1: { text: `The bar, mostly. The river brings down half of Ambry's mud, and it puts it somewhere different every week. I've got it all in my head. I keep telling them to feed me better.` },
    h2: { text: `The Lazaret. If you've got fever aboard, that's where you go, and you stop there forty days. There's a ship been lying off it for a month now. Her forty days are up. Nobody'll say she can come in, and nobody'll say why. I took them some onions. They wouldn't let me near enough to throw them.` },
  },
};
const ruud: DialogueTree = {
  start: () => 'hi',
  nodes: {
    hi: { text: `That's the chain. It goes up at dusk and it comes down at dawn, and at four for the herring. Four hundred and twelve links. I've got a name for every one of them. No, I haven't. But you believed it.`, options: [
      { text: `What's it for?`, next: 'h1' },
      { text: `Did you see the Salt Margaret go?`, next: 'h2', cond: (g) => over(g, MU) && f(g, 'moMutEnd') === 'gone' },
      { text: `I nearly did.` },
    ] },
    h1: { text: `Keeping people out who haven't paid. And keeping people in who haven't paid. It was for galleys, once. My great-grandfather caught one. It cut it in half, he said. He said a lot of things.` },
    h2: { text: `See what? I was looking at a gull. It was a very interesting gull.` },
  },
};

// ================================================================ The quests

const quests: Record<string, QuestDef> = {
  [MU]: {
    id: MU, name: 'The Politest Mutiny', region: 'shelves', depth: 'quest',
    notes: (g, s) => (s === 'rail' ? `The Salt Margaret has been in the Pool at Ambry Mouth for four days, and her nineteen men won't get off. They're very polite about it. Saskia Groot, who keeps the Last Dry, has asked me to find out why.`
      : s === 'agent' ? `The Margaret's men were all crimped. The agent, Cornelis Dool, says they signed for a year and a day. If they go ashore before Saturday they lose their pay, and she sails on Friday. He's got the articles. He sits in the Weigh.`
        : s === 'ledger' ? `The articles say the men signed at Ambry Mouth on the twelfth and went aboard that night. All nineteen crosses lean the same way. The Weigh's books, up in the gallery, will say when she sailed.`
          : s === 'rule' ? `She sailed on the eleventh. The articles were written the day after, when the men were already at sea. I could show the Weigher, Barend Loos. I could have a word with Dool. Or I could see what the captain thinks.`
            : f(g, 'moMutEnd') === 'law' ? `The Weigher found that the men weren't crew and weren't passengers, so they had to be cargo. They were all weighed, and then they were paid by the day. Dool got the bill.` : f(g, 'moMutEnd') === 'pay' ? `I made Cornelis Dool pay the men double and burn the articles. Nobody else knows he forged them.` : `The Salt Margaret went out at four in the morning with the herring boats. She belongs to her crew now.`),
    objectives: (_g, s) => (s === 'rail' ? [{ text: 'Talk to Dries Mol, at the Salt Margaret\'s rail', marker: 'mo_dries' }] : s === 'agent' ? [{ text: 'Ask Cornelis Dool, in the Weigh, to show you the articles', marker: 'mo_dool' }] : s === 'ledger' ? [{ text: 'Look at last year\'s books, up in the Weigh\'s gallery', marker: 'moBooksT' }] : s === 'rule' ? [{ text: 'Show Barend Loos, the Weigher', marker: 'mo_barend' }, { text: 'Or have a word with Cornelis Dool', marker: 'mo_dool' }, { text: 'Or tell the Margaret\'s captain', marker: 'mo_evert' }] : []),
    marks: (_g, s): Marks => (!s ? { mo_saskia: '!' } : s === 'rail' ? { mo_dries: '?' } : s === 'agent' ? { mo_dool: '?' } : s === 'rule' ? { mo_barend: '?', mo_dool: '?', mo_evert: '?' } : {}),
    walk: { cast: ['mo_saskia', 'mo_dries', 'mo_dool', 'mo_barend', 'mo_evert'] },
  },
  [PO]: {
    id: PO, name: 'An Honest Pound', region: 'shelves', depth: 'quest',
    notes: (g, s) => (s === 'weigher' ? `Aaltje Prins has bought a pound of sugar every week since she was married. It used to come up to the blue line on the jar. It doesn't any more. Everybody tells her it's her eyes.`
      : s === 'twin' ? `Barend Loos, the Weigher, keeps the brass pound that every other pound in Ambry Mouth is made from. He polishes it every morning. There were two of them cast. The other's been hanging in the chapel for a hundred and ten years.`
        : s === 'scales' ? `I've got the chapel's pound. The great scales in the Weigh will tell me if the two of them are the same.` : s === 'tell' ? `Barend's pound is light. He's worn it away, with a cloth, over thirty-one years. He doesn't know. Aaltje's been right all along. I could tell him, or tell her, or just change the two of them over while he's out.`
          : f(g, 'moPoundEnd') === 'told' ? `I told Barend. He worked out what Aaltje was owed, and he carried sixteen pounds of sugar up to her himself.` : f(g, 'moPoundEnd') === 'hers' ? `I told Aaltje she'd been right. She's decided not to tell Barend. He brings her coal up.` : `I put the chapel's pound in Barend's box, and hung his up with the ships. He thinks it got dirty.`),
    objectives: (_g, s) => (s === 'weigher' ? [{ text: 'Ask Barend Loos at the Weigh', marker: 'mo_barend' }] : s === 'twin' ? [{ text: 'Ask Nel Visser, in the chapel, for the other pound', marker: 'mo_nel' }] : s === 'scales' ? [{ text: 'Put both pounds on the great scales', marker: 'moScalesT' }] : s === 'tell' ? [{ text: 'Tell Barend', marker: 'mo_barend' }, { text: 'Or tell Aaltje, and nobody else', marker: 'mo_aaltje' }, { text: 'Or change the pounds over', marker: 'moSwapT' }] : []),
    marks: (_g, s): Marks => (!s ? { mo_aaltje: '!' } : s === 'weigher' ? { mo_barend: '?' } : s === 'twin' ? { mo_nel: '?' } : s === 'tell' ? { mo_barend: '?', mo_aaltje: '?' } : {}),
    walk: { cast: ['mo_aaltje', 'mo_barend', 'mo_nel'] },
  },
  [CA]: {
    id: CA, name: 'Two Candles', region: 'shelves', depth: 'quest',
    notes: (g, s) => (s === 'oda' ? `Every year two people light a candle for a ship called the Constance, one at dawn and one at dusk, and they've never met. Nel Visser, the sexton, can't tell me who. She did mention a bench, and a captain called Oda Vennik.`
      : s === 'roof' ? `Oda's ship was lost on the Bell Rocks twenty-six years ago, with four men aboard. She's never got over it. There's a house here with the same name on its roof. Hers had a patch in the shape of a dog's head, up by the keel.`
        : s === 'harm' ? `The dog's head is there. It's the same ship. The yard at the end of the south quay put that roof on.` : s === 'meet' ? `Harm Sluyter was the Constance's boy. She floated off the rocks on the tide with all four of them aboard, and they thought Oda had drowned. He's lit a candle for her ever since. The Bassa bank insured the ship, though, and if they paid out on her, that roof's theirs.`
          : f(g, 'moCandleEnd') === 'dusk' ? `I got Oda and Harm into the chapel at the same time. She told him to put his knife away.` : f(g, 'moCandleEnd') === 'tell' ? `I told Oda that they'd all lived. She went down to the yard by herself.` : `Oda and Harm found each other, and we told the Weigher all of it. He valued the Constance as firewood. Oda bought her back for nine marks.`),
    objectives: (_g, s) => (s === 'oda' ? [{ text: 'Find Oda Vennik, on the bench at the edge of the bank', marker: 'mo_oda' }] : s === 'roof' ? [{ text: 'Look at the far side of the Constance\'s roof', marker: 'moRoofT' }] : s === 'harm' ? [{ text: 'Ask Harm Sluyter, at the slips, about the Constance', marker: 'mo_harm' }] : s === 'meet' ? [{ text: 'Go back to Oda', marker: 'mo_oda' }] : []),
    marks: (_g, s): Marks => (!s ? { mo_nel: '!' } : s === 'oda' || s === 'meet' ? { mo_oda: '?' } : s === 'harm' ? { mo_harm: '?' } : {}),
    walk: { cast: ['mo_nel', 'mo_oda', 'mo_harm'] },
  },
};

// ================================================================ The rest

const food = (id: string, name: string, value: number, heal: number, shape: 'bread' | 'cooked' | 'gel', a: string, desc: string, b?: string): ItemDef =>
  ({ id, name, kind: 'food', rarity: 'common', stack: true, value, icon: { shape, a, b }, heal, desc, stats: `Restores ${heal} health.` });
const items: ItemDef[] = [
  food('mo_loaf', 'Barley loaf', 3, 13, 'bread', '#a87a44', `One of Saskia's. She's run out of wheat flour, and nobody's had the heart to tell her that this is better.`),
  food('mo_eel', 'Smoked eel', 8, 23, 'cooked', '#5a4632', `Off the rack in the Two Sisters. You eat it with your fingers, and people can tell for about a day.`, '#c8904a'),
  food('mo_bun', 'Burnt-sugar bun', 6, 18, 'bread', '#c8782e', `Aaltje Prins's receipt. It takes a quarter of a pound of sugar. A proper quarter.`, '#7a3a1a'),
];
const aboard = (g: GameApi) => f(g, 'moMutEnd') !== 'gone';

export const AMBRY_MOUTH_CONTENT: RegionContent = {
  id: 'ambryMouth', items, quests,
  npcs: [
    who('mo_saskia', 'Saskia Groot', 'Keeps the Last Dry', LOOK.saskia, SASKIA, [SASKIA.x + 4, SASKIA.z], ['Mind your head.', 'That\'s eleven loaves.']),
    who('mo_dries', 'Dries Mol', 'Of the Salt Margaret', LOOK.dries, DRIES, [DRIES.x, DRIES.z + 5], ['Morning!', 'Lovely bread.', 'We\'re just standing here.'], aboard),
    who('mo_evert', 'Evert Brandt', 'Captain, and prisoner', LOOK.evert, EVERT, [EVERT.x, EVERT.z + 5], ['I\'m being treated abominably.', 'It\'s a very good chair.'], aboard),
    who('mo_hendrik', 'Hendrik Vink', 'Drover, a long way from a cow', LOOK.hendrik, HENDRIK, [HENDRIK.x, HENDRIK.z + 5], ['Grey, with a white ear.', 'I said I\'d be back by dark.'], (g) => smout(g) && aboard(g)),
    who('mo_dool', 'Cornelis Dool', 'Shipping agent', LOOK.dool, DOOL, [DOOL.x - 4, DOOL.z], ['Friday, on the ebb.', 'It\'s all in order.'], (g) => !(over(g, MU) && f(g, 'moMutEnd') === 'law')),
    who('mo_barend', 'Barend Loos', 'Weigher to the city of Ambry', LOOK.barend, BAREND, [BAREND.x - 4, BAREND.z], ['Next, please.', 'You could shave in that.']),
    who('mo_aaltje', 'Aaltje Prins', 'Eighty-one, and not blind', LOOK.aaltje, AALTJE, [AALTJE.x, AALTJE.z + 4], ['Get your eye level with it.', 'Sugar doesn\'t settle.']),
    who('mo_nel', 'Nel Visser', 'Sexton of the Returned', LOOK.nel, NEL, [NEL.x + 3, NEL.z + 4], ['Mind the galleon.', 'I had it down as a loaf.']),
    who('mo_oda', 'Oda Vennik', 'Captain, once', LOOK.oda, ODA, [ODA.x - 2, ODA.z + 6], ['Pieter, Jan, Wouter, Harm.', 'It\'s a good bench, this.']),
    who('mo_harm', 'Harm Sluyter', 'Shipwright', LOOK.harm, HARM, [HARM.x - 4, HARM.z - 3], ['Not finished.', 'Not that plank.']),
    who('mo_jette', 'Jette Tiele', 'Chandler', LOOK.jette, JETTE, [JETTE.x, JETTE.z + 4], ['Shh.', 'She creaks when it blows from the north.']),
    who('mo_joost', 'Joost Baan', 'Pilot', LOOK.joost, JOOST, [JOOST.x + 2, JOOST.z + 6], ['It\'s moved again.', 'I\'ve got it all in my head.']),
    who('mo_ruud', 'Ruud Ketel', 'Keeper of the chain', LOOK.ruud, RUUD, [RUUD.x - 4, RUUD.z], ['Four hundred and twelve links.', 'Interesting gull.']),
  ],
  dialogue: { mo_saskia: saskia, mo_dries: dries, mo_evert: evert, mo_hendrik: hendrik, mo_dool: dool, mo_barend: barend, mo_aaltje: aaltje, mo_nel: nel, mo_oda: oda, mo_harm: harm, mo_jette: jette, mo_joost: joost, mo_ruud: ruud },
  readables: pages,
  things: [
    { land: 'serra', id: 'moBooksT', ...BOOKS, label: 'Look at last year\'s books', radius: 2, read: 'moBooks', look: 'none', when: (g) => at(g, MU) === 'ledger' },
    { land: 'serra', id: 'moScalesT', ...PAN, label: 'Weigh the two pounds', radius: 2.4, read: 'moScales', look: 'none', when: (g) => at(g, PO) === 'scales' },
    { land: 'serra', id: 'moSwapT', x: WEIGH.x1 - 3.6, y: UPPER, z: 7449.6, label: 'Change the pounds over', radius: 1.8, look: 'none', when: (g) => at(g, PO) === 'tell', read: 'moSwap' },
    { land: 'serra', id: 'moRoofT', ...LOOKOUT, label: 'Look at the Constance\'s roof', radius: 2.2, read: 'moRoof', look: 'none', when: (g) => at(g, CA) === 'roof' },
  ],
  shops: {
    mo_saskia: { id: 'mo_saskia', name: 'The Last Dry', owner: 'mo_saskia', stock: [{ item: 'mo_loaf', price: 4 }, { item: 'mo_bun', price: 7 }, { item: 'mo_eel', price: 10 }], buyRate: () => 0.4, footer: () => 'No credit to captains.' } as ShopDef,
  },
};
