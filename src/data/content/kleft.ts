import type { DialogueTree, GameApi } from '../../game/api';
import type { Appearance } from '../../entities/humanoid';
import type { ItemDef } from '../items';
import type { NpcDef } from '../npcs';
import type { QuestDef } from '../quests';
import type { ShopDef } from '../shops';
import { at, type Marks } from './kit';
import type { Readable, RegionContent } from './types';
import { BETWEEN, BROW, FIG, FOLD, GOATWAY, HIDE, inRoom, LEDGE, outside, TOP } from '../../world/kleft';

// KLEFT, its people (the town is world/kleft.ts). They're Shelvers, citizens of Ostra like everyone on the Shelves, and they
// put their names in Ostra's urn with everybody else's. If you want a room here you cut it yourself. Three stories:
//
//   klWall, "The Party Wall". The Varos and the Hadris have both been digging in secret, each toward the other, for room.
//     Last night they broke through, into a room that was already there: a bed, two cups, a coat. Yanna Varo and Petro
//     Hadri cut it sixty years ago, with spoons, at nineteen. One night he left without a word. He'd sent word. Lukas, his
//     brother, was fourteen, and didn't pass it on, because he didn't want him to go.
//       room -> yanna -> lukas -> tell (`klWallEnd` = 'truth' | 'lukas' | 'tile') -> done
//   klCheese, "Gavro's Cheese". Everyone born in Kleft has a cheese laid down that day, and it's cut at their funeral. So
//     nobody's ever tasted their own. Gavro is ninety-seven, and he'd like to. The custom's cut in the cave wall, and it says
//     "when the Hall has spoken over them". It doesn't say dead. (It's horrible. They're all horrible. Nobody's ever liked
//     to say so, at a funeral.)
//       gavro -> stessa -> rule -> plan -> speak | steal (`klCheeseEnd` = 'funeral' | 'steal' | 'no') -> done
//   klSheep, "One Too Many". Every ninth day there's a sheep too many on the Loaf. She's a post. Kostan Dree was drawn by
//     lot to be Speaker of Ostra nineteen years ago, and he'd never spoken to more than four people at once, so he died. His
//     wife's been sending him socks ever since, and drawing his pension. Now there's a clerk come, with a medal.
//       bell -> follow -> kostan -> melika -> theo (`klSheepEnd` = 'speech' | 'cairn' | 'theo') -> done

const WL = 'klWall', CH = 'klCheese', SH = 'klSheep';
const f = (g: GameApi, k: string) => g.flag(k);

const shelver = (o: Partial<Appearance>): Appearance => ({ skin: '#c89a74', hair: '#2e2620', eyes: '#5a4632', trousers: '#5a5040', boots: '#3a2c20', trim: '#4a7a9a', ...o }) as Appearance;
const LOOK = {
  yanna: shelver({ frame: 'f', skin: '#c49878', hair: '#e4e0d6', hairStyle: 6, tunic: '#3a4a5a', trim: '#c8d8e0', cape: '#2e3a46', lashes: true, build: 0.85, age: 0.9 }),
  timo: shelver({ hair: '#3a2a1e', hairStyle: 2, tunic: '#e0d8c4', trim: '#4a7a9a', build: 1.05, age: 0.2 }),
  lukas: shelver({ skin: '#bc8e6c', hair: '#c8c2b4', hairStyle: 1, facial: 2, tunic: '#6a5a3a', trim: '#8a9a5a', build: 1.1, age: 0.85 }),
  anka: shelver({ frame: 'f', skin: '#d0a07c', hair: '#5a3420', hairStyle: 5, tunic: '#8a5a3a', trim: '#e0c890', apron: true, lashes: true, build: 1.15, age: 0.3 }),
  gavro: shelver({ skin: '#c8a48a', hair: '#f0ece2', hairStyle: 0, facial: 3, eyes: '#7a8a94', tunic: '#7a2a2a', trim: '#d8b04a', build: 0.8, age: 1 }),
  nika: shelver({ frame: 'f', skin: '#cc9c78', hair: '#2e2018', hairStyle: 4, tunic: '#c86a3a', trim: '#f0d890', lashes: true, build: 0.7, age: 0.02 }),
  stessa: shelver({ frame: 'f', skin: '#c49474', hair: '#4a4640', hairStyle: 3, tunic: '#d8d0ba', trim: '#7a6a4a', apron: true, lashes: true, build: 1.2, age: 0.55 }),
  roza: shelver({ frame: 'f', skin: '#b8845e', hair: '#1e1814', hairStyle: 5, tunic: '#6a7a4a', trim: '#d8c890', cape: '#8a7a5e', lashes: true, build: 0.9, age: 0.08 }),
  kostan: shelver({ skin: '#c89c7c', hair: '#8a8276', hairStyle: 3, facial: 3, tunic: '#5a6a7a', trim: '#c8a060', build: 0.95, age: 0.65 }),
  melika: shelver({ frame: 'f', skin: '#c89472', hair: '#6a5a4e', hairStyle: 1, tunic: '#3a5a7a', trim: '#e8d8a8', apron: true, lashes: true, build: 1.05, age: 0.6 }),
  theo: shelver({ skin: '#d4a888', hair: '#4a3222', hairStyle: 0, tunic: '#e8e4da', trim: '#2f5a7a', cape: '#2f5a7a', build: 0.9, age: 0.18 }),
  ruben: shelver({ hair: '#5a4030', hairStyle: 1, facial: 1, tunic: '#a8603a', trim: '#e0c8a0', apron: true, build: 1.1, age: 0.45 }),
  ilsa: shelver({ frame: 'f', skin: '#b88a68', hair: '#8a6a4a', hairStyle: 2, tunic: '#8a8474', trim: '#d8d0ba', build: 1.2, age: 0.4 }),
};

type P3 = { x: number; y: number; z: number };
const who = (id: string, name: string, title: string, look: Appearance, p: P3, to: [number, number], barks: string[], when?: (g: GameApi) => boolean, anim: 'idle' | 'talk' = 'idle'): NpcDef =>
  ({ land: 'serra', id, name, title, look, schedule: [{ from: 0, to: 24, at: [p.x, p.z], face: to, anim, y: p.y }], barks, ...(when ? { when } : {}) }) as NpcDef;
const YANNA = inRoom('varo', 5, 6610), TIMO = outside('varo', 1.4), LUKAS = inRoom('hadri', 5, 6622), ANKA = outside('hadri', 1.4), GAVRO = inRoom('gavro', 3, 6629), NIKA = outside('gavro', -1.6);
const STESSA = inRoom('cheese', 8, 6589), RULE = inRoom('cheese', 13, 6590), WHEEL = inRoom('cheese', 9, 6590), LAID = inRoom('hall', 8, 6601), RUBEN = outside('potter', 1.2), ILSA = outside('mason', -1.2);
const ROZA = { x: 2194.5, y: TOP, z: 6613.5 }, KOSTAN = { x: 2180.5, y: LEDGE, z: 6593.4 }, MELIKA = { x: 2285.6, y: BROW, z: 6613.4 }, THEO = { x: FIG.x - 1.1, y: BROW, z: FIG.z - 0.9 };
const pages: Record<string, Readable> = {};
const over = (g: GameApi, q: string) => at(g, q) === 'done';

// ================================================================ The Party Wall

