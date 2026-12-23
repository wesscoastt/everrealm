import type { DialogueTree, GameApi } from '../../game/api';
import type { Appearance } from '../../entities/humanoid';
import type { ItemDef } from '../items';
import type { NpcDef } from '../npcs';
import type { QuestDef } from '../quests';
import type { ShopDef } from '../shops';
import { at, type Marks } from './kit';
import type { Readable, RegionContent } from './types';
import { CHAPELS, HOMES, RAFT, ta } from '../../world/torAma';
import { STUMP } from '../../world/torAmaLand';

// TOR AMA, its people (the reef is world/torAma.ts). Morning's the east half and Evening's the west. Two stories:
//
//   taPearl, "The Size of a Fist". Pelagia came up out of the Hole nine years ago with the biggest pearl there's ever been. She'd two men
//     on her ropes, one from each side, and each side says it was their man who pulled her up. Nobody did. They'd let go, to look at
//     the pearl. She cut both ropes and climbed. Nobody's asked her.
//       ropes (both chapels) -> pelagia -> choose (`taPearlEnd` = 'tell' | 'drop' | 'sell') -> done
//   taGuard, "Long May It Last". One guard from each side's been out on the Raft with the pearl for nine years, playing cards. They got
//     married in the third. If there's ever peace they'll have to go home, to different sides. People have started to be reasonable.
//       goat -> choose (`taGuardEnd` = 'goat' | 'mothers' | 'boat') -> done

const PE = 'taPearl', GU = 'taGuard';
const f = (g: GameApi, k: string) => g.flag(k);
const over = (g: GameApi, q: string) => at(g, q) === 'done';
const peace = (g: GameApi) => over(g, PE);

const look = (o: Partial<Appearance>): Appearance => ({ skin: '#b07a50', hair: '#241c18', eyes: '#4a3a2a', trousers: '#e0d6c0', boots: '#8a6a44', trim: '#f4ecd8', ...o }) as Appearance;
const LOOK = {
  lefteris: look({ hairStyle: 1, facial: 2, tunic: '#d86a4a', build: 1.2, age: 0.55 }),
  stavros: look({ hairStyle: 1, facial: 2, tunic: '#3f6aa8', build: 1.2, age: 0.55 }),
  pelagia: look({ frame: 'f', skin: '#8e5e3c', hair: '#dcd6cc', hairStyle: 5, tunic: '#4a4a44', trim: '#b8ac90', lashes: true, build: 0.94, age: 0.74 }),
  zambeta: look({ frame: 'f', hairStyle: 6, tunic: '#e0876a', lashes: true, build: 1.08, age: 0.34 }),
  mikes: look({ hairStyle: 2, facial: 1, tunic: '#5a86bc', build: 1.12, age: 0.36 }),
  areti: look({ frame: 'f', hair: '#c8c0b4', hairStyle: 3, tunic: '#c8503a', apron: true, lashes: true, build: 1.2, age: 0.72 }),
  fotini: look({ frame: 'f', hair: '#d4ccc0', hairStyle: 3, tunic: '#2f5a9a', apron: true, lashes: true, build: 1.2, age: 0.72 }),
};
type P3 = { x: number; y: number; z: number };
const who = (id: string, name: string, title: string, lk: Appearance, p: P3, to: [number, number], barks: string[], when?: (g: GameApi) => boolean): NpcDef =>
  ({ land: 'serra', id, name, title, look: lk, schedule: [{ from: 0, to: 24, at: [p.x, p.z], face: to, anim: 'idle', y: p.y }], barks, ...(when ? { when } : {}) }) as NpcDef;
