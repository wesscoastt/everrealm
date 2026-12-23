import type { DialogueTree, GameApi } from '../../game/api';
import type { Appearance } from '../../entities/humanoid';
import type { ItemDef } from '../items';
import type { NpcDef } from '../npcs';
import type { QuestDef } from '../quests';
import type { ShopDef } from '../shops';
import { at, type Marks } from './kit';
import type { Readable, RegionContent } from './types';
import { atDoor, HORN, inPod, onFloor, SAPLINGS, TEST_PIT, tree } from '../../world/perch';

// PERCH, its people (the town is world/perch.ts). Everybody in it eats at one table once a day, and if you've fallen out
// with somebody you're sat across from them until it's mended. Three stories, each its own:
//
//   prPlace, "The Empty Place". Osier's table has a gap in it that's been laid for nobody for eleven years, and it's
//     growing shut. It's Dock's, Burr's brother. He's asleep on the strangers' floor, he's been there three weeks, and all
//     of Perch knows and won't say so, because if they say his name he has to be sat across from whoever he wronged, and
//     that's all of them: he sold the Hill Works the map of the wood. He sold it to pay the surgeon who saved Burr's girl.
//       burr -> sedge -> dock -> supper (`prPlaceEnd` = 'truth' | 'name' | 'walk') -> after -> done
//   prHorn, "What the Horn Heard". Linnet has listened at the Horn for sixty years and is going deaf and hearing what
//     isn't there. She heard a man call for help, didn't trust it, and wrote "wind". Two men were down a trial shaft.
//       ear -> moss -> pit -> rope -> back (`prHornEnd` = 'tell' | 'quiet' | 'joost') -> done
//   prTree, "Whose Tree". Everyone born here has a sapling. Hob's nine, his is dying, and he's swapped the labels.
//       tags -> hob -> tansy (`prTreeEnd` = 'truth' | 'plant' | 'knot') -> done

const PL = 'prPlace', HN = 'prHorn', TR = 'prTree';
const f = (g: GameApi, k: string) => g.flag(k);
const spoken = (g: GameApi) => at(g, 'storySallowWood') === 'done';

const sallow = (o: Partial<Appearance>): Appearance => ({ race: 'elf', trim: '#8a7a4a', trousers: '#2e3424', boots: '#3a2e22', ...o }) as Appearance;
const LOOK = {
  osier: sallow({ skin: '#cbb0a4', hair: '#b8b4a8', hairStyle: 1, eyes: '#a8c890', tunic: '#7a5a3a', trim: '#c4b890', apron: true, build: 1.2, age: 0.7 }),
  burr: sallow({ skin: '#c8b0a8', hair: '#4a4434', hairStyle: 3, facial: 1, eyes: '#b0d098', tunic: '#3e5448', trim: '#8ab09a', build: 1.05, age: 0.55 }),
  teal: sallow({ frame: 'f', skin: '#dcc4bc', hair: '#3e4a36', hairStyle: 5, eyes: '#c8e8b0', tunic: '#4a6a5e', trim: '#9af0c8', lashes: true, build: 0.9, age: 0.2 }),
  dock: sallow({ skin: '#c8b0a8', hair: '#5a5240', hairStyle: 0, facial: 2, eyes: '#b0d098', tunic: '#5a5048', trim: '#4a4238', cape: '#46403a', build: 0.95, age: 0.6 }),
  sedge: sallow({ frame: 'f', skin: '#d0b8ac', hair: '#8a5a34', hairStyle: 4, eyes: '#b8d8a0', tunic: '#6a5a38', trim: '#c4a860', lashes: true, build: 1.1, age: 0.5 }),
  linnet: sallow({ frame: 'f', skin: '#cfc0bc', hair: '#e4e4dc', hairStyle: 6, eyes: '#c4d8b8', tunic: '#5a6458', trim: '#c4b890', cape: '#4a5248', lashes: true, build: 0.85, age: 1 }),
  moss: sallow({ skin: '#d8c0b8', hair: '#5a4a2e', hairStyle: 2, eyes: '#c0e0a0', tunic: '#5e6a3a', build: 0.78, age: 0.08 }),
  tansy: sallow({ frame: 'f', skin: '#c8a898', hair: '#a8a498', hairStyle: 6, eyes: '#a8c890', tunic: '#5a4a2e', trim: '#d8b84a', apron: true, lashes: true, build: 1.0, age: 0.75 }),
  hob: sallow({ skin: '#dcc8c0', hair: '#6a4a2a', hairStyle: 1, eyes: '#c8e4a0', tunic: '#7a6a3a', build: 0.68, age: 0 }),
  joost: { skin: '#d8b094', hair: '#a88a5a', hairStyle: 3, facial: 2, eyes: '#5a6a7a', tunic: '#5a5048', trim: '#a83a2a', trousers: '#3a3632', boots: '#2a2018', build: 1.0, age: 0.35 } as Appearance,
};

type P3 = { x: number; z: number; y: number };
const face = (p: P3, id: string): [number, number] => [tree(id).x + 0.5, tree(id).z + 0.5] as [number, number];
const who = (id: string, name: string, title: string, look: Appearance, p: P3, to: [number, number], barks: string[], when?: (g: GameApi) => boolean, anim: 'idle' | 'talk' = 'idle'): NpcDef =>
  ({ land: 'serra', id, name, title, look, schedule: [{ from: 0, to: 24, at: [p.x, p.z], face: to, anim, y: p.y }], barks, ...(when ? { when } : {}) }) as NpcDef;
const away = (p: P3, id: string): [number, number] => { const t = tree(id); return [p.x * 2 - t.x - 0.5, p.z * 2 - t.z - 0.5]; };

const OSIER = onFloor('table', 290, 6), BURR = onFloor('lamps', 52, 6), TEAL = onFloor('lamps', 122, 9), SEDGE = inPod('loanhouse', 2.6, 0), LINNET = onFloor('horn', 196, 6), MOSS = onFloor('horn', 230, 5.6);
const TANSY = onFloor('seed', 60, 5.6), HOB = onFloor('seed', 205, 5.4);
const DOCK_IN = atDoor('g2'), DOCK_TABLE = onFloor('table', 262, 10.9), JOOST_TOP = { ...TEST_PIT.lip }, JOOST_AFTER = onFloor('horn', 176, 7.4);

// ================================================================ The Empty Place

