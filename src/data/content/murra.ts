import type { DialogueTree, GameApi } from '../../game/api';
import type { Appearance } from '../../entities/humanoid';
import type { ItemDef } from '../items';
import type { NpcDef } from '../npcs';
import type { QuestDef } from '../quests';
import type { ShopDef } from '../shops';
import { at, type Marks } from './kit';
import type { Readable, RegionContent } from './types';
import { atHouse, houseOf, mu, POPPY, ROOM_Y } from '../../world/murra';

// MURRA, its people (the island is world/murra.ts). Nobody who's seen the fire may leave, and you can see the fire from
// everywhere. Two stories:
//
//   muRoom, "A Nice Room". Berto Casal is the best glassblower on Murra, so he's had the Good Room since he was twenty-six: a garden,
//     a furnace, a good dinner, and a lock on the outside. His daughter Nives wants to build boats in Ambry Mouth. She brings
//     his soup every day and can't tell him. He's known for two years, and he can't tell her either.
//       berto -> rule -> choose (`muRoomEnd` = 'crate' | 'year' | 'doors') -> done
//   muPoppy, "Something's Growing". There's been no flower on Murra for ninety years, so they make them. A real one's come up in the
//     middle of the Glass Garden, and it doesn't look like any of theirs. Tomorrow all twelve furnaces are to be lit at once.
//       look -> row -> choose (`muPoppyEnd` = 'bell' | 'fires' | 'send') -> done
//
// What happened to Zanetta Moro (`cuRunEnd`, content/cullet.ts) is known here, more or less.

const RM = 'muRoom', PO = 'muPoppy';
const f = (g: GameApi, k: string) => g.flag(k);
const over = (g: GameApi, q: string) => at(g, q) === 'done';
const gone = (g: GameApi) => over(g, RM) && f(g, 'muRoomEnd') !== 'doors';

const look = (o: Partial<Appearance>): Appearance => ({ skin: '#cc9a78', hair: '#3a2a20', eyes: '#4a3a2a', trousers: '#4a4650', boots: '#2e2620', trim: '#c8b89a', ...o }) as Appearance;
const LOOK = {
  nives: look({ frame: 'f', skin: '#d0a07c', hair: '#4a2e1e', hairStyle: 5, tunic: '#3a6a7a', trim: '#e0d0a8', lashes: true, build: 0.95, age: 0.25 }),
  berto: look({ skin: '#dab898', hair: '#9a8a7a', hairStyle: 2, facial: 2, tunic: '#e4dccc', trim: '#a84a3a', apron: true, build: 1.1, age: 0.6 }),
  provost: look({ frame: 'f', skin: '#c8987a', hair: '#c8c4bc', hairStyle: 6, tunic: '#5a2a3e', trim: '#d8b04a', cape: '#3a1c2a', lashes: true, build: 1, age: 0.75 }),
  zuane: look({ skin: '#b88460', hair: '#e4e0d8', hairStyle: 0, facial: 3, tunic: '#5a6a4a', trim: '#a8a07a', gloves: '#c8bca0', build: 0.9, age: 0.85 }),
  tonin: look({ skin: '#a8704c', hair: '#1e1814', hairStyle: 0, facial: 1, tunic: '#6a4a3a', trim: '#c86a3a', apron: true, gloves: '#3a2a1e', build: 1.25, age: 0.5 }),
  perla: look({ frame: 'f', skin: '#d4a480', hair: '#7a4a24', hairStyle: 3, tunic: '#e0a03a', trim: '#fff0d0', build: 0.8, age: 0.1 }),
  lucio: look({ skin: '#c08c68', hair: '#5a4632', hairStyle: 1, facial: 1, tunic: '#3a4a6a', trim: '#d8c080', build: 1, age: 0.4 }),
  beppa: look({ frame: 'f', skin: '#c49070', hair: '#dcd8d0', hairStyle: 3, tunic: '#8a3a6a', trim: '#8ad0d8', lashes: true, build: 1.1, age: 0.8 }),
  mocenia: look({ frame: 'f', skin: '#b87e5a', hair: '#2a1e16', hairStyle: 6, tunic: '#c86a4a', trim: '#f0e0c0', apron: true, lashes: true, build: 1.2, age: 0.5 }),
};
type P3 = { x: number; y: number; z: number };
const who = (id: string, name: string, title: string, lk: Appearance, p: P3, to: [number, number], barks: string[], when?: (g: GameApi) => boolean): NpcDef =>
  ({ land: 'serra', id, name, title, look: lk, schedule: [{ from: 0, to: 24, at: [p.x, p.z], face: to, anim: 'idle', y: p.y }], barks, ...(when ? { when } : {}) }) as NpcDef;
const NIVES = mu(-11.5, 78.5), BERTO = { ...mu(1.8, -13), y: ROOM_Y }, PROVOST = { ...mu(-1.8, -47), y: 19 }, ZUANE = mu(POPPY.u + 2.6, POPPY.v + 1.6), TONIN = mu(46, -25.5), PERLA = mu(-23.5, 30.5), LUCIO = mu(8, 80.5), BEPPA = atHouse(houseOf('beads'), 5.8, 0.4), MOCENIA = atHouse(houseOf('punty'), 5.6, 1.4);
const NIVES2 = { x: 3170, y: 19, z: 7438.4 }, BERTO2 = mu(-8.5, 77.2);
const pages: Record<string, Readable> = {};

// ================================================================ A Nice Room

