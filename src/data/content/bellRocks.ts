import type { DialogueTree, GameApi } from '../../game/api';
import type { Appearance } from '../../entities/humanoid';
import type { ItemDef } from '../items';
import type { NpcDef } from '../npcs';
import type { QuestDef } from '../quests';
import { at, type Marks } from './kit';
import type { Readable, RegionContent } from './types';
import { br, CLAPPER, HOUSE, LAMP_ROOM, LIGHT, STORE } from '../../world/bellRocks';

// THE BELL ROCKS, its people (the rocks are world/bellRocks.ts). The Rinks have kept the light for twelve generations. Two stories:
//
//   brLight, "The Wrong Light". Somebody's showing a second light, and a ship nearly followed it onto the rocks. It's Sietske Rink,
//     who's eighty-four. The lens has been cracked for thirty years. One night, twenty-six years ago, she could see a ship and the ship
//     couldn't see her, so she lit the Old Light as well. The Constance steered between the two. Now, when it blows from the
//     north, it's that night again, and she goes to bring them in.
//       log -> clapper -> sietske -> choose (`brLightEnd` = 'home' | 'two' | 'board') -> done
//     (Whether the Constance's people lived is in "A Candle for Each", moCandle, content/ambryMouth.ts. If you know, you can tell her.)
//   brJam, "The Ninth of October". Harke and Bauke haven't spoken since the marmalade. They're both good keepers, and it takes two men
//     to wind the light. Tjitske, who's ten, ate it.
//       bauke -> page -> choose (`brJamEnd` = 'own' | 'forge' | 'laugh') -> done
//
// The new lens is from Cullet (`cuEyeEnd`, content/cullet.ts).

const LI = 'brLight', JA = 'brJam';
const f = (g: GameApi, k: string) => g.flag(k);
const over = (g: GameApi, q: string) => at(g, q) === 'done';
const eye = (g: GameApi) => (over(g, 'cuEye') ? f(g, 'cuEyeEnd') : '');

const look = (o: Partial<Appearance>): Appearance => ({ skin: '#cfa084', hair: '#8a6a4a', eyes: '#5a7a8a', trousers: '#3a4250', boots: '#26221e', trim: '#d8d0bc', ...o }) as Appearance;
const LOOK = {
  kuil: look({ skin: '#b8805c', hair: '#3a3028', hairStyle: 2, facial: 2, tunic: '#26364e', trim: '#d8b04a', build: 1.15, age: 0.55 }),
  wybe: look({ skin: '#c48c6a', hair: '#a88a5a', hairStyle: 1, facial: 3, tunic: '#3a5266', trim: '#e8e0cc', build: 1.1, age: 0.55 }),
  sietske: look({ frame: 'f', skin: '#d8b49c', hair: '#f0ece4', hairStyle: 6, tunic: '#6a4a5a', trim: '#e8dcc8', cape: '#5a6a7a', lashes: true, build: 0.85, age: 0.95 }),
  tjitske: look({ frame: 'f', skin: '#d4a88c', hair: '#c89a5a', hairStyle: 5, tunic: '#c8602e', trim: '#f0e0c0', build: 0.8, age: 0.12 }),
  harke: look({ skin: '#cc987a', hair: '#5a4a3a', hairStyle: 0, facial: 1, tunic: '#5a6a4e', trim: '#d8d0b8', build: 1.2, age: 0.5 }),
  bauke: look({ skin: '#c89274', hair: '#7a4a2a', hairStyle: 2, facial: 3, tunic: '#7a5a3a', trim: '#d8d0b8', build: 0.95, age: 0.5 }),
};
type P3 = { x: number; y: number; z: number };
const who = (id: string, name: string, title: string, lk: Appearance, p: P3, to: [number, number], barks: string[], when?: (g: GameApi) => boolean): NpcDef =>
  ({ land: 'serra', id, name, title, look: lk, schedule: [{ from: 0, to: 24, at: [p.x, p.z], face: to, anim: 'idle', y: p.y }], barks, ...(when ? { when } : {}) }) as NpcDef;
const KUIL = { ...br(3.4, 39.4), y: 17 }, WYBE = { ...br(LIGHT.u + 0.5, LIGHT.v + 7.2), y: LAMP_ROOM }, SIETSKE = br(-15.4, 5.4), TJITSKE = br(-6.8, 17.6), HARKE = br(-22.2, 7.2), BAUKE = br(STORE.u0 - 1.6, 9.4);
const LOG = br(-21, HOUSE.v0 + 2.6), OLD = { ...br(CLAPPER.u - 1.6, CLAPPER.v + 0.6), y: CLAPPER.y }, BOARD = br(-12.6, 9.4);
const pages: Record<string, Readable> = {};