const timo: DialogueTree = {
  start: (g) => { const s = at(g, WL); return !s ? 'hi' : s === 'done' ? 'z1' : 'w1'; },
  nodes: {
    hi: { text: `If anybody asks, that noise last night was mice.`, options: [
      { text: `What noise?`, next: 'h1' },
      { text: `Mice. Right.` },
    ] },
    h1: { text: `I'm getting married in the spring. We need a room. So I've been cutting one, off the back of ours, at night, with a wet cloth over the pick. Toward the Hadris. You're not meant to go toward the Hadris.`, next: 'h2' },
    h2: { text: `Well, last night I came through. And there's Anka Hadri with a pick in her hand and a wet cloth on it, coming the other way. We both screamed.`, next: 'h3' },
    h3: { text: `And then we held the lamps up. We hadn't come through into each other. There's a room in between. It's got a bed in it. It's made.`, options: [
      { text: `Whose is it?`, next: 'h4' },
      { text: `I'll leave you to your mice.` },
    ] },
    h4: { text: `Nobody's. There isn't a room there. My grandmother's told us all our lives, don't cut that way, it's bad rock. It isn't bad rock. It's lovely rock. Will you look? You're not a Varo or a Hadri. If either of us touches anything, the other lot'll say we stole it.`, effect: (g) => g.setStage(WL, 'room') },
    w1: { text: (g) => (at(g, WL) === 'room' ? `Through our back wall, on the left. Mind your head. I wasn't expecting visitors.` : at(g, WL) === 'yanna' ? `Gran's inside. She's gone very quiet. She was shouting at me before, and I liked that better.` : `Lukas Hadri was round here at first light, asking if she'd seen it. Just that. "Has she seen it?"`) },
    z1: { text: (g) => (f(g, 'klWallEnd') === 'truth' ? `She's moved in there. She's got a chair, and the lamp, and she's shut the Hadris' side with a blanket. So I'm still cutting. Other direction.` : f(g, 'klWallEnd') === 'lukas' ? `We're hanging two doors, one each side. She and Lukas argue about the hinges. I've never seen her have such a nice time.` : `She's given it to Anka, for the baby. She says a room should have some noise in it.`) },
  },
};
const anka: DialogueTree = {
  start: (g) => { const s = at(g, WL); return !s ? 'hi' : s === 'done' ? 'z1' : 'w1'; },
  nodes: {
    hi: { text: `I'm not doing anything. I'm just standing here with a pick.` },
    w1: { text: `Twins, the midwife says. So I started cutting. My father-in-law went white when he saw which wall. "It's bad rock, Anka." It cuts like cheese.` },
    z1: { text: (g) => (f(g, 'klWallEnd') === 'truth' ? `She won't have a Hadri through the hole. She lets me sit in the doorway, though. She says the twins haven't done anything yet.` : f(g, 'klWallEnd') === 'lukas' ? `He told her. I was holding the lamp. I don't think I'll ever be cross with my brother again.` : `She just gave it to us. Sixty years of "bad rock", and she's sewing curtains. Lukas can't stay in the same room with her. He keeps bringing her bread.`) },
  },
};
pages.klRoom = {
  title: 'The room between',
  body: () => `It's four paces long and not quite three wide. The walls aren't picked. They're scraped, in little scoops, all over, by somebody with a great deal of patience and the wrong tool. There are two spoons on the floor by the bed, worn down to the bowl.

The bed's made. There are two cups on the ledge, and a candle burnt to nothing.

There's a coat on the peg, a man's, sixty years out of fashion. It's the only thing in here without dust on the shoulders. Somebody's been in, this morning, before you, and held it.`,
  effect: (g) => g.setFlag('klSeen', 1),
};
pages.klCoat = {
  title: 'The coat',
  body: () => `There's something in the inside pocket, wrapped in a bit of sail. It's a clay tile the size of a biscuit, with a hole for a string. They give them out on the quay at Ostra when you've paid your passage.

THE TERN. TO CALLIS. THE EIGHTH, AT NIGHT. ONE.

Under that, scratched in with a nail, there's a Y.`,
  effect: (g) => { if (at(g, WL) === 'room') g.setStage(WL, 'yanna'); },
};
const yanna: DialogueTree = {
  start: (g) => { const s = at(g, WL); return s === 'yanna' ? 'y1' : s === 'lukas' ? 'w1' : s === 'tell' ? 't1' : s === 'done' ? 'z1' : 'hi'; },
  nodes: {
    hi: { text: (g) => (at(g, WL) === 'room' ? `Go and look, then. Everybody else has.` : `If you've come about the noise, it was mice. My grandson told me so, with plaster in his hair.`) },
    y1: { text: `You've been in. I can see it on you. Well, it's not bad rock. You can put that round the town, if you like.`, options: [
      { text: `Who cut it?`, next: 'y2' },
      { text: `Somebody's been holding that coat.`, next: 'y2' },
    ] },
    y2: { text: `Petro Hadri and me. We were nineteen. My father didn't speak to his father. It was over a gutter. So Petro started on his side and I started on mine, with spoons, because you can hear a pick. It took us fourteen months.`, next: 'y3' },
    y3: { text: `The night we broke through, it was a hole as big as a plum. He put his finger in it and I bit it.`, next: 'y4' },
    y4: { text: `We were going to go to Callis on a boat. The ninth, he said. Bring your good shoes. So on the ninth I went in there with my good shoes on, and there was his coat, and he'd gone. He'd gone the day before. He hadn't left me one word.`, next: 'y5' },
    y5: { text: `So I plastered up my side, and I told everybody it was bad rock. And I married a very nice man. That's all of it. It's not much, is it? For sixty years.`, options: [
      { text: `He left you this. It was in the pocket.`, next: 'y6' },
      { text: `Did you ever look in the pockets?`, next: 'y6' },
    ] },
    y6: { speaker: 'narrator', text: `You put the tile in her hand. She holds it a long way off, to read it, and then close. She runs her thumb over the Y.`, next: 'y7' },
    y7: { text: `The eighth. It says the eighth. He told me the ninth. He'd never do that. He'd have sent somebody. You don't change the day and not send somebody.`, next: 'y8' },
    y8: { text: `Lukas was always running about after him, with messages. He was only little. Would you ask him? I don't think I can go round there and have him tell me he doesn't remember.`, effect: (g) => g.setStage(WL, 'lukas') },
    w1: { text: `Next door. He'll be by the fire. He's always by the fire. He's been a good neighbour, Lukas. Sixty years, and never a cross word. I used to wonder about it.` },
    t1: { text: `You've been a while. What did he say?`, options: [
      { text: `Petro sent him to tell you. He never did.`, next: 'a1', moral: { id: 'klWall:truth', a: 1, tr: { honesty: 3, courage: 1 }, npc: { kl_yanna: 5, kl_lukas: -20 } } },
      { text: `He's got something to say to you himself. He's outside.`, next: 'b1', moral: { id: 'klWall:lukas', a: 2, tr: { compassion: 2, honesty: 2 }, npc: { kl_yanna: 10, kl_lukas: 10 } } },
      { text: `He doesn't remember. But Petro bought you that. He meant you to come.`, next: 'c1', moral: { id: 'klWall:tile', a: 0, tr: { compassion: 2, deception: 2 }, npc: { kl_yanna: 5, kl_lukas: 5 } } },
      { text: `Give me a moment.` },
    ] },
    a1: { text: `He never did.`, next: 'a2' },
    a2: { speaker: 'narrator', text: `She says it twice more, quite quietly, as if she's trying it on. You tell her the rest. The boat. The letter, and what Petro called her. The boat, you mean. He called the boat Yanna.`, next: 'a3' },
    a3: { text: `He's brought me bread every feast day since my husband died. I've thanked him for it. I've been thanking him for it.`, next: 'a4' },
    a4: { text: `No, don't fetch him. I'm not ready. I've been angry with the wrong man for sixty years, and I've got to turn it all round now and carry it next door. It's heavy. Go on. I want to sit in my room.`, effect: (g) => { g.setFlag('klWallEnd', 'truth'); g.addMarks(70); g.setStage(WL, 'done'); } },
    b1: { speaker: 'narrator', text: `He's got his hat in his hands. He's seventy-four, and he stands there like a boy who's broken a window. "He told me to tell you it was the eighth," says Lukas. "And I didn't. I thought if you didn't come, he'd stay."`, next: 'b2' },
    b2: { speaker: 'narrator', text: `Nobody says anything. The fire shifts. "He was my brother," says Lukas. "He used to let me carry his bag."`, next: 'b3' },
    b3: { text: `You were fourteen.`, next: 'b4' },
    b4: { speaker: 'narrator', text: `"I've not been fourteen for a while," he says. He gives her the letter. She reads it standing up. When she gets to the name of the boat, she makes a noise, and you can't tell what sort until she hits him with the spoon.`, next: 'b5' },
    b5: { text: `Three girls and a boat. The fool. He'd have been sick on it every day of his life. Sit down, Lukas. No, there. Tell me about him. You had him for nineteen years, and I only had him on Tuesdays.`, effect: (g) => { g.setFlag('klWallEnd', 'lukas'); g.addMarks(70); g.setStage(WL, 'done'); } },
    c1: { text: `He doesn't remember. No. Well, he was only little.`, next: 'c2' },
    c2: { speaker: 'narrator', text: `She's threaded a bit of wool through the hole in the tile, and she puts it on, under her collar, where nobody'll see it.`, next: 'c3' },
    c3: { text: `He meant me to come. That's all I ever wanted to know. You can stand nearly anything, if they meant you to come. Tell Anka she can have the room. Babies want a bit of quiet.`, effect: (g) => { g.setFlag('klWallEnd', 'tile'); g.addMarks(70); g.setStage(WL, 'done'); } },
    z1: { text: (g) => (f(g, 'klWallEnd') === 'truth' ? `He knocked yesterday. I didn't answer it. I did listen to him knocking, though. I'll get there. I started late.` : f(g, 'klWallEnd') === 'lukas' ? `Did you know Petro was frightened of geese? I didn't. Lukas told me last night. We didn't get to bed till two.` : `Lukas brought another loaf. That's four this week. I don't know what's got into him.`) },
  },
};
const lukas: DialogueTree = {
  start: (g) => { const s = at(g, WL); if (at(g, CH) === 'speak' && !f(g, 'klSpkLukas') && s !== 'lukas') return 'sp1'; return s === 'lukas' ? 'l1' : s === 'tell' ? 'w1' : s === 'done' ? 'z1' : s ? 'w0' : 'hi'; },
  nodes: {
    hi: { text: `Sit by the fire, if you like. My daughter-in-law's cutting a room. I've told her which wall. She's not listening.` },
    w0: { text: `Has she seen it? Yanna. Has she been in?` },
    l1: { text: `It's about the coat, isn't it?`, options: [
      { text: `Petro changed the day. He'd have sent somebody to tell her.`, next: 'l2' },
      { text: `She asked me to ask you if you remember.`, next: 'l2' },
    ] },
    l2: { text: `The captain wanted the tide. So it was the eighth. Petro was down at Ostra, paying. He sent me back up here at a run, eleven miles, to tell her. "Tell Yanna it's tonight." I had it in my mouth the whole way.`, next: 'l3' },
    l3: { text: `And I got to her door, and I thought, if I don't knock, he won't go. That's all I thought. I was fourteen. I went and sat with the goats.`, next: 'l4' },
    l4: { text: `He came up at dusk and waited in there for her as long as he could. Then he went. He left his coat behind. In March.`, next: 'l5' },
    l5: { text: `He wrote, after eleven years. To my mother. I took it off the post myself. He's got a boat out of Callis, and a wife, and three girls. He says, is Yanna well? He says he understands why she didn't come. And he's called the boat the Yanna.`, options: [
      { text: `You have to tell her.`, next: 'l6' },
      { text: `You've had that letter for forty-nine years?`, next: 'l6' },
    ] },
    l6: { text: `I've got as far as her door with it. A good many times. And she opens it, and she's pleased to see me, so I give her a loaf of bread. You do what you think. I'll come, if you say I've got to. I don't think I can start it by myself.`, effect: (g) => g.setStage(WL, 'tell') },
    w1: { text: `Is she by herself? I've got my hat. I'll wait outside. I'm used to that.` },
    sp1: { text: `Speak over Gavro? He's dead? I only saw him this morning.`, next: 'sp2' },
    sp2: { text: `Oh. Oh, I see. Well, that's a new one. All right. I'll say about the flood. Everybody says he held the rope for six hours. I was next to him. It was tied to a rock. He just didn't like to say, afterwards.`, effect: (g) => g.setFlag('klSpkLukas', 1) },
    z1: { text: (g) => (f(g, 'klWallEnd') === 'truth' ? `I knock every day. She doesn't answer, but the lamp moves. I've stopped taking bread. It seemed like the wrong thing to be holding.` : f(g, 'klWallEnd') === 'lukas' ? `She made me tell it again last night, the goats and all. She laughed at the goats. Then she cried, and then she had some soup. I don't know why I waited.` : `She thanks me for the bread. You told her I don't remember, and she patted my hand. I wish you'd told her. That's not fair, is it? I wish I had.`) },
  },
};