const nives: DialogueTree = {
  start: (g) => { const s = at(g, RM); return !s ? 'hi' : s === 'done' ? 'z1' : s === 'choose' ? 'c1' : 'w1'; },
  nodes: {
    hi: { text: `You came on the packet. Can I ask you something? When they load the barrels, does anybody look in them?`, options: [
      { text: `Are you planning to be a barrel?`, next: 'h1' },
      { text: `I didn't notice.` },
    ] },
    h1: { text: `I'm not planning anything. I'm asking about barrels. I'm Nives Casal. You'll have heard of my father.`, options: [
      { text: `I haven't.`, next: 'h2' },
    ] },
    h2: { text: `Really? That's lovely. He's the best glassblower on Murra. So he's got the best house. It's the pink one, in the middle of the water. It's got a garden, and coloured windows, and they send him a duck on Sundays. They gave it to him when he was twenty-six. He hasn't been out of it since.`, next: 'h3' },
    h3: { text: `The lock's on the outside. I've got a key, because I take him his soup. It's a very nice room. Everybody always says so.`, options: [
      { text: `And you want to leave.`, next: 'h4' },
    ] },
    h4: { text: `I can't blow glass. I've tried. I dropped a bishop's jug. I want to build boats. There's a yard in Ambry Mouth that would have me tomorrow. But nobody leaves Murra if they've seen the fire, and you can see the fire from everywhere. You can see it from the privy.`, next: 'h5' },
    h5: { text: `I could've gone three times. There's a man on the wood barge who doesn't look at things. But I'd have to tell my father first, and I can't. I sit there and I think, now, and I open my mouth, and I ask him how the soup is.`, options: [
      { text: `Do you want me to tell him?`, next: 'h6' },
      { text: `You ought to tell him yourself.`, next: 'h7' },
    ] },
    h7: { text: `I know I ought to. I've known for two years. Do you know how much soup that is?`, next: 'h6' },
    h6: { text: `Would you? Say it when I'm not there. Say it's nothing he did. The door's not locked till dusk, they let people in to look at him. Over the little bridge, on the Guildhall side.`, effect: (g) => g.setStage(RM, 'berto') },
    w1: { text: `Have you seen him? Don't tell me. No, tell me. No, don't.` },
    c1: { text: `He KNOWS? How long's he known? And he's just been sitting there, eating soup?`, options: [
      { text: `He says the same about you.`, next: 'c2' },
      { text: `I'm going to sort it out.` },
    ] },
    c2: { text: `Well, I'm not going without him saying it to my face. Or packing me in something. One or the other.` },
    z1: { text: (g) => `He's got his own key. He locks it himself now, from the inside. He says he can't sleep with it open. But then in the morning he gets up and comes out! We went right round the island. It took eleven minutes. He wanted to go round again. I start at the yard on Monday, and he's coming to see the boat.` },
  },
};
const nives2: DialogueTree = { start: () => 'a', nodes: {
  a: { text: (g) => (f(g, 'muRoomEnd') === 'crate' ? `Shh! Well, no, I suppose it doesn't matter here. I got the straw out of my hair in the end. I'm on planking. I've not dropped one plank. I've got a letter for my father, and I can't send it, so I've drawn a boat on the chandelier's receipt.` : `I've got a paper! It's got a seal on it. "A year and a day, to look at things." So I'm looking at things. I'm looking at that ship's rudder. It's on wrong.`), options: [
    { text: `Will you go back?`, next: 'b' },
    { text: `Good luck.` },
  ] },
  b: { text: (g) => (f(g, 'muRoomEnd') === 'crate' ? `When I've built something big enough to fetch him in. I've started on the drawings. It's got a soup locker.` : `On the last day. I've promised. If I'm there when the bell goes, they've got to open his door, it's written down. So I'll be there the night before. I'll sleep on the quay.`) },
} };
const berto: DialogueTree = {
  start: (g) => { const s = at(g, RM); return s === 'berto' ? 'a1' : s === 'rule' ? 'w1' : s === 'choose' ? 'c1' : s === 'done' ? 'z1' : 'hi'; },
  nodes: {
    hi: { text: `Come in, come in, mind the goblet. No, the other goblet. Berto Casal. You're allowed to look at me till dusk. I don't do anything. I turn round now and then.`, options: [
      { text: `Do you like it here?`, next: 'h1' },
      { text: `I'll leave you to your work.` },
    ] },
    h1: { text: `It's a very nice room. There's a garden. I can see the harbour, if I stand on the bed. The dinner's hot. I say all that every morning, before I get up.` },
    a1: { text: `You've been talking to my daughter. She's outside, is she? Not ill?`, options: [
      { text: `She asked me to tell you something. She wants to leave Murra.`, next: 'a2' },
      { text: `I'll come back.` },
    ] },
    a2: { speaker: 'narrator', text: `He doesn't look surprised. He gets up and fetches a wooden tray from behind the furnace, and turns it over. The bottom of it's covered in drawings of boats, done with a nail. There must be hundreds. He puts his finger on one in the corner.`, next: 'a3' },
    a3: { text: `That's the first. Two years ago. It's terrible, it'd go down like a brick. She does one every day while I'm eating. She thinks I don't turn the tray over. And look at this one. Yesterday's. I'd go to sea in that.`, options: [
      { text: `You've known all this time?`, next: 'a4' },
    ] },
    a4: { text: `I've been trying to tell her to go. I've got it all worked out, what I'll say. And then she comes in, and she's got the bowl in both hands, and she's being so careful with it. So I say the soup's good. It isn't, you know. She can't cook either.`, next: 'a5' },
    a5: { text: `See that crate? The Council of Ambry's ordered a chandelier. It'd go very well in four boxes. I've told the Provost it's got to go in one. It's five foot seven, inside. I measured her when she fell asleep in the chair.`, next: 'a6' },
    a6: { text: `But if somebody opens it, they'd bring her back, and she'd get a room. And hers wouldn't have a duck. My old master used to say there was a page in the Rule about the young ones. He'd never read it. I can't very well go and look. It's on the big desk in the Guildhall. Would you?`, effect: (g) => g.setStage(RM, 'rule') },
    w1: { text: `The Guildhall's straight across the little bridge. I can see the front of it. I made one of the windows. It's the one with the thumbprint.` },
    c1: { text: `Item nine? Say it again. No, say the bit about the room.`, options: [
      { text: `"In a good room, with a good dinner, till they come home. And then let the door be opened."`, next: 'c2' },
    ] },
    c2: { speaker: 'narrator', text: `He sits down on the bed. "It was only ever meant for a year," he says. He looks round at it, the shelves and the garden and the coloured windows. "Somebody just forgot to let one of us out."`, options: [
      { text: `Pack the crate, Berto. Get her out tonight.`, next: 'k1', moral: { id: 'muRoom:crate', a: 0, tr: { courage: 2, honesty: -2 }, npc: { mu_berto: 15, mu_nives: 15 } } },
      { text: `I'm going to talk to the Provost.` },
    ] },
    k1: { text: `Tonight. Yes. Before I start on about the soup.`, next: 'k2' },
    k2: { speaker: 'narrator', text: `She comes at six with the bowl in both hands. The crate's in the middle of the floor with its lid off. It's been lined with a quilt, blue and white, a good deal mended. She looks at that for a long time. "That's off my bed," she says. "When I was little."`, next: 'k3' },
    k3: { speaker: 'narrator', text: `"It's a good soup," says Berto. "You haven't had any," says Nives. And then they've got hold of each other, and the bowl's on the floor, and nobody says anything else about it at all. He puts eleven nails in the lid. He has to do one of them twice.`, next: 'k4' },
    k4: { speaker: 'narrator', text: `Down on the quay, the man with the lamps walks round the crate. He knocks on it. He bends down and puts his ear to the painted anchor, and he stops there for a moment. Then he gets out his book, and writes, "One chandelier," and holds the gangplank steady while they carry it up.`, effect: (g) => { g.setFlag('muRoomEnd', 'crate'); g.addMarks(60); g.setStage(RM, 'done'); } },
    z1: { text: (g) => (f(g, 'muRoomEnd') === 'crate' ? `There's a lamp in her window. Did you see it? Every night, same as ever. I can see it if I stand on the bed. She's been gone all this time, and Lucio goes in and lights it himself, and then he goes outside and counts it.` : `Three hundred and something days. I've made a glass for it. It's got a mark on the side for every one, and I drink down to the mark. I've never had a date before. It's a wonderful thing, a date. I keep taking it out and looking at it.`) },
  },
};
const berto2: DialogueTree = { start: () => 'a', nodes: {
  a: { text: `It's windy, isn't it? Is it always like this? I'd forgotten it came at you from the side.`, options: [
    { text: `What was the best bit?`, next: 'b' },
    { text: `You get used to it.` },
  ] },
  b: { text: `I went and stood behind the fish shed. You can't see it from the window. I've wondered for twenty-six years what was behind the fish shed. It's a bucket. I was so pleased.` },
} };
const provost: DialogueTree = {
  start: (g) => { const s = at(g, RM); return s === 'choose' ? 'c1' : s === 'done' ? 'z1' : 'hi'; },
  nodes: {
    hi: { text: (g) => `Ottavia Lunardi, Provost of the guild. You're welcome on Murra. You may look at anything. You may leave whenever you like. I say that to visitors, and I notice it every time. ${over(g, 'cuRun') ? (f(g, 'cuRunEnd') === 'grave' ? 'We had a sad letter from Cullet this winter. Zanetta Moro\'s dead. Tullio wrote it. He\'s a terrible liar, and he sent me some clams.' : f(g, 'cuRunEnd') === 'star' ? 'We\'ve got the Moro star back, you know. After nineteen years. Everybody came and had a look at it, and then they went back to work.' : 'I sent my clerk to Cullet to arrest somebody. She\'s written to say she\'s staying. She sent me a star. It\'s a bit squashed.') : ''}`, options: [
      { text: `Why can't anybody leave?`, next: 'h1' },
      { text: `Good day, Provost.` },
    ] },
    h1: { text: `Because they'd take the secret with them. That's what I'd tell you if you asked me.` },
    c1: { text: `You've read as far as item nine. People don't usually get past four. I saw you from the gallery. Your lips stopped moving.`, options: [
      { text: `Is the secret worth all this?`, next: 'c2' },
    ] },
    c2: { text: `What secret? Sand, and ash, and a pinch of a black stone that comes from the hills. They know it in Cullet. They've known it there for two hundred years. There's a letter in this drawer that says so. Every Provost reads it on the first day, and puts it back, and locks the drawer. That's the secret.`, next: 'c3' },
    c3: { text: `There are six hundred people on this rock. If I take that chain down, everybody under thirty will be on the first boat. Then there'll be four hundred people, and they'll be old, and the fires will go out. I'm sitting on an island and I'm holding it together with a padlock.`, options: [
      { text: `Then bring back item nine. Give Nives Casal her year and a day.`, next: 'y1', moral: { id: 'muRoom:year', a: 1, tr: { honesty: 2, compassion: 1 }, npc: { mu_provost: 10, mu_nives: 10, mu_berto: 10 } } },
      { text: `Take the chain down, Provost. And unlock his door.`, next: 'd1', moral: { id: 'muRoom:doors', a: 2, tr: { courage: 3 }, npc: { mu_provost: 5, mu_nives: 15, mu_berto: 20 } } },
      { text: `I'll think about it.` },
    ] },
    y1: { text: `And who'd stand surety? It's got to be somebody in that room, with the door shut, till she's home. It's the only part of it people wouldn't argue with.`, options: [
      { text: `Somebody's been standing surety for twenty-six years. He just didn't know who for.`, next: 'y2' },
    ] },
    y2: { speaker: 'narrator', text: `She takes her spectacles off and cleans them, and it takes longer than it should. Then she turns the great book round to face her, and gets out a knife, and very carefully scrapes away a line that somebody drew through the page a hundred and forty years ago.`, next: 'y3' },
    y3: { text: `A year and a day. With my seal on it, and she can walk up that gangplank in front of everybody. If she comes home, his door opens, and I'll never shut it on anybody longer than that again. If she doesn't, I'll never be able to ask them for this twice. Tell her that. Tell her I'm not threatening her. I'm hoping at her.`, effect: (g) => { g.setFlag('muRoomEnd', 'year'); g.addMarks(60); g.setStage(RM, 'done'); } },
    d1: { speaker: 'narrator', text: `She doesn't answer. She unlocks the drawer, and she takes the letter out, and there's another paper under it. She lays that one on the desk and smooths it flat.`, next: 'd2' },
    d2: { text: `My son went nine years ago, on a wood barge. This is the order to fetch him back. I wrote it the same night. That's my name on it. I've never sent it. I tell everybody it's in the post.`, next: 'd3' },
    d3: { speaker: 'narrator', text: `She takes two keys off her belt. They've been on it so long that they've left their shapes in the leather. She walks across the little bridge by herself with the first one. The other one she gives to the man with the lamps, and it takes him and two others and a hammer to get the chain down, because nobody's ever oiled it.`, next: 'd4' },
    d4: { speaker: 'narrator', text: `Forty boats go out through the harbour mouth that afternoon, with everybody standing up in them. By dark, thirty-one have come back. They'd only wanted to see what it looked like from the other side. The Provost counts the lamps herself. She stops at nine short, and she writes it down, and she leaves hers burning.`, effect: (g) => { g.setFlag('muRoomEnd', 'doors'); g.addMarks(60); g.setStage(RM, 'done'); } },
    z1: { text: (g) => (f(g, 'muRoomEnd') === 'crate' ? `The Council writes that its chandelier has come, in excellent condition, packed in a child's quilt. I've put the letter in the drawer with the other one.` : f(g, 'muRoomEnd') === 'year' ? `I've had eleven more of them in here since. They're all twenty, and they all want to look at things. I've told them one at a time. I've never seen people work so hard at being next.` : `Eighty gone, in the first week. Two furnaces cold. I expected that. I didn't expect the letters. They want to know if they can come home for midwinter, and bring somebody. There was one from a man with a beard. He's got a beard! He was always going to grow one.`) },
  },
};
pages.muRule = {
  title: 'The Rule of the Guild',
  body: () => `It's chained to the desk. The first pages are black with thumbs.

"One. That no person who has seen the fire shall leave the island. Two. That whoever does leave shall be fetched. Three. That every boat be chained. Four. That a lamp be set in every window at dusk, and counted."

After that the paper's nearly clean.

"Nine. And because a blower who has seen nothing will only ever make what his father made, let every child of the island, at twenty years, be sent out for a year and a day, to look at things.

And let some master stand surety for them, in a good room, with a good dinner, till they come home. And then let the door be opened."

Somebody's drawn a line through item nine. It's a light line, in pencil first and then in ink, as if it was only for the time being. They've put the date next to it. It was a hundred and forty years ago.`,
  effect: (g) => { if (at(g, RM) === 'rule') g.setStage(RM, 'choose'); },
};
const lucio: DialogueTree = { start: (g) => (over(g, RM) ? 'z' : 'a'), nodes: {
  a: { text: `Lucio. I do the Chain, and I do the lamps. Every house puts one in the top window at dusk, and I go round and count. A hundred and fifty-one. If there's a dark one, somebody's gone.`, options: [
    { text: `What do you do then?`, next: 'b' },
    { text: `Has anybody got out?`, next: 'c' },
    { text: `I'll let you count.` },
  ] },
  b: { text: `I knock. It's usually that they've run out of oil. I always hope it's oil.` },
  c: { text: `I couldn't say. My eyesight's not what it was. I'm thirty-four.` },
  z: { text: (g) => (f(g, 'muRoomEnd') === 'crate' ? `A hundred and fifty-one! Every night. You can go and count them yourself. I'd rather you didn't count them too near the Casal house.` : f(g, 'muRoomEnd') === 'year' ? `A hundred and fifty, and one on leave. I had to rule a new column.` : `I still count them. Nobody's asked me to. It's just nice to know who's in.`) },
} };

