import type { DialogueTree, GameApi } from '../../game/api';
import type { Appearance } from '../../entities/humanoid';
import type { ItemDef } from '../items';
import type { NpcDef } from '../npcs';
import type { QuestDef } from '../quests';
import type { ShopDef } from '../shops';
import { at, type Marks } from './kit';
import type { Readable, RegionContent } from './types';
import { HEAP, inBottle, LEHR } from '../../world/cullet';

// CULLET, its people (the town is world/cullet.ts). Three hundred glassblowers and their children on a black beach nobody else
// wanted. They swear a good deal, they've no eyebrows, and they don't throw anything away. Three stories:
//
//   cuEye, "The Eye". Annik Reuss has been cooling a lens for the Bell Rocks light since last winter, a hair at a time. Somebody's
//     letting the cold in at night. It's Wim, her apprentice. There's a crumb in it. It's off his bun.
//       vent -> wim -> lamp -> choose (`cuEyeEnd` = 'tell' | 'land' | 'break') -> done
//   cuRun, "Nobody by That Name". Leaving Murra is against guild law. Tullio Vanzi of the guild has come to Cullet every year for
//     nineteen years to fetch Zanetta Moro home, and he's never found her. She sells him his lunch cup. This year they've sent a
//     clerk with him, to see what he's doing wrong.
//       tullio -> clerk -> heap -> choose (`cuRunEnd` = 'grave' | 'star' | 'teach') -> done
//   cuThou, "A Thousand Bottles". There's a paper in one of the bottles in the Bloks' wall. Ambry sold the Reach to the first of
//     them two hundred years ago, for a thousand bottles. The bottles were never sent. They're the houses.
//       wall -> osk -> choose (`cuThouEnd` = 'pay' | 'back' | 'bank') -> done
//
// Who owns the Reach may have been settled in Act IX (`reachDeed`, content/actNineC.ts), so nobody here says for certain who does.

const EY = 'cuEye', RU = 'cuRun', TH = 'cuThou';
const f = (g: GameApi, k: string) => g.flag(k);
const over = (g: GameApi, q: string) => at(g, q) === 'done';

const look = (o: Partial<Appearance>): Appearance => ({ skin: '#b8805c', hair: '#2e2620', eyes: '#5a4a34', trousers: '#33302c', boots: '#1e1a18', trim: '#8a6a44', ...o }) as Appearance;
const LOOK = {
  osk: look({ brows: 4, skin: '#b07a58', hair: '#2a2420', hairStyle: 1, tunic: '#5a3a2e', trim: '#2a2622', shirt: '#c8b8a0', gloves: '#3a2c22', apron: true, build: 1.1, age: 0.55 }),
  annik: look({ brows: 4, frame: 'f', skin: '#c48c68', hair: '#a8a298', hairStyle: 3, tunic: '#3a4652', trim: '#c8b080', apron: true, lashes: true, build: 0.95, age: 0.7 }),
  wim: look({ brows: 4, skin: '#d09a74', hair: '#a8683a', hairStyle: 2, tunic: '#7a5a34', trim: '#c8a870', apron: true, build: 0.9, age: 0.12 }),
  zanetta: look({ brows: 4, frame: 'f', skin: '#c08a66', hair: '#d8d4ca', hairStyle: 5, tunic: '#2f5a6a', trim: '#d8b04a', lashes: true, build: 0.95, age: 0.8 }),
  tullio: look({ skin: '#cc9a78', hair: '#8a8478', hairStyle: 0, facial: 2, tunic: '#2a5a5a', trim: '#e0c060', cape: '#1e4040', build: 1.15, age: 0.65 }),
  ilaria: look({ frame: 'f', skin: '#dcae8c', hair: '#2a1e18', hairStyle: 6, tunic: '#2a5a5a', trim: '#e0c060', lashes: true, build: 0.9, age: 0.2 }),
  dirkje: look({ brows: 4, frame: 'f', skin: '#b87a54', hair: '#6a3a22', hairStyle: 4, tunic: '#8a4a34', trim: '#d8c090', apron: true, lashes: true, build: 1.1, age: 0.35 }),
  coen: look({ brows: 4, skin: '#a86e4a', hair: '#1e1a16', hairStyle: 1, facial: 1, tunic: '#4a4a40', trim: '#8a7a5a', build: 1.2, age: 0.35 }),
  sanne: look({ brows: 4, frame: 'f', skin: '#c08860', hair: '#5a3220', hairStyle: 4, tunic: '#c8a04a', trim: '#7a3a2a', lashes: true, build: 0.72, age: 0 }),
  gerda: look({ brows: 4, frame: 'f', skin: '#a8704c', hair: '#3a2e26', hairStyle: 6, tunic: '#4a6a3a', trim: '#d8d0b0', apron: true, lashes: true, build: 1.25, age: 0.5 }),
};
type P3 = { x: number; y: number; z: number };
const who = (id: string, name: string, title: string, lk: Appearance, p: P3, to: [number, number], barks: string[], when?: (g: GameApi) => boolean): NpcDef =>
  ({ land: 'serra', id, name, title, look: lk, schedule: [{ from: 0, to: 24, at: [p.x, p.z], face: to, anim: 'idle', y: p.y }], barks, ...(when ? { when } : {}) }) as NpcDef;
const Y = LEHR.y;
const OSK = inBottle('osk', -2.2, 1.6), ANNIK = { x: 1025.4, y: Y, z: 10912.4 }, WIM = { x: 1006, y: Y, z: 10899.5 }, ZANETTA = inBottle('seconds', 6.8), TULLIO = { x: 1038.8, y: Y, z: 10927.4 }, ILARIA = { x: 1045.5, y: Y, z: 10906.4 };
const DIRKJE = inBottle('west', 3.4), COEN = inBottle('west', -2.4, 1.6), SANNE = { x: HEAP.x - 9, y: Y, z: HEAP.z - 2.5 }, GERDA = inBottle('inn', 9.6, 1.6);
const VENT = { x: 1033.5, y: Y, z: 10907 }, LAMP = { x: 1025.8, y: Y, z: 10914.4 }, STAR = { x: HEAP.x - 6.4, y: Y, z: HEAP.z + 1 }, WALL = { x: 990.5, y: Y, z: 10909.2 }, GRAVE = { x: 1054.5, y: 17, z: 10968.6 };
const pages: Record<string, Readable> = {};

// ================================================================ The Eye

