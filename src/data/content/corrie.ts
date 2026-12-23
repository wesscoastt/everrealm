import type { DialogueTree, GameApi } from '../../game/api';
import type { Appearance } from '../../entities/humanoid';
import type { ItemDef } from '../items';
import type { NpcDef } from '../npcs';
import type { QuestDef } from '../quests';
import type { ShopDef } from '../shops';
import { at, type Marks } from './kit';
import type { Readable, RegionContent } from './types';
import { HALL, inHut, kr } from '../../world/corrie';
import { CORRIE, HORN, LEDGE } from '../../world/corrieLand';

// CORRIE, its people (the island is world/corrie.ts). Whalers, and no whales. Two stories:
//
//   krWhale, "No Oil". Every spring for three hundred years somebody's blown the Horn, and the whales have come in to it. This year
//     they didn't, and the boats have gone up the Sallows' river after dolphins. Ishbel blows the Horn. She blew it wrong, on
//     purpose. Last year there was a calf in the bay, lost, and she knew the tune. The call isn't a call. It's what a calf says.
//       hall -> horn -> choose (`krWhaleEnd` = 'tell' | 'call' | 'gone') -> done
//   krRam, "One Over". There's always one more sheep at the Count than there ought to be. He hasn't been shorn for nine years, and
//     whoever shears him has him. Under the wool there's a mark. It's Struan's, who went out in a boat nine years ago.
//       ledge -> lachlan -> choose (`krRamEnd` = 'girl' | 'shear' | 'leave') -> done

const WH = 'krWhale', RA = 'krRam';
const f = (g: GameApi, k: string) => g.flag(k);
const over = (g: GameApi, q: string) => at(g, q) === 'done';

const look = (o: Partial<Appearance>): Appearance => ({ skin: '#d0a488', hair: '#7a4a2a', eyes: '#4a6a72', trousers: '#3a3c44', boots: '#241f1c', trim: '#d8cfba', ...o }) as Appearance;
const LOOK = {
  murdo: look({ hair: '#a8482a', hairStyle: 2, facial: 3, tunic: '#2f4a5a', trim: '#e0d6bc', build: 1.3, age: 0.5 }),
  ishbel: look({ frame: 'f', skin: '#d8b096', hair: '#b8b2a8', hairStyle: 5, tunic: '#5a4a6a', trim: '#cfc6b0', lashes: true, build: 0.92, age: 0.66 }),
  withy: look({ skin: '#8a6a4a', hair: '#3a3a24', hairStyle: 3, tunic: '#5e6a3a', trim: '#b89a5a', trousers: '#4a4430', boots: '#4a3a26', build: 0.86, age: 0.4 }),
  peigi: look({ frame: 'f', hair: '#c8743a', hairStyle: 6, tunic: '#7a2f3a', trim: '#ece2cc', apron: true, lashes: true, build: 1.12, age: 0.45 }),
  lachlan: look({ skin: '#c0927a', hair: '#dcd8d0', hairStyle: 1, facial: 2, tunic: '#4a4e4a', trim: '#b8ac90', build: 1.08, age: 0.8 }),
  eilidh: look({ frame: 'f', hair: '#c86a34', hairStyle: 4, tunic: '#d8b24a', trim: '#ece2cc', build: 0.84, age: 0.12 }),
  fergus: look({ hair: '#2e2620', hairStyle: 5, facial: 1, tunic: '#6a5a3a', trim: '#cfc6b0', build: 1.12, age: 0.34 }),
};
type P3 = { x: number; y: number; z: number };
const who = (id: string, name: string, title: string, lk: Appearance, p: P3, to: [number, number], barks: string[], when?: (g: GameApi) => boolean): NpcDef =>
  ({ land: 'serra', id, name, title, look: lk, schedule: [{ from: 0, to: 24, at: [p.x, p.z], face: to, anim: 'idle', y: p.y }], barks, ...(when ? { when } : {}) }) as NpcDef;
