import type { DialogueTree, DNode, DOption, GameApi } from '../../game/api';
import type { Appearance } from '../../entities/humanoid';
import { AX, AZ } from '../../world/ambry';
import { utcWeek } from '../calendar';
import type { ItemDef } from '../items';
import type { NpcDef } from '../npcs';
import type { QuestDef } from '../quests';
import { addOption, at, type Marks } from './kit';
import type { RegionContent } from './types';

// THE BANKS OF AMBRY (docs/CONTINENT3.md "Side activities"). Two things to do with money that isn't doing anything:
//
//   The sailings board, on the quay at Ambry Mouth. Three ships go out each week, the same three for everybody, and you can put marks on one.
//     One of them comes home rich, one comes home, and one doesn't. Nobody will tell you which. But the shipwright's seen under her, the chandler
//     knows what her captain bought, and the man on the chain watched how she sat in the water, and they each know one of the three. The house whose
//     ships you back (`bkLean`: over nought the Corvo, under it the Bassa) notices, and so does the other one.
//   "The Queue". Aleida Terhorst does her banking at a table in the South Market, because the upstairs is let. There are nine people in the queue
//     and money for five, and she's asking after everybody's mother. `bkQueueEnd` = 'in' | 'names' | 'corvo'.

const f = (g: GameApi, k: string) => g.flag(k);
const Q = 'bkQueue';
const P = (dx: number, dz: number): [number, number] => [AX + dx, AZ + dz];
const ALEIDA = P(38.5, 437.5), DIRKJE = P(38.5, 434.6), PIM = P(37.2, 434.2), NUL = P(34.4, 434.0), QUEUE2 = P(35.8, 434.4);
/** The board, on the quay by the shipping agent's (world/ambryMouth.ts). */
export const SYBRAND: [number, number] = [3101.5, 7433.5];

const LOOK: Record<string, Appearance> = {
  sybrand: { skin: '#d8a080', hair: '#c8823a', hairStyle: 2, facial: 2, eyes: '#4a7a5a', tunic: '#2e5a4a', trim: '#d8b04a', trousers: '#3a3a34', boots: '#2a2018', hat: 'feathered', hatColor: '#2e5a4a', build: 0.95, age: 0.3 },
  aleida: { frame: 'f', skin: '#e0b89c', hair: '#d8d4cc', hairStyle: 5, eyes: '#4a5a7a', tunic: '#3a3a44', trim: '#e8e0d0', trousers: '#2e2e34', boots: '#1e1a18', hat: 'coif', hatColor: '#f0ece4', build: 0.9, age: 0.85 },
  dirkje: { frame: 'f', skin: '#d0987a', hair: '#6a3a1e', hairStyle: 4, eyes: '#4a3a2a', tunic: '#a05a3a', trim: '#e8dcc0', trousers: '#4a3a2e', boots: '#2a1e14', apron: true, build: 1.1, age: 0.4 },
  pim: { skin: '#d8b098', hair: '#f0ece4', hairStyle: 3, facial: 3, eyes: '#6a8aa0', tunic: '#5a5a44', trim: '#8a7a5a', trousers: '#3e3a30', boots: '#2a2018', hat: 'flatcap', hatColor: '#4a4a3a', build: 0.85, age: 1 },
  nul: { skin: '#e0bca0', hair: '#1e1a18', hairStyle: 0, facial: 0, eyes: '#5a6a6a', tunic: '#5a5248', trim: '#5a5248', trousers: '#4a443c', boots: '#0e0c0c', hat: 'cap', hatColor: '#4a443c', build: 0.95, age: 0.35 },
  carter: { skin: '#b87a54', hair: '#3a2a1e', hairStyle: 0, facial: 1, eyes: '#3a2a1e', tunic: '#7a6a3a', trim: '#4a3a24', trousers: '#4a3e30', boots: '#2a1e14', build: 1.2, age: 0.4 },
};
const who = (id: string, name: string, title: string, look: Appearance, [x, z]: [number, number], face: [number, number], barks: string[], when?: (g: GameApi) => boolean): NpcDef =>
  ({ land: 'serra', id, name, title, look, schedule: [{ from: 0, to: 24, at: [x, z], face, anim: 'idle' }], barks, ...(when ? { when } : {}) }) as NpcDef;

// ================================================================ The sailings board