const HM = HOMES.find((h) => h.s > 0 && h.deg === 46)!, HE = HOMES.find((h) => h.s < 0 && h.deg === 46)!;
const LEFT = ta(3.4, 88.5), STAV = ta(-2.4, 88.5), PEL = ta(STUMP.u + 2.2, STUMP.v + 3, STUMP.y), ZAM = ta(3.4, 11.6, RAFT.y), MIK = ta(-2.4, 11.6, RAFT.y), ARE = ta(HM.u - Math.sign(HM.u) * 7.4, HM.v + 0.5), FOT = ta(HE.u - Math.sign(HE.u) * 7.4, HE.v + 0.5);
const [CM, CE] = CHAPELS, ROPE_M = ta(CM.u + 0.4, CM.v + 0.5), ROPE_E = ta(CE.u + 0.6, CE.v + 0.5), PEARL = ta(0.5, 14, RAFT.y + 1), GOAT = ta(12.5, 78.5);
const boatGone = (g: GameApi) => over(g, GU) && f(g, 'taGuardEnd') === 'boat';
const pages: Record<string, Readable> = {};

// ================================================================ The Size of a Fist

const side = (morning: boolean): DialogueTree => {
  const me = morning ? 'Lefteris' : 'Stavros', us = morning ? 'Morning' : 'Evening', them = morning ? 'Evening' : 'Morning', him = morning ? 'Stavros' : 'Lefteris', man = morning ? 'Manolis' : 'Pantelis', id = morning ? 'M' : 'E';
  return {
    start: (g) => { const s = at(g, PE); return !s ? 'hi' : s === 'done' ? 'z1' : 'w1'; },
    nodes: {
      hi: { text: `Welcome to Tor Ama, the REAL Tor Ama! That's this half. Keep to this side of the line. Don't look at him, he'll only talk to you.`, options: [
        { text: `What's the line for?`, next: 'a1' },
        { text: `I'll walk down the middle, thanks.`, next: 'm1' },
      ] },
      m1: { text: `You can't walk down the MIDDLE! Nobody walks down the middle! What would that even mean?` },
      a1: { text: `I'm ${me}. This is ${us}, and that's ${them}. It's been nine years. It's about the pearl. Pelagia went down the Hole on two ropes, one of ours and one of theirs. She came up with a pearl as big as my fist. And who pulled her up? We did! Our ${man}! With his bare hands! So it's ours.`, next: 'a2' },
      a2: { speaker: 'narrator', text: `"LIAR!" shouts ${him}, from four feet away. "It was ours!" "I'm not speaking to you!" says ${me}. "GOOD!" says ${him}.`, options: [
        { text: `What does Pelagia say?`, next: 'a3' },
      ] },
      a3: { speaker: 'narrator', text: `There's a silence. They both look at each other, which they're not supposed to do.`, next: 'a4' },
      a4: { text: `Well, nobody's ASKED her. She's gone a bit odd. She lives on a rock. And why would we ask? We've got the rope. It's in our chapel. You go and see it, and then you go and look at that rag they've got in theirs, and you tell me which one pulled up a woman and a pearl.`, effect: (g) => { g.setStage(PE, 'ropes'); g.setFlag('taAsked', id); } },
      w1: { text: `Have you seen our rope? It's a beautiful rope. Have you seen THEIRS?` },
      z1: { text: (g) => (f(g, 'taPearlEnd') === 'tell' ? `We've scrubbed the line off. Most of it. ${him} did his half, and I did mine, and there's a bit in the middle that we both thought was the other one's.` : f(g, 'taPearlEnd') === 'drop' ? `I had ${him} on my rope this morning! I'm looking down, and I'm thinking, "I could let go." And he's looking up, and he's thinking the same. So I didn't. I've not held on to anything so hard in my life.` : `Do you know what my half came to? A roof, and a cow. I've been shouting at that man for nine years, and it was over a cow.`) },
    },
  };
};
const pelagia: DialogueTree = {
  start: (g) => { const s = at(g, PE); return s === 'pelagia' ? 'a1' : s === 'choose' ? 'c1' : s === 'done' ? 'z1' : 'hi'; },
  nodes: {
    hi: { text: `You've come up all those steps to look at a rock. Well, here it is.` },
    a1: { text: `You've been in both the chapels. I saw you go from the one to the other. Nobody does that. What did you see?`, options: [
      { text: `Both ropes were cut. From underneath, with a little knife.`, next: 'a2' },
    ] },
    a2: { text: `This knife. I open oysters with it.`, next: 'a3' },
    a3: { text: `It's thirty fathoms, the Hole. You go down on a stone, and you've one breath. You pull twice on the rope and they bring you up. It was right at the bottom, sitting there like an egg. I pulled twice on Manolis, and I pulled twice on Pantelis. And the ropes came down on my head.`, options: [
      { text: `They'd let go?`, next: 'a4' },
    ] },
    a4: { text: `I'd put it in the bag, you see. On the bag line. That went up first. And they saw it, and they both reached for it.`, next: 'a5' },
    a5: { text: `Forty fathoms of wet rope, all round my legs. So I cut it, and I climbed. I came up under the boat. I could hear them. They were already arguing about whose it was. I held on to the back of the boat for a while. I waited for one of them to say, "Where's Pelagia?"`, next: 'a6' },
    a6: { speaker: 'narrator', text: `She shuts the knife. You can hear them from here, if the wind's right. LIAR. GOOD.`, next: 'a7' },
    a7: { text: `Then I swam over here. And I thought, "Somebody will come and ask me." You're the first.`, effect: (g) => g.setStage(PE, 'choose'), next: 'c1' },
    c1: { text: `So. You've asked. What happens now?`, options: [
      { text: `You tell them. All of them, from the middle of the line. I'll stand there with you.`, next: 't1', moral: { id: 'taPearl:tell', a: 2, tr: { honesty: 3, courage: 2 }, npc: { ta_pelagia: 20 } } },
      { text: `Put it back where you found it.`, next: 'd1', moral: { id: 'taPearl:drop', a: 0, tr: { courage: 2 }, npc: { ta_pelagia: 15 } } },
      { text: `Sell it to Ambry, and split the money down the middle. They'd stop. They'd have nothing to shout about.`, next: 's1', moral: { id: 'taPearl:sell', a: -1, tr: { compassion: -1 }, npc: { ta_lefteris: 10, ta_stavros: 10, ta_pelagia: -10 } } },
      { text: `I don't know yet.` },
    ] },
    t1: { text: `I've not been over there in nine years. I haven't got a skirt.`, next: 't2' },
    t2: { speaker: 'narrator', text: `She goes as she is. She walks down the planks with her bare feet on the white line. By the time she's got to the quay there are people on both sides of it, and nobody's shouting. She holds the two ends of rope up, one in each hand. "I pulled twice," she says. That's the whole of the speech.`, next: 't3' },
    t3: { speaker: 'narrator', text: `Nothing happens for a long time. Then an old man comes out of the crowd on the pink side, and another one out of the crowd on the blue side. Neither of them can look at her. Manolis has got a bucket with him. He gets down on his knees, and starts on the line with a scrubbing brush. After a bit Pantelis gets down too. They do it all night. The pearl's still out there on the Raft. Nobody's been to look at it since.`, effect: (g) => { g.setFlag('taPearlEnd', 'tell'); g.addMarks(60); g.setStage(PE, 'done'); } },
    d1: { speaker: 'narrator', text: `She laughs. It's rusty, and it goes on for some time. "They'd have to go down and GET it," she says.`, next: 'd2' },
    d2: { speaker: 'narrator', text: `You do it at noon, so that everybody sees. She takes it out of its cage, and she walks to the edge of the Raft, and she drops it in the Hole. It goes down very slowly. It's white, and then green, and then it isn't there. Two hundred people breathe in.`, next: 'd3' },
    d3: { text: `Thirty fathoms! And you can't do it on one rope. It's got to be two. One each side, and they've both got to hold on.`, next: 'd4' },
    d4: { speaker: 'narrator', text: `There are boats out over the Hole by one o'clock, and there's a pink man and a blue man in every one. Nobody's found it. She says that she's got a fair idea where it went. She isn't going to tell them for a year or two.`, effect: (g) => { g.setFlag('taPearlEnd', 'drop'); g.addMarks(45); g.setStage(PE, 'done'); } },
    s1: { text: `Down the middle. Aye. I suppose that's what it's worth.`, next: 's2' },
    s2: { speaker: 'narrator', text: `It fetches eleven thousand. A man comes from Ambry with a pair of scales, and everybody on Tor Ama gets the same, to the penny. It takes one afternoon. The shouting stops. They go home and mend their roofs.`, next: 's3' },
    s3: { speaker: 'narrator', text: `Somebody leaves Pelagia's share at the bottom of her steps, in a sock, with a stone on it. There isn't a note. She waits till it's dark, and then she puts it in the pass for the tide to have.`, effect: (g) => { g.setFlag('taPearlEnd', 'sell'); g.addMarks(100); g.setStage(PE, 'done'); } },
    z1: { text: (g) => (f(g, 'taPearlEnd') === 'tell' ? `Manolis came up. All those steps, with his knees. He said, "I've thought about it every day." I said, "So have I." He's coming again on Friday. He's bringing a fish.` : f(g, 'taPearlEnd') === 'drop' ? `Did you see them? "Have you got her?" "I've got her!" "Have you REALLY got her?" I could sit here and listen to that all day.` : `They wave to me now. They never used to do that. I think they've decided it's finished.`) },
  },
};
const ropePage = (morning: boolean): Readable => ({
  title: morning ? 'Morning\'s rope' : 'Evening\'s rope',
  body: () => (morning ? `It's coiled on a cushion on the altar, with flowers round it. There's a card. "THE ROPE THAT PULLED UP PELAGIA. Held by Manolis of Morning."

It's forty fathoms of good rope, and it's hardly been used. There's no wear on it. If it had pulled a woman up over the side of a boat, it'd have a burn on it a yard long.

There's a loop at the end for a wrist. Just above that it's been cut through, clean, with something small and sharp. The cut slopes upward.

Whoever did it was underneath.` : `It's coiled on a cushion on the altar, with flowers round it. It's the same cushion, in blue. "THE ROPE THAT PULLED UP PELAGIA. Held by Pantelis of Evening."

It's forty fathoms of good rope, with no burn on it anywhere.

You turn over the end. It's been cut. It was a little knife, held upside down, by somebody underneath.

There's a kink in it that won't come out, as though it had been wound round something, and kicked at.`),
  effect: (g) => { g.setFlag(morning ? 'taRopeM' : 'taRopeE', 1); if (at(g, PE) === 'ropes' && f(g, morning ? 'taRopeE' : 'taRopeM')) g.setStage(PE, 'pelagia'); },
});
pages.taRopeMP = ropePage(true); pages.taRopeEP = ropePage(false);

