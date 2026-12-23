import type { DialogueTree, GameApi } from '../../game/api';
import type { Appearance } from '../../entities/humanoid';
import type { ItemDef } from '../items';
import type { NpcDef } from '../npcs';
import type { QuestDef } from '../quests';
import type { ShopDef } from '../shops';
import { at, type Marks } from './kit';
import type { Readable, RegionContent } from './types';
import { bi, CELLAR, HIVES, KITCHEN } from '../../world/brotherIsle';
import { BROTHER } from '../../world/brotherLand';

// THE BROTHER'S ISLE, its people (the island is world/brotherIsle.ts). Every monk's called Brother, and has eleven words a day. When
// one of them speaks to you, count: nobody goes over. (The narrator and visitors don't have to.) Two stories:
//
//   biBank, "Carry the Nought". The Corvo bank wants Lambert Hoek, who kept its books, and walked out with forty thousand marks. He's one
//     of nineteen men called Brother. He put a nought in the wrong place, when he was twenty-two, and a valley was sold up for it. He's
//     been paying them back in the bottoms of casks. One of the families is called Mattei. So's the woman the bank's sent.
//       hives -> cellar -> choose (`biBankEnd` = 'page' | 'bank' | 'grave') -> done
//   biBees, "Telling the Bees". Brother of the hives has died, and somebody's got to tell the bees, or they'll go. That's two words a hive,
//     and two hundred and three hives. The novice has saved up four hundred and six. They were for his mother.
//       hive -> choose (`biBeesEnd` = 'novice' | 'you' | 'abbot') -> done

const BA = 'biBank', BE = 'biBees';
const f = (g: GameApi, k: string) => g.flag(k);
const over = (g: GameApi, q: string) => at(g, q) === 'done';

const look = (o: Partial<Appearance>): Appearance => ({ skin: '#cfa27e', hair: '#6a5038', eyes: '#5a5a44', tunic: '#b8863a', trousers: '#8a6428', boots: '#4a3420', trim: '#e8d8a8', hairStyle: 0, ...o }) as Appearance;
const LOOK = {
  lidia: look({ frame: 'f', skin: '#b8805a', hair: '#1e1814', hairStyle: 6, tunic: '#2a2e4a', trim: '#d8b04a', trousers: '#1e2030', boots: '#14141a', lashes: true, build: 0.96, age: 0.36 }),
  abbot: look({ skin: '#9a6a48', hair: '#e8e4da', facial: 3, build: 1.2, age: 0.86 }),
  hives: look({ skin: '#d8ac8c', hair: '#a09a90', facial: 1, build: 0.9, age: 0.62 }),
  cellar: look({ skin: '#c8906a', hair: '#8a3a24', facial: 2, build: 1.34, age: 0.5 }),
  wendel: look({ skin: '#dcb498', hair: '#d8b060', hairStyle: 1, build: 0.88, age: 0.17 }),
  cook: look({ skin: '#7a5238', hair: '#2a2420', facial: 1, apron: true, build: 1.22, age: 0.44 }),
};
type P3 = { x: number; y: number; z: number };
const who = (id: string, name: string, title: string, lk: Appearance, p: P3, to: [number, number], barks: string[], when?: (g: GameApi) => boolean): NpcDef =>
  ({ land: 'serra', id, name, title, look: lk, schedule: [{ from: 0, to: 24, at: [p.x, p.z], face: to, anim: 'idle', y: p.y }], barks, ...(when ? { when } : {}) }) as NpcDef;
const Q = BROTHER.quay, HV = HIVES[4], LIDIA = bi(9.6, 95.4, Q), ABBOT = bi(4.4, 14), HMAN = bi(HV.u + 1.8, HV.v + 1.8, HV.y), CMAN = bi(18, 0.5, CELLAR.y), WENDEL = bi(-9.4, 17.6), COOK = bi(KITCHEN.u + 0.5, KITCHEN.v - 1.6, KITCHEN.y);
const CASK = bi(24.5, 1.6, CELLAR.y), HIVE = bi(HIVES[2].u + 0.9, HIVES[2].v + 0.9, HIVES[2].y);
const pages: Record<string, Readable> = {};

// ================================================================ Carry the Nought