// ================================================================ The Wrong Light

const kuil: DialogueTree = {
  start: (g) => { const s = at(g, LI); return !s ? 'hi' : s === 'choose' ? 'c1' : s === 'done' ? 'z1' : 'w1'; },
  nodes: {
    hi: { text: `Captain Kuil, of the Harbour Board. Are you anybody? You're not a Rink. Good. Come here and tell me how many lighthouses you can see.`, options: [
      { text: `One. And half of one, over there.`, next: 'h1' },
      { text: `I've just got here.` },
    ] },
    h1: { text: `Last Thursday I saw two. I was coming up from the Cane Coast in the dark, with a northerly behind me and forty people asleep below. There was a light where it ought to be, and a better one next to it. So I steered for the better one. I heard the bell just in time. I took the paint off her.`, next: 'h2' },
    h2: { text: `And I'm the third this winter. There's a word for people who put a light on the wrong rock. Twelve generations these Rinks have been here, and I've come to say it to their faces. And do you know what they gave me? Soup.`, options: [
      { text: `What do they say about it?`, next: 'h3' },
    ] },
    h3: { text: `They say they've seen nothing. It's in the log. "Nothing seen." You go and read it. The log's in the house, in the room with the bunks. You tell me if that looks like a man who's seen nothing.`, effect: (g) => g.setStage(LI, 'log') },
    w1: { text: `I've got till the next packet, and then I write my report. I've sharpened the pencil.` },
    c1: { text: `Well? You've been over there. I saw you on the planks. Who is it?`, options: [
      { text: `It's the old lady. She's eighty-four, and she thinks it's twenty-six years ago.`, next: 'b1', moral: { id: 'brLight:board', a: 0, tr: { honesty: 3, compassion: -1 }, npc: { br_kuil: 15, br_wybe: -20 } } },
      { text: `I'm not ready to say.` },
    ] },
    b1: { speaker: 'narrator', text: `He'd got his mouth open to shout. He shuts it. He looks up at the house, where somebody's put a lamp in the kitchen window, although it's the middle of the day.`, next: 'b2' },
    b2: { text: `She gave me the soup. She asked me if I'd come far. Oh, damn it. I was looking forward to a wrecker.`, next: 'b3' },
    b3: { text: `I can't leave it. You see that? I had forty people asleep. It'll have to be the Board's men out here, three of them, with a rota. And they'll get their new glass at once, because it'll be the Board that's asking. Thirty years that family's been writing letters. I've seen the drawer.`, next: 'b4' },
    b4: { speaker: 'narrator', text: `The Rinks go on the Friday boat. There's surprisingly little of it, for twelve generations. Wybe carries his mother down the steps. She looks back over his shoulder at the tower the whole way, and she says, "Who's got the light?" And he says, "They've got it, Mam. There's three of them." And she says, "Three!"`, effect: (g) => { g.setFlag('brLightEnd', 'board'); g.addMarks(60); g.setStage(LI, 'done'); } },
    z1: { text: (g) => (f(g, 'brLightEnd') === 'board' ? `I'm stopping till my three men have learned the stairs. It's a good light now. You can see it from Murra. The girl wouldn't go. She's signed on with me, and I've put her down as twelve. I go and see the old lady, in Ambry Mouth. She's got a room with a window. She gets up in the night and tries the doors, looking for the steps.` : f(g, 'brLightEnd') === 'two' ? `White over red, and you come straight in. A child could do it. I've written it up as the Rink Lights. It's going in the pilot book. Twenty-six years that was sitting in a kitchen!` : `"Lamp left burning by oversight. Has been dealt with." That's my report. It's the first lie I've ever told the Board, and I've put it in ink. Is there any more of that soup?`) },
  },
};
pages.brLog = {
  title: 'The log of the light',
  body: () => `"Lit at dusk. Wound at eight, at midnight and at four. Wind south-west. Two brigs and a smack. Nothing seen. W. Rink."

It's like that for pages. He's got a nice clear hand.

"Wind south. Nothing seen."
"Wind west. A whale, we think. Nothing seen."
"Wind NORTH. Nothing seen."

He's leaned on the pen for that one. It's gone through to the page underneath. You turn back. There were three northerlies this winter, and he's done the same thing for every one.

Somebody else has written along the bottom, in pencil, in big round letters.

"Grandmam's slippers was wet again."`,
  effect: (g) => { if (at(g, LI) === 'log') g.setStage(LI, 'clapper'); },
};
pages.brOld = {
  title: 'The Old Light',
  body: () => `It's half a tower. The wind's had the rest. There's an iron basket up on a plinth in the middle, with cold ash in it.

It's been laid by somebody who knew what they were doing. The coals are banked on the side away from the weather. There's a bucket of sand by it, in case. The can of oil's been wiped, so that it won't drip.

There's a bench under the wall, with a cushion on it. On the bench there's a pair of slippers, blue ones, very wet, set neatly side by side. There's a flask of soup. There are five cups.`,
  effect: (g) => { if (at(g, LI) === 'clapper') g.setStage(LI, 'sietske'); },
};
const sietske: DialogueTree = {
  start: (g) => { const s = at(g, LI); return s === 'sietske' ? 'a1' : s === 'choose' ? 'c1' : s === 'done' ? 'z1' : 'hi'; },
  nodes: {
    hi: { text: `Have you come far? Sit down, there's soup. I'm Sietske. That's my chair, but you can have it. Which way's the wind?`, options: [
      { text: `It isn't blowing much.`, next: 'h1' },
      { text: `I won't stop, thank you.` },
    ] },
    h1: { text: `That's good. I don't like it in the north.` },
    a1: { text: `Have you come far? Sit down, there's soup.`, options: [
      { text: `Are these your slippers, Mrs Rink?`, next: 'a2' },
    ] },
    a2: { text: `Oh, you've found them. I wondered. I had to come back in my stockings. You can't run on those planks in slippers.`, next: 'a3' },
    a3: { text: `There's a ship out there. She's called the Constance. I can see her, from the gallery, I can see her lamps. She can't see me. It's this glass. It's cracked, I've written to them and written to them, it doesn't throw as far as the bell. So I thought, I'll light the old one as well. Two's better than one. Two, she'll have to see.`, next: 'a4' },
    a4: { speaker: 'narrator', text: `She's got hold of your sleeve. Her hands are very strong.`, next: 'a5' },
    a5: { text: `Only she's got to come in, you see. I've put cups out. There's a captain and four men. I keep looking, and she's not come in. Has she come in? Did you see her on your way?`, options: [
      { text: `I'll go and find out.`, next: 'a6' },
    ] },
    a6: { text: `Would you? You are good. Wybe's up at the lamp, he'll know. He goes very quiet when I ask him.`, effect: (g) => g.setStage(LI, 'choose') },
    c1: { text: `Have you come far? Is it blowing? Did you see a ship?`, options: [
      { text: `The Constance is in, Mrs Rink. All five of them got home. I've met the captain. Her name's Oda.`, next: 't1', cond: (g) => over(g, 'moCandle'), moral: { id: 'brLight:home', a: 2, tr: { compassion: 3, honesty: 2 }, npc: { br_sietske: 25, br_wybe: 25 } } },
      { text: `She's in, Mrs Rink. The Constance is in.`, next: 'l1', cond: (g) => !over(g, 'moCandle'), moral: { id: 'brLight:home', a: 1, tr: { compassion: 3, honesty: -2 }, npc: { br_sietske: 25, br_wybe: 15 } } },
      { text: `I'm still finding out.` },
    ] },
    t1: { speaker: 'narrator', text: `She stops. For a moment there's somebody quite different looking at you, very clear and very tired, who's kept a light for forty years. "All of them?" she says. "The boat line parted. I heard it go."`, next: 't2' },
    t2: { speaker: 'narrator', text: `You tell her. Harm, who builds boats now and whistles. The captain, who thought they'd drowned, and lit a candle for each of them. Wybe's come down for the soup, and he's standing in the door with his hand flat on the wall. Nobody's told him, either.`, next: 'l3' },
    l1: { speaker: 'narrator', text: `"All of them?" she says. "The captain and the four?" Wybe's come down for the soup. He's standing in the door, and he looks at you, and you can see him start to say something.`, next: 'l2' },
    l2: { speaker: 'narrator', text: `"All of them, Mam," he says. "They've had their supper."`, next: 'l3' },
    l3: { speaker: 'narrator', text: `She lets go of your sleeve. "Well," she says. "They might have come up and said." And she sits back in the chair, and shuts her eyes, and she's asleep before you've moved.`, next: 'l4' },
    l4: { speaker: 'narrator', text: `That evening he gets the white paint and climbs up on the table. On the wall over the hearth, where she'll see it first thing if she gets up in the night, he puts it in letters a foot high. THE CONSTANCE IS IN. ALL HANDS. The next northerly, she comes out in her shawl, and reads it, and goes back to bed.`, effect: (g) => { g.setFlag('brLightEnd', 'home'); g.addMarks(60); g.setStage(LI, 'done'); } },
    z1: { text: (g) => (f(g, 'brLightEnd') === 'home' ? `Have you come far? Did you hear? The Constance is in! It's on the wall.` : `I've got my own light, did they tell you? It's the red one. I do it every night at dusk. That boy holds my arm. I told them years ago, two's better than one.`) },
  },
};
const wybe: DialogueTree = {
  start: (g) => { const s = at(g, LI); return s === 'choose' ? 'c1' : s === 'done' ? 'z1' : 'hi'; },
  nodes: {
    hi: { text: (g) => `Forty-eight steps, and you'll feel every one tomorrow. Wybe Rink. I'm the twelfth. That's the lens. ${eye(g) === 'tell' ? 'They\'re pouring us a new one, in Cullet. They\'ve done it twice. They say it\'s worth waiting for.' : eye(g) === 'land' ? 'There\'s a new one coming, from Cullet. We\'ve to put it in on its side, they were very firm about that. They\'re sending a boy with it.' : eye(g) === 'break' ? 'We had a new one coming. It broke. There was a letter. I read it four times, to see if it said anything else.' : 'You see the crack? It\'s been like that since I was twenty-one.'}`, options: [
      { text: `Why's the tower in stripes?`, next: 'h1' },
      { text: `Have you seen another light out there?`, next: 'h2', cond: (g) => !!at(g, LI) },
      { text: `It's a good view.` },
    ] },
    h1: { text: `Every keeper puts four blocks' height on it. That's the rule. You use what the sea brings you. My great-gran got a wreck with a hold full of bottles. My grandfather got one with nothing but blue paint. I haven't done mine. I look at it and I think, what'll I say I was made of?` },
    h2: { text: `Nothing seen. It's in the log.` },
    c1: { text: `So you've been over. You've seen the cups.`, options: [
      { text: `How long have you known?`, next: 'c2' },
    ] },
    c2: { text: `Since the first time. Since the real time. I was twenty-five, I was up here winding. I saw the second light come up on the Clapper, and I saw the ship turn for it. She steered between them. There isn't a between. It's all rock. It was the best light my mother ever made.`, next: 'c3' },
    c3: { text: `She never spoke about it. She took up knitting. And then two winters ago the wind went round to the north, and she came down to breakfast in wet slippers and asked me if they were in. I ought to have told the Board. I ought to have locked the door. I went and wiped the oil can, so she wouldn't slip.`, options: [
      { text: `She was right, though. Two lights are better than one, if one of them's red and you keep them in line.`, next: 'w1', moral: { id: 'brLight:two', a: 2, tr: { courage: 2, honesty: 2, compassion: 1 }, npc: { br_wybe: 20, br_kuil: 10, br_sietske: 10 } } },
      { text: `I need to think about this.` },
    ] },
    w1: { text: `Say that again. No. Wait. If you had the white one here, and a red one on the Clapper, low down. And you came in with the one right over the other.`, next: 'w2' },
    w2: { speaker: 'narrator', text: `He's drawing it on the glass with his finger. He draws it twice. There's a line of deep water that runs in past all four rocks, and nobody's ever been able to find it in the dark, and it's there under his fingertip, as straight as a plank.`, next: 'w3' },
    w3: { text: `She had it. She had it that night, and she only got the colour wrong. But I'd have to tell Kuil how I came by it. He'll write it down. It'll go on the Board in the kitchen, with our name next to it. "Constance. S. Rink."`, options: [
      { text: `Yes. It will.`, next: 'w4' },
    ] },
    w4: { speaker: 'narrator', text: `He tells the Captain all of it, at the kitchen table, and Kuil has to ask her himself, because that's the law. She understands him. It takes most of the afternoon. She sits there with her hands in her lap, and she knows exactly what she did, and nobody can do anything about it but stay in the room.`, next: 'w5' },
    w5: { speaker: 'narrator', text: `By the morning she's lost it again. She wants to know why everybody looks so tired. There's red glass on the packet by the end of the week. The first night it's lit, she does it herself, in her blue slippers, with Tjitske on one side of her and a captain of the Harbour Board on the other.`, effect: (g) => { g.setFlag('brLightEnd', 'two'); g.addMarks(60); g.setStage(LI, 'done'); } },
    z1: { text: (g) => (f(g, 'brLightEnd') === 'home' ? `She slept through the last one. I sat up in case. I had the kettle on, and nobody came down, and it got light. I'd forgotten you could just sit there and listen to it blow.` : `Two white marks, one over the other, and nobody's touched a rock since. I've started on my course, too. I'm doing it in red glass. It's a swine to cut.`) },
  },
};
pages.brBoard = {
  title: 'The Board',
  body: (g) => `It takes up the whole wall. White paint on black, in twelve different hands.

"The Good Intent. All lost." "The Marigold. All lost but a goat." "Two Brothers. One saved." "A boat, no name." "The Halcyon. All saved, and stopped a fortnight, and ate everything."

There are a hundred and six of them. They get further apart as you go down.

Near the bottom there's one with no comment after it at all. "The Constance."${over(g, LI) && f(g, 'brLightEnd') === 'home' ? (over(g, 'moCandle') ? ' Somebody\'s added to it, in fresh paint. "All saved. We didn\'t know."' : ' Somebody\'s added to it, in fresh paint. "In."') : over(g, LI) && f(g, 'brLightEnd') === 'two' ? ' Now there is one. "S. Rink. And the Rink Lights, S. Rink."' : ''}

Next to the door there's a string with a piece of chalk on it, for the day.`,
};