// ================================================================ Long May It Last

const zambeta: DialogueTree = {
  start: (g) => { const s = at(g, GU); return !s ? 'hi' : s === 'choose' ? 'c1' : s === 'done' ? 'z1' : 'w1'; },
  nodes: {
    hi: { text: (g) => (peace(g) ? `Halt! Oh, what's the point? I'm Zambeta, I'm the guard. I don't know what I'm guarding. Have you heard them over there? It's very quiet.` : `Halt! Stay on your own side of the raft! Oh, you haven't got a side. Sit anywhere. I'm Zambeta. I'm the guard. That's the enemy.`), options: [
      { text: `The enemy's making you a sandwich.`, next: 'a1' },
      { text: `I'll stand here.` },
    ] },
    a1: { text: `He does that. It's to put me off. Keep your voice down. We've been out here nine years, me from Morning and Mikes from Evening, watching each other so nobody takes the pearl. The first year we didn't speak. The second year we'd only the one pack of cards.`, next: 'a2' },
    a2: { text: `The third year a captain came through who could do weddings.`, options: [
      { text: `You're MARRIED?`, next: 'a3' },
    ] },
    a3: { text: `Shh! Six years! And nobody from Morning can marry anybody from Evening. It's the first thing they wrote down. If there's no pearl to guard, then I go home to my mother, and he goes home to his. We'd have a line between us. I couldn't even borrow an egg.`, next: 'a4' },
    a4: { text: (g) => (peace(g) ? `And now they've gone and got peaceful! It's peace about the PEARL. Nobody's said a word about weddings. They'll be out to fetch us any day. We need them cross again. Just a bit. Just for thirty years.` : `And they've started to be REASONABLE. My uncle said "good morning" to a blue man on Tuesday. If this goes on, there'll be peace by Christmas. We need them cross again. Just a bit. Just for thirty years.`), next: 'a5' },
    a5: { text: `There's a goat. He's called President. He belongs to Morning, he's by the quay. If somebody were to take him over the line to the other side, there'd be shouting till spring. Would you go and look at him? You don't have to decide yet.`, effect: (g) => g.setStage(GU, 'goat') },
    w1: { text: `He's on the quay, on the pink side. He's got a hat. Don't let him get your sleeve.` },
    c1: { text: `Well? Will he go?`, options: [
      { text: `He's been stolen thirty-one times, Zambeta. He knows the way. I'll take him over tonight.`, next: 'g1', moral: { id: 'taGuard:goat', a: -1, tr: { honesty: -3, compassion: 1 }, npc: { ta_zambeta: 15, ta_mikes: 15 } } },
      { text: `I think you should tell your mothers.`, next: 'm1', moral: { id: 'taGuard:mothers', a: 1, tr: { honesty: 3, courage: 1 }, npc: { ta_zambeta: 5, ta_areti: 15, ta_fotini: 15 } } },
      { text: `The packet's free. She sails tonight. Who's going to stop you?`, next: 'b1', moral: { id: 'taGuard:boat', a: 0, tr: { courage: 2 }, npc: { ta_zambeta: 10, ta_mikes: 10 } } },
      { text: `I'm still thinking.` },
    ] },
    g1: { speaker: 'narrator', text: `You don't take the goat. The goat takes you. He gets up when he sees you, and puts his hat straight on a post, and walks across the line and all the way round to the blue chapel, and goes to sleep in it. By breakfast there's a crowd on the quay. By lunch somebody's thrown a fish.`, next: 'g2' },
    g2: { speaker: 'narrator', text: `Out on the Raft they've been told to be extra careful. The guard's been doubled, in fact, and it's to be Zambeta and Mikes, day AND night. She deals. You can hear the shouting, a long way off, like the sea.`, effect: (g) => { g.setFlag('taGuardEnd', 'goat'); g.addMarks(50); g.setStage(GU, 'done'); } },
    m1: { text: `Our MOTHERS? Have you met our mothers?`, next: 'm2' },
    m2: { speaker: 'narrator', text: `You fetch them yourself, one from each side, and row them out in the same boat. They sit with their backs to each other. Areti gets up on the Raft, and looks at the two stools, and the one blanket, and the two cups. Fotini looks too. "SIX years," says Areti. "And she never told me," says Fotini. "HE never told ME!" They turn round. They're looking at each other. It's the first time since the pearl.`, next: 'm3' },
    m3: { speaker: 'narrator', text: `You'd thought that they'd be angry with their children. They are. They're so angry that they've got to sit down together and talk about it. It turns out they were at school together. It turns out they were best friends. The law about weddings lasts till Thursday, when the two of them go and see the people who wrote it.`, effect: (g) => { g.setFlag('taGuardEnd', 'mothers'); g.addMarks(55); g.setStage(GU, 'done'); } },
    b1: { text: `Just go? And leave it?`, options: [ { text: `Leave it. It's a pearl. It isn't going anywhere.`, next: 'b2' } ] },
    b2: { speaker: 'narrator', text: `They look at each other over the cards. Mikes puts his hand down. It was a good one, too. He gets a bag out from under the table, and it's already packed. So's hers. They'd each had one ready for years, and they'd each been too shy to say so.`, next: 'b3' },
    b3: { speaker: 'narrator', text: `The Sandpiper's mate marries them again, for luck, somewhere off Salt Holm. There's nobody on the Raft now. It's nine days before anybody on either side notices.`, effect: (g) => { g.setFlag('taGuardEnd', 'boat'); g.addMarks(50); g.setStage(GU, 'done'); } },
    z1: { text: (g) => (f(g, 'taGuardEnd') === 'goat' ? `Listen to that! Lovely, isn't it? They called my uncle a haddock. We've put up a shelf.` : `We've got a house. It's right on the line. It's pink one side and blue the other, and the mothers come on alternate days. I miss the Raft. It was so QUIET.`) },
  },
};
const mikes: DialogueTree = { start: (g) => (over(g, GU) ? 'z' : at(g, GU) ? 'b' : 'a'), nodes: {
  a: { text: `Halt. I'm Mikes. I'm guarding this from her. Do you want a sandwich?`, options: [
    { text: `What sort?`, next: 'c' },
    { text: `No, thanks.` },
  ] },
  c: { text: `Fish. It's always fish. She likes the crusts off. I mean, I expect that she does. I wouldn't know.` },
  b: { text: `She's told you. I can tell, you're smiling. Isn't she great? She cheats at cards. I've known for eight years.` },
  z: { text: (g) => (f(g, 'taGuardEnd') === 'goat' ? `Thirty more years. That's all I ask. I'm winning, too.` : `My mother-in-law's teaching my mother to swear in pink.`) },
} };
pages.taGoatP = {
  title: 'President',
  body: () => `He's a very old goat, in a straw hat, on the pink side of the line. He looks at you as if you've come about a job.

There's a collar on him with a good deal of writing on it. It's been added to.

"PROPERTY OF MORNING."

"Property of EVENING now!"

"RETURNED TO MORNING, with a bite out of him."

"It was a very small bite."

It goes all the way round, and there's a second collar. You count thirty-one goes. The last one's three years old.

Underneath, on a new bit of leather, somebody's put: "Dear Evening. He keeps on looking at the road. We think he misses it. Would you like to steal him on Sunday?"

There's no answer yet. But somebody's drawn a small blue heart.

There isn't a rope on him. There never was.`,
  effect: (g) => { if (at(g, GU) === 'goat') g.setStage(GU, 'choose'); },
};