// ================================================================ Something's Growing

const zuane: DialogueTree = {
  start: (g) => { const s = at(g, PO); return !s ? 'hi' : s === 'choose' ? 'c1' : s === 'done' ? 'z1' : 'w1'; },
  nodes: {
    hi: { text: `Stop there! Don't come any nearer. Don't breathe on it. Who are you? Did you put that there?`, options: [
      { text: `Put what where?`, next: 'h1' },
      { text: `I'll go round.` },
    ] },
    h1: { text: `That. I've kept this garden forty years, and my mother had it before me, and hers before her. Nothing's grown on Murra for ninety years, because of the smoke. So we make them. Every flower there ever was on this island. I dust them on Mondays. And this Monday I came along with my cloth, and there was one I didn't make.`, next: 'h2' },
    h2: { text: `It's got hair on the stem! Who'd put hair on a stem? And it moves about.`, options: [
      { text: `It's a poppy, Zuane. A real one.`, next: 'h3' },
    ] },
    h3: { text: `No. That's a poppy, over there. My mother made that one. She did it from her mother's. It's got eleven petals and a gold middle.`, next: 'h4' },
    h4: { text: `Go and have a look at this thing. Go on. Count it. I've counted it six times, and I don't like what I get.`, effect: (g) => g.setStage(PO, 'look') },
    w1: { text: (g) => (at(g, PO) === 'look' ? `Count the petals. Don't touch it.` : `Four. Four! We've been doing eleven. I went round last night with a lantern, and I looked at all of them. I don't think any of us have ever seen a rose. Go and ask Tonin about the smoke. Please.`) },
    c1: { text: `So he won't say no and he won't say yes. That's Tonin. They light them at dawn. The last time all twelve were lit, the smoke lay in here till noon, and it took the paint off the gate.`, options: [
      { text: `Father Tjerk's got a graveyard on the Lazaret, with clean air. Let's dig it up and send it to him.`, next: 's1', moral: { id: 'muPoppy:send', a: 1, tr: { compassion: 2 }, npc: { mu_zuane: 10 } } },
      { text: `I haven't decided.` },
    ] },
    s1: { text: `Off the island? It can't. Nobody can. It's seen the fire.`, options: [
      { text: `The Rule says no person.`, next: 's2' },
    ] },
    s2: { speaker: 'narrator', text: `He digs it up with a soup spoon. It takes two hours, because he won't let the spoon touch anything. It goes down to the packet in a bucket, with him walking in front to keep the wind off, and by the time it's on the deck the petals have all come off, and he's holding them in his hand.`, next: 's3' },
    s3: { speaker: 'narrator', text: `He stands on the quay till the boat's out of sight. Then he goes back to the garden with his cloth. There's a hole in the middle of it, about as big as a fist. He dusts all round it, and he leaves it.`, effect: (g) => { g.setFlag('muPoppyEnd', 'send'); g.addMarks(60); g.setStage(PO, 'done'); } },
    z1: { text: (g) => (f(g, 'muPoppyEnd') === 'bell' ? `She's here at six every morning to take the lid off. I said to her, you could leave it on, it's quite safe. And she looked at me as if I'd said something dreadful. She's got a book. She writes down what time it went out and what time it came in.` : f(g, 'muPoppyEnd') === 'fires' ? `It dropped its petals on the sixth day. I cried like a baby. And then there was a little pot left on the stalk with a lid on, and it was full of pepper. Tonin says it's seeds. There's two hundred of them! I've made one new flower since. It's got four petals. It took me forty years to do that.` : `There's a priest who writes to me. He shook the pod out over the graves, and he's got sixty coming up. He says some of the dead have never had a flower before. He's going to send me one every week on the boat, in a jar. I'm not to dust them.`) },
  },
};
pages.muPlant = {
  title: 'The one he didn\'t make',
  body: () => `It's about as high as your knee, and it's got a lean on it. One of its leaves has been chewed. It's growing out of a crack with no soil in it to speak of.

Four petals. They look like paper that's been screwed up and flattened out again. When the wind gets hold of them they shake, and you can see the light through them, and the red isn't the same red in any two places.

All round it there are three hundred glass flowers, standing perfectly still.

Now that you've got one to hold them up against, you can see what's happened. The daisies have too many petals, and they've started to curl. The tulips have got a sort of collar. The roses are probably cabbages. Each of them's a very good copy of the one before.`,
  effect: (g) => { if (at(g, PO) === 'look') g.setStage(PO, 'row'); },
};
const tonin: DialogueTree = {
  start: (g) => { const s = at(g, PO); return s === 'row' ? 'a1' : s === 'choose' ? 'c1' : s === 'done' ? 'z1' : 'hi'; },
  nodes: {
    hi: { text: `Mind yourself, that's hot. So's that. Tonin. I run the Row. Twelve furnaces, and one of them sulks.`, options: [
      { text: `What are you making?`, next: 'h1' },
      { text: `I'll stand back.` },
    ] },
    h1: { text: `The cathedral in Ambry wants nine hundred lamps, and they've all got to match. So we light all twelve at once, off the one melt. It's four hundred marks. It'll feed the island till summer.` },
    a1: { text: `Dawn tomorrow, all twelve. What about it?`, options: [
      { text: `There's a flower growing in the Glass Garden. The smoke will kill it.`, next: 'a2' },
    ] },
    a2: { text: `A flower. A FLOWER flower? You want me to put twelve fires out for a weed? It's nine days to get them hot again. We'd lose the cathedral. That's four hundred marks, that's bread.`, next: 'a3' },
    a3: { speaker: 'narrator', text: `He picks up a hook and puts it down again. He looks at the furnaces, and then he looks over towards the garden, although there are four houses and a canal in the way.`, next: 'a4' },
    a4: { text: `Is it red? What sort of red? I've been trying to get a red for thirty years. It always comes out like liver.`, options: [
      { text: `It isn't the same red in any two places.`, next: 'a5' },
    ] },
    a5: { text: `No. No, it wouldn't be. Look, I can't tell you yes. I've got six hundred people to feed. Go and see if there's another way round it. That child who hangs about the garden gate, she's always got an idea. And if there isn't, come back and ask me again, and I'll have had time to be angry about it.`, effect: (g) => g.setStage(PO, 'choose') },
    c1: { text: `I've been angry about it. I'm still a bit angry. What are you asking me?`, options: [
      { text: `Put the fires out, Tonin. All of them. Let it live.`, next: 'f1', moral: { id: 'muPoppy:fires', a: 1, tr: { compassion: 2, courage: 1 }, npc: { mu_tonin: 10, mu_zuane: 20, mu_provost: -5 } } },
      { text: `Nothing yet.` },
    ] },
    f1: { text: `I went and looked at it. I wasn't going to tell you that. I went over at dinner time.`, next: 'f2' },
    f2: { speaker: 'narrator', text: `He does it himself, one after another, with the long hook, and he does the sulky one last. It hasn't been quiet on Murra since before anybody was born. People come to their doors to find out what's wrong. By nightfall the smoke's blown off to the east, and there's a noise all along the canal. It's six hundred people seeing the stars.`, next: 'f3' },
    f3: { speaker: 'narrator', text: `They lose the cathedral. It's a thin spring, and there's a lot of soup. Nobody says very much about it. There's a queue at the garden gate every day for nine days, and Tonin's in it every time, with a bit of glass in his hand, holding it up and swearing.`, effect: (g) => { g.setFlag('muPoppyEnd', 'fires'); g.addMarks(60); g.setStage(PO, 'done'); } },
    z1: { text: (g) => (f(g, 'muPoppyEnd') === 'fires' ? `I've got it! Look at that! That's red. You have to let it nearly go wrong. Thirty years, and I'd been stopping it too soon. The cathedral's written, by the way. They've seen a bit of it. They want nine hundred.` : f(g, 'muPoppyEnd') === 'bell' ? `Nine hundred lamps, and the thing's still alive. I go past on my way in, to see. It's a terrible bell. I wouldn't have let it out of the shed. Best thing on the island.` : `They're lit. It's a good melt. I never went to look at it, you know. I meant to. I thought there'd be time after.`) },
  },
};
const perla: DialogueTree = {
  start: (g) => { const s = at(g, PO); return s === 'choose' ? 'c1' : s === 'done' ? 'z1' : 'hi'; },
  nodes: {
    hi: { text: `I'm not allowed in. I breathed on something. I'm Perla, I'm nine, and I can blow glass. I've done a bell. Everybody says it's very good, and then they put it at the back.` },
    c1: { text: `I know about the flower. I saw it before HE did. I saw it on Saturday and I didn't tell anybody. I thought they'd make it stop.`, options: [
      { text: `Tonin says you might have an idea.`, next: 'b1' },
      { text: `I won't let them.` },
    ] },
    b1: { text: `It could go in my bell! It's got a bubble in it, and it leans, but it's got a hole at the top where I went wrong. So it could breathe. You'd put wet moss in the hole, and the smoke wouldn't get in.`, options: [
      { text: `Go and get it.`, next: 'b2', moral: { id: 'muPoppy:bell', a: 1, tr: { compassion: 2 }, npc: { mu_perla: 20, mu_zuane: 10 } } },
      { text: `Hold on to that idea.` },
    ] },
    b2: { speaker: 'narrator', text: `She runs all the way there and walks all the way back. It's the worst bell you've ever seen. Zuane takes one side and she takes the other, and they lower it down over the poppy without touching a petal. At dawn the smoke comes over the wall, brown and thick, and goes all round it, and it can't find the way in.`, next: 'b3' },
    b3: { text: `It's only for when there's smoke. I'm going to come and take it off every single morning. You can't just leave something shut in because it's safe. It'd go funny.`, effect: (g) => { g.setFlag('muPoppyEnd', 'bell'); g.addMarks(60); g.setStage(PO, 'done'); } },
    z1: { text: (g) => (f(g, 'muPoppyEnd') === 'bell' ? `Out at six, in at nine, out again if the wind's off the sea. I've got a book. Tonin asked if he could buy my bell and I said it's in use.` : f(g, 'muPoppyEnd') === 'fires' ? `Did you see the STARS? Nobody told me there were that many. I asked my gran and she said she thought it was only a saying.` : `It went on the boat in a bucket. It's the only person I know who's been on the boat. I waved.`) },
  },
};

