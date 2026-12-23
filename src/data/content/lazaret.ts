import type { DialogueTree, GameApi } from '../../game/api';
import type { Appearance } from '../../entities/humanoid';
import type { ItemDef } from '../items';
import type { NpcDef } from '../npcs';
import type { QuestDef } from '../quests';
import { at, type Marks } from './kit';
import type { Readable, RegionContent } from './types';
import { CHAPEL, HALVES, inCell, LAZARET, PATIENCE, SHED, SMOKE, YARD } from '../../world/lazaret';

// THE LAZARET, its people (the island is world/lazaret.ts). Two stories:
//
//   lzForty, "The Forty-First Day". The Patience came up from the Cane Coast sixty-three days ago with fifty-eight people aboard.
//     Two hundred years back the banks shipped their families south for debt. They've brought the keys of the houses. There's no
//     fever. Dr Hartog keeps hearing a cough, and every cough starts the forty days again. The Council wrote to her: if the
//     Patience lands, the Lazaret's money stops, and there are fourteen people in the cells with nowhere to go.
//       doctors -> book -> gillis -> choose (`lzFortyEnd` = 'sign' | 'bell' | 'stay') -> done
//   lzDear, "Dear Mother". Goos Hamming smokes the letters. Twelve years ago one came for a boy who'd died the night before, and
//     it asked if he was warm enough. Goos wrote back that he was. He's written every month since. His mother's come to visit.
//     (She's known since the third letter. Pieter never once asked after her knees.)
//       box -> stone -> choose (`lzDearEnd` = 'mask' | 'tell' | 'stone') -> done

const FO = 'lzForty', DE = 'lzDear';
const f = (g: GameApi, k: string) => g.flag(k);
const over = (g: GameApi, q: string) => at(g, q) === 'done';

const look = (o: Partial<Appearance>): Appearance => ({ skin: '#d0a080', hair: '#5a4432', eyes: '#4a5a6a', trousers: '#4a4640', boots: '#2e2620', trim: '#c8b89a', ...o }) as Appearance;
const LOOK = {
  lieve: look({ frame: 'f', skin: '#d8ac90', hair: '#8a8278', hairStyle: 6, tunic: '#33466a', trim: '#e8e4da', lashes: true, build: 0.95, age: 0.65 }),
  sybren: look({ skin: '#cc9878', hair: '#d8d4ca', hairStyle: 0, facial: 3, tunic: '#a8703a', trim: '#e8dcc0', build: 1.15, age: 0.8 }),
  tjerk: look({ skin: '#c48e6a', hair: '#3a2e24', hairStyle: 0, facial: 1, tunic: '#4a3a52', trim: '#d8d0c0', build: 1.05, age: 0.45 }),
  goos: look({ skin: '#b88860', hair: '#4a4038', hairStyle: 2, tunic: '#5a4a3e', trim: '#8a7a64', apron: true, gloves: '#2e2620', build: 0.95, age: 0.55 }),
  josefa: look({ frame: 'f', skin: '#7a4a30', hair: '#2a201a', hairStyle: 5, eyes: '#3a2a1e', tunic: '#a83a2e', trim: '#e8c860', lashes: true, build: 1.1, age: 0.6 }),
  amos: look({ skin: '#6a3e28', hair: '#1a1410', hairStyle: 1, eyes: '#3a2a1e', tunic: '#3a6a5a', trim: '#e8d8a8', build: 0.85, age: 0.1 }),
  gillis: look({ skin: '#d0a88c', hair: '#e8e4da', hairStyle: 2, facial: 2, tunic: '#6a7a5a', trim: '#a8a890', build: 0.95, age: 0.85 }),
  geertje: look({ frame: 'f', skin: '#d4a486', hair: '#e8e4dc', hairStyle: 3, tunic: '#5a4a6a', trim: '#e0d8c8', cape: '#3a3046', lashes: true, build: 1.05, age: 0.85 }),
};
type P3 = { x: number; y: number; z: number };
const who = (id: string, name: string, title: string, lk: Appearance, p: P3, to: [number, number], barks: string[], when?: (g: GameApi) => boolean): NpcDef =>
  ({ land: 'serra', id, name, title, look: lk, schedule: [{ from: 0, to: 24, at: [p.x, p.z], face: to, anim: 'idle', y: p.y }], barks, ...(when ? { when } : {}) }) as NpcDef;
const Y = LAZARET.y, MID = (HALVES.x0 + HALVES.x1) / 2;
const LIEVE = { x: MID - 5.6, y: Y, z: HALVES.z1 + 3 }, SYBREN = { x: MID + 4.8, y: Y, z: HALVES.z1 + 3 }, TJERK = { x: (CHAPEL.x0 + CHAPEL.x1) / 2 + 0.5, y: Y, z: CHAPEL.z0 + 4 }, GOOS = { x: SMOKE.x1 - 2.4, y: Y, z: 7647.6 };
const JOSEFA = { x: PATIENCE.x + 0.5, y: PATIENCE.deck, z: PATIENCE.z - 1.4 }, AMOS = { x: PATIENCE.x + 2.4, y: PATIENCE.deck, z: PATIENCE.z - 0.6 }, GILLIS = inCell(9, 2.6, 1.2), GEERTJE = { x: SHED.x + 1.5, y: Y, z: SHED.z + 3.6 };
const DAYBOOK = { x: CHAPEL.x1 - 1.6, y: Y, z: CHAPEL.z0 + 3 }, LETTERS = { x: 3545.4, y: Y, z: 7648.4 }, STONE = { x: YARD.x0 + 26.5, y: Y, z: YARD.z0 + 10.6 };
const pages: Record<string, Readable> = {};