const Q = CORRIE.quay, MURDO = kr(-20, 105.5, Q), WITHY = kr(4.5, 109.5, Q), ISHBEL = kr(HORN.u + 2.4, HORN.v - 1.6, HORN.y), PEIGI = kr(13, 24.5), LACHLAN = inHut(1, 1.6, 1.4), EILIDH = kr(-5.4, 9.6), FERGUS = inHut(6, -1, 1.2);
const TALLY = kr(HALL.u - 1.6, HALL.v - 1.6), EAR = kr(HORN.u - 1.6, HORN.v + 3, HORN.y), RAM = { x: CORRIE.x + LEDGE.u + 0.5, y: LEDGE.y, z: CORRIE.z + LEDGE.v + 0.5 }, WOOL = { x: RAM.x - 2, y: RAM.y, z: RAM.z + 0.4 };
const pages: Record<string, Readable> = {};

// ================================================================ No Oil

const murdo: DialogueTree = {
  start: (g) => { const s = at(g, WH); return !s ? 'hi' : s === 'done' ? 'z1' : 'w1'; },
  nodes: {
    hi: { text: `Don't sit on that boat. Oh, go on, sit on it. Nobody else is using it.`, options: [
      { text: `Why aren't they out?`, next: 'a1' },
      { text: `I'll stand, thanks.` },
    ] },
    a1: { text: `Murdo. I'm the best harpooner in Serra, and I've been painting the same boat since April. There's no whales. Not one. Ishbel goes up on the hill and blows the Horn, and in they come, they've always come. My granddad said you could walk across the bay on them.`, next: 'a2' },
    a2: { text: `So there's no oil, and there's no money, and there's forty-four people up that road who like their dinner. We've been taking the boats over to the mainland, up the Sallow river. There's a sort of a small whale in there. You get a bucket out of each one.`, options: [
      { text: `Those are the Sallows' dolphins.`, next: 'a3' },
      { text: `Is that allowed?`, next: 'a3' },
    ] },
    a3: { text: `That wee man on the quay says they've all got names. He came over in a basket. He's been sitting there for nine days and he's not raised his voice once. I'd rather he hit me.`, next: 'a4' },
    a4: { text: `I don't like it. You put your hand on the side of the boat and they come up and look at it. But what else is there? You find me out where my whales have gone, and I'll never go up that river again. The Tally's in the Hall. It's all written down. I can't read it.`, effect: (g) => g.setStage(WH, 'hall') },
    w1: { text: `Up the road, through the Ribs, and round the water. That's the Hall. The one with the grass on. They've all got grass on.` },
    z1: { text: (g) => (f(g, 'krWhaleEnd') === 'tell' ? `I threw mine in the tarn. My harpoon. It was my granddad's. Then I went home, and I couldn't get warm. It was like that every time, they'd put their heads up and LOOK at us. I used to think they were brave.` : f(g, 'krWhaleEnd') === 'call' ? `Nine! Nine in one morning! That's us through to next winter, and I've painted over the wee dolphin on the bow. Ishbel's not come down. Somebody ought to take her something.` : `So they've died out. Well, that's that. I've got six sheep and a book about them. Fergus is reading it to me. It says you've to be calm.`) },
  },
};
const withy: DialogueTree = {
  start: (g) => (over(g, WH) ? 'z' : 'a'),
  nodes: {
    a: { text: `I'm Rushlight. From the river. I've come about our neighbours.`, options: [
      { text: `The dolphins?`, next: 'b' },
      { text: `Are you all right, sitting there?`, next: 'c' },
      { text: `Good luck to you.` },
    ] },
    b: { text: `Mudge. Old Pike. The Twins. Sorry-About-That, she used to tip people in. Nettle. Nettle's Boy. Two that hadn't been called anything yet. That's nine. I've got it written on my arm so I'll say it right.`, next: 'b2' },
    b2: { text: `I thought if I came and told them the names, they'd stop. They were very nice about it. They gave me soup.` },
    c: { text: `It's cold. There's no trees. I don't know how anybody hears themselves think with no trees.` },
    z: { text: (g) => (f(g, 'krWhaleEnd') === 'tell' ? `They came down and told me, all of them, in a row. I've sent home for eels. We've got such a lot of eels. You can't let people be sorry on an empty stomach.` : f(g, 'krWhaleEnd') === 'call' ? `They've promised. Nobody'll go up our river again. I saw what came in on the tide. I thought I'd be happier.` : `It's a sad thing, if they've all died. The big man cried. I've said we'd have some sheep off them, if they get too many. I've never seen one before last week. Do they bite?`) },
  },
};
const ishbel: DialogueTree = {
  start: (g) => { const s = at(g, WH); return s === 'choose' ? 'c1' : s === 'done' ? 'z1' : s ? 'w1' : 'hi'; },
  nodes: {
    hi: { text: `Mind yourself, there's a drop. I'm Ishbel. I blow this. It takes a bit of puff.` },
    w1: { text: `They'll have sent you up to ask. I blew it. Everybody heard me blow it. Ten days, from first light, till my lip split. The whales didn't come. I don't know what else I can tell you.` },
    c1: { text: `You've had your ear to the rock. I saw you. What did you hear?`, options: [
      { text: `The same tune as the Horn plays. Only it was small, and it was out there.`, next: 'c2' },
      { text: `I'm not sure. Let me think about it.` },
    ] },
    c2: { text: `That's right. It's a calf. It's got separated.`, next: 'c3' },
    c3: { text: `There was one came in the bay last summer, by itself. It went round and round, down there, and it was calling. And I thought, "Who's got my horn?" It was note for note. Three hundred years my family's been blowing that. My mother taught me. She said, "It's the song that whales like."`, next: 'c4' },
    c4: { speaker: 'narrator', text: `She puts her hand flat on the wood, as you would on a horse.`, next: 'c5' },
    c5: { text: `They weren't coming because they liked it. They thought it was theirs. They were coming to get it. All those mothers.`, options: [
      { text: `So this year you blew it wrong.`, next: 'c6' },
    ] },
    c6: { text: `Just the last two notes. I turned them up at the end. I don't know what I was saying. "Go away," I hope. And I was so pleased with myself. And then the boats went up the river. I can see them come back in from here. I count the buckets.`, options: [
      { text: `Tell them. All of them. Play them the calf, and tell them what it is.`, next: 't1', moral: { id: 'krWhale:tell', a: 2, tr: { honesty: 3, courage: 2 }, npc: { kr_ishbel: 15, kr_withy: 10 } } },
      { text: `There's forty-four people to feed. Blow it properly, once. And then the boats stay off the river.`, next: 'o1', moral: { id: 'krWhale:call', a: -3, tr: { compassion: -3 }, npc: { kr_murdo: 10, kr_ishbel: -20 } } },
      { text: `Say they've died out. Then nobody will look for them, here or up the river. They'll have to find something else.`, next: 'g1', moral: { id: 'krWhale:gone', a: 0, tr: { honesty: -2, compassion: 2 }, npc: { kr_ishbel: 10 } } },
      { text: `I need to think.` },
    ] },
    t1: { text: `They'll never speak to me again.`, options: [ { text: `They might not. Come on.`, next: 't2' } ] },
    t2: { speaker: 'narrator', text: `She takes the mouthpiece down to the Hall in her pocket, and plays it on that, very small. It sounds just like the thing in the rock. Nobody says a word. Peigi's baby starts to cry at it, and Peigi picks it up. Then she stands there holding it, and you see her understand.`, next: 't3' },
    t3: { speaker: 'narrator', text: `It isn't a vote. Murdo gets his harpoon down off the wall and goes out. You hear the splash. After a while some of the others get up. Not all of them. There's a good deal of shouting that night, and two boats leave for Hookness, and one comes back.`, effect: (g) => { g.setFlag('krWhaleEnd', 'tell'); g.addMarks(55); g.setStage(WH, 'done'); } },
    o1: { speaker: 'narrator', text: `She doesn't answer you. She wets her lips. It's a lovely tune, when it's right: four notes going down, and then two more, lower, like somebody asking a question in the dark.`, next: 'o2' },
    o2: { speaker: 'narrator', text: `They're in the bay by morning. They come right up to the boats, and put their heads out, and look. By noon it's done, and there's smoke from the try-works for the first time since October. Murdo keeps his word: the boats never go up the river again. Ishbel has laid the mouthpiece on the wall for you to see. She's trodden on it.`, effect: (g) => { g.setFlag('krWhaleEnd', 'call'); g.addMarks(95); g.setStage(WH, 'done'); } },
    g1: { text: `Died out.`, options: [ { text: `You blew for ten days, and nothing came. They'll believe you.`, next: 'g2' } ] },
    g2: { text: `They would. They've always believed me about whales.`, next: 'g3' },
    g3: { speaker: 'narrator', text: `So she tells them at supper. Some of the old ones cry. Murdo says a few words about what fine animals they were. In the morning he drags the first boat up to the village and turns it over, and it makes a very good shed for a lamb. That night, a long way out, something blows. Ishbel starts to cough, quite loudly, and goes on till it's stopped.`, effect: (g) => { g.setFlag('krWhaleEnd', 'gone'); g.addMarks(50); g.setStage(WH, 'done'); } },
    z1: { text: (g) => (f(g, 'krWhaleEnd') === 'tell' ? `Half of them don't speak to me. The other half bring me eels. I still come up in the mornings. I blow it with the end turned up. Eilidh says it sounds like "Sorry, wrong house."` : f(g, 'krWhaleEnd') === 'call' ? `I'll not teach it to anybody. When I'm dead, there'll be no one who knows it. That's the best I can do now.` : `I heard one on Tuesday. So did Murdo. He looked at me, and I looked at him. He said, "That'll be the wind." And he went back to his sheep.`) },
  },
};
pages.krTally = {
  title: 'The Tally',
  body: () => `It's a great thick book, and it smells of lamp. Every whale since the beginning's got a line.

"Year 1. Cow. Came to the Horn. Came right up to the boat."

"Year 2. Two cows. Came to the Horn. Not afraid of us at all."

You turn over a hundred years at a time.

"Year 114. Three cows, one old bull. She put her head out and looked in the boat, as if she'd lost something."

"Year 203. Four cows. They will look in the boats."

"Year 288. Cow. Cow. Cow. I have asked Mother why it's always cows, and she says bulls have no ear for music."

And at the end, in a neat small hand: "Year 312. None came. Blown for ten days. I. Gow, at the Horn."

The last two words have been gone over twice, as though somebody had sat there for a while with the pen on the paper.`,
  effect: (g) => { if (at(g, WH) === 'hall') g.setStage(WH, 'horn'); },
};
pages.krEar = {
  title: 'The hole in the rock',
  body: () => `There's a crack in the rock at the front of the shelf, and it goes down to the sea. It's worn smooth at the top, at about the height of somebody's head.

You kneel down and put your ear to it.

You can hear the water going in and out, a long way down. You can hear a stone rolling.

Then there's a tune. There are four notes going down, and then two more, lower. It's so quiet that you think you've made it up. It stops, and waits, and does it again.

Farther off, something very big answers. It's the same tune. It gets louder. You can tell that it's hurrying.

When you sit back, Ishbel is looking at you.`,
  effect: (g) => { if (at(g, WH) === 'horn') g.setStage(WH, 'choose'); },
};