// ================================================================ The rest

const beppa: DialogueTree = { start: () => 'a', nodes: {
  a: { text: `Beads, my love. Beads and bits. I'm Beppa. I've made one bead for every day I've been alive, and I've sold most of them. I started again from the beginning last spring, for something to do.`, options: [
    { text: `Let me see what you've got.`, effect: (g) => g.openShop('mu_beppa') },
    { text: `What do you think of the Chain?`, next: 'b' },
    { text: `Good day.` },
  ] },
  b: { text: (g) => (over(g, RM) && f(g, 'muRoomEnd') === 'doors' ? `I went out in a boat! I'm seventy-eight. We got as far as the point, and I was sick, and I came home. I've told everybody.` : `When I was a girl I wanted to see Ambry. Now I sell beads to people who've come from there. They say it's crowded.`) },
} };
const mocenia: DialogueTree = { start: () => 'a', nodes: {
  a: { text: `Sit down before you fall in something. This is the Punty. A punty's the stick you hold the hot end with. We've got eel, and we've got rice, and on Sundays we've got the duck Berto Casal doesn't finish.`, options: [
    { text: `What's hot?`, effect: (g) => g.openShop('mu_mocenia') },
    { text: `Do people mind it here?`, next: 'b' },
    { text: `Another time.` },
  ] },
  b: { text: `They mind it at about nineteen. Then they get married and they mind that. You'd be surprised how much you can put up with if the houses are a nice colour.` },
} };
const food = (id: string, name: string, value: number, heal: number, shape: 'bread' | 'cooked' | 'gel', a: string, desc: string, b?: string): ItemDef =>
  ({ id, name, kind: 'food', rarity: 'common', stack: true, value, icon: { shape, a, b }, heal, desc, stats: `Restores ${heal} health.` });