const lidia: DialogueTree = {
  start: (g) => { const s = at(g, BA); return !s ? 'hi' : s === 'choose' ? 'c1' : s === 'done' ? 'z1' : 'w1'; },
  nodes: {
    hi: { text: `You can talk! Oh, thank heaven. I've been here for six days, and I've had about sixty words, and four of them were "Mind the bees, please."`, options: [
      { text: `What are you doing here?`, next: 'a1' },
      { text: `It's peaceful. I like it.` },
    ] },
    a1: { text: `Lidia Mattei, of the Corvo bank. I find people. I'm looking for a man called Lambert Hoek. He kept the bank's books for thirty years. He could add up a page by looking at it. They used to bring dukes in to watch.`, next: 'a2' },
    a2: { text: `Eleven years ago he went out for a walk at lunch, with forty thousand marks in a hat box. He got on a boat. And I know he got off it here, because the captain remembered the hat box.`, options: [
      { text: `So which one is he?`, next: 'a3' },
    ] },
    a3: { text: `Well, THAT'S it, isn't it? I went up and said, "Which of you is Lambert Hoek?" And the old one said, "Brother." I said, "What's HIS name?" "Brother." There's nineteen of them! They've all got the same coat on!`, next: 'a4' },
    a4: { text: `He'll be somewhere near some sums. He couldn't help it. He used to count the stairs. You've got a nice open face, and they might talk to you. Have a look at who does the counting. Start with the hives, there must be a tally of those.`, effect: (g) => g.setStage(BA, 'hives') },
    w1: { text: `Look for the sums. A man like that can't walk past a row of anything.` },
    c1: { text: `You've found him. I can tell. You've gone all quiet as well.`, options: [
      { text: `Before I say anything, you should read this. It's the list from the cask. Look at the ninth name.`, next: 'p1', moral: { id: 'biBank:page', a: 2, tr: { honesty: 3, compassion: 2 }, npc: { bi_lidia: 15, bi_hives: 15 } } },
      { text: `He's the one who looks after the hives.`, next: 'b1', moral: { id: 'biBank:bank', a: -1, tr: { honesty: 1, compassion: -2 }, npc: { bi_lidia: 10, bi_hives: -20 } } },
      { text: `He's dead. There's a grave up by the well.`, next: 'g1', moral: { id: 'biBank:grave', a: 0, tr: { honesty: -2, compassion: 2 }, npc: { bi_hives: 10 } } },
      { text: `Not yet.` },
    ] },
    p1: { speaker: 'narrator', text: `She reads it standing up. She gets to the ninth line, and her finger stops. "That's us," she says. "That's Nonno. We had a farm. It had a green gate. I was four, and some men came, and they were ever so polite." She sits down on the quay. "I went to work for the bank because they'd sold us up. I thought, 'They must be clever.'"`, next: 'p2' },
    p2: { text: `Where is he? I want to look at him. I've not decided what I'm going to say.`, options: [ { text: `He's up by the hives. I'll come with you.`, next: 'p3' } ] },
    p3: { speaker: 'narrator', text: `She doesn't say anything, as it turns out. She holds the page out to him. He takes his hat off, and there are bees on it. You can see him choosing. "I put the nought in the wrong place," he says. "I'm very sorry."`, next: 'p4' },
    p4: { speaker: 'narrator', text: `You both count it. It's eleven. That's all he's got till morning. So he stands there, and she stands there, and after a bit he hands her a spoon. She writes to the bank that night. The letter says that Lambert Hoek is dead, and that she's going to be a little while settling his affairs. There are three families left on the list. She takes the hat box.`, effect: (g) => { g.setFlag('biBankEnd', 'page'); g.addMarks(65); g.setStage(BA, 'done'); } },
    b1: { speaker: 'narrator', text: `He comes down with her quietly. He's got nothing to pack. All the way to the quay you can see him looking straight in front of him, so as not to see how many steps there are. At the bottom he turns round to you. He's used up his words for the day, and he just holds up his hand with three fingers out. She thinks he's waving.`, next: 'b2' },
    b2: { speaker: 'narrator', text: `The bank gets nineteen hundred marks back, and a man who won't add up. It puts him in a warm room with a window. Three families don't get a cask that spring. They'd stopped expecting anything years ago, so they don't notice.`, effect: (g) => { g.setFlag('biBankEnd', 'bank'); g.addMarks(90); g.setStage(BA, 'done'); } },
    g1: { text: `Dead? Oh, no. When?`, options: [ { text: `Last week. He's the one they've just buried.`, next: 'g2' } ] },
    g2: { speaker: 'narrator', text: `She goes up and looks at it. It says BROTHER. She stands there for quite a time, with nineteen men not looking at her, and one of them not looking at her harder than the rest. "I used to have his copybook," she says. "They gave it to all the juniors. He made the most beautiful sevens." She puts a flower down. She sails on the evening packet.`, next: 'g3' },
    g3: { speaker: 'narrator', text: `The next cask has already gone. It's going to a flat over a cheese shop in Ambry. It'll be there when she gets home, and there won't be any name on it, and she'll never find out who it was.`, effect: (g) => { g.setFlag('biBankEnd', 'grave'); g.addMarks(50); g.setStage(BA, 'done'); } },
    z1: { text: (g) => (f(g, 'biBankEnd') === 'page' ? `I'm on the last one. They've moved four times, and changed their name. But I find people. I went and looked at our gate, on the way. It's blue now. It looks all right.` : `He's asleep on the boat. He's not cross with me at all. I wish he was. I keep on wondering what the three was.`) },
  },
};
const hives: DialogueTree = {
  start: (g) => { const s = at(g, BA); return s === 'done' ? 'z1' : s === 'hives' ? 'a1' : s ? 'w1' : 'hi'; },
  nodes: {
    hi: { text: `Mind the bees, please.` },
    a1: { speaker: 'narrator', text: `There's a small, neat man here with a smoke pot. He's got a veil on. He nods at you.`, options: [
      { text: `How many hives have you got?`, next: 'a2' },
    ] },
    a2: { text: `Some.`, options: [
      { text: `How many is that, exactly?`, next: 'a3' },
    ] },
    a3: { speaker: 'narrator', text: `He looks along the wall. You see his lips start to move, and then he shuts them tight. He turns round, so that he's got his back to the hives, and he looks at the sea instead. There's sweat on his face.`, next: 'a4' },
    a4: { text: `Several.`, options: [
      { text: `Who does the counting here?`, next: 'a5' },
    ] },
    a5: { text: `Cellar.`, effect: (g) => g.setStage(BA, 'cellar') },
    w1: { speaker: 'narrator', text: `He nods to you. There are nine steps down to the next ring. He takes them with his eyes shut.` },
    z1: { text: `Sleeping well. Lots of bees. Couldn't tell you how many.` },
  },
};
const cellarer: DialogueTree = {
  start: (g) => (at(g, BA) === 'cellar' ? 'a1' : over(g, BA) ? 'z1' : 'hi'),
  nodes: {
    hi: { text: `Try the dark one. Sit down first.`, options: [
      { text: `I'll have a look at what you've got.`, effect: (g) => g.openShop('bi_cellar') },
      { text: `Another time.` },
    ] },
    a1: { speaker: 'narrator', text: `The cellarer's a very large man, at a very small desk. He's got his tongue between his teeth. He's adding up on his fingers, and he's got ink on all of them. There's a ledger in front of him, and it's a disgrace.`, options: [
      { text: `You keep the books? You're not very good at it.`, next: 'a2' },
    ] },
    a2: { text: `No.`, options: [
      { text: `Isn't there somebody here who could help you?`, next: 'a3' },
    ] },
    a3: { text: `Asked him. He cried.`, next: 'a4' },
    a4: { speaker: 'narrator', text: `He looks at you, and he looks at the ceiling. Then he puts down his pen. "Must go look at a wall," he says. That's eleven. On the way out he gives one of the casks a pat. It's the end one, on the left. It doesn't sound as full as the others.` },
    z1: { text: (g) => (f(g, 'biBankEnd') === 'bank' ? `Three left. I'm sending them myself. Can't do the sums.` : `Dark one's good this year. He came down and laughed. Once.`) },
  },
};
pages.biCask = {
  title: 'The end cask',
  body: () => `The bottom third's got a floor of its own. There's a little door in it, very well made.

There's a bag of coin in there, and a page of names. The writing's beautiful. You could cut yourself on the sevens.

"The Val Serena. Forty-one holdings. In the reckoning of their debt a nought was carried to the wrong column. They owed four hundred. They were asked for four thousand.

"I found it nine years after. I was told to leave it, as it had been spent."

Then there are forty-one names. There's a line through all of them but three.

The ninth's been paid in part. "Mattei. The green gate. Moved to the city, can't find the daughter."

There's something else, small, in the corner, as if he couldn't stop his hand. It's a row of little strokes, in fives. You count them. It's how many days it's been.

Who can't stop counting? It's the man who won't tell you how many hives he's got.`,
  effect: (g) => { if (at(g, BA) === 'cellar') g.setStage(BA, 'choose'); },
};

