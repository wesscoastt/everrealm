import type { DialogueTree, GameApi } from '../../game/api';
import type { Appearance } from '../../entities/humanoid';
import type { ItemDef } from '../items';
import type { NpcDef } from '../npcs';
import type { QuestDef } from '../quests';
import type { ShopDef } from '../shops';
import { at, type Marks } from './kit';
import type { Readable, RegionContent } from './types';
import { BENCH, inCote, PAN_NINE, sh, STORE } from '../../world/saltHolm';

// SALT HOLM, its people (the island is world/saltHolm.ts). The grandmothers own it. Two stories:
//
//   shSale, "Good Salt". The Bassa bank's offered nine thousand marks for the pans. The grandsons want to sell. The grandmothers
//     won't, and won't say why. The dyke's let a spring in, and the pans are going sweet: they've been buying salt from Ostra
//     at night and raking it in, so nobody would know. They won't sell because it'd be robbing the bank.
//       trijn -> taste -> store -> choose (`shSaleEnd` = 'tell' | 'sell' | 'flood') -> done
//   shMan, "The Seventh Vote". There are seven places on the Bench, and one's taken by a man they dug out of a pan sixty years
//     ago, four hundred years dead. He's got a vote. He votes no. There's a contract in his coat, and a hole in the back of it.
//       coat -> choose (`shManEnd` = 'bury' | 'bench' | 'wages') -> done

const SA = 'shSale', MA = 'shMan';
const f = (g: GameApi, k: string) => g.flag(k);
const over = (g: GameApi, q: string) => at(g, q) === 'done';

const look = (o: Partial<Appearance>): Appearance => ({ skin: '#c89474', hair: '#8a7050', eyes: '#5a6a7a', trousers: '#4a4038', boots: '#2a241e', trim: '#ece8de', ...o }) as Appearance;
const LOOK = {
  trijn: look({ frame: 'f', skin: '#c08a68', hair: '#f0ede6', hairStyle: 6, tunic: '#2a2a30', trim: '#f4f0e8', apron: true, lashes: true, build: 1.05, age: 0.92 }),
  geesje: look({ frame: 'f', skin: '#c8967a', hair: '#e4e0d8', hairStyle: 3, tunic: '#3a4a6a', trim: '#f4f0e8', apron: true, lashes: true, build: 1.2, age: 0.88 }),
  hidde: look({ skin: '#b87c58', hair: '#c8a060', hairStyle: 1, facial: 1, tunic: '#6a7a80', trim: '#e0d8c4', build: 1.1, age: 0.25 }),
  bas: look({ skin: '#dab49a', hair: '#5a3a24', hairStyle: 2, tunic: '#6a2430', trim: '#d8b04a', boots: '#1e1a18', build: 0.95, age: 0.4 }),
  okke: look({ skin: '#c08864', hair: '#a8743a', hairStyle: 5, tunic: '#c8a03a', trim: '#e8e0cc', build: 0.85, age: 0.13 }),
  jeltje: look({ frame: 'f', skin: '#c48e6e', hair: '#d8d2c6', hairStyle: 5, tunic: '#7a4a5a', trim: '#f0ece0', apron: true, lashes: true, build: 1.15, age: 0.8 }),
};
type P3 = { x: number; y: number; z: number };
const who = (id: string, name: string, title: string, lk: Appearance, p: P3, to: [number, number], barks: string[], when?: (g: GameApi) => boolean): NpcDef =>
  ({ land: 'serra', id, name, title, look: lk, schedule: [{ from: 0, to: 24, at: [p.x, p.z], face: to, anim: 'idle', y: p.y }], barks, ...(when ? { when } : {}) }) as NpcDef;
const HIDDE = sh(3.6, 90.5), TRIJN = sh(BENCH.u - 3.6, BENCH.v + 0.8), GEESJE = sh(BENCH.u + 3.4, BENCH.v + 0.8), BAS = sh(9.5, 96.5), OKKE = sh(PAN_NINE.u + 8, PAN_NINE.v - 0.6), JELTJE = inCote(5, 3.4, 1.6);
const TASTE = { x: 3620 + PAN_NINE.u + 8, y: 18, z: 9520 + PAN_NINE.v + 12.5 }, SACKS = sh(-10.6, 53), COAT = sh(BENCH.u + 0.5, BENCH.v - 0.6);
const pages: Record<string, Readable> = {};