const annik: DialogueTree = {
  start: (g) => { const s = at(g, EY); return !s ? 'hi' : s === 'choose' ? 't1' : s === 'done' ? 'z1' : 'w1'; },
  nodes: {
    hi: { text: `Shut the door! Shut it. There. Don't run, and don't stamp, and if you're going to sneeze, go outside and do it there.`, options: [
      { text: `What is that?`, next: 'h1' },
      { text: `I'll go.` },
    ] },
    h1: { text: `That's the Eye. It's for the lighthouse on the Bell Rocks. The one they've got's been cracked for thirty years, and it throws about as far as a man can spit. This'll throw twenty miles.`, next: 'h2' },
    h2: { text: `It's been cooling since last winter. Glass that thick, you've got to let the heat out of it so slowly it doesn't notice. A day too fast, and it goes off like a gun. So I sit with it.`, options: [
      { text: `You've sat here for a year?`, next: 'h3' },
      { text: `How much longer?`, next: 'h3' },
    ] },
    h3: { text: `Nineteen days to go. And somebody's letting the cold in. Three nights now, I've woken up on that stool and it's been wrong. I can feel it on my teeth. I don't sleep long, but I do sleep. I'm sixty-eight.`, options: [
      { text: `I'll find out who it is.`, next: 'h4' },
      { text: `Couldn't it just be the wind?`, next: 'h5' },
    ] },
    h4: { text: `There are little vents all down the side, with a brick in each. I can't leave it to go round and look. Look on the side away from the sea, down by the thick end. Quietly.`, effect: (g) => g.setStage(EY, 'vent') },
    h5: { text: `I've been doing this for fifty years. I know what the wind is.`, next: 'h4' },
    w1: { text: (g) => (at(g, EY) === 'vent' ? `The side away from the sea. There are four vents. Look at the bricks.` : `Have you got a name for me? No. Then go and get one. And shut the door.`) },
    t1: { text: `You've been in and out of here with a lamp. I'm old, I'm not deaf. Go on.`, options: [
      { text: `There's a flaw in it. It'll leave a piece of the sea dark. Wim's been trying to crack it, so you'd never find out.`, next: 'c1', moral: { id: 'cuEye:tell', a: 1, tr: { honesty: 3 }, npc: { cu_annik: 15, cu_wim: -10 } } },
      { text: `There's a flaw in it. But does it matter which way it points?`, next: 'l1', moral: { id: 'cuEye:land', a: 2, tr: { compassion: 2, honesty: 1 }, npc: { cu_annik: 10, cu_wim: 10 } } },
      { text: `Nothing. I was just looking at it.` },
    ] },
    c1: { speaker: 'narrator', text: `She takes your lamp off you, and goes round behind the Eye by herself. She's there for a while. When she comes back, she puts the lamp down on the table very carefully.`, next: 'c2' },
    c2: { text: `A crumb. What sort of a crumb?`, options: [
      { text: `A bun, he thinks.`, next: 'c3' },
    ] },
    c3: { text: `I gave him that bun.`, next: 'c4' },
    c4: { text: `Well, it can't go up there. A light that's got a hole in it is worse than no light. You trust it. There's a big hammer behind the door. No, give it to me. It ought to be me.`, next: 'c5' },
    c5: { speaker: 'narrator', text: `It takes one blow. It doesn't sound like glass. It sounds like ice going out on a lake. Then she sweeps it up, all of it, and she won't let you help.`, next: 'c6' },
    c6: { text: `It'll melt. That's the good thing about it. We'll pour again on Monday, me and him. And he can have his bun after.`, effect: (g) => { g.setFlag('cuEyeEnd', 'tell'); g.addMarks(60); g.setStage(EY, 'done'); } },
    l1: { text: `Say that again.`, options: [
      { text: `The light doesn't turn. It's one glass, looking out to sea. If the dark bit fell on the rock behind it, nobody'd be sailing there.`, next: 'l2' },
    ] },
    l2: { speaker: 'narrator', text: `She goes round it twice with the lamp. She holds her thumb up in front of one eye. Then she says a word you haven't heard before, which seems to be a Cullet word.`, next: 'l3' },
    l3: { text: `It'd have to go in on its side. Turn it by about a hand, and the dark goes back over the keeper's own roof. It'd work. It'd be a lit light this winter, instead of the winter after next.`, next: 'l4' },
    l4: { text: `And it'd be wrong. I'd know. Everybody'd say how lovely, and I'd know. And one day somebody'll take it down to clean it, and put it back the other way up. So I'll have to go and tell them, every year, until I die, and then he will. Wim! Come in here! I know you're behind the door!`, effect: (g) => { g.setFlag('cuEyeEnd', 'land'); g.addMarks(60); g.setStage(EY, 'done'); } },
    z1: { text: (g) => (f(g, 'cuEyeEnd') === 'tell' ? `It's the new one. It's only been in there a little while. He did the pour himself. I made him turn his pockets out first.` : f(g, 'cuEyeEnd') === 'land' ? `Eighteen days, and then it's off to the Rocks. I've scratched THIS WAY UP on the edge of it. I've never been so ashamed of anything in my life. Isn't it beautiful?` : `It went in the night. It just went. That was the last thing I was going to make. I said that to everybody. Well, I'll have to not have meant it, won't I?`) },
  },
};
const wim: DialogueTree = {
  start: (g) => { const s = at(g, EY); return s === 'wim' ? 'a1' : s === 'choose' ? 'b1' : s === 'done' ? 'z1' : 'hi'; },
  nodes: {
    hi: { text: `Mind the pipe, it's hot at that end. It's hot at this end as well. I'm Wim. I'm Annik's apprentice. I do the fires and the sweeping and I fetch her dinner.`, options: [
      { text: `What's this place?`, next: 'd1' },
      { text: `I'll keep back.` },
    ] },
    d1: { text: `This is the Old Lady. You work inside the chimney, that's how you get the draught. Nobody lights her. There's a crack in the rock, and the fire's just there. When the first lot came, she'd been burning for ever. They only built a hat on her.` },
    a1: { text: `Hello. Did she send you? Is it for the brushes?`, options: [
      { text: `There's a brick out of the Lehr. There are bun crumbs next to it.`, next: 'a2' },
      { text: `You've been letting the cold in.`, next: 'a2' },
    ] },
    a2: { speaker: 'narrator', text: `He looks at the door, and he looks at you, and then he sits down on the floor with his back against the bricks.`, next: 'a3' },
    a3: { text: `I'm not trying to hurt her. I'm trying to break it. If it breaks by itself, that's nobody's fault. Lenses do. She'd be upset, and we'd make another one.`, options: [
      { text: `Why would you want to break it?`, next: 'a4' },
    ] },
    a4: { text: `There's something in it. Go and look. Hold a lamp up behind it, and look at the wall. I was eating, when we poured. I wasn't meant to be. It was my birthday.`, effect: (g) => g.setStage(EY, 'lamp') },
    b1: { text: `Did you see? It's a black line. It goes right across. If you're in a boat, and you're in that line, there isn't any light. There's just nothing, and you'd think you were all right.`, options: [
      { text: `You have to tell her.`, next: 'b2' },
      { text: `One more night would do it. I won't say anything.`, next: 'k1', moral: { id: 'cuEye:break', a: 0, tr: { compassion: 2, honesty: -3 }, npc: { cu_wim: 20 } } },
      { text: `Let me talk to her first.`, next: 'b3' },
    ] },
    b2: { text: `She's told everybody it's the last thing she'll ever make. She told the man from the lighthouse. She told her sister. How do you say it? "It's very good, Annik, it's got my bun in it"?`, next: 'b3' },
    b3: { text: `Will you say it was an accident? It was. The first bit was.` },
    k1: { text: `You wouldn't? I'd do another year of nights. I'd do ten. I'd never eat anything again.`, next: 'k2' },
    k2: { speaker: 'narrator', text: `That night there's a bang from the Lehr that puts out every lamp in Cullet. By the time you get there she's standing in the doorway in her stockings. He's got his coat round her. He's saying, "It just does that, Annik. Sometimes it just does that." He doesn't look at you.`, effect: (g) => { g.setFlag('cuEyeEnd', 'break'); g.addMarks(60); g.setStage(EY, 'done'); } },
    z1: { text: (g) => (f(g, 'cuEyeEnd') === 'tell' ? `She hit me with a broom, and then she gave me her stool. I'm doing the nights now. She says I've got more reason to stay awake than she has.` : f(g, 'cuEyeEnd') === 'land' ? `I've got to go to the Bell Rocks every winter and check which way up it is. Every winter, for the rest of my life. She thinks that's a punishment. I've never even been on a boat!` : `She says I've been so good to her. She keeps saying it. She's told her sister. I wish she'd stop.`) },
  },
};
pages.cuVent = {
  title: 'The third vent',
  body: () => `Four vents, each with a brick pushed into it. Three of the bricks have a year of black sand blown up against them.

The third one's clean. It comes out in your hand. The air that comes after it is as warm as somebody's breath, and it goes on coming.

There's a flat stone just here, about the right height for sitting on. There's half a candle. And there are crumbs, with sugar on them, and a very fat, very happy ant.

The marks in the sand are from small boots. Whoever it is, he sits here while he does it. He doesn't even run away.`,
  effect: (g) => { if (at(g, EY) === 'vent') { g.setStage(EY, 'wim'); } },
};
pages.cuLamp = {
  title: 'Through the Eye',
  body: () => `You wait until Annik's chin is on her chest. Then you hold the lamp up behind the Eye.

The whole end of the Lehr goes white. You can see every brick. You can see the hairs on a spider, up in the vault. You had no idea one lamp had that much in it.

And there's a black line down the middle. It's as thin as a thread at the glass, but it widens as it goes, and by the time it gets to the wall it's as wide as a door.

You look for a long time before you find it. It's right in the heart of the thing, no bigger than a lentil. It's got a currant in it.`,
  effect: (g) => { if (at(g, EY) === 'lamp') { g.setStage(EY, 'choose'); } },
};