// ================================================================ The Forty-First Day

const josefa: DialogueTree = {
  start: (g) => { const s = at(g, FO); return !s ? 'hi' : s === 'choose' ? 'c1' : s === 'done' ? 'z1' : 'w1'; },
  nodes: {
    hi: { text: `That's far enough, or they'll make you stop here with us. Josefa Blackett. I'm not the captain. I've got the list, so people think I'm in charge.`, options: [
      { text: `Is there fever aboard?`, next: 'h1' },
      { text: `I'll keep back.` },
    ] },
    h1: { text: `There's fifty-eight of us, and sixty-three days, and nobody's had so much as a runny nose. The forty were up three weeks ago. And that doctor comes down the steps, and says somebody's coughed, and it starts again from one.`, next: 'h2' },
    h2: { text: `Who coughed? She never says. I've had fifty-seven people swear to me on their mothers. It wasn't me either.`, options: [
      { text: `Where are you trying to get to?`, next: 'h3' },
    ] },
    h3: { text: `Ambry. Home, if you like. None of us have ever seen it.`, next: 'h4' },
    h4: { text: `My great-grandmother's great-grandmother had a house on Tanner's Row, on the Far Bank. It had a blue door. She owed the bank eleven marks. So they put her on a ship and she cut cane for it. She thought it'd be a year. She locked the door, and she took the key.`, next: 'h5' },
    h5: { speaker: 'narrator', text: `It's on a string round her neck. She holds it up over the rail, so you can see. It's as long as her hand, and it's been worn as thin as a spoon.`, next: 'h6' },
    h6: { text: `Everybody aboard's got one. Fifty-eight keys. There's a little boy down there with one he can't lift. So you'll understand if I don't feel like going back.`, options: [
      { text: `I'll talk to the doctors.`, next: 'h7' },
      { text: `Do you think the doors are still there?`, next: 'h8' },
    ] },
    h8: { text: `No. I'm not stupid. I'd like to be told so by the door.`, next: 'h7' },
    h7: { text: `There's two of them. They live in the same house, and there's a line down the middle. Try the blue side first. That's the one with the ears.`, effect: (g) => g.setStage(FO, 'doctors') },
    w1: { text: `Up the steps and through the gate. The blue side. If she says it was a cough, ask her what it sounded like.` },
    c1: { text: `So it's a letter. It's always a letter. They sent my family away with one of those. Well, go on. You've got a look.`, options: [
      { text: `There are eleven empty cells up there, with chimneys and a garden. Would you live here, if you were asked?`, next: 's1', moral: { id: 'lzForty:stay', a: 1, tr: { compassion: 2 }, npc: { lz_josefa: 5, lz_gillis: 20 } } },
      { text: `I'm going to get you off this ship.` },
    ] },
    s1: { text: `Here? On the plague island?`, options: [
      { text: `The Council pays for as long as there's somebody in the cells. They've never said who.`, next: 's2' },
    ] },
    s2: { speaker: 'narrator', text: `She laughs. It goes on for a while, and it brings people up from below to see what it is. Then she stops, and she looks up at the chimneys.`, next: 's3' },
    s3: { text: `Two hundred years, and we've been put on ships and told to get off ships. And you're the first person who ever asked. Do they have goats? I'd want goats.`, next: 's4' },
    s4: { text: `Some of them'll say no. Some of them'll want their door, and I'll not stop them, once we're people who live here and can catch the packet like anybody else. But I'm sixty-one, and I've been sixty-three days on a boat. I'll look at a cell.`, next: 's5' },
    s5: { speaker: 'narrator', text: `They come up the steps in the afternoon, all fifty-eight of them, very slowly, and every family takes a door. Old Gillis goes along the row in his slippers, shaking hands. That night there are sixteen chimneys going, and nobody on the island can remember seeing that before.`, effect: (g) => { g.setFlag('lzFortyEnd', 'stay'); g.addMarks(60); g.setStage(FO, 'done'); } },
    z1: { text: (g) => (f(g, 'lzFortyEnd') === 'stay' ? `I only came down for my chest. I've got number seven. It's got a hook by the door, just the right height, so I've hung the key on it. It doesn't open anything. It looks very well there.` : `They've gone up on the packet, twelve at a time. I went on the first one and I came back for the rest. There's no Tanner's Row. But there's a wall, and there's a door in it, and it's green. And I scratched it with the key, just in the corner. It's blue underneath.`) },
  },
};
const amos: DialogueTree = { start: () => 'a', nodes: {
  a: { text: `I'm six. I've been on this boat for a tenth of my whole life. Have you got a dog?`, options: [
    { text: `Not with me.`, next: 'b' },
    { text: `Did you cough?`, next: 'c' },
  ] },
  b: { text: `If you get one, you can bring it to look at us. It can stand there. It doesn't have to come near.` },
  c: { text: `No! I hiccuped. It was ONCE. And Josefa made me hold my breath for so long I fell over.` },
} };
const lieve: DialogueTree = {
  start: (g) => { const s = at(g, FO); return s === 'doctors' ? 'a1' : s === 'choose' ? 'c1' : s === 'done' ? 'z1' : 'hi'; },
  nodes: {
    hi: { text: `Dr Hartog. If you've a fever, a rash or a swelling, stand over there. If you haven't, you've no business here, and you may as well have some tea.`, options: [
      { text: `Why is there a line down your house?`, next: 'd1' },
      { text: `No tea, thank you.` },
    ] },
    d1: { text: `He puts wet towels on books. I hum. We had it out one winter, and he fetched a pot of limewash. That was six years ago. It's worked very well. We've been much better friends since we stopped living together.` },
    a1: { text: `If it's about the Patience, I can't help you. There was a cough on Tuesday. The rule's perfectly clear. A cough, and you start again.`, options: [
      { text: `What did it sound like?`, next: 'a2' },
      { text: `What does Dr Brandsma say?`, next: 'a3' },
    ] },
    a2: { text: `It sounded like a cough.`, next: 'a4' },
    a3: { text: `He says he didn't hear it. He's seventy-four, and he sleeps with a pillow on his head.`, next: 'a4' },
    a4: { speaker: 'narrator', text: `She pours tea into a cup that's already full. It goes over the edge, and across the saucer, and she watches it go.`, next: 'a5' },
    a5: { text: `It's all in the day book, in the chapel. We both sign it. You can read it if you like. Everything's written down. I'm very careful about that.`, effect: (g) => g.setStage(FO, 'book') },
    c1: { text: `You've been to see Gillis. I saw you come out. He gave you the speech about the potatoes.`, options: [
      { text: `The Council wrote to you.`, next: 'c2' },
      { text: `Not now.` },
    ] },
    c2: { speaker: 'narrator', text: `She takes it out of her sleeve. She's had it in there the whole time. It's been folded and unfolded so often that it's coming apart in four pieces.`, next: 'c3' },
    c3: { text: `"The Council has observed what the Lazaret costs. The Council would not wish the Patience to land." There's nothing in between those two sentences. It's very well written. I looked for a long time for the place where they'd threatened me.`, next: 'c4' },
    c4: { text: `There are fourteen of them in the cells. Gillis has been here twenty-two years. Old Mrs Dorn doesn't know she isn't in her own kitchen. Where do I put them? On the quay, with a label on? I thought, I can keep one ship waiting. It's only waiting.`, options: [
      { text: `Sign the book, Doctor. You know there wasn't a cough.`, next: 'n1', moral: { id: 'lzForty:sign', a: 1, tr: { honesty: 3, courage: 1 }, npc: { lz_lieve: 10, lz_josefa: 20, lz_gillis: -10 } } },
      { text: `I'm not going to tell you what to do. Not yet.` },
    ] },
    n1: { text: `No. There wasn't.`, next: 'n2' },
    n2: { speaker: 'narrator', text: `She walks across to the chapel with you, in the end, and she writes it herself. "Day forty-one. No fever. L. Hartog." Her hand's quite steady. Then she puts down the pen, and she goes and stands in the doorway of the chapel with her back to you.`, next: 'n3' },
    n3: { text: `They'll stop the money at the quarter. That's ten weeks. I'm going to write to everybody I ever cured. There must be four hundred of them. Somebody'll have a spare room, and somebody'll have two. And Sybren can write to the ones he cured. That won't take him long.`, effect: (g) => { g.setFlag('lzFortyEnd', 'sign'); g.addMarks(60); g.setStage(FO, 'done'); } },
    z1: { text: (g) => (f(g, 'lzFortyEnd') === 'sign' ? `A hundred and six letters back so far! A baker in Reedwater wants two of them, if they don't mind stairs. A bishop wants Mrs Dorn. I had to write to him again and ask him if he meant it.` : f(g, 'lzFortyEnd') === 'bell' ? `I didn't sign it. I want that understood. I was in the garden, and I heard the bell, and I stood there with a leek in my hand, and I counted. I've never been so pleased to be disobeyed.` : `Seventy-two people in the cells. I've written to the Council to say so. I've told them what it'll cost. It took me three goes to get the tone right, because I kept laughing.`) },
  },
};
const sybren: DialogueTree = { start: () => 'a', nodes: {
  a: { text: (g) => (over(g, FO) ? (f(g, 'lzFortyEnd') === 'stay' ? `There's a boy called Amos who comes and asks me what everything is. I've told him the skeleton's name is Gerald. He says good morning to it.` : `It's quiet without her glaring at that ship. She's come over my side of the line twice this week. I've not said anything. I didn't want to frighten her off.`) : `Dr Brandsma. Stay on the yellow side, if you would. No, you've got one foot over. There. She minds.`), options: [
    { text: `Did you hear a cough on the Patience?`, next: 'b', cond: (g) => ['doctors', 'book', 'gillis', 'choose'].includes(at(g, FO) ?? '') },
    { text: `How many people live here?`, next: 'c' },
    { text: `I'll get off your side.` },
  ] },
  b: { text: `I heard a hiccup. I wrote it down. It's a very different thing. And I looked across at Lieve, and she'd got her eyes shut. I've known her for thirty years. She does that when she's cutting something off.` },
  c: { text: `Us two, and Father Tjerk, and Goos. And fourteen in the cells. Four of them were ill once. The rest came for forty days and had nobody to go home to. We ought to have sent them off. You'd be surprised how hard it is to find the right morning.` },
} };
const gillis: DialogueTree = {
  start: (g) => { const s = at(g, FO); return s === 'gillis' ? 'a1' : s === 'done' ? 'z1' : 'hi'; },
  nodes: {
    hi: { text: `Come in, come in! Wipe your feet, or don't. I'm Gillis Pels. I came in with a rash. It turned out to be the soap.`, options: [
      { text: `How long ago was that?`, next: 'h1' },
      { text: `I can't stop.` },
    ] },
    h1: { text: `Twenty-two years in March. I kept meaning to go.` },
    a1: { text: `The day book? I could've saved you the walk. I've got the window. I can see the ship, and I can see her not sleeping.`, options: [
      { text: `What would happen if the Patience landed?`, next: 'a2' },
    ] },
    a2: { text: `A man came from the Council, in very clean shoes. He stood just there, and he counted the chimneys. He was moving his lips. And the next week there was a letter, and the week after that somebody coughed.`, next: 'a3' },
    a3: { text: `I put my potatoes in the first spring. I thought, well, I'll be gone by the time they're up. I've thought that twenty-two times. They're good potatoes. I'd not know where to start, over there. I went across once, on the packet. I stood on the quay, and everybody was going somewhere.`, next: 'a4' },
    a4: { text: `But that's a little boy on that boat. I wave to him. You can't have a little boy sat on a boat for me. Would you tell her that? She won't hear it off a patient.`, options: [
      { text: `What else could be done?`, next: 'a5' },
      { text: `I'll tell her.`, next: 'a5' },
    ] },
    a5: { text: `Ask Father Tjerk who counts the days. Everybody thinks it's the doctors. And there's a lot of empty cells in here, you know. There were a hundred of us at Christmas once, before my time. They say you could hear the singing in Ambry Mouth.`, effect: (g) => g.setStage(FO, 'choose') },
    z1: { text: (g) => (f(g, 'lzFortyEnd') === 'sign' ? `I'm going to a baker. In Reedwater! Me! He's got stairs. I've put the potatoes in a sack. I keep sitting down, and then I keep getting up again.` : f(g, 'lzFortyEnd') === 'bell' ? `The little boy waved at me with both hands. I've got sore arms. We're all still here, and nobody's to blame, except Tjerk, and he looks ten years younger.` : `I've got neighbours. Both sides! She came round this morning to ask if she could borrow an onion. I had to sit down. I've been waiting twenty-two years for somebody to borrow an onion.`) },
  },
};
const tjerk: DialogueTree = {
  start: () => 'hi',
  nodes: {
    hi: { text: (g) => (over(g, FO) && f(g, 'lzFortyEnd') === 'bell' ? `I've had a letter from the bishop. I'm to be sent somewhere I can do no harm. I wrote back and asked him where he thought this was.` : `Father Tjerk. Sit anywhere. We're never full. I ring the bell, and I bury people, and I play cards with Sybren. He cheats.`), options: [
      { text: `Who counts the forty days?`, next: 'b1', cond: (g) => at(g, FO) === 'choose' },
      { text: `What's the bell for?`, next: 'd1' },
      { text: `I'll leave you to it.` },
    ] },
    d1: { text: `The dawn. One stroke. It's how the people in the cells used to know another day had gone. You'd hear them cheer. It's four hundred years old, that bell, and it's only ever had the one job.` },
    b1: { text: `The doctors do. No. Wait, now.`, next: 'b2' },
    b2: { speaker: 'narrator', text: `He goes behind the altar, and comes back with something the size of a paving stone. He blows the dust off it, and you both cough, and you look at each other.`, next: 'b3' },
    b3: { text: `The Rule. "Let the ship lie forty dawns, and let the bell tell them. And at the fortieth bell let the gate be opened, and let no man shut it." It doesn't say anything about doctors. There weren't any. It was just a priest and a bell.`, next: 'b4' },
    b4: { text: `I've rung it sixty-three times since that ship tied up. I've been standing here pulling a rope, and letting them out, and nobody noticed. I didn't notice.`, options: [
      { text: `Then open the gate, Father.`, next: 'b5', moral: { id: 'lzForty:bell', a: 2, tr: { courage: 3 }, npc: { lz_tjerk: 20, lz_josefa: 20 } } },
      { text: `What would it cost you?`, next: 'b6' },
    ] },
    b6: { text: `The Council pays my bishop's roof. So, this. The cards, and the graves, and the view. They couldn't blame Lieve, though. She never signed a thing. They'd have to be angry with a book.`, options: [
      { text: `It's your bell.`, next: 'b5', moral: { id: 'lzForty:bell', a: 2, tr: { courage: 3 }, npc: { lz_tjerk: 20, lz_josefa: 20 } } },
      { text: `Let me think about it.` },
    ] },
    b5: { speaker: 'narrator', text: `It's the middle of the afternoon. He takes his coat off, and hangs it up, and he gets hold of the rope with both hands. He doesn't ring it once. He rings it forty times. By the tenth, there are people at the doors of the cells. By the thirtieth, there are fifty-eight people standing on the deck of the Patience with their hats off.`, next: 'b7' },
    b7: { speaker: 'narrator', text: `Then he walks down the steps in his shirtsleeves, and he moves the sign out of the way himself.`, effect: (g) => { g.setFlag('lzFortyEnd', 'bell'); g.addMarks(60); g.setStage(FO, 'done'); } },
  },
};
pages.lzBook = {
  title: 'The day book',
  body: () => `Two columns, two hands. The left's as neat as print.

"The Patience, from the Cane Coast. Fifty-eight souls. No fever. L.H."
In the right-hand column, sloping: "None. S.B."

It goes on like that for thirty-eight days. "No fever." "None."

"Day thirty-nine. A cough. The forty begin again. L.H."
"I heard no cough. S.B."

"Day eleven. A cough. L.H."
"A hiccup. S.B."

"Day nine. A cough. L.H."

There's nothing in the right-hand column next to that one. There's just a mark, where he put the pen to the paper, and held it there.

Somebody's written very small in the margin, in pencil, with an arrow: "Ask Gillis in nine what the man in the shoes wanted."`,
  effect: (g) => { if (at(g, FO) === 'book') g.setStage(FO, 'gillis'); },
};