// ================================================================ Gavro's Cheese

const nika: DialogueTree = {
  start: (g) => { const s = at(g, CH); return !s ? 'hi' : s === 'done' ? 'z1' : s === 'steal' ? 'w2' : 'w1'; },
  nodes: {
    hi: { text: `Are you a doctor? You don't look like one. You'll do.`, options: [
      { text: `Who's ill?`, next: 'h1' },
      { text: `I'm not a doctor.`, next: 'h1' },
    ] },
    h1: { text: `Nobody. That's what's annoying. It's my great-great-grandad. He's ninety-seven. He's not eaten for three days, and he won't say why to anyone who lives here. He says we've got a conflict of interest.`, next: 'h2' },
    h2: { text: `I looked it up. We have.`, options: [
      { text: `I'll talk to him.`, next: 'h3' },
      { text: `He'll eat when he's hungry.` },
    ] },
    h3: { text: `Shout. Not because he's deaf. He just likes it.`, effect: (g) => g.setStage(CH, 'gavro') },
    w1: { text: (g) => (at(g, CH) === 'speak' ? `I've told everybody it's tomorrow. Three people are baking. Mum's bought a hat.` : `Is he being difficult? He practises.`) },
    w2: { text: `I'll hold the lamp. You take the heavy end. It hasn't got a heavy end, it's round, but you know what I mean.` },
    z1: { text: (g) => (f(g, 'klCheeseEnd') === 'funeral' ? `When it's my turn I want mine alive as well. I've told Stessa. She's written it down.` : f(g, 'klCheeseEnd') === 'steal' ? `There's still a bit of it stuck in the bridge. Nobody wants to be the one who gets it out.` : `He had two bowls. Then he said I wasn't to tell you he'd had two bowls.`) },
  },
};
const planOpts: DialogueTree['nodes'][string]['options'] = [
  { text: `The wall says "when the Hall has spoken over them". It doesn't say dead.`, next: 'pf1', moral: { id: 'klCheese:funeral', a: 2, tr: { compassion: 2, honesty: 1 }, npc: { kl_gavro: 10, kl_stessa: 5, kl_nika: 10 } } },
  { text: `We could just take it. Tonight.`, next: 'ps1', moral: { id: 'klCheese:steal', a: 0, tr: { courage: 1, deception: 1 }, npc: { kl_gavro: 10, kl_stessa: -10, kl_nika: 10 } } },
  { text: `It's the custom, Gavro. Eat your soup.`, next: 'pn1', moral: { id: 'klCheese:no', a: 1, tr: { honesty: 1 }, npc: { kl_gavro: -5, kl_stessa: 10 } } },
  { text: `Let me think about it.` },
];
const gavro: DialogueTree = {
  start: (g) => { const s = at(g, CH); return !s ? 'hi' : s === 'gavro' ? 'g1' : s === 'plan' ? 'p1' : s === 'speak' ? 'w2' : s === 'steal' ? 'w3' : s === 'done' ? 'z1' : 'w1'; },
  nodes: {
    hi: { text: `If you've come to ask how I'm feeling, I'm feeling very well, and you can tell them that.` },
    g1: { text: `You're not from here. Good. Shut the door. Do you know what they do in this town, when you're born?`, options: [
      { text: `No.`, next: 'g2' },
      { text: `Carry you down to the floor and back, probably.`, next: 'g2' },
    ] },
    g2: { text: `They make a cheese. Same day, from that morning's milk. It goes in the cave with your name on it, and it stays there. And when you die, they cut it, and everybody has a piece. "Oh, it's a good one," they say. I've been to two hundred funerals. "Oh, that's a good one."`, next: 'g3' },
    g3: { text: `Mine's ninety-seven. There's never been one so old. They come in here, and they're very kind, and they say, "How are you keeping, Gavro?" And I can see them thinking about it.`, next: 'g4' },
    g4: { text: `And there's exactly one person in Kleft who's never going to get a piece. I've worked it out. It's me.`, next: 'g5' },
    g5: { text: `I want to taste it. That's all. I'm not eating anything else until I do. Stessa Koll keeps the cave, one floor up. She said no to me, but she's known me all her life. She might say it to you more politely.`, effect: (g) => g.setStage(CH, 'stessa') },
    w1: { text: `Up a floor. Mind the third step. I cut it, and I was in a hurry.` },
    p1: { text: `She said no. I heard her say it. It came down the stairs. So what have you got?`, options: planOpts },
    pf1: { text: `Say that again.`, next: 'pf2' },
    pf2: { speaker: 'narrator', text: `You say it again. He sits there with his mouth a little open. Then he starts to laugh, and it goes on for so long that Nika puts her head round the door.`, next: 'pf3' },
    pf3: { text: `I'll need three to speak. It's always three. Not family, they'll only be nice. Get me Lukas Hadri, he's never told a lie he could keep up. Ruben the potter owes me money. And Melika, over the Line, because she's fair.`, next: 'pf4' },
    pf4: { text: `And tell them I'll be listening.`, effect: (g) => { g.setFlag('klCheeseEnd', 'funeral'); g.setStage(CH, 'speak'); } },
    ps1: { text: `Now you're talking. It's on the left, as you go in, the big one at the back. It's only the size of a cartwheel. It was bigger. So was I. Take Nika. She's got small hands, and no conscience yet.`, effect: (g) => { g.setFlag('klCheeseEnd', 'steal'); g.setStage(CH, 'steal'); } },
    pn1: { text: `The custom.`, next: 'pn2' },
    pn2: { text: `You know, I voted for that. When I was thirty. Somebody wanted to change it, and I stood up in the Hall and said, "What does a dead man want with cheese?" I got a big laugh.`, next: 'pn3' },
    pn3: { text: `Go on, then. Tell Nika to bring the soup. And tell Stessa I'm going to live to be a hundred and thirty, purely to annoy her.`, effect: (g) => { g.setFlag('klCheeseEnd', 'no'); g.addMarks(40); g.setStage(CH, 'done'); } },
    w2: { text: (g) => (['klSpkLukas', 'klSpkRuben', 'klSpkMelika'].every((k) => f(g, k)) ? `All three? Then get me up. The Hall's down on the next gallery. I'll go on the door. You're meant to be carried on your own door.` : `Three speakers. Lukas, two doors along. Ruben, on the bottom gallery. Melika, over the Line. Hurry up. I'm starving.`) },
    w3: { text: `What are you standing here for? It won't roll itself. Well, it will. That's the thing to watch.` },
    z1: { text: (g) => (f(g, 'klCheeseEnd') === 'no' ? `Soup again. A hundred and thirty, I said. I've started on the exercises.` : `I've still got a bit. It's in the drawer. I have a lick of it when I'm feeling too pleased with things.`) },
  },
};
const stessa: DialogueTree = {
  start: (g) => { const s = at(g, CH); return s === 'stessa' ? 's1' : s === 'rule' ? 'w1' : s === 'done' ? 'z1' : s === 'speak' ? 'w2' : s ? 'w3' : 'hi'; },
  nodes: {
    hi: { text: `Don't breathe on them. There's four hundred and six people in here, and they don't like a draught.` },
    s1: { text: `He's sent you. I thought he would. I can't. I'd like to, and I can't. Do you know what happened to the last one who tasted his own?`, options: [
      { text: `What happened?`, next: 's2' },
      { text: `He died, I suppose.`, next: 's2' },
    ] },
    s2: { text: `Nothing. Nobody's ever done it. Four hundred years, and I'd be the one who let him. There's a custom. It's cut in the back wall there, and I turn them twice a week, and I wipe the shelves, and I do what it says.`, next: 's3' },
    s3: { text: `And there's another thing. But I'm not saying it. It's not a thing we say.`, options: [
      { text: `What other thing?`, next: 's4' },
      { text: `Can I read the custom?`, next: 's5' },
    ] },
    s4: { text: `I'm not saying it.`, next: 's5' },
    s5: { text: `Go and read it. It's plain enough. Take the lamp. Don't touch Gavro. He's the big one, on the left.`, effect: (g) => g.setStage(CH, 'rule') },
    w1: { text: `On the back wall. My grandmother had it cut deeper, because people kept saying they couldn't make it out.` },
    w2: { text: `"It doesn't say dead." I've looked after that wall for thirty years. I've dusted it. All right. If the Hall speaks over him, I'll cut it. I'm bringing the bread. He'll need bread. You'll see.` },
    w3: { text: `He's quiet, down there. It worries me when he's quiet.` },
    z1: { text: (g) => (f(g, 'klCheeseEnd') === 'funeral' ? `Four people have come up since, to ask if they could be dead next. I've started a list.` : f(g, 'klCheeseEnd') === 'steal' ? `There's a groove down two flights of stairs, and it's cracked my well-cover. I'd be a lot angrier, but nobody's ever going to make me say "that's a good one" about Gavro. So.` : `Thank you. I heard you told him. I did wonder if I was going to do it, you know. If you'd pushed.`) },
  },
};
pages.klRule = {
  title: 'The custom, on the back wall',
  body: () => `The letters are as long as your hand, and they've been cut over at least three times.

A CHEESE FOR EACH, THE DAY THEY'RE BORN.
LET NOBODY CUT IT TILL THEIR DOOR HAS BEEN CARRIED TO THE HALL
AND THE HALL HAS SPOKEN OVER THEM.
THEN CUT IT, AND LET EVERYBODY WHO'S THERE HAVE SOME.

You read it again. It says "spoken over them". It says "everybody who's there".`,
  effect: (g) => { if (at(g, CH) === 'rule') g.setStage(CH, 'plan'); },
};
pages.klSteal = {
  title: 'The cartwheel',
  body: () => `It weighs about what you'd expect an old man to weigh. You get it off the shelf between you, and stand it on its edge, and Nika says, "Now just hold it," and then she sneezes.

It goes out of the cave door quite slowly. It goes along the gallery. It takes the top stair in a thoughtful sort of way, and after that it's not thoughtful at all.

You hear it all the way down. It hits the Line, and the whole bridge jumps, and it runs out to the middle, and stops, and rolls back a little, as if it's changed its mind. Then it falls over, and goes through.

By the time you've got down there, there are lamps on every gallery, and most of Kleft's standing round the well in its nightshirts. It's split clean in half. Gavro has come down on Nika's mother's back. Nobody says a word. Stessa Koll looks at it for a long time. Then she sends somebody for bread.

He has the first piece. He chews. He goes on chewing.

"It's horrible," says Gavro.

Nobody breathes.

"It's like a boot," he says. "It's like somebody died in a boot." He looks round at them, all the faces, all the lamps. "Two hundred funerals. 'Oh, that's a good one.' You've all been lying!"

"Every time," says Stessa. "They're all horrible. You can't say so at a funeral."

He laughs until he has to be held up. Then he makes everyone have some.`,
  effect: (g) => { if (at(g, CH) === 'steal') { g.addMarks(60); g.setStage(CH, 'done'); } },
};
pages.klFuneral = {
  title: 'The funeral of Gavro, who was there',
  body: () => `They carry him in on his own door, with his hat on his chest, and put him down in front of the desk. There are people sitting on the window ledges. He keeps his eyes shut. He's enjoying himself so much that his feet are moving.

Lukas Hadri says that Gavro never held the rope in the flood. It was tied to a rock. He says that Gavro did stay there for six hours, though, next to it, in the water, in case.

Ruben says he owes Gavro forty marks, and has done for nine years, and that every single time he's seen him since, Gavro's asked after his kiln, and never once about the money.

Melika says that when her husband died, everybody brought soup. "Gavro came and sat on my step," she says. "He didn't say anything. He whittled a spoon. He came for a month. I've still got eleven spoons."

It's very quiet. There's water running down the old man's face into his ears.

"The Hall's spoken," says Stessa Koll, not very steadily, and she cuts it. It takes two of them on the wire. She gives him the first piece. He sits up on his door and chews. He goes on chewing.

"It's horrible," says Gavro.

Nobody breathes.

"Two hundred funerals!" he says. "'Oh, that's a good one.' You've all been lying!"

"Every time," says Stessa. "They're all horrible. You can't say so at a funeral."

He laughs until he has to lie down again. Then he makes everyone have some.`,
  effect: (g) => { if (at(g, CH) === 'speak') { g.addMarks(70); g.setStage(CH, 'done'); } },
};
const ruben: DialogueTree = {
  start: (g) => (at(g, CH) === 'speak' && !f(g, 'klSpkRuben') ? 'sp1' : 'hi'),
  nodes: {
    hi: { text: `Mind the wet ones. I've got one arm's length of gallery, and I dry sixty bowls on it. If I want a bigger room I've got to cut it, and carry it down, and then I'm not potting, am I?`, options: [
      { text: `How do you get about, up here?`, next: 'h1' },
      { text: `I'll mind them.` },
    ] },
    h1: { text: `You go up. Bottom gallery's me and the mason. Then the Hall, the school and the Line. Then the old families. Then cheese. After that there's the Chimney, it goes round and round inside the rock, and you come out on top with the sheep. Over the Line, that's the Brow. My wife's lot. They think we're new.` },
    sp1: { text: `Gavro's gone? Oh, no. I owe him forty marks.`, next: 'sp2' },
    sp2: { text: `He's not gone. He's what? He wants me to stand up in the Hall, in front of everybody, and say a true thing about him, while he's looking at me? I'd rather have paid him. All right. All right, I'll do it.`, effect: (g) => g.setFlag('klSpkRuben', 1) },
  },
};
const ilsa: DialogueTree = {
  start: () => 'hi',
  nodes: {
    hi: { text: `You're looking at the ceiling. Everybody does, the first day. It's been there a good deal longer than you have.`, options: [
      { text: `Who built all this?`, next: 'h1' },
      { text: `Has any of it ever come down?`, next: 'h2' },
      { text: `I'll stop looking.` },
    ] },
    h1: { text: `Nobody. There's not a built room on this side. You cut it. And what you cut, you carry down to the floor yourself, on your back. That's the law. So nobody's got a room bigger than they really wanted.`, next: 'h3' },
    h2: { text: `Twice. Once in my great-grandmother's time, and once when a man from Ambry came and told us it was perfectly safe.` },
    h3: { text: `They built Ostra out of this rock, you know. Same people. Half of us went down to the sea, and built up, and had temples. And half of us stopped here, and dug. We're still not sure who won.` },
  },
};