// ================================================================ Nobody by That Name

const osk: DialogueTree = {
  start: () => 'hi',
  nodes: {
    hi: { text: (g) => (over(g, TH) && f(g, 'cuThouEnd') === 'pay' ? `A thousand bottles, in straw, on nine carts. The clerk at Ambry counted them twice. He's sent us a receipt. I've had it framed, and I'm not a man who frames things.` : `If you've come about the noise, that's just Dirkje. If you've come about the smell, that's all of us. I'm Osk. They make me do the talking, because I singed the least.`), options: [
      { text: `There was a paper in the Bloks' wall.`, next: 't1', cond: (g) => at(g, TH) === 'osk' },
      { text: `About those thousand bottles.`, next: 't5', cond: (g) => at(g, TH) === 'choose' },
      { text: `Is there anything I can help with?`, next: 'r1', cond: (g) => !at(g, RU) },
      { text: `Who lives here?`, next: 'd1' },
      { text: `What happened to your eyebrows?`, next: 'd2' },
      { text: `I'll be off.` },
    ] },
    d1: { text: `Glassblowers. The first lot ran away from Murra, where they lock you in. They came south until there was nobody to tell them off, and there was this. Black sand, a hole with fire in it, and a rotten smell. They thought they'd died and it had gone well.`, next: 'd3' },
    d3: { text: `Cullet's what you call broken glass. Put a shovelful in with the new sand, and the whole lot melts quicker. So that's what they called the place. They'd had a long walk, and it was the best joke anybody could come up with.` },
    d2: { text: `Which time?` },
    r1: { text: `There is something. Have you seen a big man on the bench, looking at the sea? Green coat. That's Tullio. He's from the Murra guild. He comes here every winter to find a woman called Zanetta Moro and take her home. He's been doing it for nineteen years.`, next: 'r2' },
    r2: { text: `And we say there's nobody here by that name. And he says, "Well, I had to ask." And he has a fortnight at Gerda's, and he eats like a horse, and he goes home. He's a lovely man.`, options: [
      { text: `So what's the trouble?`, next: 'r3' },
      { text: `Is there somebody here by that name?`, next: 'r4' },
    ] },
    r4: { text: `There's nobody here by that name.`, next: 'r3' },
    r3: { text: `This year there's a girl with him. She's got a book, and she writes things down in it. She asked me how old I was. Go and ask Tullio what's going on. He can't talk to us with her watching, but you're nobody. I mean that nicely.`, effect: (g) => g.setStage(RU, 'tullio') },
    t1: { text: `In the wall? What sort of a paper?`, options: [
      { text: `It says Ambry sold you the Reach. For a thousand bottles.`, next: 't2' },
    ] },
    t2: { speaker: 'narrator', text: `He reads it with his finger. He gets to the end, and goes back to the beginning, and reads it again with his lips moving.`, next: 't3' },
    t3: { text: `"To be delivered." Were they delivered?`, options: [
      { text: `It doesn't look like it. The paper's still here.`, next: 't4' },
    ] },
    t4: { text: `No. You know where they are, don't you? They were going to send them. And it was their first winter, and it was cold, and they had a thousand bottles and nothing to build with. I've slept in one of them my whole life.`, effect: (g) => { g.setStage(TH, 'choose'); }, next: 't5' },
    t5: { text: (g) => `${f(g, 'reachDeed') === 'given' ? `We've got the Bassa girl's deed. But a bank gave us that, and a bank can change its mind. This is older than the bank.` : `The Bassa bought this beach in March, off the city. If this paper's any good, the city didn't have it to sell.`} But it isn't paid. That's the trouble. We've been two hundred years behind with the rent, and nobody's noticed.`, options: [
      { text: `Then pay it. How long does it take to blow a thousand bottles?`, next: 'p1', moral: { id: 'cuThou:pay', a: 2, tr: { honesty: 2, courage: 1 }, npc: { cu_osk: 20 } } },
      { text: `I need to think about it.`, next: 't6' },
    ] },
    t6: { text: `Think, then. Dirkje wants to sell it to the bank, and she's got a hole in her roof, so I'm not going to tell her she's wrong. And you could always put it back where you found it. It's been no trouble for two hundred years.` },
    p1: { text: `How long? Well, now.`, next: 'p2' },
    p2: { speaker: 'narrator', text: `He stops. He looks at the Old Lady, and he looks at the Twins. He starts counting on his fingers, and then he borrows some of yours.`, next: 'p3' },
    p3: { text: `Six days! Six days, if nobody sleeps! Good ones, too, not seconds. We'll put a mark on the bottom. Oh, I want to see his face. I want to see the face of the poor devil on the gate who's got to sign for them.`, next: 'p4' },
    p4: { text: `It might not work. They might say it's too late. But they'd have to say it to somebody who's just paid them. Wim! Coen! Get the big shovel!`, effect: (g) => { g.setFlag('cuThouEnd', 'pay'); g.addMarks(60); g.setStage(TH, 'done'); } },
  },
};
const tullio: DialogueTree = {
  start: (g) => { const s = at(g, RU); return s === 'tullio' ? 'a1' : s === 'choose' ? 'b1' : s === 'clerk' || s === 'heap' ? 'w1' : s === 'done' ? 'z1' : 'hi'; },
  nodes: {
    hi: { text: `Good day. Tullio Vanzi, of the Worshipful Guild of Glassmakers, on Murra. I'm here on a very serious matter. Have you tried the clams?` },
    a1: { text: `Good day. Sit there, and look at the sea, as if we weren't talking. Is she watching?`, options: [
      { text: `She's writing something down.`, next: 'a2' },
      { text: `Osk sent me.`, next: 'a2' },
    ] },
    a2: { text: `Ilaria Fosse. The guild thinks I'm not very good at my job. They looked at nineteen years of my bills, and they've sent her to see what I'm doing wrong. I was afraid of that. I shouldn't have put the clams down.`, options: [
      { text: `You know where Zanetta is.`, next: 'a3' },
      { text: `What happens if they find Zanetta?`, next: 'a4' },
    ] },
    a3: { text: `I buy a cup from her every year. It's always got something wrong with it. She says, "That'll be a penny, sir," and I say, "Thank you, madam." We've never said anything else. It's the best conversation I have all year.`, next: 'a4' },
    a4: { text: `They don't hurt you. Nobody'd believe you if you said they did. They give you a nice room with a furnace in it, and a good dinner, and they lock the door. My mother had a room like that. She had a lovely view.`, next: 'a5' },
    a5: { text: `She'll find her. She's clever, and she likes it. Go and see what she's got written in that book. Say you've heard something. She's dying for somebody to have heard something.`, effect: (g) => g.setStage(RU, 'clerk') },
    w1: { text: `I'm looking at the sea. I'm looking for a fugitive in it. Go on, she's just over there.` },
    b1: { text: `You've got the star. I can see the shape of it in your pocket. My word. I haven't seen one of those since her father died.`, options: [
      { text: `Ilaria needs Zanetta, or proof she's dead. Could Zanetta be dead?`, next: 'b2', moral: { id: 'cuRun:grave', a: 1, tr: { compassion: 2, honesty: -2 }, npc: { cu_tullio: 20, cu_zanetta: 10 } } },
      { text: `I haven't decided what to do with it.` },
    ] },
    b2: { text: `She could be extremely dead. Down on the glass beach, at the end by the steps. It would want a stone, and it would want that star set in it, because nobody'd leave that on a grave unless it was so.`, next: 'b3' },
    b3: { text: `And I'd have to stop coming. You see that? If she's dead, there's nobody to look for. I'd have to stay at home.`, next: 'b4' },
    b4: { speaker: 'narrator', text: `He looks at the sea. This time he's really looking at it.`, next: 'b5' },
    b5: { text: `Well. She's sixty-nine, and she ought to be able to put her own name on the door. Come on. I'll carry the stone. I'm very strong, you know, nobody ever asks.`, effect: (g) => { g.setFlag('cuRunEnd', 'grave'); g.addMarks(60); g.setStage(RU, 'done'); } },
    z1: { text: (g) => (f(g, 'cuRunEnd') === 'grave' ? `I wept at the graveside. Ilaria lent me a handkerchief. I sail on Tuesday. I went in for my cup this morning, and it was perfect. There wasn't one thing wrong with it. I didn't know what to say.` : f(g, 'cuRunEnd') === 'star' ? `The guild's got what it wanted. It was never her, you know. It was only ever the star. Nineteen years, and I could have sent it in an envelope. I'd have missed the clams.` : `I have to go home and explain that I went to look for one, and I've lost another. They'll have to send me back. They'll have to send me back every year for the rest of my life.`) },
  },
};
const ilaria: DialogueTree = {
  start: (g) => { const s = at(g, RU); return s === 'clerk' ? 'a1' : s === 'choose' ? 'b1' : s === 'done' ? 'z1' : 'hi'; },
  nodes: {
    hi: { text: `Ilaria Fosse, clerk to the Murra guild. I'm conducting an inquiry. Everybody's been very friendly, and nobody's told me anything. I've noted that.` },
    a1: { text: `Yes? Have you got something for me? Nobody's got anything for me.`, options: [
      { text: `I might have heard something. What are you looking for?`, next: 'a2' },
      { text: `What have you got so far?`, next: 'a3' },
    ] },
    a3: { text: `Three hundred and four people. Eleven of them jumped when I said "Zanetta". One of them was a dog.`, next: 'a2' },
    a2: { text: `Zanetta Moro ran away forty years ago. She was the last of the Moros, and the Moros made the star. It's a rod of glass, and wherever you cut it there's a star in the end, as fine as a hair. Nobody else can do it. We've tried. It comes out like a squashed daisy.`, next: 'a4' },
    a4: { text: `So the guild wants her, or it wants a body, or it wants the star. Any of those, and I can shut the book. I don't mind which. I'm supposed to say that I'd rather have her.`, options: [
      { text: `And if you find her?`, next: 'a5' },
      { text: `Why does it matter so much?`, next: 'a5' },
    ] },
    a5: { text: `She'd get a room. They're nice rooms. I was going to have one. My hands weren't good enough. That's how you get to be a clerk.`, next: 'a6' },
    a6: { speaker: 'narrator', text: `She says it as if she's reading it out of the book. There's a burn on her wrist, an old one, the kind you get from a pipe.`, next: 'a7' },
    a7: { text: `If anybody'd ever made a star here, it would've gone wrong once or twice first, and they throw everything on that heap. I can't climb it. I've only got the one pair of shoes.`, effect: (g) => { g.setStage(RU, 'heap'); } },
    b1: { text: `You've been up the heap. There's glass on your knees. Did you find anything?`, options: [
      { text: `This. It's the star. Take it home, and leave these people alone.`, next: 's1', moral: { id: 'cuRun:star', a: 0, tr: { loyalty: -1, compassion: 1 }, npc: { cu_ilaria: 10, cu_zanetta: -10 } } },
      { text: `Do you still want to learn how it's made?`, next: 'k1', moral: { id: 'cuRun:teach', a: 2, tr: { courage: 2, compassion: 1 }, npc: { cu_ilaria: 20, cu_zanetta: 10 } } },
      { text: `Only broken bottles.` },
    ] },
    s1: { speaker: 'narrator', text: `She doesn't take it straight away. She holds it up, and looks down the length of it at the sun, and there's a star on her cheek, very small and very sharp.`, next: 's2' },
    s2: { text: `Seven colours. We thought it was six. That's why it never came out.`, next: 's3' },
    s3: { text: `They'll have it copied by spring. There'll be stars on everything, there'll be stars on doorknobs. I'll write that she's dead. I'll write that I'm satisfied. It's a funny word, isn't it?`, effect: (g) => { g.setFlag('cuRunEnd', 'star'); g.addMarks(60); g.setStage(RU, 'done'); } },
    k1: { text: `That isn't funny.`, options: [
      { text: `It isn't a joke. She sells cups. Come and meet her.`, next: 'k2' },
    ] },
    k2: { speaker: 'narrator', text: `You take her across to the shop. It's the biggest chance you've taken all week. The old woman behind the counter looks at the green coat for a long time. Then she looks at the burn.`, next: 'k3' },
    k3: { speaker: 'narrator', text: `"You're gripping it," says Zanetta Moro. "The pipe. You got that because you were gripping it, and you were gripping it because somebody was standing behind you. Who was it? Was it Bruno? He used to breathe on people."`, next: 'k4' },
    k4: { text: `He still does.`, next: 'k5' },
    k5: { speaker: 'narrator', text: `By suppertime there are nine squashed daisies on the bench, and a tenth that isn't one. The book's on the floor. Somebody's stood a hot pot on it.`, effect: (g) => { g.setFlag('cuRunEnd', 'teach'); g.addMarks(60); g.setStage(RU, 'done'); } },
    z1: { text: (g) => (f(g, 'cuRunEnd') === 'grave' ? `I've written it up. "Deceased. Buried with her work." It's odd. That grave had no weeds on it at all, and the mortar was wet. I expect it's the sea air.` : f(g, 'cuRunEnd') === 'star' ? `I'm to be promoted, I should think. I'll have a window.` : `I've done four today, and two of them were stars! Netta says two's not bad. She says it took her until she was nineteen. I've sent the guild a letter. I said I'd looked everywhere, and there was nobody here by that name.`) },
  },
};
const zanetta: DialogueTree = {
  start: () => 'hi',
  nodes: {
    hi: { text: (g) => (over(g, RU) ? (f(g, 'cuRunEnd') === 'grave' ? `Zanetta Moro. Go on, you can say it. It's on the sign from Friday. I've been to see my grave, and it's very tasteful. He's put flowers on it. He knows I'm not in there.` : f(g, 'cuRunEnd') === 'star' ? `So they've got it. My father's star, on doorknobs. Well. I threw it on a heap, didn't I? You can't throw a thing on a heap and then complain about who picks it up.` : `Listen to that. That's her swearing. She'd never sworn before Wednesday. She's got a real gift for it.`) : `Everything in here's gone wrong somewhere. That's why it's cheap. That one leans, that one whistles, and that one's a jug, but it didn't start out as one. Call me Netta.`), options: [
      { text: `Let's see what you've got.`, effect: (g) => g.openShop('cu_netta') },
      { text: `Do you know a Zanetta Moro?`, next: 'n1', cond: (g) => ['tullio', 'clerk', 'heap'].includes(at(g, RU) ?? '') },
      { text: `I found your star.`, next: 'n3', cond: (g) => at(g, RU) === 'choose' },
      { text: `Goodbye.` },
    ] },
    n1: { text: `There's nobody here by that name.`, next: 'n2' },
    n2: { speaker: 'narrator', text: `She says it very well. She's had nineteen years to practise. Behind her, on the top shelf, there's one cup set apart from the rest, with a cloth over it, and a label that says TULLIO.` },
    n3: { text: `I only made the one. I wanted to see if I still could. And I could, and I was so frightened that I threw it on the heap and went to bed.`, next: 'n4' },
    n4: { text: `Forty years. I was twenty-nine. I climbed out of the window with a loaf and a blowpipe. The loaf got wet. You do what you think's right with it. I've been hiding it so long I can't tell any more.` },
  },
};
pages.cuStar = {
  title: 'On the heap',
  body: () => `It's not like climbing a hill. It moves. It chimes. Two hundred years of jugs without handles and handles without jugs, and every step you take, some of it goes tinkling off down the side to tell the town about you.

You find a glass shoe. You find a glass pear with a bite out of it.

And then, down in a crack, there's a stick of glass about as long as your finger, and rather dull. You nearly leave it. But the end's broken clean. You wipe it with your thumb.

There's a star in it. It's got more points than you can count. You break a bit off the other end, to see. It's there too. It goes all the way through.`,
  effect: (g) => { if (at(g, RU) === 'heap') { g.setStage(RU, 'choose'); } },
};
pages.cuGrave = {
  title: 'A stone with a star in it',
  body: () => `ZANETTA MORO
of Murra
SHE DID LEAVE

There's a stick of glass set in the stone, end out. When the sun's low it puts a star on the sand.

There's a clam shell next to it, very clean, with a penny in it.`,
};