const items: ItemDef[] = [
  food('mu_eel', 'Eel in vinegar', 9, 26, 'cooked', '#6a7a5a', `Cold, with onions. They'll tell you it's better the second day. They've never been able to say the second day after what.`, '#e0d8b0'),
  food('mu_rice', 'Rice and peas', 7, 22, 'gel', '#e8e0b0', `It's meant to be runny. If you can stand a spoon up in it, you're in Ambry.`, '#7aa84a'),
  food('mu_biscuit', 'S biscuit', 4, 14, 'bread', '#e0b45a', `Yellow, and shaped like an S. Nobody remembers what for.`, '#c8963a'),
];

export const MURRA_CONTENT: RegionContent = {
  id: 'murra', items,
  quests: {
    [RM]: {
      id: RM, name: 'A Nice Room', region: 'hill', depth: 'quest',
      notes: (g, s) => (s === 'berto' ? `Nobody's allowed to leave Murra. The best glassblower on the island, Berto Casal, has lived in the Good Room for twenty-six years with the lock on the outside. His daughter Nives wants to go and build boats, and she can't bring herself to tell him. She's asked me to.`
        : s === 'rule' ? `Berto's known for two years. He's built a crate big enough to hide Nives in, but if it's opened she'll be locked up too. He thinks there's a page in the guild's Rule about letting young people go. It's on the desk in the Guildhall.`
          : s === 'choose' ? `Item nine says every child of the island should be sent out at twenty for a year and a day, while a master waits in a good room. That's what the room was for. Berto could still hide Nives in the crate. Or the Provost could bring item nine back. Or she could take the Chain down and open his door.`
            : f(g, 'muRoomEnd') === 'crate' ? `Berto nailed Nives into a crate marked as a chandelier, and she's got away to Ambry Mouth. Every night somebody still lights the lamp in her window.` : f(g, 'muRoomEnd') === 'year' ? `The Provost brought back item nine. Nives has a year and a day in Ambry Mouth. If she comes home, her father's door will be opened for good.` : `The Provost took the Chain down and unlocked the Good Room. Anybody may leave Murra. Eighty have, and Berto's been round the island twice.`),
      objectives: (_g, s) => (s === 'berto' ? [{ text: 'Talk to Berto Casal in the Good Room', marker: 'mu_berto' }] : s === 'rule' ? [{ text: 'Read the Rule, on the big desk in the Guildhall', marker: 'muRuleT' }] : s === 'choose' ? [{ text: 'Tell Berto to pack the crate', marker: 'mu_berto' }, { text: 'Or talk to the Provost about item nine, or the Chain', marker: 'mu_provost' }] : []),
      marks: (_g, s): Marks => (!s ? { mu_nives: '!' } : s === 'berto' ? { mu_berto: '?' } : s === 'choose' ? { mu_berto: '?', mu_provost: '?' } : {}),
      walk: { cast: ['mu_nives', 'mu_berto', 'mu_provost'] },
    },
    [PO]: {
      id: PO, name: 'Something\'s Growing', region: 'hill', depth: 'quest',
      notes: (g, s) => (s === 'look' ? `Nothing grows on Murra because of the furnace smoke, so Zuane keeps a garden of glass flowers. On Monday he found one he didn't make. He's asked me to count its petals.`
        : s === 'row' ? `It's a real poppy, the first flower on Murra for ninety years. All twelve furnaces are to be lit together at dawn, and the smoke will kill it. Tonin runs them.`
          : s === 'choose' ? `If Tonin puts the fires out, the island loses the cathedral's order, and that's its bread. Perla, who's nine, hangs about at the garden gate and may have an idea. Or Zuane could dig the poppy up and send it to the Lazaret.`
            : f(g, 'muPoppyEnd') === 'bell' ? `Perla put her crooked glass bell over the poppy. She takes it off every morning when the smoke's gone.` : f(g, 'muPoppyEnd') === 'fires' ? `Tonin put out all twelve furnaces for nine days. Murra lost the cathedral's order, and everybody saw the stars.` : `The poppy went to the Lazaret in a bucket. Father Tjerk has sixty coming up on the graves.`),
      objectives: (_g, s) => (s === 'look' ? [{ text: 'Look at the plant in the middle of the Glass Garden', marker: 'muPlantT' }] : s === 'row' ? [{ text: 'Ask Tonin about the smoke, on the Row', marker: 'mu_tonin' }] : s === 'choose' ? [{ text: 'Ask Tonin to put the fires out', marker: 'mu_tonin' }, { text: 'Or ask Perla, at the garden gate', marker: 'mu_perla' }, { text: 'Or tell Zuane to send it to the Lazaret', marker: 'mu_zuane' }] : []),
      marks: (_g, s): Marks => (!s ? { mu_zuane: '!' } : s === 'row' ? { mu_tonin: '?' } : s === 'choose' ? { mu_tonin: '?', mu_perla: '?', mu_zuane: '?' } : {}),
      walk: { cast: ['mu_zuane', 'mu_tonin', 'mu_perla'] },
    },
  } as Record<string, QuestDef>,
  npcs: [
    who('mu_nives', 'Nives Casal', 'Berto\'s daughter', LOOK.nives, NIVES, [NIVES.x + 3, NIVES.z + 6], ['Does anybody look in the barrels?', 'That one\'s taking in water.'], (g) => !gone(g)),
    who('mu_nives2', 'Nives Casal', 'Builds boats', LOOK.nives, NIVES2, [NIVES2.x, NIVES2.z - 5], ['That rudder\'s on wrong.', 'I\'ve not dropped one plank.'], gone),
    who('mu_berto', 'Berto Casal', 'First master of Murra', LOOK.berto, BERTO, [BERTO.x - 1.5, BERTO.z - 6], ['Mind the goblet.', 'It\'s a very nice room.'], (g) => !(over(g, RM) && f(g, 'muRoomEnd') === 'doors')),
    who('mu_berto2', 'Berto Casal', 'Out for a walk', LOOK.berto, BERTO2, [BERTO2.x, BERTO2.z + 6], ['Is it always this windy?', 'It\'s a bucket!'], (g) => over(g, RM) && f(g, 'muRoomEnd') === 'doors'),
    who('mu_provost', 'Ottavia Lunardi', 'Provost of the guild', LOOK.provost, PROVOST, [PROVOST.x, PROVOST.z + 6], ['You may look at anything.', 'You may leave whenever you like.']),
    who('mu_lucio', 'Lucio', 'The Chain, and the lamps', LOOK.lucio, LUCIO, [LUCIO.x - 5, LUCIO.z + 3], ['A hundred and fifty-one.', 'I always hope it\'s oil.']),
    who('mu_zuane', 'Zuane', 'Keeps the Glass Garden', LOOK.zuane, ZUANE, [ZUANE.x - 3, ZUANE.z - 2], ['Don\'t breathe on it.', 'Mondays, I dust.']),
    who('mu_tonin', 'Tonin', 'Runs the Row', LOOK.tonin, TONIN, [TONIN.x, TONIN.z + 6], ['That\'s hot. So\'s that.', 'It always comes out like liver.']),
    who('mu_perla', 'Perla', 'Nine', LOOK.perla, PERLA, [PERLA.x - 5, PERLA.z - 2], ['I\'ve done a bell.', 'I\'m not allowed in.']),
    who('mu_beppa', 'Beppa', 'Beads', LOOK.beppa, BEPPA, [BEPPA.x + 5, BEPPA.z], ['One for every day, my love.', 'They say it\'s crowded.']),
    who('mu_mocenia', 'Mocenia', 'Keeps the Punty', LOOK.mocenia, MOCENIA, [MOCENIA.x + 5, MOCENIA.z], ['There\'s eel.', 'Sit down before you fall in something.']),
  ],
  dialogue: { mu_nives: nives, mu_nives2: nives2, mu_berto: berto, mu_berto2: berto2, mu_provost: provost, mu_lucio: lucio, mu_zuane: zuane, mu_tonin: tonin, mu_perla: perla, mu_beppa: beppa, mu_mocenia: mocenia },
  readables: pages,
  things: [
    { land: 'serra', id: 'muRuleT', ...mu(0.5, -46.4), y: 19, label: 'Read the Rule', radius: 2, read: 'muRule', look: 'none' },
    { land: 'serra', id: 'muPlantT', ...mu(POPPY.u + 0.5, POPPY.v + 0.5), label: 'Look at the plant', radius: 2.4, read: 'muPlant', look: 'none', when: (g) => at(g, PO) === 'look' },
  ],
  shops: {
    mu_beppa: { id: 'mu_beppa', name: 'Beads', owner: 'mu_beppa', stock: [{ item: 'mount_seadrake_lagoon', price: 19000, when: (g) => !!g.flag('skyward') }, { item: 'pn_goblet', price: 64 }, { item: 'pn_candles', price: 56 }, { item: 'pn_lamp', price: 110 }, { item: 'pn_spyglass', price: 150 }], buyRate: () => 0.4, footer: () => 'She\'s got ten thousand beads. She\'s not ready to part with them today.' } as ShopDef,
    mu_mocenia: { id: 'mu_mocenia', name: 'The Punty', owner: 'mu_mocenia', stock: [{ item: 'mu_rice', price: 9 }, { item: 'mu_eel', price: 12 }, { item: 'mu_biscuit', price: 5 }], buyRate: () => 0.4, footer: () => 'It\'s eel.' } as ShopDef,
  },
};