// ================================================================ One Too Many

const roza: DialogueTree = {
  start: (g) => { const s = at(g, SH); return !s ? 'hi' : s === 'done' ? 'z1' : s === 'bell' ? 'w1' : s === 'follow' ? 'w2' : 'w3'; },
  nodes: {
    hi: { text: `Can you count?`, options: [
      { text: `Yes.`, next: 'h1' },
      { text: `It depends what.`, next: 'h1' },
    ] },
    h1: { text: `Then count those. No, don't. I'll tell you. There's ninety-five. I've got ninety-four sheep. I've had ninety-four for two years. And every ninth day I've got ninety-five, and in the morning I've got ninety-four again.`, next: 'h2' },
    h2: { text: `I told my uncle, and he said I'd dozed off. I told the Hall, and they gave me a slate. Nobody loses a sheep every nine days and finds it again. I'm not stupid.`, options: [
      { text: `Which one's the extra?`, next: 'h3' },
      { text: `Maybe somebody else has miscounted.` },
    ] },
    h3: { text: `Her. In the middle, looking like she lives here. She's got a bell on, and I don't bell mine. She won't let me near. She might let you. You don't smell of dog.`, effect: (g) => { g.setFlag('klHop', 0); g.setStage(SH, 'bell'); } },
    w1: { text: `Go in slowly. Look at something else. That's what I'd do, if she didn't know me.` },
    w2: { text: `She's off! She's going out by the back. There's nothing out that way, it's just the edge.` },
    w3: { text: `Did you see where she went? I got as far as the corner and there wasn't any more ground.` },
    z1: { text: (g) => (f(g, 'klSheepEnd') === 'cairn' ? `You never did tell me. You've got a look, though. Fine. I'm writing "ninety-five" on the slate every ninth day, and I'm drawing a little hat on it.` : `So I wasn't dozing off! I've made my uncle say it. I've made him say it twice.`) },
  },
};
pages.klBell = {
  title: 'The ninety-fifth sheep',
  body: () => `She lets you come right up. She's old, and very clean, and she's plainly done this before. She lifts her chin, so you can get at the strap.

The bell's bronze, from Ostra, with a bit of rag stuffed up it to stop it ringing. Under her fleece there's a flat bag on a string. There's a small cheese in it, six candles, a clean shirt, and a note.

SOCKS NEXT TIME. HE'S STILL HERE. HE'S SITTING UNDER THE FIG. DON'T COME ACROSS TILL I SAY. EAT THE CHEESE, DON'T JUST LOOK AT IT.

You put it all back. She gives you a moment, to see if you've finished. Then she walks off.`,
  effect: (g) => { if (at(g, SH) === 'bell') g.setStage(SH, 'follow'); },
};
/** Where the ewe stops and waits for you, one after another: out at the pen's far gap, halfway down the goat stair, on the ledge. */
const HOPS: P3[] = [{ x: GOATWAY.x + 4, y: TOP, z: GOATWAY.z + 0.5 }, { x: 2178.4, y: 80, z: 6606.5 }, { x: HIDE.x, y: LEDGE, z: 6597.4 }];
const HOP_SAYS = [`She waits until she's sure you're looking. Then she steps off the edge of the Loaf. There's a stair there. You'd never see it from above.`, `The stair's as wide as a sheep. She goes down it without looking, and you go down it without looking either, for different reasons.`, `There's a ledge, and a low wall, and beans growing in a box. There's a blue door. A man's put his book down, and he's looking at you as if you're the weather.`];
const kostan: DialogueTree = {
  start: (g) => { const s = at(g, SH); return s === 'kostan' ? 'k1' : s === 'done' ? 'z1' : 'w1'; },
  nodes: {
    k1: { text: `Oh dear. You're from the Assembly.`, options: [
      { text: `I followed a sheep.`, next: 'k2' },
      { text: `Why would I be from the Assembly?`, next: 'k2' },
    ] },
    k2: { text: `That's Dorit. She's not supposed to bring people. Well. Sit down, if you like. I'm Kostan Dree. I'm dead.`, next: 'k3' },
    k3: { text: `We're citizens up here, the same as in Ostra. Our names go in the urn with everybody's. And nineteen years ago they drew the lots for the year, and they put in a hand and pulled out me. For Speaker.`, next: 'k4' },
    k4: { text: `You run the whole Assembly, the Speaker does. Six thousand people on a hillside. I'm a hurdle-maker. I'd never talked to more than four people at once, and I didn't enjoy the fourth.`, next: 'k5' },
    k5: { text: `You can't say no. It's the lot. It's the only thing we've got that's fair. I walked up here, the night before, to get some air. And I looked over the edge, and I thought, well, there is one way they'd let me off.`, next: 'k6' },
    k6: { text: `So I left my hat on the rock. I was only going to be dead till the summer.`, options: [
      { text: `And your wife?`, next: 'k7' },
      { text: `That was nineteen years ago.`, next: 'k7' },
    ] },
    k7: { text: `Melika found me on the second day. She called me a few things. Then she went home and got me a blanket. She keeps the Long House, across the canyon. I go over when there's no moon. We play cards.`, next: 'k8' },
    k8: { text: `But they gave her a pension, you see. Widow of a Speaker, died in office. She'd spent it on a roof before she thought. And now there's a young man come from Ostra, with a medal, and he says he'd like to see the grave. Would you talk to her? She'll have a plan. I'm only the body.`, effect: (g) => g.setStage(SH, 'melika') },
    w1: { text: (g) => (at(g, SH) === 'theo' ? `What did she say? No, don't tell me. Yes, tell me. Is he still under the fig?` : `She'll be behind the counter. She'll pretend she's never heard of me. She's very good at it. It's a bit upsetting, really.`) },
    z1: { text: (g) => (f(g, 'klSheepEnd') === 'speech' ? `I've got to go down to Ostra in the spring and do my year. I'm sick every time I think about it. But I walked over the Line this morning, in daylight, with my wife. A man said "Morning, Kostan." That's all he said.` : f(g, 'klSheepEnd') === 'cairn' ? `It was a beautiful speech. I'd no idea I was so well thought of. I had to put my fist in my mouth at "a voice now silent".` : `He's written to me already. Theo. It came by sheep. He looked for the one who was eating, and he says it was a man with a pie, and he told the whole budget to the pie.`) },
  },
};
const melika: DialogueTree = {
  start: (g) => { const s = at(g, SH); return at(g, CH) === 'speak' && !f(g, 'klSpkMelika') && s !== 'melika' ? 'sp1' : s === 'melika' ? 'm1' : s === 'theo' ? 'w1' : s === 'done' ? 'z1' : 'hi'; },
  nodes: {
    hi: { text: `This is the Long House. There's soup, there's bread, and there are two bunks, and the left one's better. I'm Melika. The young man under the fig's a clerk, and he's not dangerous.`, options: [
      { text: `What have you got to eat?`, effect: (g) => g.openShop('kl_melika') },
      { text: `What's he doing under there?`, next: 'h1' },
      { text: `Just looking.` },
    ] },
    h1: { text: `He came over the Line three days ago. He got off this end and he sat down, and he's had hold of that tree ever since. I take him his meals. There's a stair on this side, a good wide one, right down to the floor. I've told him. He says he's admiring the figs.` },
    m1: { text: `Soup?`, options: [
      { text: `Dorit says socks next time.`, next: 'm2' },
      { text: `I've just been talking to your husband.`, next: 'm2' },
    ] },
    m2: { speaker: 'narrator', text: `She goes on wiping the counter for a while. She wipes one bit of it very thoroughly.`, next: 'm3' },
    m3: { text: `Nineteen years, and it's a sheep that lets us down. All right. How did he look? Is he eating? He gives half of it to her, you know. She's enormous.`, next: 'm4' },
    m4: { text: `I never meant to keep the money. It came, and there was a hole in the roof, and then it came again. You can't write and say, "Dear Assembly, please stop, he's alive, he's shy." The more you leave it, the worse the letter gets.`, next: 'm5' },
    m5: { text: `So. That boy's got to see something. Kostan could come over here and own up, if his legs'll do it. Or there's a heap of stones on the canyon floor that'd make a very nice grave. I could do you a grave in half an hour. Or somebody could just talk to the boy. He's not said why he's really sat there. Nobody likes figs that much.`, effect: (g) => g.setStage(SH, 'theo') },
    w1: { text: `He's under the fig. Take him this. No, it's soup. Everything's soup.` },
    sp1: { text: `Gavro wants speaking over, does he? While he's warm. That's just like him. Yes. I've got something to say about Gavro. I've had it nineteen years.`, effect: (g) => g.setFlag('klSpkMelika', 1) },
    z1: { text: (g) => (f(g, 'klSheepEnd') === 'speech' ? `He's in the back, doing the washing up. In my kitchen, in the daytime. I keep going in to look. I've told him he's doing it wrong.` : f(g, 'klSheepEnd') === 'cairn' ? `They've put the pension up by two marks. I nearly died. We'll have to give it to somebody. Do you want a roof?` : `The boy wrote "no change of circumstances", and underlined it, and went home by the stair. He kissed my hand. I've stopped the money. I've told them I've come into some sheep.`), options: [
      { text: `What have you got to eat?`, effect: (g) => g.openShop('kl_melika') },
      { text: `Look after yourself.` },
    ] },
  },
};
const theo: DialogueTree = {
  start: (g) => { const s = at(g, SH); return s === 'theo' ? 't1' : 'hi'; },
  nodes: {
    hi: { text: `Theo Marr, clerk to the Assembly of Ostra. I'm admiring the figs. They're very well attached.` },
    t1: { text: `Is it about the grave? I've got the medal here. I've got a speech. I'm to read it out loud at the place, and then I've got to go home. Across that. Or down those. There's no hurry at all.`, options: [
      { text: `Kostan Dree would like to speak to you. In the Hall.`, next: 'a1', moral: { id: 'klSheep:speech', a: 2, tr: { honesty: 3, courage: 2 }, npc: { kl_kostan: 5, kl_melika: 10, kl_theo: 5 } } },
      { text: `The grave's on the canyon floor. I'll walk you down.`, next: 'b1', moral: { id: 'klSheep:cairn', a: 0, tr: { deception: 3, compassion: 1 }, npc: { kl_kostan: 10, kl_melika: 5 } } },
      { text: `You're not really here for the figs. What is it?`, next: 'c1', moral: { id: 'klSheep:theo', a: 2, tr: { compassion: 3 }, npc: { kl_kostan: 10, kl_melika: 10, kl_theo: 15 } } },
      { text: `Eat your soup.` },
    ] },
    a1: { text: `Kostan Dree's dead. It's on the medal.`, next: 'a2' },
    a2: { speaker: 'narrator', text: `It takes Kostan until dark to walk across the Line. Melika doesn't hold his arm, but she's near enough to. The Hall's full. He stands at the desk and he looks at all of them, and you can hear his teeth.`, next: 'a3' },
    a3: { speaker: 'narrator', text: `"I'm Kostan," he says. "I was frightened, so I said I was dead. I'm sorry about the pension. I'm sorry about the hat." He stops. He seems surprised. "That's it," he says. "Is that all it is?"`, next: 'a4' },
    a4: { text: `I'll have to report it. He owes the city a year, and that's all it says. There's nothing in the law about the rest. I don't think anybody ever thought of it. Nineteen years! I'd have been dead by the second day. I can't cook.`, effect: (g) => { g.setFlag('klSheepEnd', 'speech'); g.addMarks(70); g.setStage(SH, 'done'); } },
    b1: { speaker: 'narrator', text: `He goes down the stair backwards, with his eyes shut, holding your belt. Melika's done you a lovely grave. There's thyme on it. Theo takes his hat off, unrolls the paper, and reads.`, next: 'b2' },
    b2: { speaker: 'narrator', text: `"A voice now silent," he reads. "A servant of the city who gave it all he had." High up on the back of the Loaf, very faint, somebody blows their nose.`, next: 'b3' },
    b3: { text: `It's the wind, I expect. It gets into everything up here. I'm glad I saw it. I'll tell them it's well kept. I'll just stay down here now, I think, and walk home along the bottom.`, effect: (g) => { g.setFlag('klSheepEnd', 'cairn'); g.addMarks(60); g.setStage(SH, 'done'); } },
    c1: { text: `I like figs.`, next: 'c2' },
    c2: { speaker: 'narrator', text: `You wait. He turns the medal over a few times.`, next: 'c3' },
    c3: { text: `They drew the lots a month ago, for the spring. I'm Speaker. Me. I'm twenty-six. I write down what other people say. So I asked for this errand, because it was the furthest one. And I got over that bridge, and I thought, if I don't get up, it can't be spring.`, options: [
      { text: `There's somebody here you ought to meet.`, next: 'c4' },
      { text: `You're not the first.`, next: 'c4' },
    ] },
    c4: { speaker: 'narrator', text: `You take him up the Chimney and over the Loaf, and down the back stair. He does it all with one hand on the sheep. Kostan's put the kettle on. The two of them look at each other, and nobody says "dead".`, next: 'c5' },
    c5: { speaker: 'narrator', text: `"I never even tried it," says Kostan, after a time. "That's what I think about. I've had nineteen years to work out how I'd have done it. You don't look at all of them. You find one who's eating. You just tell him." Theo gets out his pen, and asks him to say that again, slower.`, next: 'c6' },
    c6: { text: `I'll put "no change of circumstances". It's true. It's very nearly true. And I'm going to go home by the stairs. I'm going to do it with my eyes open. I might do it tomorrow.`, effect: (g) => { g.setFlag('klSheepEnd', 'theo'); g.addMarks(70); g.setStage(SH, 'done'); } },
  },
};