// ================================================================ One Over

const peigi: DialogueTree = {
  start: (g) => { const s = at(g, RA); return !s ? 'hi' : s === 'done' ? 'z1' : 'w1'; },
  nodes: {
    hi: { text: `A hundred and six. A hundred and seven. A hundred and, OH, for pity's sake.`, options: [
      { text: `Lost count?`, next: 'a1' },
      { text: `Sorry. I'll leave you to it.` },
    ] },
    a1: { text: `I've not lost count. I'm Peigi, I've never lost count in my life. There's a hundred and seven sheep on Corrie. And I've counted a hundred and eight. I've counted a hundred and eight every year for nine years.`, next: 'a2' },
    a2: { text: `It's him. He comes down for the Count, he stands in the pen, he eats Murdo's hat, and he goes home. He's got no mark that anybody can find. He's just WOOL. Nobody's shorn him in nine years. And the rule is, a sheep with no mark belongs to whoever shears him.`, options: [
      { text: `Why hasn't somebody?`, next: 'a3' },
    ] },
    a3: { text: `Fergus tried. He was in bed for a week. Then the Gows and the Mathesons fell out about whose turn it was, and there was the business with the gate. I want it settled. You're not a Gow or a Matheson. Go up to the Ledge, get your hand in that wool, and find me a mark.`, next: 'a4' },
    a4: { text: `It's the path behind the Hall, on the right. Take him this turnip. If he puts his head down, lie flat.`, effect: (g) => g.setStage(RA, 'ledge') },
    w1: { text: (g) => (at(g, RA) === 'ledge' ? `Behind the Hall, and up. You can't miss him. He looks like weather.` : `Struan's mark? That's not funny. No. No, you wouldn't, would you? Go and see Lachlan. It's the house on the east side, the near end to the Hall but one. I'll just count something.`) },
    z1: { text: (g) => (f(g, 'krRamEnd') === 'girl' ? `A hundred and eight, and I've got a name for every one of them. Do you know, I slept right through?` : f(g, 'krRamEnd') === 'shear' ? `Eleven fleeces off the one sheep! Everybody's got a blanket. He looks like a boiled egg. He doesn't come down for the Count any more. A hundred and seven. It's right at last, and I don't like it.` : `No mark. Well, if you couldn't find one, there isn't one. A hundred and eight. I'll put him down as "weather".`) },
  },
};
const lachlan: DialogueTree = {
  start: (g) => { const s = at(g, RA); return s === 'lachlan' ? 'a1' : s === 'choose' ? 'c1' : s === 'done' ? 'z1' : 'hi'; },
  nodes: {
    hi: { text: `Lachlan Gow. Sit by the fire if you like. I don't get about much.` },
    a1: { text: `You've got wool on you. That's nine years' wool, that yellow at the ends. So you've been up there.`, options: [
      { text: `There's a mark under it. A blue boat, with an S in it.`, next: 'a2' },
    ] },
    a2: { text: `Aye. I know there is. I held the lamb while he put it on.`, next: 'a3' },
    a3: { text: `Struan was my youngest. He'd just the one lamb that year. It was that small he had it in his bunnet. He said, "I'll shear you when I get back, you wee scruff." And he went out in Murdo's boat, and there was a fog, and he'd gone over the side after a rope. That was all it was. A rope.`, next: 'a4' },
    a4: { text: `So I let him be. I go up on a Sunday with a turnip. I let folk think that I've a bad leg. And I've kept my mouth shut, because if I say whose he is, then somebody's got to shear him. And when that wool comes off, he's just a sheep. And Struan's not coming back to do it.`, effect: (g) => g.setStage(RA, 'choose'), next: 'c1' },
    c1: { text: `You'll be telling Peigi, I suppose.`, options: [
      { text: `What about Eilidh? She's never had anything of her father's.`, next: 'e1', moral: { id: 'krRam:girl', a: 2, tr: { compassion: 3 }, npc: { kr_lachlan: 15, kr_eilidh: 20 } } },
      { text: `He can hardly see, Lachlan. He can hardly stand up. You've got to let him be shorn.`, next: 's1', moral: { id: 'krRam:shear', a: 1, tr: { honesty: 2 }, npc: { kr_lachlan: 5 } } },
      { text: `I didn't find a mark. It's very thick, that wool.`, next: 'l1', moral: { id: 'krRam:leave', a: 0, tr: { compassion: 1, honesty: -2 }, npc: { kr_lachlan: 10 } } },
      { text: `I haven't decided.` },
    ] },
    e1: { text: `She was born that Christmas. She never asks. I thought she didn't think about it.`, next: 'e2' },
    e2: { speaker: 'narrator', text: `He goes and gets his stick, and then he forgets to use it. The three of you go up on the Sunday. Eilidh walks straight up to the ram, who's put grown men in bed for a week, and he puts his great head down on her shoulder and shuts his eyes. "He smells horrible," she says. She's got both arms in him, up to the elbows. "Did my dad smell like this?" "Aye," says Lachlan. "He did, a bit."`, next: 'e3' },
    e3: { speaker: 'narrator', text: `It takes her till dark, with her father's shears, and Lachlan holding the lantern. When she gets down to the mark she stops. She looks at it for a long time. Then she asks if she can leave that bit on.`, effect: (g) => { g.setFlag('krRamEnd', 'girl'); g.addMarks(50); g.setStage(RA, 'done'); } },
    s1: { text: `I know it. I've known it three years. I kept on thinking, "One more winter."`, next: 's2' },
    s2: { speaker: 'narrator', text: `He won't let anyone else hold the shears. It comes off in one piece, like a coat, and it's bigger than the bed. Underneath there's a middling sort of a sheep, very pink, who looks round at the mountain as if somebody's just put it there. He gives a skip. He's nine, and he skips. Lachlan has to sit down on the wall.`, next: 's3' },
    s3: { speaker: 'narrator', text: `There's enough for a blanket for every house on Corrie. They've each got a little blue in one corner, where the mark was near the wool. He hands them round himself, and he doesn't say why, and by the third house he doesn't have to.`, effect: (g) => { g.setFlag('krRamEnd', 'shear'); g.addMarks(60); g.setStage(RA, 'done'); } },
    l1: { speaker: 'narrator', text: `He looks at you for some time. Then he gets up, quite easily, and cuts you a piece of cheese. "It is thick," he says. "You'd never find a thing in it."`, effect: (g) => { g.setFlag('krRamEnd', 'leave'); g.addMarks(45); g.setStage(RA, 'done'); } },
    z1: { text: (g) => (f(g, 'krRamEnd') === 'girl' ? `She wants to know everything. What he ate, what he sang. I'd forgotten that he sang! He was terrible! I've talked more this week than I have in nine years.` : f(g, 'krRamEnd') === 'shear' ? `I still go up on a Sunday. He runs away from me now. He's that light on his feet. I shout, "Struan would've caught you!" It's true, too.` : `I took him a turnip. He ate it, and he ate the bag. Good lad.`) },
  },
};
const eilidh: DialogueTree = { start: (g) => (over(g, RA) && f(g, 'krRamEnd') === 'girl' ? 'z' : 'a'), nodes: {
  a: { text: `I'm Eilidh. I'm nine. I'm trying to skip a stone right across. You've got to get it to go seven. Have you got any flat ones?`, options: [
    { text: `Who taught you?`, next: 'b' },
    { text: `Here. Try this one.`, next: 'c' },
  ] },
  b: { text: `Nobody. My dad could do eleven, Murdo says. But I've only got Murdo's word for it, and he says he once ate a whole seal.` },
  c: { text: `Four! That was four! It's a good one. It's still in there, somewhere.` },
  z: { text: `I've got a ram! He's called Bunnet. Granddad says that my dad would have called him that. He's got my dad's boat on him. I go up every day, and he only knocks me over a bit.` },
} };
pages.krWool = {
  title: 'The ram',
  body: () => `He takes the turnip. You hear it go down. He doesn't put his head down, so you put your arm in.

It goes in up to the shoulder. There's a good deal in there: some heather, a clay pipe, most of a hat. It's as warm as a bed.

Right down at the bottom you find his actual back. You part the wool with both hands and get your face in.

There's a mark. It's as bright as the day it was put on. It's a little boat, in blue, with an S on the sail.

There's a man's thumbprint next to it, in the same paint, where he was holding him still. It's a very small thumb's width from there to the shoulder. He'd have fitted in a hat.

The ram's stopped chewing. He's gone quite quiet. He's leaning on you.`,
  effect: (g) => { if (at(g, RA) === 'ledge') g.setStage(RA, 'lachlan'); },
};