// ================================================================ Good Salt

const hidde: DialogueTree = {
  start: (g) => { const s = at(g, SA); return !s ? 'hi' : s === 'choose' ? 'c1' : s === 'done' ? 'z1' : 'w1'; },
  nodes: {
    hi: { text: `Hidde Tamm. Watch where you put your feet, my gran owns that. She owns that as well. She owns the bit you've just come from.`, options: [
      { text: `What do you own?`, next: 'h1' },
      { text: `I'll be careful.` },
    ] },
    h1: { text: `A rake. I'm twenty-six. I've raked salt since I was five, and it all goes in the Store, and the grandmothers sell it, and at midwinter I get a pair of socks. It's a very good pair of socks.`, next: 'h2' },
    h2: { text: `See the man in the red coat? He's from the Bassa bank, in Ambry. He's offered nine thousand marks for the pans. NINE THOUSAND. We could all have boats. We could have a doctor. And the Bench says no.`, next: 'h3' },
    h3: { text: `I said, "Why not?" And my gran said, "Because." That's all any of them'll say. Because! They went and voted on it. Three for, three against, and then they counted the dead man.`, options: [
      { text: `The dead man?`, next: 'h4' },
    ] },
    h4: { text: `You'll see him. Look, she might tell a stranger. She won't tell me. She's under the thatch, halfway up the green, in black. Ask her why. If she says "Because," I'll give you my socks.`, effect: (g) => g.setStage(SA, 'trijn') },
    w1: { text: `Did she say "Because"?` },
    c1: { text: `You've got a face on you like a wet Sunday. What did she say?`, options: [
      { text: `The pans are dying, Hidde. There's nothing to sell. Bas doesn't know that. You could still take his money.`, next: 's1', moral: { id: 'shSale:sell', a: -2, tr: { honesty: -4 }, npc: { sh_hidde: 10, sh_trijn: -20 } } },
      { text: `I'm still working it out.` },
    ] },
    s1: { text: `Dying? But I rake it. I raked nine tons last month. It was Ostra salt? She had me raking up OSTRA salt?`, next: 's2' },
    s2: { speaker: 'narrator', text: `He looks at his hands. They're cracked right across, and white in the cracks. He's quiet for a bit, and then he starts to walk toward the man in the red coat, and by the time he gets there he's got a smile on.`, next: 's3' },
    s3: { speaker: 'narrator', text: `Four of the grandsons sign, and two of the Bench, who've got bad chests and want a doctor. The marks come on the next packet, in a box with a lock on. Trijn Tamm won't have any. She sits on the Bench with her hands in her lap, next to the dead man, and she watches the boats leave one at a time.`, effect: (g) => { g.setFlag('shSaleEnd', 'sell'); g.addMarks(90); g.setStage(SA, 'done'); } },
    z1: { text: (g) => (f(g, 'shSaleEnd') === 'sell' ? `I've got a boat. She's a lovely boat. I'm going on Thursday. I was going on Monday. I keep thinking somebody ought to be here when the bank comes and tastes it.` : f(g, 'shSaleEnd') === 'flood' ? `I've dug a hole in that dyke with my gran holding the lantern. She's eighty-one! She told me I was holding the shovel wrong. We've no salt for two years, and I'm on fish, and I've never felt so well in my life.` : `Twenty years we'll be paying that bank. Same as everybody else in the world. But I've got a wage now. It's written down. I showed it to my socks.`) },
  },
};
const trijn: DialogueTree = {
  start: (g) => { const s = at(g, SA); return s === 'trijn' ? 'a1' : s === 'choose' ? 'c1' : s === 'done' ? 'z1' : s ? 'w1' : 'hi'; },
  nodes: {
    hi: { text: `Trijn Tamm. That's the Bench. You may stand in front of it. If you want to buy salt, it's four marks the sack. If you want to buy anything else, it's no.` },
    a1: { text: `Hidde sent you. I can see him from here, pretending to look at a rope.`, options: [
      { text: `Why won't you sell the pans?`, next: 'a2' },
    ] },
    a2: { text: `Because.`, options: [
      { text: `Because what?`, next: 'a3' },
    ] },
    a3: { speaker: 'narrator', text: `She doesn't answer. She gets a loaf out of her apron, tears off the end, and shakes some salt on it out of a little wooden box. She holds it out to you, and she watches you eat.`, next: 'a4' },
    a4: { text: `Good, isn't it? Now go and have a taste of number nine. It's the pan with the boy sitting by it. You taste that, and then you tell me it's any business of yours.`, effect: (g) => g.setStage(SA, 'taste') },
    w1: { text: (g) => (at(g, SA) === 'taste' ? `Number nine. Put your finger in it. It won't bite. There's a frog, but it won't bite either.` : `You've been in the pan. So now you know what's in the pan. You don't know what's in the Store. That door hasn't got a lock on it. I've always thought it should.`) },
    c1: { text: `Well? Sit down. Not there, that's his.`, options: [
      { text: `It's Ostra salt. You've been buying it, and raking it into your own pans.`, next: 'c2' },
      { text: `I'll come back.` },
    ] },
    c2: { text: `Three years. There's a spring come up under the dyke. Sweet water. It's lovely, you could wash a baby in it. It started in number nine, and now it's in eleven of them. The smack comes at two in the morning. Seven old women with sacks on their backs. We've had some falls.`, next: 'c3' },
    c3: { text: `Four hundred years there's been good salt on this Holm. I couldn't tell them. They're all so proud of it. They hate it, but they're proud of it.`, options: [
      { text: `And that's why you won't sell.`, next: 'c4' },
    ] },
    c4: { text: `He's offered nine thousand marks for a pond! He's a nice boy, he's got a mother. I can't take a man's money for that. I'd be robbing him. And I can't tell him why I won't, or it'd be all over Ambry by Friday. So I said, "Because."`, options: [
      { text: `Then let the sea in. All of it. Break the dyke and drown the spring.`, next: 'f1', moral: { id: 'shSale:flood', a: 2, tr: { courage: 3 }, npc: { sh_trijn: 15, sh_hidde: 15 } } },
      { text: `Let me tell the banker the truth. All of it, just as you've told me.`, next: 't1', moral: { id: 'shSale:tell', a: 2, tr: { honesty: 3 }, npc: { sh_trijn: 10, sh_bas: 15 } } },
      { text: `I need to think.` },
    ] },
    f1: { text: `My mother talked about that. Her mother did it. You salt the ground so deep that the sweet water can't get up through it. It takes two winters. There'd be nothing. No salt, no gardens, a foot of water in the low houses.`, next: 'f2' },
    f2: { text: `And I'd have to tell the boys. That's the part that's stopped me. I'm not frightened of the sea.`, options: [
      { text: `They can dig. You've had them raking all their lives.`, next: 'f3' },
    ] },
    f3: { speaker: 'narrator', text: `She stands up on the Bench, holding on to the dead man's shoulder, and she tells them. Nobody shouts. Hidde goes and gets the shovels. They open the dyke at the top of the tide, by lantern light, thirty grandsons and six grandmothers, and the sea comes in over the pink and the white and the green, and it goes on coming.`, next: 'f4' },
    f4: { speaker: 'narrator', text: `In the morning there's a lake, with the sky in it, and some thatches standing up out of the edge. A frog swims past the Bench. "Out," says Trijn Tamm.`, effect: (g) => { g.setFlag('shSaleEnd', 'flood'); g.addMarks(50); g.setStage(SA, 'done'); } },
    t1: { text: `He'll laugh.`, options: [ { text: `He might.`, next: 't2' } ] },
    t2: { speaker: 'narrator', text: `He doesn't laugh. He listens with his hat in his hands. When it's finished he looks at the paper he's brought, with nine thousand written on it, and he folds it up very small. "I've been doing this eleven years," he says. "I've been lied to by dukes. Nobody's ever turned me down because it wouldn't be fair on the bank."`, next: 't3' },
    t3: { speaker: 'narrator', text: `He borrows Trijn's pencil. He writes for some time, and turns it round for her to see. It's a loan, for a stone dyke, with a drain under it. It's twenty years, at the lowest rate he's got. There's a line on the form that says "Grounds for confidence". He's written, "Because."`, effect: (g) => { g.setFlag('shSaleEnd', 'tell'); g.addMarks(60); g.setStage(SA, 'done'); } },
    z1: { text: (g) => (f(g, 'shSaleEnd') === 'flood' ? `I've not carried a sack in a month. I slept till six! Hidde's got them catching herring. It's terrible work, they do it all wrong. We'll need good salt for that, in two years. I've told him.` : f(g, 'shSaleEnd') === 'tell' ? `I owe a bank money. I'm eighty-one, and I've never owed anybody so much as an egg. I lie there at night and I think about it. And then I remember I don't have to get up at two.` : `He'll come back, that nice boy. He'll bring somebody with a spoon. And I'll be sitting here. I'm not going to get up and go because I'm ashamed. I'm going to stop here and BE ashamed, where he can see it.`) },
  },
};
const okke: DialogueTree = { start: () => 'a', nodes: {
  a: { text: (g) => (over(g, SA) && f(g, 'shSaleEnd') === 'flood' ? `They let the sea in on him. I got him out first. He's in a bucket in our kitchen. My gran says he's not stopping.` : `Shh. He's in there. You have to sit still. He comes up if you sit still.`), options: [
    { text: `Who does?`, next: 'b' },
    { text: `I'll be quiet.` },
  ] },
  b: { text: `My frog. He's called Admiral. I found him in the spring. Gran gave me a ha'penny not to tell anyone. She gives me one every week. I've got loads.` },
} };
pages.shTaste = {
  title: 'Number nine',
  body: () => `It looks like all the others. There's a white rim round the boards, as neat as icing.

You put your finger in, and taste it.

It's water. It's cold and clean, and it tastes a little bit of stones. You could make tea with it.

You try the white rim. That's salt, all right, but it's coarse and grey, and there's a crumb of pink shell in it. It's only been shaken along the edge. If you look, you can see where the hand went.

There's a splash. Two gold eyes come up in the middle of the pan, and look at you, and go down again.`,
  effect: (g) => { if (at(g, SA) === 'taste') g.setStage(SA, 'store'); },
};
pages.shSacks = {
  title: 'The Store',
  body: () => `They go up to the rafters. It's good stout sacking, and every one's been stamped in black. SALT HOLM. OWNED BY THE BENCH.

There's one that's split at the seam. You can see the inside of the cloth. There's writing on that side too, back to front, and somebody's scrubbed at it.

OSTRA. THE HARBOUR PANS.

They've been turned inside out. All of them. The stitching's lovely. It must have taken somebody all winter.

There's a tin on the desk with a slit in the lid, and a label on it: "For the smack. Put in what you can." There's a wedding ring in there, and some very old coins, and a pair of silver buckles.`,
  effect: (g) => { if (at(g, SA) === 'store') g.setStage(SA, 'choose'); },
};
const bas: DialogueTree = { start: (g) => (over(g, SA) ? 'z' : 'a'), nodes: {
  a: { text: `Bas Overdijk, of the Bassa. I've been here nine days. I've offered them a fortune. They've given me eleven dinners, and they won't take a penny for those, either.`, options: [
    { text: `Why does the bank want the pans?`, next: 'b' },
    { text: `Have you asked them why not?`, next: 'c' },
    { text: `Good luck.` },
  ] },
  b: { text: `It's the best salt in the world. It's on the Council's own table. We've been trying to buy it for four hundred years. There's a note in the file that we sent a man, once, and he didn't write back.` },
  c: { text: `She said, "Because." I wrote it down. I've been looking at it. I feel as if I'm the one who's missing something.` },
  z: { text: (g) => (f(g, 'shSaleEnd') === 'sell' ? `Signed! Nine thousand! I'm to be a partner! The old lady shook my hand, and she wouldn't let go of it. She said, "You go home to your mother." What do you suppose she meant?` : f(g, 'shSaleEnd') === 'flood' ? `I came down to breakfast and it was a lake. I've written to Ambry to say the property's been withdrawn. I didn't know how else to put it.` : `My partners want to know what the security is. I've told them. I've told them four times. They think I've caught something.`) },
} };