// ================================================================ The quests

const quests: Record<string, QuestDef> = {
  [WL]: {
    id: WL, name: 'The Party Wall', region: 'shelves', depth: 'quest',
    notes: (g, s) => (s === 'room' ? `Timo Varo and Anka Hadri have both been digging in secret, toward each other. They've broken into a room between their two houses that nobody knew was there. The bed's made. Timo wants somebody who isn't a Varo or a Hadri to look at it.`
      : s === 'yanna' ? `There was a coat in the room, and in its pocket a boat passage to Callis, sixty years old, with a Y scratched on it. Timo's grandmother is called Yanna. She's always told the family that wall was bad rock.`
        : s === 'lukas' ? `Yanna and Petro Hadri cut that room with spoons when they were nineteen. They were going to run away on the ninth. He left on the eighth, without a word. Yanna wants me to ask his brother Lukas if there was a message.`
          : s === 'tell' ? `There was a message, and Lukas, who was fourteen, didn't pass it on, because he wanted his brother to stay. He's got a letter too. Petro named his boat after her. Yanna's waiting to hear what Lukas said.`
            : f(g, 'klWallEnd') === 'truth' ? `I told Yanna what Lukas did. She's sitting in her room. She says she's been angry with the wrong man for sixty years, and it'll take a while to turn it round.` : f(g, 'klWallEnd') === 'lukas' ? `Lukas told Yanna himself. She hit him with a spoon and then made him sit down and talk about his brother. The room's getting two doors.` : `I told Yanna that Petro meant her to come. I didn't tell her about Lukas. She's given the room to Anka's twins.`),
    objectives: (g, s) => (s === 'room' ? [{ text: 'Look round the room between the houses', done: !!f(g, 'klSeen'), marker: 'klRoomT' }, { text: 'Look in the coat', marker: 'klCoatT' }] : s === 'yanna' ? [{ text: 'Talk to Yanna Varo', marker: 'kl_yanna' }] : s === 'lukas' ? [{ text: 'Ask Lukas Hadri, next door, if there was a message', marker: 'kl_lukas' }] : s === 'tell' ? [{ text: 'Go back to Yanna', marker: 'kl_yanna' }] : []),
    marks: (_g, s): Marks => (!s ? { kl_timo: '!' } : s === 'yanna' || s === 'tell' ? { kl_yanna: '?' } : s === 'lukas' ? { kl_lukas: '?' } : {}),
    walk: { cast: ['kl_timo', 'kl_anka', 'kl_yanna', 'kl_lukas'] },
  },
  [CH]: {
    id: CH, name: 'Gavro\'s Cheese', region: 'shelves', depth: 'quest',
    notes: (g, s) => (s === 'gavro' ? `Old Gavro is ninety-seven, and he hasn't eaten for three days. He won't tell anyone who lives in Kleft why. His great-great-granddaughter Nika thinks he might tell me.`
      : s === 'stessa' ? `Everyone born in Kleft has a cheese laid down that day, and it's eaten at their funeral. Gavro wants to taste his. Stessa Koll keeps the cheese cave, on the top gallery.`
        : s === 'rule' ? `Stessa says the custom won't allow it. It's cut into the back wall of the cheese cave.` : s === 'plan' ? `The custom says a cheese is cut when the Hall has spoken over somebody. It doesn't say they have to be dead. I should talk to Gavro.`
          : s === 'speak' ? `Gavro's having his funeral, and he's going to be at it. He wants three people to speak over him: Lukas Hadri, Ruben the potter, and Melika at the Long House on the Brow.` : s === 'steal' ? `Nika and I are going to take Gavro's cheese out of the cave. It's the big one at the back. It's round.`
            : f(g, 'klCheeseEnd') === 'no' ? `I told Gavro that it's the custom. He's eating again. He says he's going to live to a hundred and thirty.` : f(g, 'klCheeseEnd') === 'steal' ? `The cheese got away from us. It went down two flights, over the Line, and into the well-cover. Gavro got his piece. It was horrible. They're all horrible.` : `Gavro went to his own funeral, and had the first piece. It was horrible. They're all horrible, and nobody's ever liked to say so.`),
    objectives: (g, s) => (s === 'gavro' ? [{ text: 'Talk to Gavro', marker: 'kl_gavro' }] : s === 'stessa' ? [{ text: 'Ask Stessa Koll, on the top gallery', marker: 'kl_stessa' }] : s === 'rule' ? [{ text: 'Read the custom on the back wall of the cave', marker: 'klRuleT' }] : s === 'plan' ? [{ text: 'Go back to Gavro', marker: 'kl_gavro' }]
      : s === 'steal' ? [{ text: 'Take Gavro\'s cheese', marker: 'klStealT' }]
        : s === 'speak' ? [{ text: 'Ask Lukas Hadri to speak', done: !!f(g, 'klSpkLukas'), marker: 'kl_lukas' }, { text: 'Ask Ruben the potter to speak', done: !!f(g, 'klSpkRuben'), marker: 'kl_ruben' }, { text: 'Ask Melika, on the Brow, to speak', done: !!f(g, 'klSpkMelika'), marker: 'kl_melika' }, ...(spoken(g) ? [{ text: 'Go to the Hall for the funeral', marker: 'klFuneralT' }] : [])] : []),
    marks: (g, s): Marks => (!s ? { kl_nika: '!' } : s === 'gavro' || s === 'plan' ? { kl_gavro: '?' } : s === 'stessa' ? { kl_stessa: '?' } : s === 'speak' ? { ...(f(g, 'klSpkLukas') ? {} : { kl_lukas: '?' as const }), ...(f(g, 'klSpkRuben') ? {} : { kl_ruben: '?' as const }), ...(f(g, 'klSpkMelika') ? {} : { kl_melika: '?' as const }) } : {}),
    walk: { cast: ['kl_nika', 'kl_gavro', 'kl_stessa', 'kl_lukas', 'kl_ruben', 'kl_melika'] },
  },
  [SH]: {
    id: SH, name: 'One Too Many', region: 'shelves', depth: 'quest',
    notes: (g, s) => (s === 'bell' ? `Roza has ninety-four sheep on top of the Loaf. Every ninth day there are ninety-five, and in the morning there are ninety-four again. The extra one's wearing a bell, and it isn't one of hers.`
      : s === 'follow' ? `The ninety-fifth sheep is carrying a cheese, six candles, a shirt and a note. She's walked off with it, and she keeps stopping to see if I'm coming.`
        : s === 'kostan' ? `There's a stair down the back of the Loaf, and a ledge, and a man with a book.` : s === 'melika' ? `Kostan Dree was drawn by lot to be Speaker of Ostra nineteen years ago. He was so frightened of it that he pretended to be dead. His wife Melika keeps the Long House, on the Brow. She's been drawing a widow's pension.`
          : s === 'theo' ? `A clerk called Theo Marr has come from Ostra with a medal for Kostan, and he wants to see the grave. He's been sitting under the fig tree for three days. Somebody's got to tell him something.`
            : f(g, 'klSheepEnd') === 'speech' ? `Kostan walked over the Line and told the whole Hall that he was alive. He owes Ostra a year as Speaker.` : f(g, 'klSheepEnd') === 'cairn' ? `Theo read his speech at a very nice grave. Kostan heard every word of it.` : `Theo's been drawn as next year's Speaker, and he'd come to hide. I took him to see somebody who'd know about that.`),
    objectives: (_g, s) => (s === 'bell' ? [{ text: 'Get a look at the ninety-fifth sheep', marker: 'klBellT' }] : s === 'follow' ? [{ text: 'Follow the sheep', marker: 'klHopT' }] : s === 'kostan' ? [{ text: 'Talk to the man on the ledge', marker: 'kl_kostan' }] : s === 'melika' ? [{ text: 'Talk to Melika at the Long House, on the Brow', marker: 'kl_melika' }] : s === 'theo' ? [{ text: 'Talk to the clerk under the fig tree', marker: 'kl_theo' }] : []),
    marks: (_g, s): Marks => (!s ? { kl_roza: '!' } : s === 'kostan' ? { kl_kostan: '?' } : s === 'melika' ? { kl_melika: '?' } : s === 'theo' ? { kl_theo: '?' } : {}),
    walk: { cast: ['kl_roza', 'kl_kostan', 'kl_melika', 'kl_theo'] },
  },
};
function spoken(g: GameApi): boolean { return ['klSpkLukas', 'klSpkRuben', 'klSpkMelika'].every((k) => !!f(g, k)); }