// ================================================================ The rest

const fergus: DialogueTree = { start: () => 'a', nodes: {
  a: { text: `Shut the door, you're letting the sheep in. I'm Fergus, I keep the shop. It's this table.`, options: [
    { text: `What have you got?`, effect: (g) => g.openShop('kr_fergus') },
    { text: `Do you all live under grass?`, next: 'b' },
    { text: `I'll be off.` },
  ] },
  b: { text: `It's warm, and you can graze the roof. You'll hear hooves in the night. You get so you can't sleep without them.` },
} };
const food = (id: string, name: string, value: number, heal: number, shape: 'bread' | 'cooked' | 'gel', a: string, desc: string, b?: string): ItemDef =>
  ({ id, name, kind: 'food', rarity: 'common', stack: true, value, icon: { shape, a, b }, heal, desc, stats: `Restores ${heal} health.` });
const items: ItemDef[] = [
  food('kr_bannock', 'Peat-oven bannock', 4, 16, 'bread', '#b88a52', `Flat, round and heavy. It tastes of smoke, and so will you.`, '#8a6236'),
  food('kr_mutton', 'Mutton and barley', 9, 28, 'cooked', '#9a6a4a', `It's been on the fire since Tuesday. Nobody'll say which Tuesday.`, '#d8c494'),
  food('kr_tea', 'Heather tea', 4, 14, 'gel', '#c08ab8', `Pink, and a bit like drinking a hillside. There's honey in it from the Brother's Isle.`, '#8a5a86'),
];