// ================================================================ The Ninth of October

const harke: DialogueTree = {
  start: (g) => { const s = at(g, JA); return !s ? 'hi' : s === 'choose' ? 'c1' : s === 'done' ? 'z1' : 'w1'; },
  nodes: {
    hi: { text: `Are you going outside? Would you tell Bauke it's his turn to do the brass?`, options: [
      { text: `Can't you tell him?`, next: 'h1' },
      { text: `I'm not going that way.` },
    ] },
    h1: { text: `We're not speaking. We haven't spoken since the ninth of October.`, next: 'h2' },
    h2: { text: `It takes two men to wind that light. It's three times a night, forty turns, one on each handle. We've done it in perfect silence for eleven weeks. It's gone very smoothly, I will say that.`, options: [
      { text: `What happened on the ninth of October?`, next: 'h3' },
    ] },
    h3: { text: `He knows what happened. My sister sent me a jar of marmalade. Orange. It came all the way from Ostra. I was saving it. I'd look at it in the evenings. And on the ninth I came off watch, and it was on the shelf, exactly where it always was. And it was clean.`, next: 'h4' },
    h4: { text: `He'd WASHED it. That's what I can't get over. You ask him. You go and ask him what he did. He'll be round by the oil store, thinking he's right.`, effect: (g) => g.setStage(JA, 'bauke') },
    w1: { text: `What did he say? No, I don't want to know. What was his face like?` },
    c1: { text: `Well? Has he owned up?`, options: [
      { text: `Tjitske ate it. She washed the jar because she was sorry.`, next: 'g1', moral: { id: 'brJam:laugh', a: 0, tr: { honesty: 2 }, npc: { br_harke: 10, br_tjitske: -10 } } },
      { text: `Not yet.` },
    ] },
    g1: { speaker: 'narrator', text: `He looks at you. His face goes through several things, one after another. Then he walks out of the house, and round to the oil store, and he and Bauke stand there looking at each other with the whole of eleven weeks in between them.`, next: 'g2' },
    g2: { speaker: 'narrator', text: `"It was the CHILD," says Harke. "I TOLD you it wasn't me," says Bauke. "You didn't," says Harke, "you weren't speaking to me." There's a pause. Then one of them makes a noise like a kettle, and after that they have to hold on to the wall. It takes them a good while to notice Tjitske, who's sat down behind a barrel and pulled her hat over her face.`, effect: (g) => { g.setFlag('brJamEnd', 'laugh'); g.addMarks(45); g.setStage(JA, 'done'); } },
    z1: { text: (g) => (f(g, 'brJamEnd') === 'own' ? `She came and stood in front of me with her hat in her hands. I've never been so frightened. I thought somebody'd died. I said, "Was it nice?" And she said, "Yes," and burst into tears.` : f(g, 'brJamEnd') === 'forge' ? `He's apologised! It was in the log. It was very handsome. He'd even spelled marmalade wrong, the way he does. I wrote one back. Well, I must have. It's got my name on it.` : `He's talking all the time, now. He talks while we're winding. He's got eleven weeks of it saved up. I sometimes think about October.`) },
  },
};
const bauke: DialogueTree = {
  start: (g) => { const s = at(g, JA); return s === 'bauke' ? 'a1' : s === 'done' ? 'z1' : 'hi'; },
  nodes: {
    hi: { text: `Bauke. I do the oil. If you see a big man with a face like a shut door, that's Harke. I've nothing to say about him.` },
    a1: { text: `He's sent somebody. He's sent a STRANGER. What does he want?`, options: [
      { text: `He says you ate his marmalade.`, next: 'a2' },
    ] },
    a2: { text: `I don't LIKE marmalade! I've known that man nineteen years. I married his cousin. You'd think he'd have noticed I don't like marmalade.`, next: 'a3' },
    a3: { text: `I came off watch on the ninth of October, and I said, "Good morning, Harke." And he looked at me as if I'd shot his dog. So I thought, right. If he's not going to say what it is, I'm not going to ask. That was eleven weeks ago. I still say good morning. I do it in my head.`, next: 'a4' },
    a4: { text: `You want to know about the ninth? It's all in the kitchen. The child writes her own log. She does the whole thing, wind and weather. It's behind the shutter. She thinks nobody knows about it. Everybody knows about it.`, effect: (g) => g.setStage(JA, 'page') },
    z1: { text: (g) => (f(g, 'brJamEnd') === 'own' ? `Harke gave me half the new jar. I ate it. I ate it all, on a spoon, looking him in the eye. It was horrible. It was the nicest thing anybody's done for me since the wedding.` : f(g, 'brJamEnd') === 'forge' ? `He wrote me a page and a half. He said he'd missed my singing. I don't sing. I'll have to start.` : `A CHILD! She'd got it all over her log! We could've read it any time!`) },
  },
};
pages.brPage = {
  title: 'The Log of T. Rink (PRIVATE)',
  body: () => `"October 8. Wind west. Bauke fell over a bucket. Nothing seen."

"October 9. Wind not much. I had some of Harkes marmalade. I only had a bit and then I had another bit to make it level. Then I had to keep going. It was VERY NICE. I washed the jar so it would look like it had never had any in."

There's a thumbprint next to that, orange, and very clear.

"October 10. H and B not talking. I dont know why."

"October 11. I know why."

"October 12. If I say, they will both be cross with ME. If I dont say, they will stop soon."

"October 30. They havent stopped."

"November 19. I said good morning Bauke in Harkes voice. It didnt work."`,
  effect: (g) => { if (at(g, JA) === 'page') g.setStage(JA, 'choose'); },
};
const tjitske: DialogueTree = {
  start: (g) => { const s = at(g, JA); return s === 'choose' ? 'c1' : s === 'done' ? 'z1' : 'hi'; },
  nodes: {
    hi: { text: `I'm Tjitske. I'm the thirteenth. I'm going to do my bit of the tower in shells. This is the garden. We brought all the dirt here in buckets. That's a cabbage. We've only got the one that worked.`, options: [
      { text: `What's it like, living here?`, next: 'h1' },
      { text: `It's a good cabbage.` },
    ] },
    h1: { text: `It's good. There's four grown-ups, and two of them don't talk, and one of them only talks about boats. So there's my dad. And there's a seal.` },
    c1: { text: `You've read it. I can tell. You went pink.`, options: [
      { text: `You'll have to tell them, you know. I'll come in with you.`, next: 'o1', moral: { id: 'brJam:own', a: 1, tr: { honesty: 3 }, npc: { br_tjitske: 15 } } },
      { text: `You can do voices. Can you do handwriting?`, next: 'f1', moral: { id: 'brJam:forge', a: 0, tr: { honesty: -2, compassion: 1 }, npc: { br_tjitske: 20 } } },
      { text: `I haven't decided what to do.` },
    ] },
    o1: { text: `Both of them? At once? Will you stand at the front?`, options: [
      { text: `I'll stand next to you.`, next: 'o2' },
    ] },
    o2: { speaker: 'narrator', text: `She does it with her eyes shut, all in one breath, and she tells them the date and the wind direction. When she's finished, nobody says anything. Harke gets down on one knee, which takes him a moment, and he blows his nose. "Eleven weeks," he says. "You've been carrying that about for eleven weeks? On your own?"`, next: 'o3' },
    o3: { speaker: 'narrator', text: `And then he looks up at Bauke, and he says, "I ought to have asked you." It's the hardest thing anybody says on the Bell Rocks that winter. "Yes, you ought," says Bauke. "Good morning, Harke."`, effect: (g) => { g.setFlag('brJamEnd', 'own'); g.addMarks(45); g.setStage(JA, 'done'); } },
    f1: { text: `I can do Dad's, and I can do both of theirs. Harke leans over backwards. Bauke doesn't know how to spell marmalade. Nobody's ever ASKED me to before.`, next: 'f2' },
    f2: { speaker: 'narrator', text: `It takes her an hour, with her tongue sticking out. "Dear Harke, I am sory about the marmelade and about everything. You are a good winder." And on the next page, leaning over backwards, "Dear Bauke, I should have asked. I miss your singing."`, next: 'f3' },
    f3: { speaker: 'narrator', text: `At eight o'clock they go up to wind the light, one after the other, and each of them stops at the log. You can hear it from the bottom of the stairs. There's forty turns of nothing at all. Then somebody coughs. Then somebody says, very stiffly, "What singing?"`, effect: (g) => { g.setFlag('brJamEnd', 'forge'); g.addMarks(45); g.setStage(JA, 'done'); } },
    z1: { text: (g) => (f(g, 'brJamEnd') === 'own' ? `I'm to do the brass till March. It's fair. Harke's sister's sent another jar. It's got my name on it as well!` : f(g, 'brJamEnd') === 'forge' ? `Don't tell them. It's going really well. Harke wants to know what song it was. I'm making one up.` : `You TOLD on me. I'd have told on me, I was nearly ready. They laughed so much that Bauke was sick. I'm not talking to you. I'm going to do it till March.`) },
  },
};