// ================================================================ The rest

const food = (id: string, name: string, value: number, heal: number, shape: 'bread' | 'cooked' | 'gel', a: string, desc: string, b?: string): ItemDef =>
  ({ id, name, kind: 'food', rarity: 'common', stack: true, value, icon: { shape, a, b }, heal, desc, stats: `Restores ${heal} health.` });
const items: ItemDef[] = [
  food('kl_ring', 'Ring bread', 3, 13, 'bread', '#c89a58', `A hard ring of barley bread. The shepherds carry them on a stick. Dip it in something, or it'll have a tooth out.`),
  food('kl_ewe', 'Three-year ewe\'s cheese', 9, 25, 'gel', '#ecd89a', `From the front shelf, the ones without names on. Three years is about right. Nobody in Kleft will tell you what happens after that.`, '#c8a860'),
  food('kl_soup', 'Bean and barley soup', 6, 20, 'cooked', '#a8743a', `A bowl of it, with thyme off the top of the Loaf. The spoon's hand-carved. Melika would like it back.`, '#6a4426'),
];
const ewe = (g: GameApi) => { const s = at(g, SH); if (s === 'bell') return -1; if (s === 'follow') return Number(f(g, 'klHop') ?? 0); return s && s !== 'done' ? 2 : null; };
const PEN = { x: FOLD.x - 1.5, y: TOP, z: FOLD.z - 0.5 };