// ================================================================ The Seventh Vote

const geesje: DialogueTree = {
  start: (g) => { const s = at(g, MA); return !s ? 'hi' : s === 'choose' ? 'c1' : s === 'done' ? 'z1' : 'w1'; },
  nodes: {
    hi: { text: `Mind his feet, dear. That's Old Salt. He doesn't say much. He's four hundred.`, options: [
      { text: `Is he real?`, next: 'h1' },
      { text: `Good afternoon, sir.`, next: 'h0' },
    ] },
    h0: { text: `Oh, that's nice. Not everybody does.`, next: 'h1' },
    h1: { text: `I'm Geesje. I found him! I was seventeen. I was digging out the north pan, and I hit a boot. And there he was, sitting up, with his hat on. Salt keeps things, you know. He's never turned a hair.`, next: 'h2' },
    h2: { text: `There's seven on the Bench. And that same week old Wies died, so there was a place. It was only meant to be for a joke. But he's so steady. He never interrupts. So when it's three and three, we look at him, and if he doesn't put his hand up, that's a no.`, options: [
      { text: `Who was he?`, next: 'h3' },
    ] },
    h3: { text: `Well! He's a Tamm, Trijn says. Look at the nose. And I say he's one of ours. Look at the ears. He's to go to my granddaughter's wedding at midsummer, and Trijn says he's to go to hers, and it's the same day. We've not spoken about it. We've been very careful not to speak about it.`, next: 'h4' },
    h4: { text: `There's something in his coat. You can feel it, it's paper. Sixty years, and we've none of us liked to look. It seemed rude. But you're nobody's cousin. Would you? Ask him first.`, effect: (g) => g.setStage(MA, 'coat') },
    w1: { text: `Go on. He won't mind. I'll look the other way.` },
    c1: { text: `You've gone a funny colour. What is it? Is he a Tamm? Oh, tell me he's not a Tamm.`, options: [
      { text: `His name was Matthijs Kolk. He came to buy the pans. Somebody put a knitting needle in his back.`, next: 'c2' },
      { text: `Give me a minute.` },
    ] },
    c2: { speaker: 'narrator', text: `She looks at the paper, and she looks at the back of the coat. Then she looks down at her lap, where there's half a sock on four needles. She puts it in her apron pocket.`, next: 'c3' },
    c3: { text: `My gran had a saying. If you kept on asking her for something, she'd say, "He asked three times." And she'd look at you. I always thought it was out of the Bible.`, next: 'c4' },
    c4: { text: `Oh, the poor man. And we've had him sitting there voting. What do we do?`, options: [
      { text: `Bury him. Put his own name on it. And tell them all why.`, next: 'b1', moral: { id: 'shMan:bury', a: 1, tr: { honesty: 2, compassion: 2 }, npc: { sh_geesje: 10 } } },
      { text: `He's had sixty years on the Bench. I think he's earned it. Leave him where he is.`, next: 'k1', moral: { id: 'shMan:bench', a: 0, tr: { compassion: 1, honesty: -1 }, npc: { sh_geesje: 15 } } },
      { text: `He was a bank clerk, on a journey for his bank. They've never paid him off. Let's ask Bas Overdijk what he's owed.`, next: 'w2', moral: { id: 'shMan:wages', a: 1, tr: { honesty: 2 }, npc: { sh_geesje: 10, sh_bas: 5 } } },
    ] },
    b1: { speaker: 'narrator', text: `They do it on the Sunday, up on the dyke, where you can see Ambry on a clear day. Trijn Tamm reads out the paper. Nobody knows where to look. Then she reads out the name, and all the grandmothers on Salt Holm come past, one at a time, and every one of them puts a knitting needle in the ground.`, next: 'b2' },
    b2: { speaker: 'narrator', text: `It makes a sort of fence. The Bench has got a gap in it. They all still sit in their own places, and nobody moves up.`, effect: (g) => { g.setFlag('shManEnd', 'bury'); g.addMarks(45); g.setStage(MA, 'done'); } },
    k1: { text: `You wouldn't tell them?`, options: [
      { text: `I'd tell them his name.`, next: 'k2' },
    ] },
    k2: { speaker: 'narrator', text: `So she does. "He's called Matthijs," she says to the Bench at large, that evening. "It was in his coat. He's not anybody's. He came from Ambry, and he liked it, and he stopped." There's a silence. "Well," says Trijn, "then he can come to both." And somebody goes to get him a cushion for his back, and Geesje says, very quickly, that she'll do it.`, effect: (g) => { g.setFlag('shManEnd', 'bench'); g.addMarks(45); g.setStage(MA, 'done'); } },
    w2: { speaker: 'narrator', text: `Bas Overdijk goes as white as Old Salt. He asks to see the paper, and then he sits down on the grass and does sums on his cuff. "He's still on the books," he says. "I've SEEN him. There's a line at the bottom of page one. Kolk, M., travelling. Everybody thinks it's a mistake."`, next: 'w3' },
    w3: { speaker: 'narrator', text: `At a clerk's wage, with Sundays, it comes to rather more than the bank's got. They settle for a new roof on the Store and a pension for the Bench, and a letter on thick paper, thanking Mister Kolk for his long service. He's to go home and be buried in Ambry, at the bank's expense, with a band. Geesje brushes his hat for him.`, effect: (g) => { g.setFlag('shManEnd', 'wages'); g.addMarks(60); g.setStage(MA, 'done'); } },
    z1: { text: (g) => (f(g, 'shManEnd') === 'bury' ? `We were three and three on the wedding, last week, and we all looked at the gap. And then we just had to talk to each other. It took four hours. We've got to do that every time, now!` : f(g, 'shManEnd') === 'bench' ? `I've told nobody. I sit next to him, and every so often I say, "Sorry, Matthijs." He's very good about it.` : `He goes on Friday's packet, with a ticket. First class! I've put a sandwich in his pocket. I know. But it's a long way.`) },
  },
};
pages.shCoat = {
  title: 'Old Salt\'s coat',
  body: () => `You ask him. He doesn't put his hand up.

It's in the inside pocket, folded in three. The salt's kept it as crisp as the day it was written.

"To the women of the Holm. The Bassa of Ambry offers for all the pans, with the dyke, eleven hundred marks. By the hand of our clerk, Matthijs Kolk."

Under that, in another ink: "Refused. M.K." And under that: "Asked again, Tuesday. Refused. They're giving me dinner."

And at the bottom: "I'll try once more in the morning. They've been very kind. The oldest one's knitting me a pair of socks."

When you go to put it back, your hand finds a hole in the back of the coat, under the left shoulder. It's quite small and very neat. It's about as wide as a knitting needle.

He's got the socks on.`,
  effect: (g) => { if (at(g, MA) === 'coat') g.setStage(MA, 'choose'); },
};