// ================================================================ The rest

const mother = (morning: boolean): DialogueTree => ({ start: (g) => (over(g, GU) && f(g, 'taGuardEnd') === 'mothers' ? 'z' : 'a'), nodes: {
  a: { text: morning ? `I'm Areti. You're thin. Are you from the other side? No, they're thinner. Sit down.` : `I'm Fotini. You're thin. Have they been feeding you, over there? I can tell. They have no idea about salt.`, options: [
    { text: `What have you got to eat?`, effect: (g) => g.openShop(morning ? 'ta_areti' : 'ta_fotini') },
    { text: `Have you got family here?`, next: 'b' },
    { text: `I've eaten.` },
  ] },
  b: { text: morning ? `My Zambeta. She guards the pearl. Nine years on a raft with one of THEM. She never complains. She's a saint. I send her a pie on Fridays, and do you know, she always asks for two forks.` : `My Mikes. He's out on the Raft with a girl from over there. He says that she's a monster. He's put on two stone. I don't understand it.` },
  z: { text: morning ? `Fotini puts too much lemon in. I've told her. I went round there and I TOLD her. She said, "You've always said that." And I have, you know. Since we were six.` : `Areti came round to tell me about the lemon. She stayed till midnight! I put more in, next time. She'd be so disappointed if I didn't.` },
} });
const food = (id: string, name: string, value: number, heal: number, shape: 'bread' | 'cooked' | 'gel', a: string, desc: string, b?: string): ItemDef =>
  ({ id, name, kind: 'food', rarity: 'common', stack: true, value, icon: { shape, a, b }, heal, desc, stats: `Restores ${heal} health.` });