const placeOver = (g: GameApi) => at(g, PL) === 'done';
const osier: DialogueTree = {
  start: (g) => { const s = at(g, PL); return !s ? 'hi' : s === 'supper' ? 's1' : s === 'after' ? 'e1' : s === 'done' ? 'z1' : 'w1'; },
  nodes: {
    hi: { text: 'Sit, if you want to. There\'s two hundred and twelve of us, and room for all of us but not all of our elbows.', options: [
      { text: 'Everyone eats here?', next: 'all' },
      { text: 'There\'s a gap in the table.', next: 'g1' },
      { text: 'Thank you.' },
    ] },
    all: { text: 'Once a day. It\'s the only rule we\'ve got that anybody would notice. If you\'ve fallen out with somebody, I sit you across from them till you haven\'t. My record\'s one evening. The worst was four years, and that was over a goat.', next: 'hi2' },
    hi2: { text: 'You can\'t hate somebody properly when you\'ve watched them try to eat a dace with no knife.', options: [
      { text: 'There\'s a gap in the table.', next: 'g1' },
      { text: 'I\'ll try to behave.' },
    ] },
    g1: { text: 'You\'d spot that. Everyone who comes here spots it, and nobody who lives here ever has.', next: 'g2' },
    g2: { text: 'It\'s all one limb, this table. Somebody\'s place was cut out of the inside of it, so he could get his chair in. I\'ve laid that place every night for eleven years and cleared it away clean. And it\'s growing shut. By the spring there won\'t be a place.', next: 'g3' },
    g3: { text: 'So I can take a saw and keep it open, or I can leave it. And I\'d like to know which. But I\'m the cook. If I ask out loud, that\'s me saying his name, and nobody\'s said it, so I\'ve not said it.', next: 'g4' },
    g4: { text: 'You could ask. You don\'t know any better.', options: [
      { text: 'Who sits across from it?', next: 'g5' },
      { text: 'I\'d rather not.' },
    ] },
    g5: { text: 'Burr. Over the river, with the lamps. He\'s sat across from nobody for eleven years and never once asked to be moved.', effect: (g) => g.setStage(PL, 'burr') },
    w1: { text: (g) => (at(g, PL) === 'burr' ? 'Burr\'s over the long walk, with the lamps. He\'ll tell you it\'s a draught. He\'s told everybody it\'s a draught.' : at(g, PL) === 'sedge' ? 'Sedge? She\'s got the bottom floor. Now you mention it, she\'s been taking two bowls down.' : 'I\'m not asking what you\'ve found out. I\'m only saying supper\'s at dusk.') },
    s1: { text: 'You\'ve got a face on you like a man carrying a full pot. Go on, then. They\'re all here.', options: [
      { text: 'Tell the whole table who he is, and why he did it.', next: 'st1', moral: { id: 'prPlace:truth', a: 1, tr: { honesty: 3, courage: 1 }, npc: { pr_osier: 5, pr_teal: 5, pr_burr: -15 } } },
      { text: 'Say his name, and nothing else.', next: 'sn1', moral: { id: 'prPlace:name', a: 2, tr: { compassion: 2, honesty: 1 }, npc: { pr_osier: 10, pr_dock: 10, pr_burr: 5 } } },
      { text: 'Tell Osier to let it grow, and see Dock to the road.', next: 'sw1', moral: { id: 'prPlace:walk', a: 0, tr: { compassion: 1, deception: 2 }, npc: { pr_dock: -5, pr_burr: 5 } } },
      { text: 'I need to think.' },
    ] },
    st1: { speaker: 'narrator', text: 'You stand on the bench and say it. Dock, Burr\'s brother, sold the Hill Works a map of the wood eleven years ago, for the money to pay a surgeon in Ambry. You say how much. You say who was on the surgeon\'s table.', next: 'st2' },
    st2: { speaker: 'narrator', text: 'Two hundred and twelve people look at Teal. She\'s nineteen. She\'s got a spoon halfway to her mouth. She puts it down, and looks at her father, and he can\'t look back.', next: 'st3' },
    st3: { speaker: 'narrator', text: 'Then she gets up and walks the whole way round the table, and down the walk to the bottom floor. When she comes back she\'s got hold of Dock by the sleeve. She sits him in the gap. He only just fits.', next: 'st4' },
    st4: { text: 'Somebody pass the man a bowl. Burr, you\'re across from him. Shift your feet.', effect: (g) => { g.setFlag('prPlaceEnd', 'truth'); g.setStage(PL, 'after'); } },
    sn1: { speaker: 'narrator', text: '"Dock\'s on the bottom floor," you say. You don\'t say it loudly. All the way round the table, the spoons stop.', next: 'sn2' },
    sn2: { speaker: 'narrator', text: 'Nobody asks what he did. They all know what he did. Osier wipes his hands, goes down the walk himself, and comes back with a grey man who can\'t seem to work out where to put his arms.', next: 'sn3' },
    sn3: { text: 'You\'ve fallen out with everybody, Dock, so here\'s how it goes. One night each, across from every one of us. There\'s two hundred and twelve. Then we\'ll see. Burr\'s first.', effect: (g) => { g.setFlag('prPlaceEnd', 'name'); g.setStage(PL, 'after'); } },
    sw1: { text: 'Leave it, then. Well. It\'s an answer.', next: 'sw2' },
    sw2: { speaker: 'narrator', text: 'He takes the bowl off the table, and the spoon, and stands there with them. Then you go down to the bottom floor. It\'s a short walk to the road. Dock doesn\'t look up at the lamps, and he only stops once, to put a hand on the Stair Tree.', next: 'sw3' },
    sw3: { speaker: 'narrator', text: '"There\'s boats go south from Ambry," he says. "I\'m handy with a boat." It\'s the first you\'ve heard of it.', effect: (g) => { g.setFlag('prPlaceEnd', 'walk'); g.setStage(PL, 'after'); } },
    e1: { text: (g) => (f(g, 'prPlaceEnd') === 'truth' ? 'I\'ve had the saw out. It\'s a proper gap now. You could get two in it. She keeps sitting in there with him, and asking what it was like.' : f(g, 'prPlaceEnd') === 'name' ? 'Seven nights in. Old Vetch threw a cup at him on the third, and then asked him to pass the salt. That\'s about how it goes. I\'ve had the saw out.' : 'I\'ve stopped laying it. My hands go to do it, still. I get as far as the spoon.'), next: 'e2' },
    e2: { text: (g) => (f(g, 'prPlaceEnd') === 'walk' ? 'I should have asked him in myself. I carried his supper down as far as the second step one night, and it went cold. Here. You did what you were asked.' : 'I took his supper down one night, you know, before you came. I got as far as the second step, and I ate it. Here. It\'s from all of us.'), options: [
      { text: 'Take it.', effect: (g) => { g.addMarks(70); g.setStage(PL, 'done'); } },
    ] },
    z1: { text: (g) => (f(g, 'prPlaceEnd') === 'walk' ? 'It\'s shut. You can put your hand on it and feel where it was. Sit down. There\'s dace.' : 'Sit down. No, there. I\'ve got you across from Vetch. You\'ve not done anything. I want to see who wins.') },
  },
};
const burr: DialogueTree = {
  start: (g) => { const s = at(g, PL); return s === 'burr' ? 'b1' : s === 'done' || s === 'after' ? 'z1' : s ? 'w1' : 'hi'; },
  nodes: {
    hi: { text: 'Mind the shelves. The little ones bruise. They\'ll be lamps in about two years, if nobody leans on them.', options: [
      { text: 'How do you grow a lamp?', next: 'how' },
      { text: 'I\'ll mind.' },
    ] },
    how: { text: 'Rotten log, river water, and leave it alone. It\'s the last one people can\'t manage.' },
    b1: { text: 'The gap? There\'s a draught there. Nobody likes to sit in a draught.', options: [
      { text: 'You\'ve sat across from a draught for eleven years?', next: 'b2' },
    ] },
    b2: { text: 'It\'s a cold one.', next: 'b3' },
    b3: { speaker: 'narrator', text: 'He goes back to his shelf and turns a log a quarter round, and then turns it back. Behind him, his daughter puts her basket down and jerks her head at you.', next: 'b4' },
    b4: { as: 'pr_teal', text: 'It\'s Uncle Dock\'s place. He\'s dead. He drowned. Or a tree came down on him, or it was a fever. Dad\'s told me all three. I was eight, and I\'d been ill, and when I was better he wasn\'t here.', next: 'b5' },
    b5: { as: 'pr_teal', text: 'I don\'t mind that he\'s dead. I\'d only like to know which. And I\'d like to know why everyone\'s stopped going down to the bottom floor.', options: [
      { text: 'Since when?', next: 'b6' },
    ] },
    b6: { as: 'pr_teal', text: 'Three weeks. Sedge has a guest. Nobody\'s said a word about it. Two hundred people, and nobody\'s said a word about it.', effect: (g) => g.setStage(PL, 'sedge') },
    w1: { text: 'I\'ve said all I\'ve got to say about the draught.' },
    z1: { text: (g) => (f(g, 'prPlaceEnd') === 'truth' ? 'I\'d told her he drowned. And a tree. I couldn\'t keep it straight. I thought, if she knows what she cost, she\'ll think she has to be worth it. She says she\'d already worked out she was. She\'s nineteen.' : f(g, 'prPlaceEnd') === 'name' ? 'He took my night first. We didn\'t say anything. He\'s gone very grey. He still picks the bones out and lines them up on the edge, like our mother did. Teal asked me who taught him that.' : 'It\'s grown right over. You\'d never know. I look at it every night, and you\'d never know.') },
  },
};
const teal: DialogueTree = {
  start: (g) => (placeOver(g) || at(g, PL) === 'after' ? 'z1' : at(g, PL) ? 'w1' : 'hi'),
  nodes: {
    hi: { text: 'That one\'s forty. The bright one. I\'ve been told if I drop it I\'d better keep walking.', options: [
      { text: 'Have you always done this?', next: 'al' },
      { text: 'Don\'t let me put you off.' },
    ] },
    al: { text: 'I was ill when I was small. I was in bed a year, and Dad put one of these over it so I\'d not be in the dark. So I thought I\'d better learn how they work.' },
    w1: { text: 'Bottom floor. I\'d go myself, but if I go, that\'s Dad knowing I went.' },
    z1: { text: (g) => (f(g, 'prPlaceEnd') === 'truth' ? 'Forty marks. I asked him. He says that\'s cheap for a surgeon. I said it\'s a lot for a map. He laughed, and then he had to go and stand by the rail for a bit.' : f(g, 'prPlaceEnd') === 'name' ? 'They all know why he did it, and none of them will tell me. They go quiet when I sit down. I\'m not slow. I was eight, I was ill, and then I was well. I\'ll let Dad tell me. I\'ll give him till my night comes round.' : 'He drowned, Dad says. It\'s always drowned, now. He\'s settled on it.') },
  },
};
const sedge: DialogueTree = {
  start: (g) => (at(g, PL) === 'sedge' ? 's1' : 'hi'),
  nodes: {
    hi: { text: (g) => (spoken(g) ? 'You\'ve been spoken for, so you can sleep on any floor you like. The beds are better here. I tell everybody that, and it\'s true.' : 'This is as far up as strangers go, till somebody speaks for them. You can eat at the table. You can sleep here. I\'d leave people\'s doors alone.'), options: [
      { text: 'What have you got to sell?', effect: (g) => g.openShop('pr_sedge') },
      { text: 'Why is this the lowest floor?', next: 'low' },
      { text: 'Good day.' },
    ] },
    low: { text: 'So you\'ve least far to fall. You lot will lean on things.' },
    s1: { text: 'A guest. Yes. He\'s paid. He pays every morning, and I haven\'t asked what he\'s called, and he hasn\'t said.', options: [
      { text: 'You know who he is.', next: 's2' },
    ] },
    s2: { text: 'I know who he looks like. Listen. Strangers sleep here. That\'s what this floor is for. If he\'s a stranger, he can stay for ever. If I say who he is, he\'s got to go up to the table and sit across from whoever he wronged.', next: 's3' },
    s3: { text: 'And that\'s not a seat. That\'s the whole table. So I take him his supper, and I say, "Mind, it\'s hot." I\'ve said that to him twenty-one times. I used to climb trees with him.', next: 's4' },
    s4: { text: 'The far basket. I haven\'t told you anything.', effect: (g) => g.setStage(PL, 'dock') },
  },
};
const dock: DialogueTree = {
  start: (g) => { const s = at(g, PL); return s === 'dock' ? 'd1' : s === 'supper' ? 'w2' : s === 'done' || s === 'after' ? 'z1' : 'hi'; },
  nodes: {
    hi: { text: 'I\'m only passing through.' },
    w2: { text: 'I\'ve got my boots on, whichever it is.' },
    d1: { text: 'I\'m only passing through.', options: [
      { text: 'You\'re Dock.', next: 'd2' },
    ] },
    d2: { speaker: 'narrator', text: 'He shuts his eyes. He stays like that for a while, and you see his lips move. He\'s saying it over to himself.', next: 'd3' },
    d3: { text: 'Eleven years. They called me Mr Docker, in Ambry. I got to answering to it.', next: 'd4' },
    d4: { text: 'I sold them the wood. There was a man at the Hill Works buying maps, any maps, and I knew every tree. Where the ground\'s warm in winter. Where the springs are. Forty marks. I told myself it was a drawing.', options: [
      { text: 'What did you want forty marks for?', next: 'd5' },
    ] },
    d5: { text: 'Teal. Burr\'s girl. She\'d stopped breathing right, and there was a surgeon in Ambry could open her chest and put it straight, and he wanted forty marks before he\'d wash his hands. I told Burr I\'d sold my boat.', next: 'd6' },
    d6: { text: 'I never had a boat. He knows I never had a boat. He said, "It must have been a good boat." And he took her in, and she lived, and I left before anybody could ask me where I\'d kept it.', next: 'd7' },
    d7: { text: 'They put the map in a drawer. Eleven years. Then this year somebody opened the drawer, and I saw the stakes go out along the west road, in a line, straight for the warm ground. I walked home to tell them. I got as far as this floor.', next: 'd8' },
    d8: { text: 'I\'ve been telling them tomorrow. They know, you see. They all know I\'m here. I can hear them not saying it.', options: [
      { text: 'What do you want me to do?', next: 'd9' },
    ] },
    d9: { text: 'I want to go up there and have my supper. But if they ask me why, then she finds out what she cost. And if they don\'t ask me why, then I\'m just the man who sold the wood. You do it. You choose. I\'ve had three weeks, and look at me.', effect: (g) => g.setStage(PL, 'supper') },
    z1: { text: (g) => (f(g, 'prPlaceEnd') === 'truth' ? 'She wants to know what the surgeon looked like. I never saw him. I waited in the street. I\'ve told her he had a big moustache.' : 'I had Osier last night. He didn\'t say a word till the bowls were empty. Then he said, "You always did leave the crusts." I\'ve got a hundred and ninety-odd to go. I\'ve never slept so well.') },
  },
};