// ================================================================ Dear Mother

const goos: DialogueTree = {
  start: (g) => { const s = at(g, DE); return !s ? 'hi' : s === 'choose' ? 'c1' : s === 'done' ? 'z1' : 'w1'; },
  nodes: {
    hi: { text: `Don't stand in the smoke, it gets in your hair. Goos Hamming. I do the post. Anything that comes off the island goes through here first. You hang it over the fire till it's brown, and the fever comes out. That's the idea.`, options: [
      { text: `Does it work?`, next: 'h1' },
      { text: `You look worried.`, next: 'h2' },
      { text: `I'll get out of the smoke.` },
    ] },
    h1: { text: `Sybren says no. But people like a letter that smells of smoke. They know somebody's looked after it.`, next: 'h2' },
    h2: { text: `Have you been up at the Talking Shed? Is there an old lady? With a stick, and a purple coat? I've been in here since she came. I've smoked the same letter four times.`, options: [
      { text: `Who is she?`, next: 'h3' },
    ] },
    h3: { text: `Geertje Voss. She's come to see her son. She's never come before. She's got bad knees. She always said she couldn't manage the steps. I thought I was safe because of the steps.`, next: 'h4' },
    h4: { text: `It's all in the box, on the desk. I can't say it. I've tried to say it, and I can't get past the first bit. Would you read it? Just read it, and then come and shout at me.`, effect: (g) => g.setStage(DE, 'box') },
    w1: { text: (g) => (at(g, DE) === 'box' ? `It's on the desk. The box. They're in order. Hers are on the left, and mine are on the right.` : `You've read them. He's in the yard, out of the back gate, by the Airing Hall. Third row, and seven along. I put flowers on it when I can. I tell him what she's said.`) },
    c1: { text: `I was going to stop. Every month I was going to stop. I'd think, this time I'll say he's caught a chill. And then hers'd come, and she'd have knitted something. I've got eleven pairs of his socks on. Not all at once.`, options: [
      { text: `She can hardly see across that gap. Put his coat on, and go and talk to her.`, next: 'm1', moral: { id: 'lzDear:mask', a: 0, tr: { compassion: 2, honesty: -3 }, npc: { lz_goos: 10 } } },
      { text: `Come out to the yard with me. We'll bring her to his stone, and you'll be there.`, next: 's1', moral: { id: 'lzDear:stone', a: 2, tr: { courage: 2, honesty: 2 }, npc: { lz_goos: 15, lz_geertje: 15 } } },
      { text: `I'll think about what's best.` },
    ] },
    m1: { text: `She'd know. Wouldn't she? What if she doesn't know? I don't know which'd be worse.`, next: 'm2' },
    m2: { speaker: 'narrator', text: `He puts the coat on. It's too short in the arms. He goes and stands behind the bars, on the far side, where the shadow is, and he says, "Hello, Mother." It comes out as a sort of squeak.`, next: 'm3' },
    m3: { speaker: 'narrator', text: `She looks at him for a good long while. "Hello, love," she says. "You've got thin. Are you wearing the socks?" He holds up a foot. They talk for an hour, about her knees, and next door's roof, and whether it's worth keeping hens. Then she gets up.`, next: 'm4' },
    m4: { speaker: 'narrator', text: `"Pieter never asked about my knees," she says. "Not once, in his life. He was a lovely boy, and he never noticed a thing. I've known since the third letter." She puts her hand through the bars. It doesn't reach. "You keep writing," she says. "Whoever you are. You've got a kind hand."`, effect: (g) => { g.setFlag('lzDearEnd', 'mask'); g.addMarks(60); g.setStage(DE, 'done'); } },
    s1: { text: `Now?`, options: [ { text: `Now. I'll fetch her.`, next: 's2' } ] },
    s2: { speaker: 'narrator', text: `It takes her a long time to get across the court. She stops and looks at everything. When she gets to the yard there's a man standing by the third row with his cap in his hands, and he's taken his gloves off, and his fingers are brown to the knuckle.`, next: 's3' },
    s3: { speaker: 'narrator', text: `"You'll be the one with the smoke," she says. She reads the stone. She has to get down to do it, and he helps her. "Twelve years," she says. "And it was the second night. So the very first one was you."`, next: 's4' },
    s4: { text: `Yes. It'd come that morning. It said, are you warm enough. I only meant to answer that.`, next: 's5' },
    s5: { speaker: 'narrator', text: `"I knew it wasn't him by the third," says Geertje Voss. "He couldn't spell Thursday. And you asked after my knees. But I thought, well, there's somebody there who's cold." She holds out her hand to be pulled up. "What's your name, then? I can't go on knitting for a man if I don't know what he's called."`, effect: (g) => { g.setFlag('lzDearEnd', 'stone'); g.addMarks(60); g.setStage(DE, 'done'); } },
    z1: { text: (g) => (f(g, 'lzDearEnd') === 'mask' ? `I've had one from her this morning. It says, "Dear whoever you are." It's four pages. She's told me all about the hens.` : f(g, 'lzDearEnd') === 'stone' ? `She's staying till Sunday. She's doing something to the smokehouse. There's curtains. "Dear Goos," she's going to put. She said it out loud, to see how it sounded.` : `She came over here by herself, after you'd told her. She stood in the door, and she said, "Third letter," and she hit me with her stick, and then she asked me if I'd eaten.`) },
  },
};
const geertje: DialogueTree = {
  start: (g) => { const s = at(g, DE); return s === 'choose' ? 'c1' : s === 'done' ? 'z1' : 'hi'; },
  nodes: {
    hi: { text: `Is it you that brings them out? I'm Pieter Voss's mother. I've come on the boat. I'm early, I expect. I'll sit. I'm used to sitting.`, options: [
      { text: `Somebody'll be along.` },
      { text: `When did you last see him?`, next: 'h1' },
    ] },
    h1: { text: `Twelve years ago last month. He was going to be a cook on a ship. He couldn't cook. I said so. But he writes, every month, a lovely long letter. He never used to be able to write a shopping list.` },
    c1: { text: `You've been a long time in there. They've not got him ready, have they?`, options: [
      { text: `He died, Mrs Voss. Twelve years ago. The letters are from somebody else.`, next: 't1', moral: { id: 'lzDear:tell', a: 1, tr: { honesty: 3, compassion: 1 }, npc: { lz_geertje: 10, lz_goos: -5 } } },
      { text: `Not yet.` },
    ] },
    t1: { speaker: 'narrator', text: `She doesn't say anything. She gets hold of the bars with one hand. After a while she nods, the way you'd nod to somebody across a street.`, next: 't2' },
    t2: { text: `Thank you. I wanted somebody to say it. I've been saying it to myself in the kitchen, and it doesn't take, when it's only you.`, options: [
      { text: `You knew?`, next: 't3' },
    ] },
    t3: { text: `Since the third letter. He asked how my knees were. Pieter! He never noticed I had knees. I was so angry, I got my coat on to come here and find out who it was. And then I thought, somebody's sat down in the cold and thought about my knees.`, next: 't4' },
    t4: { text: `So I wrote back. I'd got nobody else to write to. Well, you've done your bit. Which one is he? Is he the one hiding in that hut with the smoke coming out? You stop here. I'll manage the step.`, effect: (g) => { g.setFlag('lzDearEnd', 'tell'); g.addMarks(60); g.setStage(DE, 'done'); } },
    z1: { text: (g) => (f(g, 'lzDearEnd') === 'mask' ? `I'm waiting for the boat. He did very well. He'd practised the voice. I nearly laughed, and then I nearly didn't. I've got him some wool. Brown, for the smoke.` : `I ought to have come years ago. I thought if I came, it'd stop. Isn't that silly? It's a nice stone. He's got a view.`) },
  },
};
pages.lzBox = {
  title: 'A box of letters',
  body: () => `The one on top on the left's brown at the edges, and smells of smoke.

"My dear Pieter, they say you've got to stop on the island for forty days. Are you warm enough? Have you got a blanket? I expect you've lost your scarf. Write and say. Your loving Mother."

Goos has put a slip of paper in with it. "Came 9th March. He died on the 8th."

The one on the right's a copy, in a careful round hand, with a lot crossed out.

"Dear Mother, yes I am warm enough. They have given me a blanket. It is a good one."

There are a hundred and forty-three more on that side. They get longer. By the second year there's not much crossed out. He tells her about the bell, and the graves, and a seal. He asks what she's planted. In the winters he always asks about her knees.

They're all signed Pieter. On the last few he's started a G, and had to turn it into something else.`,
  effect: (g) => { if (at(g, DE) === 'box') g.setStage(DE, 'stone'); },
};
pages.lzStone = {
  title: 'Third row, seven along',
  body: (g) => `They only get a number. This one's 211. But somebody's cut a name under it, with a knife, by the look of it, and gone over it every year so it wouldn't fade.

PIETER VOSS
Cook

There's a jam jar with sea pinks in it. ${over(g, DE) ? 'There\'s a new pair of socks folded up next to it, with a stone on top so they won\'t blow away.' : 'There\'s a ring in the grass in front of it, worn right down to the earth, about the size of a man sitting.'}`,
  effect: (g) => { if (at(g, DE) === 'stone') g.setStage(DE, 'choose'); },
};
pages.lzWall = {
  title: 'The drawings',
  body: () => `Four hundred years of them, all in the same red. Whatever the cargo was, there was always a lump of ochre left over.

Ships, mostly, and very good ones. Every rope's in the right place. Days, in fives. A man with a big nose, and "THE COOK" under it, and an arrow. A fish. A woman's face, done over and over by somebody who couldn't get the mouth.

"WE ARE ALL WELL HERE. IT IS VERY DULL."

"Day 40. GOODBYE WALL."`,
};