// ================================================================ Telling the Bees

const wendel: DialogueTree = {
  start: (g) => { const s = at(g, BE); return !s ? 'hi' : s === 'choose' ? 'c1' : s === 'done' ? 'z1' : 'w1'; },
  nodes: {
    hi: { speaker: 'narrator', text: `He's about seventeen. He's got a slate round his neck, and he holds it up. It says: I AM ALLOWED TO WRITE. IT IS CHEATING BUT BROTHER PRETENDS NOT TO SEE. I AM WENDEL.`, options: [
      { text: `What's the matter?`, next: 'a1' },
      { text: `Nice to meet you, Wendel.` },
    ] },
    a1: { speaker: 'narrator', text: `He rubs it out with his sleeve and writes very fast. THE BROTHER WHO DID THE HIVES DIED. YOU HAVE TO TELL THE BEES WHEN SOMEBODY DIES. ONE HIVE AT A TIME, OUT LOUD. IF YOU DON'T, THEY THINK HE'S LEFT THEM. THEN THEY GO AND LOOK FOR HIM.`, next: 'a2' },
    a2: { speaker: 'narrator', text: `THERE ARE 203 HIVES. "HE'S DEAD" IS TWO WORDS. He draws a line, and does the sum for you. It's 406. Then he writes: WE GET ELEVEN A DAY AND WE NEED THEM FOR THE SALT.`, next: 'a3' },
    a3: { speaker: 'narrator', text: `He looks at the slate for a while, and then he writes, smaller: GO AND PUT YOUR EAR TO ONE. THEY'VE STARTED PACKING.`, effect: (g) => g.setStage(BE, 'hive') },
    w1: { speaker: 'narrator', text: `The slate says: ON THE FIRST RING DOWN. JUST KNEEL AND LISTEN. THEY WON'T MIND.` },
    c1: { speaker: 'narrator', text: `He sees your face, and nods. He writes: I'VE GOT 406. Then he underlines it.`, options: [
      { text: `You've got four hundred and six words? How?`, next: 'c2' },
      { text: `I'll be back.` },
    ] },
    c2: { speaker: 'narrator', text: `I SAVE THEM. IF YOU DON'T USE THEM ALL YOU CAN KEEP THEM. IT TOOK ME THREE YEARS. MY MUM'S COMING AT MIDSUMMER. SHE HASN'T SEEN ME SINCE I CAME HERE, AND SHE DIDN'T WANT ME TO. I WAS GOING TO TELL HER ALL OF IT. I'VE GOT IT WRITTEN OUT. IT'S EXACTLY RIGHT, IT EVEN HAS A JOKE.`, options: [
      { text: `The bees can't wait till midsummer. I think you know what you're going to do.`, next: 'n1', moral: { id: 'biBees:novice', a: 1, tr: { courage: 1, compassion: 1 }, npc: { bi_wendel: 10, bi_abbot: 5 } } },
      { text: `Keep them. I can talk as much as I like. I'll tell the bees.`, next: 'y1', moral: { id: 'biBees:you', a: 2, tr: { compassion: 3 }, npc: { bi_wendel: 20 } } },
      { text: `I'm going to ask the Abbot to lift the rule. Just for tonight.`, next: 'b1', moral: { id: 'biBees:abbot', a: 1, tr: { courage: 2 }, npc: { bi_wendel: 10, bi_abbot: 15 } } },
      { text: `Let me think.` },
    ] },
    n1: { speaker: 'narrator', text: `He nods. He takes the slate off and hands it to you, and he starts at the top. He's got a nice voice. It's a bit rusty. "He's dead," he says to the first hive, and bends down, and waits, and goes on to the next one. "He's dead." By the second ring he's crying, and by the third he's stopped, and it's got dark. You hold the lantern. The humming goes down, one hive after another, like people sitting down in a church.`, next: 'n2' },
    n2: { speaker: 'narrator', text: `At the end there's a wild nest in the wall by the road that nobody had counted. He looks at it. That'd be two more than he's got. He opens his mouth, and the Abbot, who's come down in his nightshirt, says it for him.`, next: 'n3' },
    n3: { speaker: 'narrator', text: `So he's got eleven words on midsummer's day, like everybody else. His mother comes up the road in her good hat. He's thought about it for a long time. "I'm happy here," says Wendel. "How's the dog?" That leaves him five. She puts her arms round him, and he finds that he doesn't need them.`, effect: (g) => { g.setFlag('biBeesEnd', 'novice'); g.addMarks(45); g.setStage(BE, 'done'); } },
    y1: { speaker: 'narrator', text: `You feel silly at the first one. "He's dead," you say, to a basket. By the tenth you've stopped feeling silly. By the fiftieth you've begun to tell them other things: what the weather's like, and that you never met him, and that everybody's been very quiet about it, even for here.`, next: 'y2' },
    y2: { speaker: 'narrator', text: `It takes you till sunrise. You've no voice left at all. About one hive in four has gone, all the same. They'd listened politely, and they didn't know you. The rest have stayed. Wendel's waiting at the bottom with some honey on a spoon. The slate says: NOW YOU KNOW WHAT IT'S LIKE.`, effect: (g) => { g.setFlag('biBeesEnd', 'you'); g.addMarks(55); g.setStage(BE, 'done'); } },
    b1: { speaker: 'narrator', text: `The Abbot thinks about it for so long that you wonder if he's asleep. Then he stands up and rings the bell. "Tonight you may talk," he says. "Tell them. Tell them everything."`, next: 'b2' },
    b2: { speaker: 'narrator', text: `Nineteen men go down the hill with lanterns. You can hear it start. "He's dead. He's dead. He was a terrible singer. He's dead. He had my good spoon for thirty years. He's dead, and I never thanked him for the time with the ladder." It goes on all night, all round the island, two hundred and three hives and nineteen men, and somebody's laughing, and somebody's telling a very long story about a goat.`, next: 'b3' },
    b3: { speaker: 'narrator', text: `Not one hive goes. In the morning it's quiet again. They're all a little hoarse, and they can't quite look at each other. The cook has found out that the cellarer's his cousin.`, effect: (g) => { g.setFlag('biBeesEnd', 'abbot'); g.addMarks(50); g.setStage(BE, 'done'); } },
    z1: { speaker: 'narrator', text: (g) => (f(g, 'biBeesEnd') === 'novice' ? `The slate says: MUM'S LEFT ME THE DOG. HE DOESN'T KNOW ABOUT THE RULE. IT'S WONDERFUL.` : f(g, 'biBeesEnd') === 'you' ? `The slate says: I TOLD HER ALL 406. SHE SAID, "YOU'VE GOT THIN." THAT WAS ALL! HALF THE BEES CAME BACK, DID YOU SEE?` : `The slate says: HE'S GOING TO DO IT EVERY YEAR. ONE NIGHT. THERE'S A LIST OF PEOPLE WHO WANT TO HEAR ABOUT THE GOAT.`) },
  },
};
pages.biHive = {
  title: 'The hive',
  body: () => `You kneel down, and put your ear against the straw. It's warm.

You'd expected a hum. It's more of a mutter. It goes up at the end, and stops, and starts again, over and over, on the same three notes. If it was people, you'd say that they were asking each other something.

There's a cluster of them outside on the step, all facing the same way. They're facing up the hill, toward the cells.

You look along the wall. The next hive's got a cluster out on its step. So has the one after that.

The one at the end's already empty. There's a bit of comb left in it, very clean, and one bee, walking up and down.`,
  effect: (g) => { if (at(g, BE) === 'hive') g.setStage(BE, 'choose'); },
};