export const CORRIE_CONTENT: RegionContent = {
  id: 'corrie', items,
  quests: {
    [WH]: {
      id: WH, name: 'No Oil', region: 'hill', depth: 'quest',
      notes: (g, s) => (s === 'hall' ? `The whales haven't come to Corrie this year, and the whalers have started on the Sallows' river dolphins. Murdo says he'll stop if I can find out where the whales have gone. Every one that's ever been taken is written down in the Tally, in the Hall.`
        : s === 'horn' ? `For three hundred years the whales have come in to the Horn, and nearly all of them were cows. They looked into the boats as if they'd lost something. Ishbel Gow blows the Horn. It's on a shelf over the sea, west of the road.`
          : s === 'choose' ? `The tune the Horn plays is a lost calf calling for its mother. That's why they came. Ishbel worked it out last summer, and this spring she blew it wrong on purpose. She could tell everybody. She could blow it properly once more, and save the dolphins. Or she could say that the whales have died out.`
            : f(g, 'krWhaleEnd') === 'tell' ? `Ishbel told the island what the tune was. There are harpoons in the tarn, and the Sallows are sending eels.` : f(g, 'krWhaleEnd') === 'call' ? `Ishbel blew the Horn, and nine whales came in to it. The boats have left the river alone. She's broken the mouthpiece.` : `Corrie thinks the whales have died out, and has taken up sheep. Murdo may not think so.`),
      objectives: (_g, s) => (s === 'hall' ? [{ text: 'Read the Tally, in the Hall', marker: 'krTallyT' }] : s === 'horn' ? [{ text: 'Listen at the hole in the rock, by the Horn', marker: 'krEarT' }] : s === 'choose' ? [{ text: 'Talk to Ishbel at the Horn', marker: 'kr_ishbel' }] : []),
      marks: (_g, s): Marks => (!s ? { kr_murdo: '!' } : s === 'choose' ? { kr_ishbel: '?' } : {}),
      walk: { cast: ['kr_murdo', 'kr_ishbel'] },
    },
    [RA]: {
      id: RA, name: 'One Over', region: 'hill', depth: 'quest',
      notes: (g, s) => (s === 'ledge' ? `There's one more sheep on Corrie than there should be. He hasn't been shorn for nine years, and nobody knows whose he is. Peigi's asked me to go up to the Ledge, behind the Hall, and find his mark.`
        : s === 'lachlan' ? `The ram's got a blue boat on his back, with an S on the sail. When I told Peigi it was Struan's mark, she sent me to Lachlan Gow, on the east side of the tarn.`
          : s === 'choose' ? `The ram was Struan's, Lachlan's youngest, who was lost out of a boat nine years ago. Lachlan's known all along. Struan's daughter Eilidh was born that Christmas, and she's never had anything of his.`
            : f(g, 'krRamEnd') === 'girl' ? `Eilidh has her father's ram. She's left the wool on over the mark.` : f(g, 'krRamEnd') === 'shear' ? `Lachlan sheared Struan's ram himself. There's a blanket in every house on Corrie, with a little blue in the corner.` : `I told Peigi that I couldn't find a mark. Lachlan takes the ram a turnip every Sunday.`),
      objectives: (_g, s) => (s === 'ledge' ? [{ text: 'Find the ram\'s mark, up on the Ledge', marker: 'krWoolT' }] : s === 'lachlan' || s === 'choose' ? [{ text: 'Talk to Lachlan Gow, in his house', marker: 'kr_lachlan' }] : []),
      marks: (_g, s): Marks => (!s ? { kr_peigi: '!' } : s === 'lachlan' || s === 'choose' ? { kr_lachlan: '?' } : {}),
      walk: { cast: ['kr_peigi', 'kr_lachlan'] },
    },
  } as Record<string, QuestDef>,
  npcs: [
    who('kr_murdo', 'Murdo', 'Harpooner', LOOK.murdo, MURDO, [MURDO.x + 4, MURDO.z + 1], ['Nobody else is using it.', 'I\'d rather he hit me.']),
    who('kr_withy', 'Rushlight', 'Of the Sallows', LOOK.withy, WITHY, [WITHY.x - 1, WITHY.z + 6], ['Mudge. Old Pike. The Twins.', 'They gave me soup.']),
    who('kr_ishbel', 'Ishbel Gow', 'Blows the Horn', LOOK.ishbel, ISHBEL, [ISHBEL.x - 1, ISHBEL.z + 6], ['Mind yourself, there\'s a drop.', 'It takes a bit of puff.']),
    who('kr_peigi', 'Peigi', 'Keeps the Count', LOOK.peigi, PEIGI, [PEIGI.x + 6, PEIGI.z], ['A hundred and six.', 'I\'ve never lost count in my life.']),
    who('kr_lachlan', 'Lachlan Gow', 'Has a bad leg', LOOK.lachlan, LACHLAN, [LACHLAN.x - 3, LACHLAN.z + 3], ['I don\'t get about much.', 'Sit by the fire if you like.']),
    who('kr_eilidh', 'Eilidh', 'Nine', LOOK.eilidh, EILIDH, [EILIDH.x + 1, EILIDH.z - 6], ['Five!', 'Have you got any flat ones?']),
    who('kr_fergus', 'Fergus', 'The shop', LOOK.fergus, FERGUS, [FERGUS.x + 4, FERGUS.z], ['You\'re letting the sheep in.', 'It\'s this table.']),
  ],
  dialogue: { kr_murdo: murdo, kr_withy: withy, kr_ishbel: ishbel, kr_peigi: peigi, kr_lachlan: lachlan, kr_eilidh: eilidh, kr_fergus: fergus },
  readables: pages,
  things: [
    { land: 'serra', id: 'krTallyT', ...TALLY, label: 'Read the Tally', radius: 2.4, read: 'krTally', look: 'none', when: (g) => at(g, WH) === 'hall' },
    { land: 'serra', id: 'krEarT', ...EAR, label: 'Listen', radius: 2, read: 'krEar', look: 'none', when: (g) => at(g, WH) === 'horn' },
    { land: 'serra', id: 'krWoolT', ...WOOL, label: 'Feel for a mark', radius: 2.4, read: 'krWool', look: 'none', when: (g) => at(g, RA) === 'ledge' },
  ],
  pieces: [
    { id: 'krRamP', kind: 'bigram', x: RAM.x, z: RAM.z, y: RAM.y, ry: -Math.PI / 2, when: (g) => !(over(g, RA) && f(g, 'krRamEnd') === 'shear') },
  ],
  shops: { kr_fergus: { id: 'kr_fergus', name: 'Fergus\'s table', owner: 'kr_fergus', stock: [{ item: 'kr_bannock', price: 5 }, { item: 'kr_mutton', price: 12 }, { item: 'kr_tea', price: 5 }], buyRate: () => 0.4, footer: () => 'You can hear something eating the roof.' } as ShopDef },
};