const quests: Record<string, QuestDef> = {
  [FO]: {
    id: FO, name: 'The Forty-First Day', region: 'hill', depth: 'quest',
    notes: (g, s) => (s === 'doctors' ? `The Patience has been tied up at the Lazaret for sixty-three days. The fifty-eight people aboard aren't ill. Their families were shipped south from Ambry for debt two hundred years ago, and they've brought their door keys. Every time the forty days are nearly up, Dr Hartog says somebody coughed.`
      : s === 'book' ? `Dr Hartog says there was a cough on Tuesday, and that it's all written down. The day book's in the Lazaret's chapel.`
        : s === 'gillis' ? `Three coughs in the day book, and the other doctor didn't hear any of them. Somebody's written in the margin: ask Gillis, in cell nine, what the man in the shoes wanted.` : s === 'choose' ? `The Council of Ambry told Dr Hartog it would stop paying for the Lazaret if the Patience landed, and fourteen people live in the cells with nowhere to go. I could tell her to sign the book anyway. Gillis says to ask Father Tjerk who really counts the days. Or I could ask Josefa if they'd live here.`
          : f(g, 'lzFortyEnd') === 'sign' ? `Dr Hartog signed the book, and the Patience's people have gone up to Ambry. The Lazaret's money stops at the quarter. She's finding homes for the people in the cells.` : f(g, 'lzFortyEnd') === 'bell' ? `Father Tjerk rang the bell forty times and opened the gate himself. The Patience's people have gone up to Ambry. The Council's furious with him, and it can't touch the doctors.` : `The Patience's people have moved into the Lazaret's empty cells. The Council has to go on paying for it.`),
    objectives: (_g, s) => (s === 'doctors' ? [{ text: 'Talk to Dr Hartog, on the blue side of the doctors\' house', marker: 'lz_lieve' }] : s === 'book' ? [{ text: 'Read the day book in the chapel', marker: 'lzBookT' }] : s === 'gillis' ? [{ text: 'Talk to Gillis Pels, in cell nine', marker: 'lz_gillis' }] : s === 'choose' ? [{ text: 'Tell Dr Hartog to sign', marker: 'lz_lieve' }, { text: 'Or ask Father Tjerk who counts the days', marker: 'lz_tjerk' }, { text: 'Or ask Josefa Blackett if they\'d stay', marker: 'lz_josefa' }] : []),
    marks: (_g, s): Marks => (!s ? { lz_josefa: '!' } : s === 'doctors' ? { lz_lieve: '?' } : s === 'gillis' ? { lz_gillis: '?' } : s === 'choose' ? { lz_lieve: '?', lz_tjerk: '?', lz_josefa: '?' } : {}),
    walk: { cast: ['lz_josefa', 'lz_lieve', 'lz_gillis', 'lz_tjerk', 'lz_sybren'] },
  },
  [DE]: {
    id: DE, name: 'Dear Mother', region: 'hill', depth: 'quest',
    notes: (g, s) => (s === 'box' ? `Goos Hamming smokes the letters on the Lazaret. An old lady called Geertje Voss has come to see her son, and Goos is hiding from her. He's asked me to read the letters in the box on his desk.`
      : s === 'stone' ? `Geertje's son Pieter died twelve years ago, the day before her first letter came. Goos answered it. He's been answering them ever since. Pieter's stone is in the yard behind the court, in the third row.`
        : s === 'choose' ? `Geertje's waiting at the Talking Shed. She thinks she's going to see Pieter. Goos could put his coat on and pretend. I could bring her to the stone, and make Goos stand there. Or I could tell her myself.`
          : f(g, 'lzDearEnd') === 'mask' ? `Goos put on Pieter's coat and talked to her for an hour. She'd known since the third letter. She's told him to keep writing.` : f(g, 'lzDearEnd') === 'stone' ? `Goos met Geertje at Pieter's stone and told her everything. She already knew. She's asked him what he's called.` : `I told Geertje that her son was dead. She'd known for years. She went to find Goos by herself.`),
    objectives: (_g, s) => (s === 'box' ? [{ text: 'Read the letters in the smokehouse', marker: 'lzBoxT' }] : s === 'stone' ? [{ text: 'Find Pieter\'s stone, in the yard behind the court', marker: 'lzStoneT' }] : s === 'choose' ? [{ text: 'Go back to Goos', marker: 'lz_goos' }, { text: 'Or tell Geertje yourself, at the Talking Shed', marker: 'lz_geertje' }] : []),
    marks: (_g, s): Marks => (!s ? { lz_goos: '!' } : s === 'choose' ? { lz_goos: '?', lz_geertje: '?' } : {}),
    walk: { cast: ['lz_goos', 'lz_geertje'] },
  },
};