export const KLEFT_CONTENT: RegionContent = {
  id: 'kleft', items, quests,
  npcs: [
    who('kl_timo', 'Timo Varo', 'Getting married in the spring', LOOK.timo, TIMO, [TIMO.x + 4, TIMO.z], ['Mice.', 'Is there plaster in my hair?']),
    who('kl_anka', 'Anka Hadri', 'Expecting twins', LOOK.anka, ANKA, [ANKA.x + 4, ANKA.z], ['Two of them. Two.', 'It cuts like cheese.']),
    who('kl_yanna', 'Yanna Varo', 'Head of the Varos', LOOK.yanna, YANNA, [YANNA.x + 4, YANNA.z], ['It was mice.', 'Shut the door, you\'re letting the canyon in.']),
    who('kl_lukas', 'Lukas Hadri', 'Head of the Hadris', LOOK.lukas, LUKAS, [LUKAS.x + 4, LUKAS.z], ['Sit by the fire.', 'I was just going to take her a loaf.']),
    who('kl_gavro', 'Gavro', 'Ninety-seven', LOOK.gavro, GAVRO, [GAVRO.x + 4, GAVRO.z], ['I\'m feeling very well.', 'Mind the third step.'], (g) => !(at(g, CH) === 'speak' && spoken(g))),
    who('kl_gavro2', 'Gavro', 'The late', LOOK.gavro, LAID, [LAID.x + 4, LAID.z], ['Is everybody sitting down?'], (g) => at(g, CH) === 'speak' && spoken(g)),
    who('kl_nika', 'Nika', 'Ten years old', LOOK.nika, NIKA, [NIKA.x + 4, NIKA.z], ['He practises.', 'You\'ll do.']),
    who('kl_stessa', 'Stessa Koll', 'Keeper of the cheeses', LOOK.stessa, STESSA, [STESSA.x + 4, STESSA.z], ['Don\'t breathe on them.', 'That\'s somebody\'s aunt.']),
    who('kl_ruben', 'Ruben', 'Potter', LOOK.ruben, RUBEN, [RUBEN.x + 4, RUBEN.z], ['Mind the wet ones.', 'Sixty bowls.']),
    who('kl_ilsa', 'Ilsa Kord', 'Mason', LOOK.ilsa, ILSA, [ILSA.x + 4, ILSA.z], ['You cut it, you carry it.', 'Stop looking at the ceiling.']),
    who('kl_roza', 'Roza', 'Shepherd', LOOK.roza, ROZA, [FOLD.x, FOLD.z], ['Ninety-two. Ninety-three.', 'I\'m not stupid.']),
    who('kl_kostan', 'Kostan Dree', 'Deceased', LOOK.kostan, KOSTAN, [KOSTAN.x - 4, KOSTAN.z], ['Good girl, Dorit.', 'Is there anybody behind you?'], (g) => !!at(g, SH) && !['bell'].includes(at(g, SH)!) && !(over(g, SH) && f(g, 'klSheepEnd') === 'speech')),
    who('kl_kostan2', 'Kostan Dree', 'Alive, and drying the bowls', LOOK.kostan, { x: 2281.6, y: BROW, z: 6611.5 }, [MELIKA.x, MELIKA.z], ['Morning. Is it all right if I say morning?'], (g) => over(g, SH) && f(g, 'klSheepEnd') === 'speech'),
    who('kl_melika', 'Melika Dree', 'Keeps the Long House', LOOK.melika, MELIKA, [MELIKA.x - 4, MELIKA.z], ['The left one\'s better.', 'Everything\'s soup.']),
    who('kl_theo', 'Theo Marr', 'Clerk to the Assembly of Ostra', LOOK.theo, THEO, [THEO.x - 4, THEO.z - 1], ['I\'m admiring the figs.', 'There\'s no hurry at all.'], (g) => !over(g, SH)),
  ],
  dialogue: { kl_timo: timo, kl_anka: anka, kl_yanna: yanna, kl_lukas: lukas, kl_gavro: gavro, kl_gavro2: gavro, kl_nika: nika, kl_stessa: stessa, kl_ruben: ruben, kl_ilsa: ilsa, kl_roza: roza, kl_kostan: kostan, kl_kostan2: kostan, kl_melika: melika, kl_theo: theo },
  readables: pages,
  things: [
    { land: 'serra', id: 'klRoomT', x: BETWEEN.x, z: BETWEEN.z, y: BETWEEN.y, label: 'Look round the room', radius: 1.9, read: 'klRoom', look: 'none', when: (g) => at(g, WL) === 'room' && !f(g, 'klSeen') },
    { land: 'serra', id: 'klCoatT', x: BETWEEN.x + 1, z: BETWEEN.z, y: BETWEEN.y, label: 'Look in the coat', radius: 1.7, read: 'klCoat', look: 'none', when: (g) => at(g, WL) === 'room' && !!f(g, 'klSeen') },
    { land: 'serra', id: 'klRuleT', ...RULE, label: 'Read the custom', radius: 2.4, read: 'klRule', look: 'none', when: (g) => at(g, CH) === 'rule' },
    { land: 'serra', id: 'klStealT', ...WHEEL, label: 'Take Gavro\'s cheese', radius: 2.2, read: 'klSteal', look: 'none', when: (g) => at(g, CH) === 'steal' },
    { land: 'serra', id: 'klFuneralT', x: LAID.x + 1, y: LAID.y, z: LAID.z + 1, label: 'Take your place in the Hall', radius: 2.6, read: 'klFuneral', look: 'none', when: (g) => at(g, CH) === 'speak' && spoken(g) },
    { land: 'serra', id: 'klBellT', ...PEN, label: 'Look at the sheep\'s bell', radius: 2.4, read: 'klBell', look: 'none', when: (g) => at(g, SH) === 'bell' },
    ...HOPS.map((p, i) => ({ land: 'serra' as const, id: i ? 'klHopT' + i : 'klHopT', ...p, label: 'Follow the sheep', radius: 2.6, look: 'none' as const, when: (g: GameApi) => at(g, SH) === 'follow' && ewe(g) === i,
      use: (g: GameApi) => { g.toast(HOP_SAYS[i]); g.setFlag('klHop', i + 1); if (i === 2) g.setStage(SH, 'kostan'); } })),
  ],
  pieces: [
    { id: 'klEwePen', kind: 'ewe', ...PEN, ry: 0.7, when: (g) => ewe(g) === -1 },
    ...HOPS.map((p, i) => ({ id: 'klEwe' + i, kind: 'ewe' as const, x: p.x - 0.3, y: p.y, z: p.z - 0.2, ry: i === 0 ? -1.6 : Math.PI, when: (g: GameApi) => ewe(g) === i })),
    { id: 'klCairn', kind: 'cairn', x: 2241.5, z: 6616.5, ry: 0.3, when: (g) => over(g, SH) && f(g, 'klSheepEnd') === 'cairn' },
  ],
  shops: {
    kl_melika: { id: 'kl_melika', name: 'The Long House', owner: 'kl_melika', stock: [{ item: 'kl_ring', price: 4 }, { item: 'kl_soup', price: 7 }, { item: 'kl_ewe', price: 11 }], buyRate: () => 0.4, footer: () => 'She would like the spoons back.' } as ShopDef,
  },
};