// ================================================================ A Thousand Bottles

const dirkje: DialogueTree = {
  start: (g) => { const s = at(g, TH); return !s ? 'hi' : s === 'choose' ? 'c1' : s === 'done' ? 'z1' : 'w1'; },
  nodes: {
    hi: { text: `Not there! That's the wet bit. Nor there. If you stand by the loom you'll be all right, unless it's coming from the west.`, options: [
      { text: `Your roof leaks.`, next: 'h1' },
      { text: `I'll stay outside.` },
    ] },
    h1: { text: `Does it? COEN! THERE'S SOMEBODY HERE SAYS THE ROOF LEAKS! He's going to do it on Thursday. He's been going to do it on Thursday since the baby was born. It wants forty marks of tin, and we haven't got forty marks.`, next: 'h2' },
    h2: { text: `But Sanne says one of the bottles in the wall's got something in it. She's my eldest. She sits out there and looks through them, because everybody goes green. It's round the back, low down. She says it's brown and it doesn't move.`, options: [
      { text: `Wine?`, next: 'h3' },
      { text: `I'll have a look at it.`, next: 'h4' },
    ] },
    h3: { text: `Two-hundred-year-old wine! There's people in Ambry would give you a hundred for that and never even open it. Go on, you look. If I pull it out and the wall comes down, I'll never hear the end of it. If you do it, it was you.`, next: 'h4' },
    h4: { text: `It's round on the side facing the sea. Mind the baby. The baby's asleep. Everybody SHUT UP, THE BABY'S ASLEEP!`, effect: (g) => g.setStage(TH, 'wall') },
    w1: { text: (g) => (at(g, TH) === 'osk' ? `It isn't wine? What is it, then? A bit of paper? Oh, for pity's sake. Show it to Osk, he likes paper.` : `Round the side, facing the sea, low down. Ask Sanne, she'll tell you which.`) },
    c1: { text: `Osk's been in, and he was so excited he forgot to duck. So we own it? Or we don't? What does it come to in tin?`, options: [
      { text: `The Bassa bank would pay a lot for that paper to go away.`, next: 'b1', moral: { id: 'cuThou:bank', a: -1, tr: { loyalty: -2, compassion: 1 }, npc: { cu_dirkje: 20, cu_osk: -20 } } },
      { text: `Nothing yet. I'm still thinking.` },
    ] },
    b1: { text: `How much is a lot?`, options: [
      { text: `A new roof. For everybody.`, next: 'b2' },
    ] },
    b2: { speaker: 'narrator', text: `She doesn't say anything. A drop comes through the roof, and lands on the baby, and the baby opens its eyes, and thinks about it, and decides not to.`, next: 'b3' },
    b3: { text: `I know what Osk'll say. He'll say it's ours. I'd like to know what's ours about it, when it's coming through the ceiling. You write to them. Say it's from me. I'll not have it said I got somebody else to do it.`, effect: (g) => { g.setFlag('cuThouEnd', 'bank'); g.addMarks(60); g.setStage(TH, 'done'); } },
    z1: { text: (g) => (f(g, 'cuThouEnd') === 'pay' ? `Six days with no sleep, and I blew ninety of them myself. My cheeks hurt. And Osk gave me forty marks for tin out of the box, because he said it was my wall. COEN! IT'S THURSDAY!` : f(g, 'cuThouEnd') === 'bank' ? `They sent a man with a cart. Tin for every roof in Cullet, and he was very polite, and he put that paper in his bag and did the buckle up. Osk isn't speaking to me. It's dry, though. Listen. You can't hear anything.` : `It's back in, then? Well, it held the wall up. That's something. I'll put a pan under it.`) },
  },
};
const coen: DialogueTree = { start: () => 'a', nodes: { a: { text: (g) => (over(g, TH) && f(g, 'cuThouEnd') !== 'back' ? `I've done the roof. I did it on a Tuesday. She hasn't said a word to me since. I think she's in shock.` : `I'm going to do it on Thursday. You need a dry day, and you need tin, and you need to not have been up all night with a baby. If you ever see all three of them together, you let me know.`) } } };
const sanne: DialogueTree = { start: () => 'a', nodes: {
  a: { text: `I'm finding blue ones. You hardly ever get blue. I've got six, and Wim's only got four, and he's OLD.`, options: [
    { text: `Which bottle has something in it?`, next: 'b', cond: (g) => at(g, TH) === 'wall' },
    { text: `What do you do with them?`, next: 'c' },
    { text: `Good luck.` },
  ] },
  b: { text: `Third row up, and seven along. Everybody goes green in the others, but in that one they go brown and they haven't got a middle. You have to twist it. I haven't twisted it. I only know that you'd have to.` },
  c: { text: `I'm going to make a window, and it'll be all blue, and when you look out of it, it'll be night. Then I can go to bed when I want.` },
} };
const gerda: DialogueTree = { start: () => 'a', nodes: {
  a: { text: (g) => (over(g, RU) && f(g, 'cuRunEnd') === 'grave' ? `He's paid his bill. Nineteen years, and I've never seen him pay it before the last day. He's left me his clam fork.` : `You'll want feeding. Everybody does, when they've come down that road. There's clams, and there's clams, and there's a pie. It's a clam pie.`), options: [
    { text: `What have you got?`, effect: (g) => g.openShop('cu_gerda') },
    { text: `What are the walls made of?`, next: 'b' },
    { text: `Later, thanks.` },
  ] },
  b: { text: `Mistakes. Every one of those is a bottle that somebody got wrong. You put your lamp on of an evening and the whole house lights up, and from the road it's the prettiest thing you ever saw. I say that to the young ones when they've had a bad day. I say, that's another bit of wall.` },
} };
pages.cuWall = {
  title: 'Third row up, seven along',
  body: () => `You look through them, one after another. Dirkje's loom, green. Dirkje, green. The baby, green, and very cross.

Seven along, it's brown, and it hasn't got a middle. You twist it. It's stiff, and then all at once it isn't. The wall says something, and thinks better of it.

It isn't wine. There's a roll of paper in it, and the neck's been stopped with pitch. You warm it in your hands until it gives.

"Sold, by the Council of the city of Ambry, to Dirk Blok, Anna Moss and ten others, late of Murra: all the black sand south of the Tea, down to the sea and as far out as a man can wade. For which they will give one thousand bottles, well made, to be delivered to the Water Gate. The ground to be theirs when the bottles are counted."

It's dated two hundred and six years ago. There's a seal on it as big as a biscuit.

Underneath, in a different hand, in pencil: "Not this winter. The children are cold."`,
  effect: (g) => { if (at(g, TH) === 'wall') { g.setStage(TH, 'osk'); } },
};
pages.cuBack = {
  title: 'Back in the wall',
  body: () => `You roll it up the way it was, and stop the neck. It goes back in with a twist, and the wall sighs and settles down on it.

Osk's watching, from over by the well. He doesn't come across. After a bit he nods, and goes in to his supper.

He'll tell one other person. He told you so. And that one will tell one other, when the time comes. It's how they've always kept things here. They build them into something, and they live in it.`,
  effect: (g) => { if (at(g, TH) === 'choose') { g.setFlag('cuThouEnd', 'back'); g.addMarks(60); g.setStage(TH, 'done'); } },
};