// ================================================================ The rest

const food = (id: string, name: string, value: number, heal: number, shape: 'bread' | 'cooked' | 'gel', a: string, desc: string, b?: string): ItemDef =>
  ({ id, name, kind: 'food', rarity: 'common', stack: true, value, icon: { shape, a, b }, heal, desc, stats: `Restores ${heal} health.` });
const items: ItemDef[] = [
  food('lz_potato', 'Gillis\'s potatoes', 4, 16, 'cooked', '#c8a060', `Baked in the ashes. He planted the first ones twenty-two years ago, and he only meant to stop till they came up.`, '#6a4a2a'),
  food('lz_broth', 'Forty-day broth', 7, 24, 'gel', '#c8a24a', `The pot's never been emptied. You put something in when you take something out.`, '#7a5a2a'),
];
const amos2: DialogueTree = { start: () => 'a', nodes: { a: { text: `I've got a door. I've got a CHIMNEY. Josefa says I can keep my key, even though it's for a different door. Do you want to see the skeleton?` } } };

export const LAZARET_CONTENT: RegionContent = {
  id: 'lazaret', items, quests,
  npcs: [
    who('lz_josefa', 'Josefa Blackett', 'Of the Patience', LOOK.josefa, JOSEFA, [JOSEFA.x, JOSEFA.z - 5], ['Sixty-three days.', 'Who coughed?']),
    who('lz_amos', 'Amos', 'Six', LOOK.amos, AMOS, [AMOS.x, AMOS.z - 5], ['It was a HICCUP.', 'Have you got a dog?'], (g) => !over(g, FO)),
    who('lz_amos2', 'Amos', 'Six, and he lives here', LOOK.amos, { x: SYBREN.x + 3.4, y: Y, z: SYBREN.z + 2.4 }, [SYBREN.x, SYBREN.z], ['Good morning, Gerald!', 'We\'re getting goats.'], (g) => over(g, FO) && f(g, 'lzFortyEnd') === 'stay'),
    who('lz_lieve', 'Dr Lieve Hartog', 'Physician, the blue side', LOOK.lieve, LIEVE, [LIEVE.x, LIEVE.z + 5], ['The rule\'s perfectly clear.', 'Fever, rash or swelling?']),
    who('lz_sybren', 'Dr Sybren Brandsma', 'Physician, the yellow side', LOOK.sybren, SYBREN, [SYBREN.x, SYBREN.z + 5], ['You\'ve got one foot over.', 'She\'s humming again.']),
    who('lz_tjerk', 'Father Tjerk', 'Rings the bell', LOOK.tjerk, TJERK, [TJERK.x, TJERK.z + 6], ['One stroke. That\'s all it does.', 'He cheats, you know.']),
    who('lz_goos', 'Goos Hamming', 'Smokes the letters', LOOK.goos, GOOS, [GOOS.x + 4, GOOS.z], ['Don\'t stand in the smoke.', 'Is she still there?']),
    who('lz_gillis', 'Gillis Pels', 'Cell nine, twenty-two years', LOOK.gillis, GILLIS, [GILLIS.x + 5, GILLIS.z], ['It was the soap.', 'I kept meaning to go.']),
    who('lz_geertje', 'Geertje Voss', 'Pieter\'s mother', LOOK.geertje, GEERTJE, [GEERTJE.x, GEERTJE.z - 5], ['I\'m early, I expect.', 'It\'s only the steps.']),
  ],
  dialogue: { lz_josefa: josefa, lz_amos: amos, lz_amos2: amos2, lz_lieve: lieve, lz_sybren: sybren, lz_tjerk: tjerk, lz_goos: goos, lz_gillis: gillis, lz_geertje: geertje },
  readables: pages,
  things: [
    { land: 'serra', id: 'lzBookT', ...DAYBOOK, label: 'Read the day book', radius: 2, read: 'lzBook', look: 'none', when: (g) => at(g, FO) === 'book' },
    { land: 'serra', id: 'lzBoxT', ...LETTERS, label: 'Read the letters', radius: 1.8, read: 'lzBox', look: 'none', when: (g) => at(g, DE) === 'box' },
    { land: 'serra', id: 'lzStoneT', ...STONE, label: 'Read the stone', radius: 2, read: 'lzStone', look: 'none', when: (g) => at(g, DE) === 'stone' || at(g, DE) === 'choose' || over(g, DE) },
    { land: 'serra', id: 'lzWallT', x: 3563.5, y: Y, z: 7588.6, label: 'Look at the drawings', radius: 2, read: 'lzWall', look: 'none' },
  ],
  shops: {},
};