// ================================================================ What the Horn Heard

const BOOK_LINES = 'The listening book is as thick as your arm. Every night has a line. This winter\'s say: "Rain in the high wood. Two deer, crossing." "Ice going out at the bend." "An owl." You turn back a year, to look at the hand. "Rain in the high wood. Two deer, crossing." "Ice going out at the bend." "An owl." It\'s the same winter. She\'s copied it. The last four lines aren\'t copied. They\'re one word each. "Wind." "Wind." "Wind." "Wind."';
const linnet: DialogueTree = {
  start: (g) => { const s = at(g, HN); return !s ? 'hi' : s === 'ear' ? 'w1' : s === 'moss' ? 'm1' : s === 'back' ? 'b1' : s === 'done' ? 'z1' : 'w2'; },
  nodes: {
    hi: { text: 'Stand on this side. No, this side. That one\'s for show.', options: [
      { text: 'What is this?', next: 'h1' },
      { text: 'I\'ll leave you be.' },
    ] },
    h1: { text: 'It\'s a limb that went hollow and kept going. It comes up from the roots, and they go out under the wood for miles. Put your ear to it and you\'ll hear a deer cross the river at Fell Oak. I\'ve sat here every night for sixty years and written down what it said.', options: [
      { text: 'What did it say last night?', next: 'h2' },
    ] },
    h2: { text: 'Not much. It\'s gone dull. There\'ll be leaves down it, or a nest. You\'ve got young ears. Have a listen, and tell me what\'s wrong with it.', effect: (g) => g.setStage(HN, 'ear') },
    w1: { text: 'Go on. Right down in it. It won\'t bite.' },
    m1: { text: 'Wind. That\'s what that is. It gets in at the roots, this time of year, and it sounds like all sorts. I\'ve written it down. Wind.' },
    w2: { text: 'It was wind.' },
    b1: { speaker: 'narrator', text: 'She\'s got the book shut on her knees, with both hands flat on it. Moss has told her. She watches you come the whole way along the walk.', next: 'b2' },
    b2: { text: 'Two, the boy says. And one of them walked home.', next: 'b3' },
    b3: { text: 'I heard him. The first night. A man\'s voice, as plain as you are. "Is anybody there?" And I thought, no. Because I\'d heard my sister in it, in the spring, and she\'s been dead nine years. I heard a dog we used to have.', next: 'b4' },
    b4: { text: 'So if I\'d run and told them all there\'s a man calling, and there wasn\'t, they\'d have known. They\'d have been very kind. They\'d have given me a chair in the sun. So I wrote down "wind". And he called again the next night, and I\'d already written it down.', next: 'b5' },
    b5: { text: 'I\'ve got sixty years in this book. There isn\'t another lie in it till this winter. What do I do?', options: [
      { text: 'Tell them at the table. Tonight, and all of it.', next: 'bt1', moral: { id: 'prHorn:tell', a: 2, tr: { honesty: 2, courage: 1 }, npc: { pr_linnet: 5, pr_moss: 10, pr_osier: 5 } } },
      { text: 'Give the Horn to Moss and say you\'re tired. I won\'t say anything.', next: 'bq1', moral: { id: 'prHorn:quiet', a: 0, tr: { compassion: 2, deception: 2 }, npc: { pr_linnet: 10, pr_moss: -15 } } },
      { text: 'There\'s one man it belongs to. Tell Joost.', next: 'bj1', moral: { id: 'prHorn:joost', a: 2, tr: { compassion: 1, honesty: 2 }, npc: { pr_linnet: 10, pr_joost: 10, pr_moss: 5 } } },
    ] },
    bt1: { speaker: 'narrator', text: 'She stands up at supper with the book, and reads them the four lines, and then says what they ought to have been. It takes her a long time. When she\'s done, Osier gets up without a word and moves Joost\'s bowl. He puts it across from hers.', next: 'e1', effect: (g) => g.setFlag('prHornEnd', 'tell') },
    bq1: { speaker: 'narrator', text: 'She tells them she\'s tired. They\'re very kind. They give her a chair in the sun. Moss gets the Horn and the book, and he turns to the last page, and he doesn\'t say a word to anyone, and he\'s twelve.', next: 'e1', effect: (g) => g.setFlag('prHornEnd', 'quiet') },
    bj1: { speaker: 'narrator', text: 'You fetch him. He sits down on the bench with his arm in a sling, and she tells him. You watch him decide whether to shout. Then he puts his good hand over his eyes. "I thought it was us," he says. "I thought we\'d not been loud enough."', next: 'e1', effect: (g) => g.setFlag('prHornEnd', 'joost') },
    e1: { speaker: 'narrator', text: (g) => (f(g, 'prHornEnd') === 'quiet' ? 'Joost climbs up to thank the old woman who keeps the Horn, because the boy says she knew the wood best. He doesn\'t know why she takes so long to answer him.' : 'Afterwards the two of them are left on the high floor, and neither of them gets up.'), next: 'e2' },
    e2: { text: 'He talked, your friend. Piet. The second night, when you\'d gone off to sleep. I don\'t suppose you know that. He talked till it got light.', next: 'e3' },
    e3: { as: 'pr_joost2', text: 'What about?', next: 'e4' },
    e4: { text: 'His mother\'s kitchen, mostly. Where everything was. He went all round it, shelf by shelf. The blue jug. He couldn\'t remember what was behind the door, and it bothered him, and then he remembered. It was a broom.', next: 'e5' },
    e5: { speaker: 'narrator', text: 'Joost doesn\'t say anything. After a while he asks if she\'d write that down. She opens the book, and finds the night, and draws a line through the word that\'s there.', options: [
      { text: 'Leave them to it.', effect: (g) => { g.addMarks(60); g.setStage(HN, 'done'); } },
    ] },
    z1: { text: (g) => (f(g, 'prHornEnd') === 'quiet' ? 'It\'s a nice chair. Everybody\'s very kind.' : f(g, 'prHornEnd') === 'tell' ? 'There\'s two of us at it now, every night, and each says what they heard before they look at the other. That was the table\'s idea. We don\'t always agree. Moss heard a badger. I had it down as Vetch.' : 'I still sit here. I tell Moss what I hear, and he tells me if it\'s there. I said to him, "My sister says it\'ll rain." He said, "Is she usually right?"') },
  },
};
const moss: DialogueTree = {
  start: (g) => { const s = at(g, HN); return s === 'moss' ? 'm1' : s === 'pit' || s === 'rope' ? 'w1' : s === 'back' ? 'w2' : s === 'done' ? 'z1' : 'hi'; },
  nodes: {
    hi: { text: 'I\'m learning the Horn. I\'ve been learning it two years. I\'m very good at the sitting.' },
    m1: { text: 'She\'s not looking. Come here. You heard him, didn\'t you? You heard a man.', options: [
      { text: 'He was counting.', next: 'm2' },
    ] },
    m2: { text: 'I can\'t hear anything in it. I never could. I\'ve not told her. But if you put your back against the root end, you can feel it, and there\'s been somebody knocking, four nights now. Three and a stop. Three and a stop.', next: 'm3' },
    m3: { text: 'She wrote down "wind". And look at the book. It\'s there on the bench. Look at last winter and then look at this one.', options: [
      { text: 'Look at the book.', next: 'm4' },
      { text: 'Where\'s the knocking coming from?', next: 'm5' },
    ] },
    m4: { speaker: 'narrator', text: BOOK_LINES, next: 'm5' },
    m5: { text: 'East. It\'s the seed tree\'s roots that shake most, so it\'s past there, on the far bank. Those men with the red stakes were digging holes out that way. You can\'t get up the bank by the river. Go round by the road, where the water starts.', effect: (g) => g.setStage(HN, 'pit') },
    w1: { text: 'East of the seed tree, on the far bank. It\'s stopped. The knocking. It stopped this morning. Please go now.' },
    w2: { text: 'I told her. I thought somebody should, before you did. She didn\'t say it was wind.' },
    z1: { text: (g) => (f(g, 'prHornEnd') === 'quiet' ? 'I sit there every night. I still can\'t hear it. I put my back on the root and I feel what I can, and I write that down. There\'s a page in the book I don\'t turn to. You know which.' : f(g, 'prHornEnd') === 'tell' ? 'I told them I can\'t hear it, the same night. I thought, well, if she can. It turns out feeling\'s allowed. Nobody had ever asked.' : 'I told her I can\'t hear it. She said, "I know, you nod in the wrong places." She\'s known for two years.') },
  },
};
const joost: DialogueTree = {
  start: (g) => (at(g, HN) === 'back' ? 'j6' : at(g, HN) === 'done' ? 'z1' : 'j1'),
  nodes: {
    j1: { speaker: 'narrator', text: 'He comes over the edge on his belly and lies with his face in the leaves. One arm\'s wrong. He\'s got the Hill Works\' red band on the other. It\'s a while before he talks, and there isn\'t much left of his voice.', next: 'j2' },
    j2: { text: 'The side went. We were sinking a trial, to see how hot it was. Four days ago. Five? There\'s two of us. There was two of us. Piet\'s still down there. Don\'t hurry. He\'s been dead since the day before yesterday.', next: 'j3' },
    j3: { text: 'His back was broke. He was talking, though. He was all right to talk to. We took turns shouting. He said, don\'t fret, they\'ve got ears like deer, that lot in the trees. They\'ll have heard us by now. They\'ll be getting their boots on.', next: 'j4' },
    j4: { text: 'Did they not hear us?', options: [
      { text: 'Somebody did. I\'ll find out what happened.', next: 'j5' },
      { text: 'I heard you.', next: 'j5' },
    ] },
    j5: { speaker: 'narrator', text: 'People are already coming through the trees from the seed tree with a hurdle and blankets. The boy\'s in front. They bring Piet up as well, and somebody puts a cloak over him and ties it, so it won\'t blow.', effect: (g) => g.setStage(HN, 'back') },
    j6: { text: 'They\'ve been good to me. They gave me soup. Every one of them comes and looks at me, and goes away again.' },
    z1: { text: (g) => (f(g, 'prHornEnd') === 'quiet' ? 'I still don\'t see how they never heard us. They\'re good people. The old lady knew all about Piet\'s kitchen. I\'ve been trying to think when I told her that.' : 'I\'m going home when the arm\'s knit. I\'ve got a page for his mother. She\'ll know about the broom.') },
  },
};
const pages: Record<string, Readable> = {
  prEar: {
    title: 'The Horn',
    body: () => `You lean into it as far as your shoulders. It smells of rain. At first there's only the river, and then there's the sound under the river, which is the trees standing there.

There aren't any leaves in it, or a nest. There's nothing wrong with it at all.

Something knocks, three times, and stops. And then, very small, there's a man's voice. He's counting. He gets to forty, and starts again.`,
    effect: (g) => { if (at(g, HN) === 'ear') g.setStage(HN, 'moss'); },
  },
  prPitLook: {
    title: 'The trial shaft',
    body: () => `It's a square hole with a red stake at each corner. One side's come in, and it's taken the ladder and the windlass with it.

You call. For a while there's nothing. Then something scrapes, a long way down, and a voice says, "Thirty-one."

And then, "Is that somebody?"

There's a coil of rope by the crate, with the Hill Works' tag still on it. The stake at your feet has held.`,
    effect: (g) => { if (at(g, HN) === 'pit') g.setStage(HN, 'rope'); },
  },
  prRopeUp: {
    title: 'The rope',
    body: () => `You tie it round the stake that held, drop the end over, and brace your feet. It goes tight.

He's heavier than he sounded. It takes a long time, and he only screams once.

A hand comes over the planks, and then the rest of him. "Oh, look at that," he says. "It's daytime."`,
    effect: (g) => { if (at(g, HN) === 'rope') g.setFlag('prHauled', 1); },
  },
};