const items: ItemDef[] = [];

export const BELL_ROCKS_CONTENT: RegionContent = {
  id: 'bellrocks', items,
  quests: {
    [LI]: {
      id: LI, name: 'The Wrong Light', region: 'hill', depth: 'quest',
      notes: (g, s) => (s === 'log' ? `Three ships this winter have seen a second light on the Bell Rocks and nearly followed it onto them. Captain Kuil of the Harbour Board thinks the Rinks are wreckers. He says to read the lighthouse log.`
        : s === 'clapper' ? `Wybe Rink has written "Nothing seen" for every northerly this winter, and he's nearly put the pen through the paper. A child's written underneath that her grandmother's slippers were wet. The Old Light's on the last rock, the Clapper, over the plank bridges.`
          : s === 'sietske' ? `Somebody's been lighting the fire basket in the Old Light. They left a pair of blue slippers there, and five cups.`
            : s === 'choose' ? `Twenty-six years ago Sietske Rink lit the Old Light to help a ship called the Constance, because the great lens is cracked. The ship steered between the two lights and struck. When the wind's in the north, she thinks it's that night again. I could tell her the Constance is in. I could tell Captain Kuil. Or I could talk to Wybe, up at the lamp.`
              : f(g, 'brLightEnd') === 'home' ? `Sietske's been told that the Constance is in, with all hands. Wybe painted it on the kitchen wall, and she sleeps through the northerlies now.` : f(g, 'brLightEnd') === 'two' ? `There's a red light on the Clapper now, and a white one on the tower. A ship that keeps one over the other comes in safe. They're called the Rink Lights. Sietske had to be told what she did, once.` : `I told Captain Kuil. The Rinks have left the Bell Rocks after twelve generations, and three men from the Harbour Board keep the light.`),
      objectives: (_g, s) => (s === 'log' ? [{ text: 'Read the log, in the bunk room of the keepers\' house', marker: 'brLogT' }] : s === 'clapper' ? [{ text: 'Look round the Old Light, across the plank bridges', marker: 'brOldT' }] : s === 'sietske' ? [{ text: 'Talk to Sietske Rink in the kitchen', marker: 'br_sietske' }] : s === 'choose' ? [{ text: 'Tell Sietske the Constance is in', marker: 'br_sietske' }, { text: 'Or talk to Wybe, at the top of the tower', marker: 'br_wybe' }, { text: 'Or tell Captain Kuil who it is', marker: 'br_kuil' }] : []),
      marks: (_g, s): Marks => (!s ? { br_kuil: '!' } : s === 'sietske' ? { br_sietske: '?' } : s === 'choose' ? { br_sietske: '?', br_wybe: '?', br_kuil: '?' } : {}),
      walk: { cast: ['br_kuil', 'br_sietske', 'br_wybe'] },
    },
    [JA]: {
      id: JA, name: 'The Ninth of October', region: 'hill', depth: 'quest',
      notes: (g, s) => (s === 'bauke' ? `Harke and Bauke wind the light together, three times a night, and they haven't spoken for eleven weeks. Harke says Bauke ate his marmalade and washed the jar. Bauke's by the oil store.`
        : s === 'page' ? `Bauke doesn't like marmalade. He's never been told what he's supposed to have done. He says Tjitske keeps her own log, behind the kitchen shutter.`
          : s === 'choose' ? `Tjitske ate the marmalade. She's ten, and she's been too frightened to say so for eleven weeks. I could go in with her while she tells them. She's also very good at other people's handwriting. Or I could just tell Harke.`
            : f(g, 'brJamEnd') === 'own' ? `Tjitske told them both herself. Harke and Bauke are speaking again.` : f(g, 'brJamEnd') === 'forge' ? `Tjitske forged two very good apologies in the log. Harke and Bauke are speaking again, and Bauke's going to have to learn to sing.` : `I told Harke it was Tjitske. He and Bauke laughed till they were ill, and she isn't talking to me.`),
      objectives: (_g, s) => (s === 'bauke' ? [{ text: 'Talk to Bauke, by the oil store', marker: 'br_bauke' }] : s === 'page' ? [{ text: 'Find Tjitske\'s log, behind the kitchen shutter', marker: 'brPageT' }] : s === 'choose' ? [{ text: 'Talk to Tjitske, in the garden', marker: 'br_tjitske' }, { text: 'Or tell Harke who it was', marker: 'br_harke' }] : []),
      marks: (_g, s): Marks => (!s ? { br_harke: '!' } : s === 'bauke' ? { br_bauke: '?' } : s === 'choose' ? { br_tjitske: '?', br_harke: '?' } : {}),
      walk: { cast: ['br_harke', 'br_bauke', 'br_tjitske'] },
    },
  } as Record<string, QuestDef>,
  npcs: [
    who('br_kuil', 'Captain Ysbrand Kuil', 'Of the Harbour Board', LOOK.kuil, KUIL, [KUIL.x - 3, KUIL.z + 5], ['I counted two!', 'Soup. They gave me soup.']),
    who('br_wybe', 'Wybe Rink', 'Keeps the light, the twelfth', LOOK.wybe, WYBE, [WYBE.x, WYBE.z + 6], ['Nothing seen.', 'One hand for yourself.'], (g) => !(over(g, LI) && f(g, 'brLightEnd') === 'board')),
    who('br_sietske', 'Sietske Rink', 'Kept the light, the eleventh', LOOK.sietske, SIETSKE, [SIETSKE.x + 4, SIETSKE.z + 1], ['Have you come far?', 'Which way\'s the wind?'], (g) => !(over(g, LI) && f(g, 'brLightEnd') === 'board')),
    who('br_tjitske', 'Tjitske Rink', 'Going to be the thirteenth', LOOK.tjitske, TJITSKE, [TJITSKE.x + 5, TJITSKE.z], ['That\'s a cabbage.', 'There\'s a seal.']),
    who('br_harke', 'Harke', 'Winds the light', LOOK.harke, HARKE, [HARKE.x + 5, HARKE.z], ['We\'re not speaking.', 'He\'d WASHED it.']),
    who('br_bauke', 'Bauke', 'Oil, and the other handle', LOOK.bauke, BAUKE, [BAUKE.x - 5, BAUKE.z], ['I\'ve nothing to say about him.', 'I don\'t even like marmalade.']),
  ],
  dialogue: { br_kuil: kuil, br_wybe: wybe, br_sietske: sietske, br_tjitske: tjitske, br_harke: harke, br_bauke: bauke },
  readables: pages,
  things: [
    { land: 'serra', id: 'brLogT', ...LOG, label: 'Read the log', radius: 2, read: 'brLog', look: 'none', when: (g) => at(g, LI) === 'log' },
    { land: 'serra', id: 'brOldT', ...OLD, label: 'Look round', radius: 2.6, read: 'brOld', look: 'none', when: (g) => at(g, LI) === 'clapper' },
    { land: 'serra', id: 'brBoardT', ...BOARD, label: 'Read the Board', radius: 1.8, read: 'brBoard', look: 'none' },
    { land: 'serra', id: 'brPageT', ...br(-14.6, HOUSE.v0 + 1.8), label: 'Look behind the shutter', radius: 1.8, read: 'brPage', look: 'none', when: (g) => at(g, JA) === 'page' },
  ],
  shops: {},
};