// ================================================================ The rest

const jeltje: DialogueTree = { start: () => 'a', nodes: {
  a: { text: `Come in out of the glare. I'm Jeltje, I do the bread. You'll be thirsty. Everybody's always thirsty. It's a wonder we get anything done.`, options: [
    { text: `What have you got?`, effect: (g) => g.openShop('sh_jeltje') },
    { text: `Are you on the Bench?`, next: 'b' },
    { text: `Good day.` },
  ] },
  b: { text: `Third from the left. I voted yes, to the bank. I've got a chest like a bag of gravel, and I'd like a doctor. I told Trijn so. She said she'd have voted yes herself if she could've. I've been wondering what that meant.` },
} };
const food = (id: string, name: string, value: number, heal: number, shape: 'bread' | 'cooked' | 'gel', a: string, desc: string, b?: string): ItemDef =>
  ({ id, name, kind: 'food', rarity: 'common', stack: true, value, icon: { shape, a, b }, heal, desc, stats: `Restores ${heal} health.` });
const items: ItemDef[] = [
  food('sh_bread', 'Salt loaf', 4, 16, 'bread', '#c89a5a', `The crust's got crystals on it as big as your fingernail. You won't stop at one slice, and then you'll want a drink.`, '#f4f0e8'),
  food('sh_herring', 'Holm herring', 8, 24, 'cooked', '#9aa8b0', `Three weeks in the barrel. You hold it up by the tail, and you don't think about it.`, '#e8d8c0'),
  food('sh_water', 'A jug of number nine', 3, 12, 'gel', '#b8dce4', `Lovely cold water. Okke sells it round the back. He says you're not to ask where it's from.`, '#7aa8b8'),
];