// ================================================================ Whose Tree

const TAGS = [
  { k: 'teal', label: 'Read the tag: Teal', text: '"Teal," says the tag, "nineteen years." The tree comes up to your knee. Half its leaves have gone brown at the edges, and the soil\'s sodden, as if somebody\'s been watering it far too often. The tag\'s tied on with a granny knot.' },
  { k: 'hob', label: 'Read the tag: Hob', text: '"Hob," says the tag, "nine years." It\'s taller than you are. There\'s lichen on the bark, and a scar low down where a branch came off, long ago, and healed. The tag\'s tied on with a granny knot.' },
  { k: 'moss', label: 'Read the tag: Moss', text: '"Moss," says the tag, "twelve years." It\'s up to your chest, and it\'s in good heart. The tag\'s tied on flat and neat, the way a net-maker ties, and the knot\'s gone green with age.' },
];
const allTags = (g: GameApi) => TAGS.every((t) => f(g, 'prTag_' + t.k));
const tansy: DialogueTree = {
  start: (g) => { const s = at(g, TR); return !s ? 'hi' : s === 'tags' ? (allTags(g) ? 'q1' : 'w1') : s === 'hob' ? 'w2' : s === 'tansy' ? 't1' : 'z1'; },
  nodes: {
    hi: { text: 'Walk on the bough, not the beds. That\'s Osier\'s granddaughter you\'ve got your heel on.', options: [
      { text: 'What are they?', next: 'h1' },
      { text: 'Sorry.' },
    ] },
    h1: { text: 'Everybody born here gets a willow, the same day. It lives up here with me till they\'re grown, and then we plant it out. When you die, people know where to go and sit.', next: 'h2' },
    h2: { text: 'And somebody\'s been at my tags. In the night, twice this week. I tie a tag on when they\'re an hour old, and I don\'t touch it again. I\'ve got two hundred trees up here, and now I\'m not sure of any of them. Would you look? My eyes are no good for knots.', options: [
      { text: 'Which ones?', next: 'h3' },
      { text: 'Not today.' },
    ] },
    h3: { text: 'That bed there. Teal, Hob and Moss. Read them, and look at the trees as well. A tag will say anything.', effect: (g) => g.setStage(TR, 'tags') },
    w1: { text: 'Teal, Hob and Moss. That bed. Look at the tree as well as the tag.' },
    q1: { text: 'Well? Who\'s been at them?', options: [
      { text: 'Teal.', next: 'qT' },
      { text: 'Moss.', next: 'qM' },
      { text: 'Hob. He\'s swapped his with Teal\'s.', next: 'q2' },
    ] },
    qT: { text: 'Why would she? She\'d have given herself the poorly one. Nobody swaps down.', next: 'q1' },
    qM: { text: 'His tag\'s green, you said. That\'s my knot, and it\'s twelve years old. It\'s not been touched.', next: 'q1' },
    q2: { text: 'A nine-year tree over your head, and a nineteen-year one no higher than your knee. Oh, Hob. And drowned it, watering it. He\'ll have been getting up in the night.', next: 'q3' },
    q3: { text: 'He\'s behind the far bed. He\'s been behind it since you came. You talk to him. If it\'s me, he\'ll only cry, and then I will.', effect: (g) => g.setStage(TR, 'hob') },
    w2: { text: 'Behind the far bed. Don\'t let on I told you.' },
    t1: { text: 'He thinks he\'ll go when it does. Of course he does. I told him so. I tell all of them. "That\'s you, that is. Look after it."', next: 't2' },
    t2: { text: 'I\'ll tell you something, and you\'re not to look at me while I do. They die. Willows do. I\'ve lost nine in forty years. And every time, I\'ve gone out at night, and found one the same height in the wood, and dug it up, and put the old tag on it.', next: 't3' },
    t3: { text: 'All nine of them are walking about. One\'s got grandchildren. One of them\'s Osier. They pat it, on their birthdays. And it\'s just some tree.', options: [
      { text: 'Tell Hob that. All of it.', next: 'tt1', moral: { id: 'prTree:truth', a: 2, tr: { honesty: 2 }, npc: { pr_tansy: 0, pr_hob: 10 } } },
      { text: 'Plant him a new one, with him holding the spade.', next: 'tp1', moral: { id: 'prTree:plant', a: 2, tr: { compassion: 2 }, npc: { pr_tansy: 10, pr_hob: 10 } } },
      { text: 'Tie the tags back on with your own knot, and let it lie.', next: 'tk1', moral: { id: 'prTree:knot', a: 0, tr: { compassion: 1, deception: 2 }, npc: { pr_tansy: 5 } } },
    ] },
    tt1: { speaker: 'narrator', text: 'She tells him, and she does it properly. She walks him round and shows him all nine. He listens with his mouth open. "Osier\'s dead?" he says. "No," says Tansy. "That\'s the point, love." He thinks it over. "Can I tell people?" he says.', next: 'tt2' },
    tt2: { text: 'He\'s going to tell people. Well. Forty years was a good run.', effect: (g) => { g.setFlag('prTreeEnd', 'truth'); g.addMarks(50); g.setStage(TR, 'done'); } },
    tp1: { speaker: 'narrator', text: 'You go down to the river, the three of you, and cut a willow wand as long as Hob\'s arm. He digs the hole himself. It\'s much too deep. Tansy ties the tag on, and then she unties it, and gives it to him, and shows him how to do the knot.', next: 'tp2' },
    tp2: { text: '"What about the old one?" he says to me. I said, "That was the first nine years. This is the next lot." I don\'t know where that came from. It\'s not bad, is it?', effect: (g) => { g.setFlag('prTreeEnd', 'plant'); g.addMarks(50); g.setStage(TR, 'done'); } },
    tk1: { speaker: 'narrator', text: 'She does it while he\'s at his supper. Teal\'s tag goes back on the tall one, and Hob\'s goes on something from the wood, nine years old or near enough. The dead one goes in the river. You hold the lamp.', next: 'tk2' },
    tk2: { text: 'That\'s ten. Thank you. I expect you think I\'m a wicked old woman. Mind the step.', effect: (g) => { g.setFlag('prTreeEnd', 'knot'); g.addMarks(50); g.setStage(TR, 'done'); } },
    z1: { text: (g) => (f(g, 'prTreeEnd') === 'truth' ? 'Osier came up and looked at his for a long time. Then he said, "It\'s done very well, considering," and he patted it, and went back down. So that\'s that. They all still come.' : f(g, 'prTreeEnd') === 'plant' ? 'It\'s got a leaf. He\'s been to tell everybody. He went and told Linnet twice, because she didn\'t catch it.' : 'He thanked it. The new one. He came up here this morning and thanked it for getting better. I had to go and count the pots.') },
  },
};
const hob: DialogueTree = {
  start: (g) => { const s = at(g, TR); return s === 'hob' ? 'h1' : s === 'tansy' ? 'w1' : s === 'done' ? 'z1' : 'hi'; },
  nodes: {
    hi: { text: 'I\'m not doing anything.' },
    w1: { text: 'Is she cross? She gets cross very quietly.' },
    h1: { text: 'I\'m not doing anything.', options: [
      { text: 'Is that your tree with Teal\'s name on?', next: 'h2' },
      { text: 'What\'s wrong with your tree?', next: 'h2' },
    ] },
    h2: { text: 'It\'s dying. I gave it water. I got up and gave it more water. It got worse. So that\'s me, then.', next: 'h3' },
    h3: { text: 'I didn\'t want it to be anybody else. But Teal was really ill when she was little, and she was supposed to die, and she didn\'t. So I thought she\'s got some left over.', next: 'h4' },
    h4: { text: 'I was going to swap it back if she coughed. I\'ve been following her about.', options: [
      { text: 'You\'re not dying, Hob.', next: 'h5' },
      { text: 'That was a lot to carry by yourself.', next: 'h5' },
    ] },
    h5: { text: 'You don\'t know that. You\'re not even from here. Ask Tansy. She knows about it. Don\'t tell her I cried.', effect: (g) => g.setStage(TR, 'tansy') },
    z1: { text: (g) => (f(g, 'prTreeEnd') === 'truth' ? 'Osier\'s tree\'s not even Osier\'s. I told him. He said he\'d suspected. He gave me a cake and asked me who else was on the list.' : f(g, 'prTreeEnd') === 'plant' ? 'This one\'s my second. Most people have only got one. I\'m not allowed to water it. I\'m allowed to look.' : 'It got better! It\'s got a different branch and everything.') },
  },
};
for (const t of TAGS) pages['prTag_' + t.k] = { title: 'A tag, and a tree', body: () => t.text, effect: (g) => g.setFlag('prTag_' + t.k, 1) };