const items: ItemDef[] = [
  food('ta_pie', 'Areti\'s octopus pie', 10, 28, 'cooked', '#c8703a', `No lemon. She'll want to know what you thought of it without the lemon.`, '#e8c08a'),
  food('ta_pie2', 'Fotini\'s octopus pie', 10, 28, 'cooked', '#c89a3a', `It's exactly the same pie, with lemon. Don't say so.`, '#f0e08a'),
  food('ta_oyster', 'Oysters on ice', 7, 20, 'gel', '#c8d0d0', `You always look for a pearl. Everybody does. There's never a pearl.`, '#8a9a9a'),
];

export const TOR_AMA_CONTENT: RegionContent = {
  id: 'torama', items,
  quests: {
    [PE]: {
      id: PE, name: 'The Size of a Fist', region: 'hill', depth: 'quest',
      notes: (g, s) => (s === 'ropes' ? `Tor Ama's been split down the middle for nine years, over a pearl as big as a fist. Pelagia dived for it with a rope from each side, and each side swears that theirs was the one that pulled her up. Each has its rope on show in its own chapel, one on the east of the ring and one on the west.`
        : s === 'pelagia' ? `Neither rope pulled anybody up. They were both cut, from underneath, with a small knife. Nobody's ever asked Pelagia about it. She lives on a rock in the lagoon, and there are planks to it from the Raft.`
          : s === 'choose' ? `When the pearl came up, both the men on Pelagia's ropes let go to reach for it. She cut herself free and climbed. She's been waiting nine years for somebody to ask. She could tell everyone. She could put the pearl back in the Hole. Or it could be sold, and the money split.`
            : f(g, 'taPearlEnd') === 'tell' ? `Pelagia told both sides of Tor Ama that she'd pulled twice. The two old men have scrubbed out the line.` : f(g, 'taPearlEnd') === 'drop' ? `Pelagia dropped the pearl back in the Hole. It takes two ropes to go after it, one from each side.` : `The pearl was sold, and everyone on Tor Ama got the same. Nobody spoke to Pelagia about it.`),
      objectives: (g, s) => (s === 'ropes' ? [{ text: 'Look at Morning\'s rope, in the pink chapel', marker: 'taRopeMT', done: !!f(g, 'taRopeM') }, { text: 'Look at Evening\'s rope, in the blue chapel', marker: 'taRopeET', done: !!f(g, 'taRopeE') }] : s === 'pelagia' || s === 'choose' ? [{ text: 'Talk to Pelagia, on her rock in the lagoon', marker: 'ta_pelagia' }] : []),
      marks: (_g, s): Marks => (!s ? { ta_lefteris: '!', ta_stavros: '!' } : s === 'pelagia' || s === 'choose' ? { ta_pelagia: '?' } : {}),
      walk: { cast: ['ta_lefteris', 'ta_pelagia'] },
    },
    [GU]: {
      id: GU, name: 'Long May It Last', region: 'hill', depth: 'quest',
      notes: (g, s) => (s === 'goat' ? `Zambeta and Mikes guard the pearl from each other, one from each side of Tor Ama. They've been married for six years, and nobody knows. If there's peace, they'll be sent home to different sides. Zambeta wants the quarrel to go on, and there's a goat she'd like me to look at. He's on the pink side of the quay.`
        : s === 'choose' ? `The goat's called President, and he's been stolen thirty-one times. He's looking forward to the next one. I could take him over the line, and start the shouting again. I could get Zambeta to tell the two mothers. Or she and Mikes could simply get on the boat.`
          : f(g, 'taGuardEnd') === 'goat' ? `President's been stolen for the thirty-second time, and there's shouting on the quay. Zambeta and Mikes have been told to guard the pearl day and night.` : f(g, 'taGuardEnd') === 'mothers' ? `Areti and Fotini found out that their children were married, and that they'd missed each other. You can marry across the line now.` : `Zambeta and Mikes left on the Sandpiper. It was nine days before anybody noticed.`),
      objectives: (_g, s) => (s === 'goat' ? [{ text: 'Look at the goat, on the quay', marker: 'taGoatT' }] : s === 'choose' ? [{ text: 'Talk to Zambeta, on the Raft', marker: 'ta_zambeta' }] : []),
      marks: (_g, s): Marks => (!s ? { ta_zambeta: '!' } : s === 'choose' ? { ta_zambeta: '?' } : {}),
      walk: { cast: ['ta_zambeta'] },
    },
  } as Record<string, QuestDef>,
  npcs: [
    who('ta_lefteris', 'Lefteris', 'Of Morning', LOOK.lefteris, LEFT, [LEFT.x - 0.6, LEFT.z + 6], ['Keep to this side of the line!', 'I\'m not speaking to him.']),
    who('ta_stavros', 'Stavros', 'Of Evening', LOOK.stavros, STAV, [STAV.x + 0.6, STAV.z + 6], ['Keep to THIS side of the line!', 'I\'m not speaking to him either.']),
    who('ta_pelagia', 'Pelagia', 'Diver', LOOK.pelagia, PEL, [PEL.x + 5, PEL.z + 4], ['Here it is. A rock.', 'You\'ll hear them if the wind\'s right.']),
    who('ta_zambeta', 'Zambeta', 'Guard, from Morning', LOOK.zambeta, ZAM, [ZAM.x - 4, ZAM.z - 1], ['Halt!', 'I saw that card.'], (g) => !boatGone(g)),
    who('ta_mikes', 'Mikes', 'Guard, from Evening', LOOK.mikes, MIK, [MIK.x + 4, MIK.z - 1], ['Halt.', 'Do you want a sandwich?'], (g) => !boatGone(g)),
    who('ta_areti', 'Areti', 'Of Morning', LOOK.areti, ARE, [ARE.x - 5, ARE.z - 3], ['You\'re thin.', 'No lemon!']),
    who('ta_fotini', 'Fotini', 'Of Evening', LOOK.fotini, FOT, [FOT.x + 5, FOT.z - 3], ['You\'re thin.', 'It wants lemon.']),
  ],
  dialogue: { ta_lefteris: side(true), ta_stavros: side(false), ta_pelagia: pelagia, ta_zambeta: zambeta, ta_mikes: mikes, ta_areti: mother(true), ta_fotini: mother(false) },
  readables: pages,
  things: [
    { land: 'serra', id: 'taRopeMT', ...ROPE_M, label: 'Look at Morning\'s rope', radius: 2.6, read: 'taRopeMP', look: 'none', when: (g) => at(g, PE) === 'ropes' && !f(g, 'taRopeM') },
    { land: 'serra', id: 'taRopeET', ...ROPE_E, label: 'Look at Evening\'s rope', radius: 2.6, read: 'taRopeEP', look: 'none', when: (g) => at(g, PE) === 'ropes' && !f(g, 'taRopeE') },
    { land: 'serra', id: 'taGoatT', ...GOAT, label: 'Look at the goat', radius: 2.4, read: 'taGoatP', look: 'none', when: (g) => at(g, GU) === 'goat' },
  ],
  pieces: [
    { id: 'taFistPearl', kind: 'fistpearl', x: PEARL.x, z: PEARL.z, y: PEARL.y, ry: 0, when: (g) => !over(g, PE) || f(g, 'taPearlEnd') === 'tell' },
    { id: 'taPresident', kind: 'president', x: GOAT.x + 1.4, z: GOAT.z, y: GOAT.y, ry: -Math.PI / 2, when: (g) => !(over(g, GU) && f(g, 'taGuardEnd') === 'goat') },
    { id: 'taPresident2', kind: 'president', x: CE.u + 3620 + 9, z: CE.v + 10110 + 0.5, y: GOAT.y, ry: Math.PI / 2, when: (g) => over(g, GU) && f(g, 'taGuardEnd') === 'goat' },
  ],
  shops: {
    ta_areti: { id: 'ta_areti', name: 'Areti\'s kitchen', owner: 'ta_areti', stock: [{ item: 'ta_pie', price: 13 }, { item: 'ta_oyster', price: 9 }], buyRate: () => 0.4, footer: () => 'No lemon.' } as ShopDef,
    ta_fotini: { id: 'ta_fotini', name: 'Fotini\'s kitchen', owner: 'ta_fotini', stock: [{ item: 'ta_pie2', price: 13 }, { item: 'ta_oyster', price: 9 }], buyRate: () => 0.4, footer: () => 'With lemon.' } as ShopDef,
  },
};