// ================================================================ The rest

const abbot: DialogueTree = { start: (g) => (over(g, BE) && f(g, 'biBeesEnd') === 'abbot' ? 'z' : 'a'), nodes: {
  a: { text: `Welcome. There's soup. Please don't ask me for his name.`, options: [
    { text: `Whose name?`, next: 'b' },
    { text: `Thank you.` },
  ] },
  b: { speaker: 'narrator', text: `He opens his mouth, and counts on his fingers. He holds up one finger, and smiles at you, rather sadly. "Anybody's," he says.` },
  z: { text: `Best night we've had in years. Never again. Until next year.` },
} };
const cook: DialogueTree = { start: () => 'a', nodes: {
  a: { text: `Soup's hot. Honey's free. Wipe your feet.`, options: [
    { text: `What have you got?`, effect: (g) => g.openShop('bi_cook') },
    { text: `What's in the soup?`, next: 'b' },
    { text: `I've wiped them.` },
  ] },
  b: { text: `Onions. Sorrow.`, next: 'c' },
  c: { speaker: 'narrator', text: `He thinks about it, and decides that he can spare one more. "Joking," he says.` },
} };
const food = (id: string, name: string, value: number, heal: number, shape: 'bread' | 'cooked' | 'gel', a: string, desc: string, b?: string): ItemDef =>
  ({ id, name, kind: 'food', rarity: 'common', stack: true, value, icon: { shape, a, b }, heal, desc, stats: `Restores ${heal} health.` });