export const SALT_HOLM_CONTENT: RegionContent = {
  id: 'saltholm', items,
  quests: {
    [SA]: {
      id: SA, name: 'Good Salt', region: 'hill', depth: 'quest',
      notes: (g, s) => (s === 'trijn' ? `The Bassa bank's offered nine thousand marks for Salt Holm's pans. The grandsons want to sell. The grandmothers on the Bench have refused, and all they'll say is "Because." Hidde Tamm's asked me to get a reason out of his gran.`
        : s === 'taste' ? `Trijn Tamm gave me bread and salt, and told me to go and taste pan number nine.`
          : s === 'store' ? `The water in number nine is fresh. Somebody's shaken grey salt round the edge to hide it. There's nothing on the door of the Store.`
            : s === 'choose' ? `A spring's come up under the dyke, and the pans are going sweet. For three years the grandmothers have been buying salt from Ostra and passing it off as their own. They won't sell to the bank because it would be cheating it. I could get Trijn to tell the banker, or to let the sea in and drown the spring. Or I could tell Hidde, and let him take the money.`
              : f(g, 'shSaleEnd') === 'tell' ? `Bas Overdijk heard the truth, and lent Salt Holm the money for a stone dyke. They'll be paying it back for twenty years.` : f(g, 'shSaleEnd') === 'flood' ? `The Bench told everybody, and they broke the dyke and let the sea in. There'll be no salt for two years, and then there'll be good salt.` : `Hidde and the others sold the bank a pond for nine thousand marks. Trijn wouldn't take a penny of it.`),
      objectives: (_g, s) => (s === 'trijn' ? [{ text: 'Ask Trijn Tamm why the Bench won\'t sell', marker: 'sh_trijn' }] : s === 'taste' ? [{ text: 'Taste pan number nine', marker: 'shTasteT' }] : s === 'store' ? [{ text: 'Look at the sacks in the Store', marker: 'shSacksT' }] : s === 'choose' ? [{ text: 'Talk to Trijn on the Bench', marker: 'sh_trijn' }, { text: 'Or tell Hidde, at the landing', marker: 'sh_hidde' }] : []),
      marks: (_g, s): Marks => (!s ? { sh_hidde: '!' } : s === 'trijn' ? { sh_trijn: '?' } : s === 'choose' ? { sh_trijn: '?', sh_hidde: '?' } : {}),
      walk: { cast: ['sh_hidde', 'sh_trijn', 'sh_bas'] },
    },
    [MA]: {
      id: MA, name: 'The Seventh Vote', region: 'hill', depth: 'quest',
      notes: (g, s) => (s === 'coat' ? `One of the seven places on Salt Holm's Bench belongs to a man who's been dead for four hundred years. They found him in a salt pan, and he's had a vote ever since. There's a paper in his coat that nobody's liked to read.`
        : s === 'choose' ? `He was Matthijs Kolk, a clerk of the Bassa bank. He came to buy the pans, and he asked three times, and somebody killed him with a knitting needle. Geesje wants to know what to do with him.`
          : f(g, 'shManEnd') === 'bury' ? `Matthijs Kolk's buried on the dyke, under his own name. The Bench has six members now, and has to talk to itself.` : f(g, 'shManEnd') === 'bench' ? `Matthijs Kolk still has his place on the Bench. They all know his name. Only Geesje knows the rest.` : `The Bassa bank has settled four hundred years of Matthijs Kolk's wages, and he's going home to Ambry.`),
      objectives: (_g, s) => (s === 'coat' ? [{ text: 'Look in Old Salt\'s coat', marker: 'shCoatT' }] : s === 'choose' ? [{ text: 'Tell Geesje who he was', marker: 'sh_geesje' }] : []),
      marks: (_g, s): Marks => (!s ? { sh_geesje: '!' } : s === 'choose' ? { sh_geesje: '?' } : {}),
      walk: { cast: ['sh_geesje'] },
    },
  } as Record<string, QuestDef>,
  npcs: [
    who('sh_hidde', 'Hidde Tamm', 'Owns a rake', LOOK.hidde, HIDDE, [HIDDE.x - 2, HIDDE.z + 6], ['My gran owns that.', 'Nine THOUSAND.']),
    who('sh_trijn', 'Trijn Tamm', 'Of the Bench', LOOK.trijn, TRIJN, [TRIJN.x, TRIJN.z + 6], ['Because.', 'Four marks the sack.']),
    who('sh_geesje', 'Geesje', 'Of the Bench', LOOK.geesje, GEESJE, [GEESJE.x, GEESJE.z + 6], ['Mind his feet, dear.', 'Look at the ears.']),
    who('sh_bas', 'Bas Overdijk', 'Of the Bassa bank', LOOK.bas, BAS, [BAS.x - 6, BAS.z - 3], ['She said, "Because."', 'Eleven dinners!']),
    who('sh_okke', 'Okke', 'Eight', LOOK.okke, OKKE, [OKKE.x, OKKE.z + 5], ['Shh.', 'He comes up if you sit still.']),
    who('sh_jeltje', 'Jeltje', 'Bread, and the Bench', LOOK.jeltje, JELTJE, [JELTJE.x - 5, JELTJE.z], ['You\'ll be thirsty.', 'Third from the left.']),
  ],
  dialogue: { sh_hidde: hidde, sh_trijn: trijn, sh_geesje: geesje, sh_bas: bas, sh_okke: okke, sh_jeltje: jeltje },
  readables: pages,
  things: [
    { land: 'serra', id: 'shTasteT', ...TASTE, label: 'Taste the pan', radius: 2.4, read: 'shTaste', look: 'none', when: (g) => at(g, SA) === 'taste' },
    { land: 'serra', id: 'shSacksT', ...SACKS, label: 'Look at the sacks', radius: 2.4, read: 'shSacks', look: 'none', when: (g) => at(g, SA) === 'store' },
    { land: 'serra', id: 'shCoatT', ...COAT, label: 'Look in his coat', radius: 1.6, read: 'shCoat', look: 'none', when: (g) => at(g, MA) === 'coat' },
  ],
  pieces: [
    { id: 'shOldSalt', kind: 'saltman', x: 3620 + BENCH.u + 0.5, z: 9520 + BENCH.v - 2.05, y: 18, ry: 0, when: (g) => !(over(g, MA) && f(g, 'shManEnd') !== 'bench') },
    { id: 'shKolk', kind: 'cairn', x: 3620 + 0.5, z: 9520 - 87, y: 21, ry: 0, when: (g) => over(g, MA) && f(g, 'shManEnd') === 'bury' },
    { id: 'shFlood', kind: 'saltflood', x: 3620, z: 9520, y: 18.2, ry: 0, len: 82, when: (g) => over(g, SA) && f(g, 'shSaleEnd') === 'flood' },
  ],
  shops: { sh_jeltje: { id: 'sh_jeltje', name: 'Jeltje\'s', owner: 'sh_jeltje', stock: [{ item: 'sh_bread', price: 5 }, { item: 'sh_herring', price: 10 }, { item: 'sh_water', price: 4 }, { item: 'mount_gull_herring', price: 14000, when: (g) => !!g.flag('skyward') }, { item: 'mount_gull_blackback', price: 17000, when: (g) => !!g.flag('skyward') }], buyRate: () => 0.4, footer: () => 'You\'ll want the water with that.' } as ShopDef },
};