// ================================================================ The quests

const quests: Record<string, QuestDef> = {
  [PL]: {
    id: PL, name: 'The Empty Place', region: 'sallow', depth: 'quest',
    notes: (g, s) => (s === 'burr' ? 'There\'s a gap in Perch\'s long table, cut for one man\'s chair. Osier the cook has laid it for eleven years, and it\'s growing shut. He won\'t say whose it is. Burr the lampwright has sat across from it all that time.'
      : s === 'sedge' ? 'The place was Dock\'s, Burr\'s brother. Teal\'s been told he\'s dead, three different ways. She says nobody\'s been down to the bottom floor for three weeks, and Sedge has a guest.'
        : s === 'dock' ? 'Sedge knows who her guest is, and so does everybody else. If anyone says his name, he has to sit across from whoever he wronged, and that\'s all of them. He\'s in the far basket on the bottom floor.'
          : s === 'supper' ? 'Dock sold the Hill Works a map of the wood for forty marks, to pay the surgeon who saved Teal. He told Burr he\'d sold his boat. He never had a boat. He\'s left it to me what to say at the table.'
            : f(g, 'prPlaceEnd') === 'truth' ? 'I told the whole table what Dock did, and what he did it for. Teal went down and fetched him. He\'s back in his place, with his brother across from him.'
              : f(g, 'prPlaceEnd') === 'name' ? 'I said Dock\'s name at the table, and that was all. He\'s to sit across from every one of them, a night each. There are two hundred and twelve.' : 'I walked Dock to the road, and Osier stopped laying the place. It\'s growing shut.'),
    objectives: (_g, s) => (s === 'burr' ? [{ text: 'Ask Burr the lampwright, across the river, about the empty place', marker: 'pr_burr' }] : s === 'sedge' ? [{ text: 'Ask Sedge about her guest', marker: 'pr_sedge' }]
      : s === 'dock' ? [{ text: 'Talk to the man in the far basket', marker: 'pr_dock' }] : s === 'supper' ? [{ text: 'Go to supper at the Long Table', marker: 'pr_osier' }] : s === 'after' ? [{ text: 'Talk to Osier', marker: 'pr_osier' }] : []),
    marks: (_g, s): Marks => (!s ? { pr_osier: '!' } : s === 'burr' ? { pr_burr: '?' } : s === 'sedge' ? { pr_sedge: '?' } : s === 'dock' ? { pr_dock: '?' } : s === 'supper' || s === 'after' ? { pr_osier: '?' } : {}),
    walk: { cast: ['pr_osier', 'pr_burr', 'pr_teal', 'pr_sedge', 'pr_dock', 'pr_dock2'] },
  },
  [HN]: {
    id: HN, name: 'What the Horn Heard', region: 'sallow', depth: 'quest',
    notes: (g, s) => (s === 'ear' ? 'Linnet has listened at the Horn, a hollow limb that carries sound from the roots of the whole wood, every night for sixty years. She says it\'s gone dull, and asked me to put my ear to it.'
      : s === 'moss' ? 'There\'s nothing wrong with the Horn. There\'s a man in it, a long way off, knocking and counting. Linnet says it\'s wind. Her boy Moss is trying to catch my eye.'
        : s === 'pit' ? 'Moss has felt the knocking in the roots for four nights. It\'s coming from the far bank, east of the seed tree, where the Hill Works\' men were digging. The way round is by the road, where the river starts.'
          : s === 'rope' ? 'There\'s a man alive at the bottom of a trial shaft that\'s fallen in. There\'s a rope on the spoil heap, and one stake that\'ll hold.'
            : s === 'back' ? 'Joost is out. His mate Piet died two days ago. They\'d shouted for four nights, sure that the people in the trees would hear. I should talk to Linnet.'
              : f(g, 'prHornEnd') === 'tell' ? 'Linnet told the whole table that she\'d heard two men calling and written down "wind". Two people listen at the Horn now.' : f(g, 'prHornEnd') === 'quiet' ? 'Linnet has given up the Horn, and nobody knows why but Moss and me.' : 'Linnet told Joost that she\'d heard them. She\'s told him what Piet talked about, too, on the last night.'),
    objectives: (g, s) => (s === 'ear' ? [{ text: 'Put your ear to the Horn', marker: 'prEar' }] : s === 'moss' ? [{ text: 'Talk to Moss, where Linnet can\'t see', marker: 'pr_moss' }] : s === 'pit' ? [{ text: 'Find the knocking, east of the seed tree on the far bank', marker: 'prPit' }]
      : s === 'rope' ? [f(g, 'prHauled') ? { text: 'See to the man you pulled out', marker: 'pr_joost' } : { text: 'Tie the rope to the stake and pull him out', marker: 'prRope' }] : s === 'back' ? [{ text: 'Go back up to Linnet', marker: 'pr_linnet' }] : []),
    marks: (g, s): Marks => (!s ? { pr_linnet: '!' } : s === 'moss' ? { pr_moss: '?' } : s === 'rope' && f(g, 'prHauled') ? { pr_joost: '?' } : s === 'back' ? { pr_linnet: '?' } : {}),
    walk: { cast: ['pr_linnet', 'pr_moss', 'pr_joost', 'pr_joost2'] },
  },
  [TR]: {
    id: TR, name: 'Whose Tree', region: 'sallow', depth: 'short',
    notes: (g, s) => (s === 'tags' ? 'Everyone born in Perch has a willow in the Seed House, with a tag on it. Somebody\'s been changing Tansy\'s tags in the night. I should read the ones in the bed she showed me, and look at the trees too.'
      : s === 'hob' ? 'Hob is nine. His tree\'s dying, and he\'s swapped its tag with Teal\'s. He\'s hiding behind the far bed.'
        : s === 'tansy' ? 'Hob thinks that when his tree dies, he will. He picked Teal\'s because she\'d been supposed to die once and hadn\'t, so she might have some left over. I should talk to Tansy.'
          : f(g, 'prTreeEnd') === 'truth' ? 'Tansy told Hob about the nine trees she\'s replaced in forty years, and he\'s told everybody.' : f(g, 'prTreeEnd') === 'plant' ? 'Hob\'s planted himself a second tree. He tied the tag on it.' : 'Tansy\'s replaced Hob\'s tree with one from the wood. It\'s the tenth she\'s done, and he thinks it got better.'),
    objectives: (g, s) => (s === 'tags' ? (allTags(g) ? [{ text: 'Tell Tansy who\'s been at the tags', marker: 'pr_tansy' }] : TAGS.map((t) => ({ text: t.label, done: !!f(g, 'prTag_' + t.k), marker: 'prTagT_' + t.k }))) : s === 'hob' ? [{ text: 'Talk to Hob, behind the far bed', marker: 'pr_hob' }] : s === 'tansy' ? [{ text: 'Talk to Tansy about Hob\'s tree', marker: 'pr_tansy' }] : []),
    marks: (g, s): Marks => (!s ? { pr_tansy: '!' } : s === 'tags' && allTags(g) ? { pr_tansy: '?' } : s === 'hob' ? { pr_hob: '?' } : s === 'tansy' ? { pr_tansy: '?' } : {}),
    walk: { cast: ['pr_tansy', 'pr_hob'] },
  },
};