const quests: Record<string, QuestDef> = {
  [EY]: {
    id: EY, name: 'The Eye', region: 'burnt', depth: 'quest',
    notes: (g, s) => (s === 'vent' ? `Annik Reuss is cooling a great lens for the lighthouse on the Bell Rocks. It's been in the Lehr at Cullet for a year. If it cools too fast, it'll shatter, and somebody's letting the cold in at night.`
      : s === 'wim' ? `Somebody small has been pulling a brick out of the Lehr at night, and sitting there eating buns. Annik's apprentice is a boy called Wim. He works in the Old Lady, the biggest of the cones.`
        : s === 'lamp' ? `Wim wants the lens to break. He says there's something in it, and I'll see if I hold a lamp up behind it.` : s === 'choose' ? `There's a crumb of Wim's birthday bun in the heart of the Eye. It leaves a black line in the light, and any ship in that line would see nothing. I could tell Annik. I could ask her if it matters which way the line points. Or I could let Wim break it, so she never finds out.`
          : f(g, 'cuEyeEnd') === 'tell' ? `I told Annik. She broke the Eye herself, and she and Wim have poured another.` : f(g, 'cuEyeEnd') === 'land' ? `The Eye's going to the Bell Rocks after all, set on its side, so that the dark part falls on the rock. Annik's ashamed of it. It'll be lit this winter.` : `Wim let the cold in once more, and the Eye broke. Annik thinks it was nobody's fault.`),
    objectives: (_g, s) => (s === 'vent' ? [{ text: 'Look at the vents, on the side of the Lehr away from the sea', marker: 'cuVentT' }] : s === 'wim' ? [{ text: 'Talk to Wim Stok, in the Old Lady', marker: 'cu_wim' }] : s === 'lamp' ? [{ text: 'Hold a lamp up behind the Eye', marker: 'cuLampT' }] : s === 'choose' ? [{ text: 'Talk to Annik about the flaw', marker: 'cu_annik' }, { text: 'Or go back to Wim', marker: 'cu_wim' }] : []),
    marks: (_g, s): Marks => (!s ? { cu_annik: '!' } : s === 'wim' ? { cu_wim: '?' } : s === 'choose' ? { cu_annik: '?', cu_wim: '?' } : {}),
    walk: { cast: ['cu_annik', 'cu_wim'] },
  },
  [RU]: {
    id: RU, name: 'Nobody by That Name', region: 'burnt', depth: 'quest',
    notes: (g, s) => (s === 'tullio' ? `Tullio Vanzi, of the Murra guild, comes to Cullet every winter to find a runaway called Zanetta Moro. He's never found her in nineteen years, and nobody minds. This year the guild has sent somebody with him.`
      : s === 'clerk' ? `Tullio knows exactly where Zanetta is, and he's never said. The guild has sent a clerk, Ilaria Fosse, to find out why he's so bad at his job. He'd like to know what she's got written down.`
        : s === 'heap' ? `The guild will leave Cullet alone if it gets Zanetta, or a body, or the Moro star: a rod of glass with a star all the way through it. Ilaria thinks there may be one on the heap.` : s === 'choose' ? `I've got the star. I could give it to Ilaria, and the guild would have its secret. Tullio thinks Zanetta could be dead, if there were a grave. Or there's Ilaria herself, who wanted to be a glassblower.`
          : f(g, 'cuRunEnd') === 'grave' ? `Zanetta Moro has a very nice grave on the Strand, and a new sign over her shop. Tullio won't be coming back.` : f(g, 'cuRunEnd') === 'star' ? `I gave Ilaria the star. The guild's got what it wanted, and it's stopped looking.` : `Ilaria went into Zanetta's shop to arrest her, and she's still there. She's learning to make the star.`),
    objectives: (_g, s) => (s === 'tullio' ? [{ text: 'Talk to Tullio Vanzi, above the Steps', marker: 'cu_tullio' }] : s === 'clerk' ? [{ text: 'Find out what Ilaria Fosse knows', marker: 'cu_ilaria' }] : s === 'heap' ? [{ text: 'Look for the star on the heap of broken glass', marker: 'cuStarT' }] : s === 'choose' ? [{ text: 'Talk to Ilaria about the star', marker: 'cu_ilaria' }, { text: 'Or ask Tullio what he\'d do', marker: 'cu_tullio' }] : []),
    marks: (_g, s): Marks => (!s ? { cu_osk: '!' } : s === 'tullio' ? { cu_tullio: '?' } : s === 'clerk' ? { cu_ilaria: '?' } : s === 'choose' ? { cu_ilaria: '?', cu_tullio: '?' } : {}),
    walk: { cast: ['cu_osk', 'cu_tullio', 'cu_ilaria', 'cu_zanetta'] },
  },
  [TH]: {
    id: TH, name: 'A Thousand Bottles', region: 'burnt', depth: 'quest',
    notes: (g, s) => (s === 'wall' ? `Dirkje Blok's roof leaks, and she can't afford the tin. Her daughter Sanne says one of the bottles in their wall has something in it. Dirkje's hoping it's very old wine.`
      : s === 'osk' ? `It isn't wine. It's a bill of sale. Two hundred and six years ago, Ambry sold the whole Reach to the first glassblowers, for a thousand bottles. Osk speaks for Cullet, and he ought to see it.`
        : s === 'choose' ? `The thousand bottles were never sent. The first winter was cold, and they built their houses with them. Osk could try to pay the city now. Dirkje would sell the paper to the Bassa bank, and mend every roof in Cullet. Or I could put it back in the wall.`
          : f(g, 'cuThouEnd') === 'pay' ? `Cullet blew a thousand bottles in six days, and sent them to Ambry. The clerk at the Water Gate counted them and gave Osk a receipt.` : f(g, 'cuThouEnd') === 'bank' ? `The Bassa took the paper away, and sent tin for every roof in Cullet. Osk isn't speaking to Dirkje.` : `I put the paper back in the wall. It's been safe there for two hundred years.`),
    objectives: (_g, s) => (s === 'wall' ? [{ text: 'Look at the bottle in the Bloks\' wall, on the side facing the sea', marker: 'cuWallT' }] : s === 'osk' ? [{ text: 'Show Osk the paper', marker: 'cu_osk' }] : s === 'choose' ? [{ text: 'Tell Osk to pay the city', marker: 'cu_osk' }, { text: 'Or ask Dirkje about selling it to the bank', marker: 'cu_dirkje' }, { text: 'Or put it back in the wall', marker: 'cuBackT' }] : []),
    marks: (_g, s): Marks => (!s ? { cu_dirkje: '!' } : s === 'osk' ? { cu_osk: '?' } : s === 'choose' ? { cu_osk: '?', cu_dirkje: '?' } : {}),
    walk: { cast: ['cu_dirkje', 'cu_osk', 'cu_sanne'] },
  },
};