type House = 'corvo' | 'bassa';
/** How she does: she comes home rich, she comes home, she doesn't. */
export type Fate = 0 | 1 | 2;
/** What each comes back at, on the mark. */
export const RETURNS: Record<Fate, number> = { 0: 1.35, 1: 1.05, 2: 0.4 };
export const STAKES = [500, 1000, 2000];
const SHIPS: [string, House][] = [['the Patient Margriet', 'corvo'], ['the Second Opinion', 'bassa'], ['the Good Uncle', 'corvo'], ['the Lisse Maid', 'bassa'], ['the Thirteen Per Cent', 'corvo'], ['the Bishop’s Leave', 'bassa'], ['the Dearly Bought', 'corvo'], ['the Three Sisters-in-Law', 'bassa'], ['the Prompt Payment', 'corvo'], ['the Merry Widow Vos', 'bassa']];
const CARGO = ['wool and tin, for Callis', 'glass, for Verandah. It’s packed in straw', 'sugar, for the Counties', 'salt herring, for anybody', 'four hundred chairs, for Verrum', 'paper and ink, for Inkholm', 'cheeses. You’ll smell her coming back', 'church bells, for Morrow. They’ve been asked not to ring them', 'pepper, or it says pepper'];
const CAPTAINS = ['Captain Wessel Prins', 'Captain Joke Haan', 'Captain Teun Vlieger', 'Captain Maartje Kool', 'old Captain Bos', 'Captain Reinier Doeve', 'young Captain Bos', 'Captain Geesje Mol'];
export interface Sailing { ship: string; house: House; cargo: string; captain: string; fate: Fate }
const roll = (w: number, k: number) => { const v = Math.sin(w * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
/** The week's three. The first is the one the shipwright knows about, the second the chandler's, the third the chain-keeper's. */
export function sailings(w = utcWeek()): Sailing[] {
  const from = Math.floor(roll(w, 1) * SHIPS.length), fates = ([[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]] as Fate[][])[Math.floor(roll(w, 2) * 6)];
  // (always one of each house's, and the third either's)
  return [0, 3, 6].map((o, i) => { const [ship, house] = SHIPS[(from + o) % SHIPS.length]; return { ship, house, cargo: CARGO[(Math.floor(roll(w, 3) * CARGO.length) + i * 2) % CARGO.length], captain: CAPTAINS[(Math.floor(roll(w, 4) * CAPTAINS.length) + i * 3) % CAPTAINS.length], fate: fates[i] }; });
}
/** One ticket at a time: "week:ship:marks". */
const ticket = (g: GameApi): { w: number; i: number; n: number } | null => { const t = String(f(g, 'bkTicket') ?? ''); if (!t) return null; const [w, i, n] = t.split(':').map(Number); return { w, i, n }; };
const home = (g: GameApi) => { const t = ticket(g); return !!t && t.w < utcWeek(); };

// What the quay knows. Nobody says which way it'll go: they say what they saw.
const HARM: Record<Fate, string[]> = {
  0: ['Had her out on the slip a fortnight ago. I went all over her with a mallet, looking for something to charge them for. I had to give up. I did her a new coat of tar, out of respect.', 'New keel, new planks, and the captain stood over me for every nail. I was sick of the sight of that captain. You could go round the world in her.'],
  1: ['She leaks a bit. They all leak a bit. If one of them stopped leaking I’d think it had sunk already.', 'She’s an old tub. She’s been an old tub for thirty years, and she’s always come back, generally sideways.'],
  2: ['They had me paint her. I said, there’s worm in that. And they said, paint it a nice colour, then. So it’s a nice colour.', 'I told them she wanted six new planks. They said they’d think about it when she got back. I said it was the other end of the trip I was thinking about.'],
};
const JETTE: Record<Fate, string[]> = {
  0: ['(She whispers.) He bought double of everything. Rope, biscuit, sailcloth. Then he came back for a cradle, for the ship’s cat. You don’t buy a cradle for a cat if you’re not planning on it having a nice time.', '(She whispers.) The captain read my whole list, right through, and found I’d charged her a mark too little, and gave it me. I’d follow her off a cliff.'],
  1: ['(She whispers.) Same as last time. Same as the time before. I had it boxed up before he’d got his hat off.', '(She whispers.) Biscuit, candles, a bit of rope. She had a moan about the price. There was nothing in it, really.'],
  2: ['(She whispers.) He bought four pumps. I said, what do you want with four pumps? And he said, “Nothing.” And then he bought another one.', '(She whispers.) He took half the biscuit he ought to, and he paid with somebody else’s ring. I said, that’s not enough biscuit to get home on. He said, “No.”'],
};
const RUUD: Record<Fate, string[]> = {
  0: ['She came in over the chain as light as a duck, and the whole crew were singing. In tune. You want to watch out for that, it means they’ve been paid.', 'I dropped the chain for her at dawn, and the mate said “Thank you, Ruud.” By name. In thirty years I’ve had that off two ships, and I own a bit of the other one.'],
  1: ['She sat about right. A bit down at the back. It’s the cook, he’s a big man.', 'She nearly hit the chain, and then she didn’t. It was very ordinary. I went back to my gull.'],
  2: ['She’s so low in the water I could have stepped onto her off the wall. I said, you’ve a lot in there. They said, it’s only the one lot. I think some of it was the sea.', 'Every rat on her came down the rope on Tuesday. I counted. They went past me in a line. One of them had a baby. I moved my foot.'],
};
const say = (t: Record<Fate, string[]>, i: number) => { const w = utcWeek(), s = sailings(w)[i], l = t[s.fate]; return l[Math.floor(roll(w, 9 + i) * l.length)]; };
const HOME: Record<Fate, (s: Sailing) => string> = {
  0: (s) => `Have you seen her? Have you SEEN her? ${s.ship[0].toUpperCase()}${s.ship.slice(1)}! She’s been in since Monday, and they’ve only just finished carrying it off! ${s.captain} kissed me! Here, take it, before I faint.`,
  1: (s) => `${s.ship[0].toUpperCase()}${s.ship.slice(1)} is back. She went there, she sold it, she came home. Nobody’ll ever write a song about it. But you’re a bit up, look, and nobody’s wet.`,
  2: (s) => `It’s ${s.ship}. Now, everybody’s all right. They’re all right! They rowed. But she’s down there and the cargo’s down there with her, and you’ve got what the insurers call a proportion. I’m so sorry. I had a feeling. I have it about all of them.`,
};
const put = (i: number): DNode => ({
  text: () => { const s = sailings()[i]; return `${s.ship[0].toUpperCase()}${s.ship.slice(1)}! ${s.captain}, out of the ${s.house === 'corvo' ? 'Corvo' : 'Bassa'} house. She’s carrying ${s.cargo}. How much do you want on her?`; },
  options: [
    ...STAKES.map((n): DOption => ({ text: `${n} marks.`, cond: (g) => g.marks >= n && !ticket(g), effect: (g) => {
      if (g.marks < n || ticket(g)) return; const s = sailings()[i];
      g.addMarks(-n); g.setFlag('bkTicket', `${utcWeek()}:${i}:${n}`); g.setFlag('bkLean', Math.max(-9, Math.min(9, Number(f(g, 'bkLean') ?? 0) + (s.house === 'corvo' ? 1 : -1))));
    }, next: 'on' })),
    { text: 'Tell me about the others.', next: 'board' },
  ],
});
const lean = (g: GameApi) => Number(f(g, 'bkLean') ?? 0);
const sybrand: DialogueTree = {
  start: (g) => (home(g) ? 'back' : lean(g) >= 3 && !f(g, 'bkGift:corvo') ? 'gc' : lean(g) <= -3 && !f(g, 'bkGift:bassa') ? 'gb' : ticket(g) ? 'wait' : f(g, 'bkMet') ? 'board' : 'hi'),
  nodes: {
    hi: { text: 'Don’t look at the board yet! Shut your eyes. Now, how much have you got, and what’s it doing? Is it just sitting there? In the dark? That’s no life for it.', effect: (g) => g.setFlag('bkMet', 1), next: 'h1' },
    h1: { text: 'Sybrand Quik. Three ships a week go out over that chain, and the banks don’t like to pay for a whole ship if they can help it. So you put something on one, and she goes away, and next week she comes back. Generally. Then you get your piece of whatever’s in her.', options: [
      { text: 'Generally?', next: 'h2' }, { text: 'Which one’s the best?', next: 'h3' },
    ] },
    h2: { text: 'One of them does lovely, and one of them does all right. And one of them, well. You get two marks back in five, off the insurers, and a very nice letter. I write the letter.', next: 'h3' },
    h3: { text: 'I’m not allowed an opinion. I had one once, and there was a fight. But I’ll tell you what I’d do, I’d go and ask on the quay. Harm Sluyter’s had one of them up on his slip. Jette’s sold one of them her biscuit. And Ruud, on the chain, there’s nothing goes in or out that he doesn’t have a look at the bottom of. If you can get him off gulls.', next: 'board' },
    board: { text: () => { const [a, b, c] = sailings(); return `This week it’s ${a.ship}, ${b.ship} and ${c.ship}! Sailing this week, home next. One to a customer. It’s not a rule, it’s a kindness.`; }, options: [
      ...[0, 1, 2].map((i): DOption => ({ text: () => { const s = sailings()[i]; return `${s.ship[0].toUpperCase()}${s.ship.slice(1)}. (${s.house === 'corvo' ? 'Corvo' : 'Bassa'})`; }, next: 'p' + i })),
      { text: 'What do the two houses make of me?', next: 'ln', cond: (g) => !!lean(g) },
      { text: 'Not this week.' },
    ] },
    p0: put(0), p1: put(1), p2: put(2),
    on: { text: 'Done! That’s your ticket, don’t get it wet. Oh, I do love this bit. Nobody’s ever sad, this bit. Next week!' },
    wait: { text: () => 'You’ve got one out already! She’s still at sea. You can’t hurry her. I go and stand at the end there and wave, but I don’t think it does anything. Come back next week.', options: [
      { text: 'What do the two houses make of me?', next: 'ln', cond: (g) => !!lean(g) }, { text: 'Next week, then.' },
    ] },
    back: { text: (g) => { const t = ticket(g); if (!t) return 'She’s home.'; const s = sailings(t.w)[t.i]; return HOME[s.fate](s); }, options: [
      { text: 'Take what’s yours.', effect: (g) => { const t = ticket(g); if (!t || t.w >= utcWeek()) return; const s = sailings(t.w)[t.i]; g.addMarks(Math.round(t.n * RETURNS[s.fate])); g.setFlag('bkTicket', ''); if (s.fate === 0) g.setFlag('bkWon', Number(f(g, 'bkWon') ?? 0) + 1); }, next: 'board' },
    ] },
    ln: { text: (g) => (lean(g) > 0 ? 'The Corvo have started saying your name. They say it all right. The Bassa’s man asked me if you were “one of theirs”, and he wiped his hand after.' : 'The Bassa are very taken with you. They’ve asked if you’re married. And the Corvo’s man was down here, asking what you put on what, and writing it on his cuff.'), next: 'ln2' },
    ln2: { text: 'They’ve been across that square from each other for two hundred years. If one of them bought a hat, the other one would buy a taller head.' },
    gc: { text: 'Something’s come for you! From the Corvo! It’s got a seal on it like a dinner plate. “In recognition of a preference.” It’s a pot of dye. It’s black. It’s THEIR black. You can’t buy that. My cousin tried, and he was spoken to.', effect: (g) => { if (!f(g, 'bkGift:corvo')) { g.setFlag('bkGift:corvo', 1); g.give('dye_corvo'); } }, next: 'gg' },
    gb: { text: 'There’s a parcel! It’s from the Bassa! There’s a ribbon, and a note, and it smells of something. “From one family to a friend.” It’s their green. The green on the shutters. Don’t wear it near the Corvo palace, they throw things. Small things. Olives.', effect: (g) => { if (!f(g, 'bkGift:bassa')) { g.setFlag('bkGift:bassa', 1); g.give('dye_bassa'); } }, next: 'gg' },
    gg: { text: 'I never get anything. I got an olive. Do you want to see the board?', next: 'board' },
  },
};

// ================================================================ The Queue

const aleida: DialogueTree = {
  start: (g) => { const s = at(g, Q), e = f(g, 'bkQueueEnd'); return s === 'line' ? 'w1' : s === 'choose' ? 'c1' : s === 'done' ? (e === 'corvo' ? 'zc' : e === 'names' ? 'zn' : f(g, 'bkOwed') && Number(f(g, 'bkOwed')) < utcWeek() ? 'zi' : 'zi2') : 'q1'; },
  nodes: {
    q1: { text: 'Good morning, dear. Are you putting in, or taking out? Taking out, I expect. It’s the day for it. You go to the back, behind the gentleman with the boots.', options: [
      { text: 'Are you a bank?', next: 'q2' }, { text: 'I’ll come back.' },
    ] },
    q2: { text: 'Terhorst’s. My grandmother started it with a sock. It used to be upstairs, but I’ve let the upstairs, so now it’s this table. Next! Good morning, Dirkje. How’s your mother? And her knee? The other knee?', next: 'q3' },
    q3: { speaker: 'narrator', text: 'She counts eleven marks out in front of the woman at the head of the queue. She does it one at a time. She stops to polish one of them. While she’s polishing it she talks to you, and her lips hardly move.', next: 'q4' },
    q4: { text: 'There’s nine people in this queue, and I’ve got money for five. I’m going as slowly as I can without being rude. If the one at the back gets here and I’ve nothing to give him, that’s sixty years, and I’ll have to go and live with my sister.', options: [
      { text: 'Where’s the money gone?', next: 'q5' }, { text: 'Why are they all here at once?', next: 'q6' },
    ] },
    q5: { text: 'It’s lent, dear. That’s what it’s for. It’s in that woman’s oven, and that man’s horse. It’s quite safe. It just isn’t here.', next: 'q6' },
    q6: { text: 'Somebody was at the cross last night, saying I hadn’t a penny. And I had! I’d nearly four hundred. But if you say it to enough people, they all come and ask, and then it’s true. Would you do something for me? Go and stand in the queue a while. Find out what they’ve heard, and who they heard it from. I’d go myself, only then they’d see the box.', options: [
      { text: 'I’ll ask them.', effect: (g) => g.setStage(Q, 'line') }, { text: 'I’m sorry. I can’t.' },
    ] },
    w1: { text: 'And how’s the baby, Dirkje? Is it? Is it really? At that age? Tell me all about it. Start at the beginning.' },
    c1: { text: 'I’m down to the last sixty. I’ve asked after a dog that’s been dead two years. What did they say?', options: [
      { text: 'The man in the clean boots started it. He’s from the Corvo, and he’s been letting people go ahead of him all morning.', next: 'c2' },
    ] },
    c2: { text: 'Ah. That’ll be about the building. They’ve wanted this corner since my mother’s time. They want to put a clock on it.', next: 'c3' },
    c3: { text: 'I could stand up now and read out what everyone here owes me. It’s all in the book. Dirkje’s taken out eleven marks, and I lent her two hundred for that oven. They’d go home soon enough. But I’ve never done it. You don’t say a thing like that in front of a person’s neighbours. You’d never be asked anywhere again.', options: [
      { text: 'Next, please. I’d like to put a thousand marks in.', cond: (g) => g.marks >= 1000, effect: (g) => { g.addMarks(-1000); g.setFlag('bkOwed', utcWeek()); }, next: 'i1', moral: { id: 'bkQueue:in', a: 2, tr: { generosity: 3, courage: 1 }, npc: { bk_aleida: 35, bk_nul: -20 } } },
      { text: 'Give me the book. I’ll read it out.', next: 'n1', moral: { id: 'bkQueue:names', a: 0, tr: { honesty: 1, compassion: -2 }, npc: { bk_aleida: -10, bk_dirkje: -25 } } },
      { text: 'I’m sorry. I’ve had a better offer.', cond: (g) => !!f(g, 'bkOffer'), next: 'x1', moral: { id: 'bkQueue:corvo', a: -3, tr: { greed: 3, compassion: -2 }, npc: { bk_aleida: -40, bk_nul: 20, bk_dirkje: -15 } } },
      { text: 'Let me think.' },
    ] },
    i1: { speaker: 'narrator', text: 'You say it quite loudly. You put the bag down on the table, and it makes the sort of noise a bag of a thousand marks makes. Behind you nine people stop talking.', next: 'i2' },
    i2: { text: 'In?', next: 'i3' },
    i3: { speaker: 'narrator', text: '“In,” you say. She opens the book, and finds the place, and licks her pencil, and writes it down. She takes a very long time over it. You can hear people behind you working it out. Somebody says, “Well, they wouldn’t, would they, if she was,” and somebody else says, “I never believed it myself.” When you turn round there’s one old man left, and he wants to know about the eels.', next: 'i4' },
    i4: { text: 'You’ll have it back next week, with a bit on it. I pay ten in the hundred, and I’ve never missed. Dirkje’s just given me her eleven marks back. She said she’d only wanted to look at them.', effect: (g) => { g.setFlag('bkQueueEnd', 'in'); g.addXp('melee', 5200); g.setStage(Q, 'done'); } },
    n1: { speaker: 'narrator', text: 'You get up on a crate with the book. Dirkje Haring, two hundred, for an oven. Claes Boon, ninety, for a horse. You read all of it. It’s quite a short list, and by the end there’s nobody there to hear it. The man in the clean boots goes last. He writes something on his cuff.', next: 'n2' },
    n2: { text: 'Well. That’s worked. That was very clear, dear, you’ve a good voice. Dirkje’s mother was my bridesmaid.', next: 'n3' },
    n3: { text: 'I’ll keep the table. They’ll pay me now, I should think, every one of them, right on the day. They’ll send a boy with it.', effect: (g) => { g.setFlag('bkQueueEnd', 'names'); g.addMarks(250); g.addXp('melee', 5200); g.setStage(Q, 'done'); } },
    x1: { text: 'Have you, dear? Off him? Well, I hope he’s paying you properly. They do try it on.', next: 'x2' },
    x2: { speaker: 'narrator', text: 'You say it in an ordinary voice. “She’s out. I’ve seen the box.” It goes down the queue in about as long as it takes to turn your head. Nobody shouts. They come up one at a time, very politely, and she shows them the bottom of it.', next: 'x3' },
    x3: { speaker: 'narrator', text: 'Pim’s last. He asks if it’s the queue for the eels. She feels in her own pocket, and finds a mark, and gives it to him. Then she folds up the table.', effect: (g) => { g.setFlag('bkQueueEnd', 'corvo'); g.addMarks(900); g.addXp('melee', 5200); g.setFlag('bkLean', Math.min(9, lean(g) + 3)); g.setStage(Q, 'done'); } },
    zi: { text: 'There you are! It’s been a week. Eleven hundred marks, and I’ve put a bit of cake in with it. That’s not interest. That’s cake.', effect: (g) => { if (!f(g, 'bkOwed')) return; g.setFlag('bkOwed', 0); g.addMarks(1100); }, next: 'zi2' },
    zi2: { text: (g) => (f(g, 'bkOwed') ? 'It’s quite safe, dear. It’s in a fishing boat. Come back next week.' : 'Putting in, or taking out? I had seven people putting in yesterday. I’ve had to get a second box. I don’t know what to do with it all. I’ll have to lend it to somebody.') },
    zn: { text: 'Everybody’s paid up. Every one of them. I’ve got a full box, and nobody in the queue, and I don’t know how anybody’s mother is.' },
    zc: { text: 'I’m only here for the table, dear. My sister’s got a small house. They start on the clock on Monday. I’m sure it’ll be very useful.' },
  },
};
const inLine = (g: GameApi) => at(g, Q) === 'line';
const asked = (g: GameApi) => ['dirkje', 'pim', 'nul'].filter((k) => f(g, 'bkAsk:' + k)).length;
const dirkje: DialogueTree = {
  start: (g) => (inLine(g) ? 'd1' : at(g, Q) === 'done' ? 'z1' : 'hi'),
  nodes: {
    hi: { text: 'There’s a queue, love. It’s behind me.' },
    d1: { text: 'I’m only taking out what’s mine. Eleven marks. I feel dreadful. She lent me the money for my oven, two hundred, she never even asked what for. But if she’s going under, you’ve got to think of yourself, haven’t you?', options: [{ text: 'Who told you she was going under?', next: 'd2' }] },
    d2: { text: 'My sister. She had it off the pie man. And he had it off a fellow at the cross, he said, very respectable. Lovely boots. You could see your face in them.', effect: (g) => g.setFlag('bkAsk:dirkje', 1) },
    z1: { text: (g) => (f(g, 'bkQueueEnd') === 'in' ? 'I never took it out, you know. I just wanted to hold it. I’ve done her a loaf.' : f(g, 'bkQueueEnd') === 'names' ? 'Two hundred, for an oven. That’s what they call after me now. In the street. “How’s the oven, Dirkje?”' : 'The Corvo have got my loan now. It was in the book, so it went with the book. They’ve written me a letter. It’s got a date on it.') },
  },
};
const pim: DialogueTree = {
  start: (g) => (inLine(g) ? 'p1' : at(g, Q) === 'done' ? 'z1' : 'hi'),
  nodes: {
    hi: { text: 'Is this the queue for the eels?' },
    p1: { text: 'Is this the queue for the eels? I’ve been here since seven. It moves ever so slowly, but she’s very good, when you get up there. She asks about my Annie. And I say, what about the eels? And she gives me a mark, and I go round the corner and get some.', options: [{ text: 'How often do you do this?', next: 'p2' }] },
    p2: { text: 'Wednesdays. I used to have a book with her, me and Annie. I think it got finished up. She’s never said. Here, that chap at the back, he’s a funny one. I’ve been behind him twice today. I’ve been in front of him four times.', effect: (g) => g.setFlag('bkAsk:pim', 1) },
    z1: { text: (g) => (f(g, 'bkQueueEnd') === 'corvo' ? 'They’ve moved the eels. There’s nobody here, Wednesdays. I had a wait, just in case.' : 'Is this the queue for the eels? It’s got very short. I liked it better when it was long, you’d somebody to talk to.') },
  },
};
const nul: DialogueTree = {
  start: (g) => (inLine(g) ? 'n1' : 'hi'),
  nodes: {
    hi: { text: 'After you.' },
    n1: { text: 'After you. No, please, I’m in no hurry. I hear she’s in difficulties. It’s very sad. I’d take it out, if I were you, whatever you’ve got.', options: [
      { text: 'You’ve been at the back since this morning. You keep letting people past.', next: 'n2' }, { text: 'Those are very clean boots.', next: 'n2' },
    ] },
    n2: { text: 'I see. Well, that saves time. Casper Nul. I’ve an interest in this corner. That is, the people I’m not here for have. They’d like it by the end of the month, and it’s so much kinder if she closes by herself.', next: 'n3' },
    n3: { text: 'You’ve been behind that table. You’ve seen the box. If you were to say what you saw, out loud, there’d be nine hundred marks for you by the time you’d finished saying it. I’d do it, but I’ve such a forgettable voice.', options: [
      { text: 'I’ll think about it.', effect: (g) => { g.setFlag('bkOffer', 1); g.setFlag('bkAsk:nul', 1); }, next: 'n4' },
      { text: 'No.', effect: (g) => { g.setFlag('bkAsk:nul', 1); }, next: 'n4' },
    ] },
    n4: { text: 'After you, madam. No, no. I insist.' },
  },
};

const items: ItemDef[] = [
  { id: 'dye_corvo', name: 'Corvo black dye', kind: 'collectible', rarity: 'epic', stack: false, value: 0, icon: { shape: 'gel', a: '#15131a' }, desc: 'Other blacks look brown next to it. The family have the recipe, and they’ve had two people who knew it move away.', dye: { color: '#15131a', name: 'Corvo black' }, stats: 'Use it to add this colour to your wardrobe for good. From the Corvo, to those who back their ships.' },
  { id: 'dye_bassa', name: 'Bassa green dye', kind: 'collectible', rarity: 'epic', stack: false, value: 0, icon: { shape: 'gel', a: '#2f7a52' }, desc: 'The green on the shutters of the Bassa palace. They repaint them every spring, whether or not they need it, so that the Corvo have to smell it.', dye: { color: '#2f7a52', name: 'Bassa green' }, stats: 'Use it to add this colour to your wardrobe for good. From the Bassa, to those who back their ships.' },
];
const E = (g: GameApi) => String(f(g, 'bkQueueEnd') ?? '');
const quests: Record<string, QuestDef> = {
  [Q]: {
    id: Q, name: 'The Queue', region: 'hill', depth: 'quest',
    notes: (g, s) => (s === 'line' ? 'Aleida Terhorst runs a bank off a table in the South Market. There are nine people taking their money out, and she’s only got enough for five of them. Somebody’s been saying she’s broke. I’m to stand in the queue and find out who.'
      : s === 'choose' ? `It’s a man in very clean boots called Casper Nul. He lets everybody go ahead of him. The Corvo want her corner, to put a clock on.${f(g, 'bkOffer') ? ' He’s offered me nine hundred marks to say out loud what’s in the box.' : ''} Aleida’s running out of people’s mothers to ask about.`
        : E(g) === 'in' ? 'I put a thousand marks in, where everybody could hear it land, and the queue went home. She pays ten in the hundred, and cake.' : E(g) === 'names' ? 'I read out what everyone owed her. It worked. Nobody stops to chat at that table now.' : 'I said what was in the box. The Corvo have the corner. They’re putting a clock on it.'),
    objectives: (g, s) => (s === 'line' ? [{ text: 'Ask the woman at the front of the queue', done: !!f(g, 'bkAsk:dirkje'), marker: 'bk_dirkje' }, { text: 'Ask the old man', done: !!f(g, 'bkAsk:pim'), marker: 'bk_pim' }, { text: 'Ask the man at the back', done: !!f(g, 'bkAsk:nul'), marker: 'bk_nul' }]
      : s === 'choose' ? [{ text: 'Do something about it, at Aleida Terhorst’s table', marker: 'bk_aleida' }] : []),
    advance: (g, s) => (s === 'line' && asked(g) === 3 ? 'choose' : null),
    marks: (g, s): Marks => (!s ? { bk_aleida: '!' } : s === 'line' ? { ...(f(g, 'bkAsk:dirkje') ? {} : { bk_dirkje: '?' }), ...(f(g, 'bkAsk:pim') ? {} : { bk_pim: '?' }), ...(f(g, 'bkAsk:nul') ? {} : { bk_nul: '?' }) } as Marks : s === 'choose' ? { bk_aleida: '?' } : {}),
    walk: { cast: ['bk_aleida', 'bk_dirkje', 'bk_pim', 'bk_nul'], from: { marks: 2000 } },
  },
};
const over = (g: GameApi) => at(g, Q) === 'done';

export const AMBRY_BANKS: RegionContent = {
  id: 'ambryBanks', items, quests,
  npcs: [
    who('bk_sybrand', 'Sybrand Quik', 'The sailings board', LOOK.sybrand, SYBRAND, [SYBRAND[0], SYBRAND[1] + 4], ['Three ships! Three!', 'It’s only money!', 'There she goes. There she goes!', 'I’m not allowed an opinion.']),
    who('bk_aleida', 'Aleida Terhorst', 'Terhorst’s Bank', LOOK.aleida, ALEIDA, [ALEIDA[0], ALEIDA[1] - 4], ['And how’s your mother?', 'Putting in, or taking out?', 'It’s quite safe. It’s in a horse.']),
    who('bk_dirkje', 'Dirkje Haring', 'Baker', LOOK.dirkje, DIRKJE, [ALEIDA[0], ALEIDA[1]], ['I feel dreadful.', 'It’s only eleven marks.'], (g) => !over(g) || E(g) !== 'names'),
    who('bk_pim', 'Pim', 'Waiting', LOOK.pim, PIM, [ALEIDA[0], ALEIDA[1]], ['Is this for the eels?', 'It’s moving! No.']),
    who('bk_claes', 'Claes Boon', 'Carter', LOOK.carter, QUEUE2, [ALEIDA[0], ALEIDA[1]], ['I heard she’s down to buttons.', 'Is it moving?'], (g) => !over(g)),
    who('bk_nul', 'Casper Nul', 'At the back', LOOK.nul, NUL, [ALEIDA[0], ALEIDA[1]], ['After you.', 'Very sad.', 'I’m in no hurry.'], (g) => !over(g)),
  ],
  dialogue: { bk_sybrand: sybrand, bk_aleida: aleida, bk_dirkje: dirkje, bk_pim: pim, bk_nul: nul, bk_claes: { start: () => 'hi', nodes: { hi: { text: 'Don’t push in. I’ve a horse waiting. Well, it’s her horse, if you go by the book.' } } } },
  hooks: (D) => {
    // The three on the quay who might know something, each about one of the week's ships
    ([['mo_harm', HARM, 0], ['mo_jette', JETTE, 1], ['mo_ruud', RUUD, 2]] as const).forEach(([id, t, i]) => {
      const n = D[id].nodes, opt: DOption = { text: () => `What do you make of ${sailings()[i].ship}?`, next: 'bkSay', cond: (g) => !!f(g, 'bkMet') };
      n.bkSay = { text: () => say(t, i) };
      if (n.hi.options) addOption(D, id, 'hi', opt); else n.hi = { ...n.hi, options: [opt, { text: 'I’ll let you get on.' }] };
    });
  },
};