const items: ItemDef[] = [
  food('bi_comb', 'Lavender honeycomb', 8, 24, 'bread', '#e2a83a', `You eat it wax and all. It's cut from the top ring, so it tastes purple.`, '#b89ade'),
  food('bi_soup', 'Onion soup', 6, 22, 'cooked', '#c8a060', `The cook looks at you all the time you're eating it. He'd like to know if it's all right, and he can't afford to ask.`, '#8a5a2a'),
  food('bi_mead', 'The dark one', 12, 30, 'gel', '#8a4a14', `Seven years in the cellar. It goes down like a story and gets up again like a horse. Sit down first.`, '#e2a83a'),
  food('bi_light', 'Clover mead', 7, 18, 'gel', '#f0d880', `The light one. The monks have it with breakfast, which may be why they don't say much.`, '#e8c050'),
];
pages.biRule = {
  title: 'The Rule',
  body: () => `It's cut in the stone, very plain.

"Eleven words a day. Choose them."

There used to be more. Somebody's taken it off with a chisel. Underneath, in a different hand, it says:

"That was twelve. We took one out."

You count it. It's six. You count the other line, and that's seven.

You decide not to bring it up.`,
};

export const BROTHER_CONTENT: RegionContent = {
  id: 'brothers', items,
  quests: {
    [BA]: {
      id: BA, name: 'Carry the Nought', region: 'hill', depth: 'quest',
      notes: (g, s) => (s === 'hives' ? `Lidia Mattei, of the Corvo bank, is looking for Lambert Hoek, who kept its books, and left with forty thousand marks in a hat box. He's one of the monks on the Brother's Isle. They're all called Brother. He couldn't walk past a row of anything without counting it. The hives are on the rings below the chapel.`
        : s === 'cellar' ? `The monk who looks after the hives won't say how many there are, and it seems to hurt him. He says that the cellar does the counting. It's cut in under the chapel, on the east side of the first ring.`
          : s === 'choose' ? `Lambert Hoek is the monk with the hives. When he was young he put a nought in the wrong column, and forty-one families lost their farms for it. The bank told him to leave it. He's been paying them back in the bottoms of mead casks, and there are three to go. One of the names is Mattei. Lidia's waiting on the quay.`
            : f(g, 'biBankEnd') === 'page' ? `I showed Lidia her own family's name on the list. She's told the bank that he's dead, and she's finding the last three families herself.` : f(g, 'biBankEnd') === 'bank' ? `Lidia took Lambert Hoek back to Ambry. There were three families left on his list.` : `Lidia thinks that Lambert Hoek's dead. There's a cask on its way to her that she'll never be able to explain.`),
      objectives: (_g, s) => (s === 'hives' ? [{ text: 'Ask the monk by the hives how many there are', marker: 'bi_hives' }] : s === 'cellar' ? [{ text: 'Look at the end cask in the cellar', marker: 'biCaskT' }, { text: 'Talk to the cellarer', marker: 'bi_cellar' }] : s === 'choose' ? [{ text: 'Talk to Lidia, on the quay', marker: 'bi_lidia' }] : []),
      marks: (_g, s): Marks => (!s ? { bi_lidia: '!' } : s === 'hives' ? { bi_hives: '?' } : s === 'choose' ? { bi_lidia: '?' } : {}),
      walk: { cast: ['bi_lidia', 'bi_hives', 'bi_cellar'] },
    },
    [BE]: {
      id: BE, name: 'Telling the Bees', region: 'hill', depth: 'quest',
      notes: (g, s) => (s === 'hive' ? `The old Brother who kept the hives has died, and nobody's told the bees. It has to be done out loud, one hive at a time, and there are 203 hives. The monks have eleven words a day. Wendel says that if I listen to a hive I'll see.`
        : s === 'choose' ? `The bees are getting ready to leave. It'll take 406 words to tell them all. Wendel's got exactly 406, saved up over three years. They were for his mother.`
          : f(g, 'biBeesEnd') === 'novice' ? `Wendel spent every word he had on the bees, and they stayed. He'd eleven left for his mother, and used six.` : f(g, 'biBeesEnd') === 'you' ? `I told the bees myself. It took all night, and most of them stayed.` : `The Abbot let them talk for one night, and all nineteen monks told the bees everything.`),
      objectives: (_g, s) => (s === 'hive' ? [{ text: 'Listen to a hive, on the first ring down', marker: 'biHiveT' }] : s === 'choose' ? [{ text: 'Talk to Wendel, by the chapel', marker: 'bi_wendel' }] : []),
      marks: (_g, s): Marks => (!s ? { bi_wendel: '!' } : s === 'choose' ? { bi_wendel: '?' } : {}),
      walk: { cast: ['bi_wendel'] },
    },
  } as Record<string, QuestDef>,
  npcs: [
    who('bi_lidia', 'Lidia Mattei', 'Finds people', LOOK.lidia, LIDIA, [LIDIA.x - 6, LIDIA.z + 1], ['You can talk!', 'They\'ve all got the same coat on!'], (g) => !(over(g, BA) && f(g, 'biBankEnd') === 'grave')),
    who('bi_abbot', 'Brother', 'The Abbot', LOOK.abbot, ABBOT, [ABBOT.x, ABBOT.z + 6], ['Welcome.', 'Soup?']),
    who('bi_hives', 'Brother', 'Of the hives', LOOK.hives, HMAN, [HMAN.x + 3, HMAN.z + 3], ['Mind the bees, please.', 'Some.'], (g) => !(over(g, BA) && f(g, 'biBankEnd') === 'bank')),
    who('bi_cellar', 'Brother', 'Of the cellar', LOOK.cellar, CMAN, [CMAN.x + 5, CMAN.z], ['Sit down first.', 'Hm.']),
    who('bi_wendel', 'Wendel', 'Novice', LOOK.wendel, WENDEL, [WENDEL.x + 4, WENDEL.z + 3], ['The slate says: HELLO.', 'The slate says: ELEVEN IS NOT MANY.']),
    who('bi_cook', 'Brother', 'Of the kitchen', LOOK.cook, COOK, [COOK.x, COOK.z + 5], ['Soup.', 'Feet.']),
  ],
  dialogue: { bi_lidia: lidia, bi_abbot: abbot, bi_hives: hives, bi_cellar: cellarer, bi_wendel: wendel, bi_cook: cook },
  readables: pages,
  things: [
    { land: 'serra', id: 'biRuleT', ...bi(6.5, 92.6, Q), label: 'Read the Rule', radius: 2, read: 'biRule', look: 'none' },
    { land: 'serra', id: 'biCaskT', ...CASK, label: 'Look in the end cask', radius: 2.4, read: 'biCask', look: 'none', when: (g) => at(g, BA) === 'cellar' },
    { land: 'serra', id: 'biHiveT', ...HIVE, label: 'Listen to the hive', radius: 2.2, read: 'biHive', look: 'none', when: (g) => at(g, BE) === 'hive' },
  ],
  shops: {
    bi_cellar: { id: 'bi_cellar', name: 'The cellar', owner: 'bi_cellar', stock: [{ item: 'bi_mead', price: 16 }, { item: 'bi_light', price: 9 }], buyRate: () => 0.4, footer: () => 'He holds up fingers for the price.' } as ShopDef,
    bi_cook: { id: 'bi_cook', name: 'The kitchen', owner: 'bi_cook', stock: [{ item: 'bi_soup', price: 7 }, { item: 'bi_comb', price: 10 }], buyRate: () => 0.4, footer: () => 'Wipe your feet.' } as ShopDef,
  },
};