// ================================================================ The rest

const food = (id: string, name: string, value: number, heal: number, shape: 'bread' | 'cooked' | 'gel', a: string, desc: string, b?: string): ItemDef =>
  ({ id, name, kind: 'food', rarity: 'common', stack: true, value, icon: { shape, a, b }, heal, desc, stats: `Restores ${heal} health.` });
const items: ItemDef[] = [
  food('cu_clams', 'Furnace clams', 7, 22, 'cooked', '#8a7a6a', `You put them on the shovel, and you put the shovel in the furnace, and you count to nine.`, '#e0c8a0'),
  food('cu_pie', 'Gerda\'s pie', 9, 26, 'bread', '#b87a3a', `Clam. There's a potato in it somewhere. If you get the potato, you've won.`, '#7a4a22'),
  food('cu_bun', 'Currant bun', 4, 14, 'bread', '#a86a34', `With sugar on top. Don't eat it over anything important.`, '#2a1a14'),
];

export const CULLET_CONTENT: RegionContent = {
  id: 'cullet', items, quests,
  npcs: [
    who('cu_osk', 'Osk', 'Speaks for Cullet', LOOK.osk, OSK, [OSK.x + 1, OSK.z + 6], ['Mind your eyebrows.', 'It\'s hot because it\'s a fire.']),
    who('cu_annik', 'Annik Reuss', 'Master of the Lehr', LOOK.annik, ANNIK, [ANNIK.x + 5, ANNIK.z], ['Shut the door.', 'Slowly. Slowly.']),
    who('cu_wim', 'Wim Stok', 'Annik\'s apprentice', LOOK.wim, WIM, [WIM.x - 3, WIM.z], ['Mind the pipe.', 'That\'s hot. That\'s hot as well.']),
    who('cu_zanetta', 'Netta', 'Sells seconds', LOOK.zanetta, ZANETTA, [ZANETTA.x - 4, ZANETTA.z], ['That one whistles.', 'It\'s meant to lean. It is now.']),
    who('cu_tullio', 'Tullio Vanzi', 'Of the Murra guild', LOOK.tullio, TULLIO, [TULLIO.x - 1, TULLIO.z + 6], ['A very serious matter.', 'Lovely clams.']),
    who('cu_ilaria', 'Ilaria Fosse', 'Clerk to the Murra guild', LOOK.ilaria, ILARIA, [ILARIA.x - 4, ILARIA.z + 2], ['I\'ve noted that.', 'And how old are you?'], (g) => !(over(g, RU) && f(g, 'cuRunEnd') === 'teach')),
    who('cu_ilaria2', 'Ilaria Fosse', 'Zanetta\'s apprentice', { ...LOOK.ilaria, tunic: '#6a5a44', trim: '#a8906a', apron: true } as Appearance, inBottle('seconds', 3.2, -1.8), [ZANETTA.x, ZANETTA.z], ['Seven colours!', 'It\'s only a bit squashed.'], (g) => over(g, RU) && f(g, 'cuRunEnd') === 'teach'),
    who('cu_dirkje', 'Dirkje Blok', 'Weaver, under a leak', LOOK.dirkje, DIRKJE, [DIRKJE.x + 4, DIRKJE.z], ['THE BABY\'S ASLEEP!', 'Not there, that\'s the wet bit.']),
    who('cu_coen', 'Coen Blok', 'Thursday', LOOK.coen, COEN, [COEN.x - 4, COEN.z], ['Thursday.', 'I heard you.']),
    who('cu_sanne', 'Sanne Blok', 'Eight', LOOK.sanne, SANNE, [SANNE.x + 5, SANNE.z], ['That\'s a blue one!', 'Green, green, green.']),
    who('cu_gerda', 'Gerda Slater', 'Keeps the inn', LOOK.gerda, GERDA, [GERDA.x + 5, GERDA.z], ['There\'s clams.', 'That\'s another bit of wall.']),
  ],
  dialogue: { cu_osk: osk, cu_annik: annik, cu_wim: wim, cu_zanetta: zanetta, cu_tullio: tullio, cu_ilaria: ilaria, cu_ilaria2: ilaria, cu_dirkje: dirkje, cu_coen: coen, cu_sanne: sanne, cu_gerda: gerda },
  readables: pages,
  things: [
    { land: 'serra', id: 'cuVentT', ...VENT, label: 'Look at the vents', radius: 2, read: 'cuVent', look: 'none', when: (g) => at(g, EY) === 'vent' },
    { land: 'serra', id: 'cuLampT', ...LAMP, label: 'Hold a lamp behind the Eye', radius: 1.8, read: 'cuLamp', look: 'none', when: (g) => at(g, EY) === 'lamp' },
    { land: 'serra', id: 'cuStarT', ...STAR, label: 'Climb the heap', radius: 2.2, read: 'cuStar', look: 'none', when: (g) => at(g, RU) === 'heap' },
    { land: 'serra', id: 'cuGraveT', ...GRAVE, label: 'Read the stone', radius: 2, read: 'cuGrave', look: 'none', when: (g) => over(g, RU) && f(g, 'cuRunEnd') === 'grave' },
    { land: 'serra', id: 'cuWallT', ...WALL, label: 'Look through the bottles', radius: 2, read: 'cuWall', look: 'none', when: (g) => at(g, TH) === 'wall' },
    { land: 'serra', id: 'cuBackT', ...WALL, label: 'Put the paper back', radius: 2, read: 'cuBack', look: 'none', when: (g) => at(g, TH) === 'choose' },
  ],
  pieces: [{ id: 'cuGraveP', kind: 'cairn', x: GRAVE.x, z: GRAVE.z - 1.2, y: GRAVE.y, ry: 0, when: (g) => over(g, RU) && f(g, 'cuRunEnd') === 'grave' }],
  shops: {
    cu_gerda: { id: 'cu_gerda', name: 'Gerda\'s', owner: 'cu_gerda', stock: [{ item: 'cu_bun', price: 5 }, { item: 'cu_clams', price: 9 }, { item: 'cu_pie', price: 12 }], buyRate: () => 0.4, footer: () => 'There\'s clams.' } as ShopDef,
    cu_netta: { id: 'cu_netta', name: 'Seconds', owner: 'cu_zanetta', stock: [{ item: 'pn_goblet', price: 38 }, { item: 'pn_candles', price: 34 }, { item: 'pn_lamp', price: 66 }], buyRate: () => 0.4, footer: () => 'Everything\'s gone wrong somewhere.' } as ShopDef,
  },
};