// ================================================================ The rest

const food = (id: string, name: string, value: number, heal: number, shape: 'bread' | 'cooked' | 'gel', a: string, desc: string, b?: string): ItemDef =>
  ({ id, name, kind: 'food', rarity: 'common', stack: true, value, icon: { shape, a, b }, heal, desc, stats: `Restores ${heal} health.` });
const items: ItemDef[] = [
  food('pr_dace', 'Smoked dace', 6, 20, 'cooked', '#b89a62', 'A river fish the length of your hand, split and hung in willow smoke for two days. You eat it with your fingers and line the bones up on the edge of the bowl.', '#6a4a2e'),
  food('pr_acorn', 'Acorn cake', 3, 13, 'bread', '#8a6238', 'Acorns steeped nine days in the river to take the bitterness off, then ground and baked flat. It keeps for a month, and it tastes as though it means to.'),
  food('pr_honey', 'Comb in a leaf', 8, 24, 'gel', '#e0b048', 'A square of wild honeycomb folded in a dock leaf. The bees are at the top of the Horn. Nobody\'s ever said who climbs up for it.', '#7a9a4a'),
];

export const PERCH_CONTENT: RegionContent = {
  id: 'perch', items, quests,
  npcs: [
    who('pr_osier', 'Osier', 'Cook, and keeper of the table', LOOK.osier, OSIER, away(OSIER, 'table'), ['Dusk. Not after dusk. Dusk.', 'Whose elbow is that?', 'There\'s dace. There\'s always dace.']),
    who('pr_burr', 'Burr', 'Lampwright', LOOK.burr, BURR, away(BURR, 'lamps'), ['Mind the little ones.', 'Two years, and leave it alone.']),
    who('pr_teal', 'Teal', 'Lampwright\'s daughter', LOOK.teal, TEAL, face(TEAL, 'lamps'), ['That one\'s nearly ready.', 'Don\'t breathe on them.']),
    who('pr_sedge', 'Sedge', 'Keeps the Loan', LOOK.sedge, SEDGE, face(SEDGE, 'loan'), ['Boots off, if you\'re stopping.', 'Don\'t lean on that.']),
    who('pr_dock', 'A guest', 'Passing through', LOOK.dock, DOCK_IN, face(DOCK_IN, 'loan'), [], (g) => !['after', 'done'].includes(at(g, PL) ?? '')),
    who('pr_dock2', 'Dock', 'Burr\'s brother', LOOK.dock, DOCK_TABLE, face(DOCK_TABLE, 'table'), ['Mind, it\'s hot.', 'I\'ll get the bowls.'], (g) => ['after', 'done'].includes(at(g, PL) ?? '') && f(g, 'prPlaceEnd') !== 'walk'),
    who('pr_linnet', 'Linnet', 'Listens at the Horn', LOOK.linnet, LINNET, [HORN.x, HORN.z], ['This side. That one\'s for show.', 'Shh.']),
    who('pr_moss', 'Moss', 'Learning the Horn', LOOK.moss, MOSS, [HORN.x, HORN.z], ['I\'m very good at the sitting.']),
    who('pr_tansy', 'Tansy', 'Keeps the Seed House', LOOK.tansy, TANSY, away(TANSY, 'seed'), ['Walk on the bough, not the beds.', 'You\'ve grown. Not you. Him.']),
    who('pr_hob', 'Hob', 'Nine years old', LOOK.hob, HOB, away(HOB, 'seed'), ['I\'m not doing anything.']),
    who('pr_joost', 'Joost', 'A Hill Works\' digger', LOOK.joost, JOOST_TOP, [TEST_PIT.x, TEST_PIT.z], [], (g) => at(g, HN) === 'rope' && !!f(g, 'prHauled')),
    who('pr_joost2', 'Joost', 'A Hill Works\' digger', LOOK.joost, JOOST_AFTER, [HORN.x, HORN.z], [], (g) => at(g, HN) === 'back' || at(g, HN) === 'done'),
  ],
  dialogue: { pr_osier: osier, pr_burr: burr, pr_teal: teal, pr_sedge: sedge, pr_dock: dock, pr_dock2: dock, pr_linnet: linnet, pr_moss: moss, pr_joost: joost, pr_joost2: joost, pr_tansy: tansy, pr_hob: hob },
  readables: pages,
  things: [
    { land: 'serra', id: 'prEar', x: HORN.x, z: HORN.z + 2.3, y: HORN.y, label: 'Put your ear to the Horn', radius: 2.4, read: 'prEar', when: (g) => at(g, HN) === 'ear' },
    { land: 'serra', id: 'prPit', ...TEST_PIT.edge, label: 'Look down the shaft', radius: 2.6, read: 'prPitLook', look: 'none', when: (g) => at(g, HN) === 'pit' },
    { land: 'serra', id: 'prRope', ...TEST_PIT.edge, label: 'Tie the rope to the stake', radius: 2.6, read: 'prRopeUp', look: 'none', when: (g) => at(g, HN) === 'rope' && !f(g, 'prHauled') },
    ...TAGS.map((t, i) => ({ land: 'serra' as const, id: 'prTagT_' + t.k, x: SAPLINGS[i].x, z: SAPLINGS[i].z, y: SAPLINGS[i].y, label: t.label, radius: 1.7, read: 'prTag_' + t.k, when: (g: GameApi) => at(g, TR) === 'tags' && !f(g, 'prTag_' + t.k) })),
  ],
  pieces: [[-4.4, -4.2], [-4.4, 4.2], [4.3, -4.2], [4.3, 4.2]].map(([dx, dz], i) => ({ id: 'prStake' + i, kind: 'redstake' as const, x: TEST_PIT.x + dx, z: TEST_PIT.z + dz, y: TEST_PIT.y, ry: i * 0.9 - 0.6, when: () => true })),
  shops: {
    pr_sedge: { id: 'pr_sedge', name: 'The Loan', owner: 'pr_sedge', stock: [{ item: 'pr_acorn', price: 4 }, { item: 'pr_dace', price: 7 }, { item: 'pr_honey', price: 10 }], buyRate: () => 0.4, footer: () => 'Bring the leaf back.' } as ShopDef,
  },
};
