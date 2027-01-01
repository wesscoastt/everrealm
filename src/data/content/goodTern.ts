import type { Appearance } from '../../entities/humanoid';
import type { DialogueTree, GameApi } from '../../game/api';
import { READING_ROOM as R, TERN } from '../guildHouses';
import type { NpcDef } from '../npcs';
import type { WorldThing } from '../places_regional';
import type { QuestDef } from '../quests';
import { at, type Marks } from './kit';
import type { Readable, RegionContent } from './types';

// OSTRA: "One Good Tern" (the Mages' Guild's reading room, at the south end of the High Town; world/sites.ts ostraReading).
//
// Ostra draws its officers by lot, and one of them is the Mage of the City, who does one thing: every spring the Mage turns
// the bronze Tern to face the sea, without touching it, and the boats may go out. Nobody drawn has ever been able to. For a
// hundred and sixty years the Reader of the Guild has stood behind a pillar and done it for them. Just this once.
//
//   gtMage (Osk Tamaris, the Reader, who says it's a cold):
//   'anthe'   Anthe Korro makes baskets, and was drawn. She's been out there four nights telling a bird to turn.
//   'mages'   Ask the ones before her how they did it. Dorio Pell did it with a fish in his other hand. Lissa Orne won't
//             talk about it. Bion Vass has written a book, in two volumes. Each of them knows it wasn't them, and each of them
//             thinks they're the only one.
//   'pillar'  What the Readers have scratched on the back of the pillar.
//   'osk'     He hasn't got a cold. Last year's Mage came in the day after to borrow a book, so he'd be better at it.
//   (choice)  gtEnd = 'pillar' (you stand behind it) | 'told' (all of them, out loud) | 'taught' (she does it herself, badly).
//   'turn'    Tern Day.

const Q = 'gtMage';
type End = 'pillar' | 'told' | 'taught';
const how = (g: GameApi) => String(g.flag('gtHow') ?? '') as End | '';
const gtEnd = (g: GameApi): End | '' => (at(g, Q) === 'done' ? how(g) : '');
const asked = (g: GameApi) => ['gtDorio', 'gtLissa', 'gtBion'].filter((f) => g.flag(f)).length;
/** One of the three has said it: with the third, you know where to look. */
const heard = (f: string) => (g: GameApi) => { g.setFlag(f, 1); if (asked(g) === 3 && at(g, Q) === 'mages') g.setStage(Q, 'pillar'); };
const finish = (g: GameApi) => { g.setStage(Q, 'done'); g.addMarks(260); g.addXp('enchanting', 4200); };
const ofGuild = (g: GameApi) => typeof g.flag('fac:mages') === 'number';

// ================================================================ Osk Tamaris, the Reader

const osk: DialogueTree = {
  start: (g) => { const s = at(g, Q); return !s ? 'o1' : s === 'osk' ? 'k1' : s === 'turn' ? 'kt' : s === 'done' ? 'z1' : s === 'anthe' ? 'w1' : 'w2'; },
  nodes: {
    o1: { text: (g) => (ofGuild(g) ? 'You’re one of ours. Good. I’ve not seen one since the winter. Are your hands steady?' : 'You’re not from here. Good. Are your hands steady?'), options: [
      { text: 'Steady enough.', next: 'o3' }, { text: 'Who’s asking?', next: 'o2' }, { text: 'Not today.' },
    ] },
    o2: { text: 'Osk Tamaris. I keep the Guild’s reading room. People come in because it’s cool. One or two have picked up a book by accident.', next: 'o3' },
    o3: { text: 'Tomorrow the Mage of the City turns the Tern. That’s the bronze bird, across the lane. It’s looked at us all winter.', next: 'o4' },
    o4: { text: 'It has to look at the sea, or no boat goes out. Nobody may touch it. The Mage puts up a hand, and round it goes.', options: [{ text: 'So the Mage is one of yours?', next: 'o5' }, { text: 'And you want my hands?', next: 'o6' }] },
    o5: { text: 'No. The Mage is drawn by lot, like everybody here. This year it’s Anthe Korro. She makes baskets.', next: 'o6' },
    o6: { text: 'There’s a pillar by it. I want somebody to stand behind that while she’s busy, and keep one hand on the stone. That’s all it is. I’d do it myself, but I’ve a cold.', next: 'o7' },
    o7: { speaker: 'narrator', text: 'He coughs. It’s a poor sort of cough. He seems to know it.', options: [{ text: 'What does the stone do?', next: 'o8' }, { text: 'All right.', next: 'o9' }] },
    o8: { text: 'It keeps the draught off her.', next: 'o9' },
    o9: { text: 'Go and see her first, would you? Tell her to stand on the chalk cross, and not to worry. She’s the one talking to a bird.', effect: (g) => g.setStage(Q, 'anthe') },
    w1: { text: 'She’s across the lane. On the chalk cross, tell her. And not to worry.' },
    w2: { text: 'You’ve been asking people things. You can always tell. It makes a person walk slower.' },

    k1: { text: 'You’ve been round the back of the pillar.', options: [{ text: 'What’s the mark for?', next: 'k2' }, { text: 'You haven’t got a cold.', next: 'k2' }] },
    k2: { text: 'It turns the Tern. You put your hand on it, and you think about the sea. The Reader’s done it every spring for a hundred and sixty years.', next: 'k3' },
    k3: { text: 'The first one they drew was a man with a goat. He stood there, and he cried. So the Reader went round the back and did it for him. Just this once.', options: [{ text: 'They all know it wasn’t them.', next: 'k4' }] },
    k4: { text: 'Of course they know! Every one of them. And every one of them thinks it was only him.', next: 'k5' },
    k5: { text: 'There’s thirty-four still living. They nod to each other in the street.', options: [{ text: 'So why won’t you do it this year?', next: 'k6' }] },
    k6: { speaker: 'narrator', text: 'He doesn’t cough. He takes a book off the end of the long table, and looks for a page in it.', next: 'k7' },
    k7: { text: 'Last spring it was Teo Marl. He came in the day after. He said, could he borrow something. So he’d be better at it, if they ever asked him again.', next: 'k8' },
    k8: { text: 'I should have told him. I gave him a book. He was seventy-eight, and he’d never read one. He came every night till I put the lamps out.', next: 'k9' },
    k9: { text: 'He said it was the best year he’d ever had. He died in February. That’s where he’d got to.', next: 'k10' },
    k10: { speaker: 'narrator', text: 'Page ninety. He’s marked it with a fishbone.', next: 'k11' },
    k11: { text: 'So I can’t stand behind that pillar. And I can’t tell her. I’ve tried it out on the cat.', next: 'c1' },
    c1: { text: 'It’s tomorrow. What would you do?', options: [
      { text: 'I’ll stand behind the pillar. She’ll have her day.', next: 'p1', moral: { id: 'gtMage:pillar', tr: { deception: 2, compassion: 2 }, npc: { gt_anthe: 10, gt_osk: -5 }, note: 'Turned the Tern in Ostra from behind a pillar, and let Anthe Korro think it was her.' } },
      { text: 'Tell her. Tell all thirty-four of them.', next: 't1', moral: { id: 'gtMage:told', a: 2, tr: { honesty: 2, courage: 2 }, npc: { gt_anthe: 5, gt_dorio: 5, gt_lissa: 15, gt_osk: 10 }, note: 'Had the Mages of Ostra told, all at once, that not one of them could do it.' } },
      { text: 'Show her the mark. Let her do it herself.', next: 'g1', moral: { id: 'gtMage:taught', a: 2, tr: { honesty: 2, generosity: 2 }, npc: { gt_anthe: 15, gt_osk: 10 }, note: 'Had Anthe Korro shown the mark behind the pillar, and let her turn the Tern herself. It took an hour.' } },
      { text: 'Let me think about it.' },
    ] },
    p1: { text: 'Flat of the hand. Think about the sea. And don’t sneeze. There’s a woman up by the archive who’s never got over it.', next: 'p2' },
    p2: { speaker: 'narrator', text: 'He puts the fishbone back in at page ninety, and the book back at the end of the table. He’s not as relieved as he’d thought he’d be.', effect: (g) => { g.setFlag('gtHow', 'pillar'); g.setStage(Q, 'turn'); } },
    t1: { text: 'All of them? In one place?', options: [{ text: 'They’ll be there anyway. It’s Tern Day.', next: 't2' }] },
    t2: { text: 'You tell her. I’ll stand near. I might only be able to stand near.', effect: (g) => { g.setFlag('gtHow', 'told'); g.setStage(Q, 'turn'); } },
    g1: { text: 'It took me two years to learn that mark. She’s got till tomorrow.', options: [{ text: 'She’s been out there four nights. In the cold. With a herring.', next: 'g2' }] },
    g2: { speaker: 'narrator', text: 'He looks at the fishbone for a while.', next: 'g3' },
    g3: { text: 'Two years. I never once brought it a herring. Go on out, and say she’s to ask for me.', effect: (g) => { g.setFlag('gtHow', 'taught'); g.setStage(Q, 'turn'); } },
    kt: { text: (g) => (how(g) === 'pillar' ? 'Flat of the hand. I’m not coming out. I’ve a cold.' : how(g) === 'told' ? 'I’m standing near. This is me, standing near.' : 'I’ve shown her. She said, is that all? I said yes. I said it took me two years.') },

    z1: { text: (g) => (gtEnd(g) === 'pillar' ? 'She’s on her third book. She comes in when she’s sold her baskets. She says she wants to be ready, if they ever ask her again.'
      : gtEnd(g) === 'told' ? 'Tuesdays. They come on Tuesdays. I’ve eleven of them in here trying to turn a teaspoon.'
      : 'She’s out there every morning before the baskets. On Thursday it was looking in at my bedroom. I’ve had to get a curtain.'), next: 'z2' },
    z2: { text: (g) => (gtEnd(g) === 'pillar' ? 'I’ve put her at Teo’s end of the table. It gets the light.'
      : gtEnd(g) === 'told' ? 'Not one of them can do it. I’ve never heard such a noise in my life. I’ve had to buy chairs.'
      : 'It took her a fortnight to get it to go round and stop. I’ve not said anything. I’ve just gone back to the beginning of the book.'), options: [
      { text: 'What does the Guild keep for its own?', cond: ofGuild, effect: (g) => g.openShop('gh_mages') }, { text: 'Goodbye, Osk.' },
    ] },
  },
};

// ================================================================ Anthe Korro, Mage of the City

const anthe: DialogueTree = {
  start: (g) => { const s = at(g, Q); return !s || s === 'osk' ? 'a0' : s === 'anthe' ? 'a1' : s === 'turn' ? (how(g) === 'pillar' ? (g.flag('gtHeld') ? 'pb1' : g.flag('gtReady') ? 'pw' : 'pa1') : how(g) === 'told' ? 't1' : 'g1') : s === 'done' ? (gtEnd(g) === 'taught' ? 'y1' : 'z1') : 'aw'; },
  nodes: {
    a0: { text: 'Not now. I’m concentrating.' },
    a1: { speaker: 'narrator', text: 'There’s a woman with a basket on her hip in front of the bronze bird. She’s got one hand up. “Turn,” she says.', next: 'a2' },
    a2: { speaker: 'narrator', text: 'It doesn’t.', next: 'a3' },
    a3: { text: 'Please.', next: 'a4' },
    a4: { text: 'Don’t you laugh. Somebody laughed on Tuesday.', options: [{ text: 'You’re to stand on the chalk cross, and not to worry.', next: 'a5' }] },
    a5: { text: 'I’ve stood on the cross! I’ve stood on all of it. I’ve been out here four nights.', next: 'a6' },
    a6: { text: 'I was at home when my tile came up. They clapped. My sister cried. I thought, well, how hard is it? They’ve all been able to do it.', next: 'a7' },
    a7: { text: 'A hundred and sixty of them. Dorio Pell did it with one hand, and he’d a fish in the other. He’s a porter. I’ve asked it nicely, and I’ve shouted at it. I’ve brought it a herring.', next: 'a8' },
    a8: { text: 'I’m the only one it’s ever said no to.', options: [{ text: 'What will you do?', next: 'a9' }] },
    a9: { text: 'You could ask them how they did it. I can’t. They’d know why I was asking.', next: 'a10' },
    a10: { text: 'Dorio’s down in the Agora. Lissa Orne’s mending a wall, along by the archive. And Bion Vass will be on the porch of the Lot hall. He’s written a book about it.', effect: (g) => g.setStage(Q, 'mages') },
    aw: { text: (g) => (at(g, Q) === 'pillar' ? 'Did they say? What did they say? No, don’t tell me. Was it the feet?' : 'I’m giving it a rest. I’m only looking at it.') },

    pa1: { text: 'They’re all here. My sister’s brought her sister-in-law. Did they say how you do it?', options: [{ text: 'Stand on the cross. Put up your hand.', next: 'pa2' }] },
    pa2: { text: 'That’s what I’ve been doing!', options: [{ text: 'Do it today.', next: 'pa3' }] },
    pa3: { speaker: 'narrator', text: 'She puts the basket down. She wipes her hand on her skirt, in case it’s that. The whole of the High Town goes quiet, and nobody’s looking at the pillar.', effect: (g) => g.setFlag('gtReady', 1) },
    pw: { speaker: 'narrator', text: 'She’s got her hand up. It’s shaking a bit. You ought to be behind that pillar.' },
    pb1: { text: 'Did you see it? Did you see it go? I felt it! It went right out of my hand!', next: 'pb2' },
    pb2: { speaker: 'narrator', text: 'Your own hand’s still got pins and needles. Her sister’s crying. Somebody’s got Anthe round the knees, and they’re trying to lift her up.', next: 'pb3' },
    pb3: { text: 'I’m going in there. Put me down, Orso. I’m going in there, and I’m going to ask that man for a book.', effect: finish },

    t1: { speaker: 'narrator', text: 'You tell her. It doesn’t take long. She looks at the Tern, and the pillar, and then at her hand.', next: 't2' },
    t2: { text: 'All of them?', options: [{ text: 'All of them.', next: 't3' }] },
    t3: { text: 'But Dorio had a fish.', options: [{ text: 'The fish was real.', next: 't4' }] },
    t4: { speaker: 'narrator', text: 'They’ve been coming up the stair by ones and twos, and standing about, not looking at each other. She puts down her basket, and gets up on it.', next: 't5' },
    t5: { text: 'I can’t do it! I’ve been at it four nights! Which of you could?', next: 't6' },
    t6: { speaker: 'narrator', text: 'A gull walks along the wall. It gets all the way to the end. Then Dorio Pell puts up a hand, about as high as his ear.', next: 't7' },
    t7: { speaker: 'narrator', text: '“I’d a fish,” he says. “That’s all I had.”', next: 't8' },
    t8: { speaker: 'narrator', text: 'Then it’s Lissa Orne. Then there’s a man at the back, who’s ninety. After that there are so many hands up that you can’t see the bird.', next: 't9' },
    t9: { speaker: 'narrator', text: 'Nobody laughs until Bion Vass says, “Two volumes,” and has to sit down on the ground.', next: 't10' },
    t10: { text: 'Well, it’s still got to go round. Who’s got a shoulder?', next: 't11' },
    t11: { speaker: 'narrator', text: 'It takes nine of them. It screams like a pig the whole way. In a hundred and sixty years nobody’s ever been able to say that it wanted oiling.', effect: finish },

    g1: { text: 'He’s shown me! You put your hand there, and you think about the sea. I said, is that all? And he went a funny colour.', next: 'g2' },
    g2: { speaker: 'narrator', text: 'She’s told them what she’s going to do. She’s told them where the mark is. She leans round the pillar with one hand on the back of it, so she can see.', next: 'g3' },
    g3: { speaker: 'narrator', text: 'Nothing happens for an hour. Somebody goes for chairs.', next: 'g4' },
    g4: { text: 'Come on. It’s only round there. You’d like it.', next: 'g5' },
    g5: { speaker: 'narrator', text: 'The Tern moves. It goes about a hand’s breadth, with a noise like a gate, and it’s the wrong way.', next: 'g6' },
    g6: { text: 'That was me!', next: 'g7' },
    g7: { speaker: 'narrator', text: 'It’s looking at the customs porch. The Warden says that’s near enough to the sea, and opens the harbour. An old man tells her last year’s was better.', next: 'g8' },
    g8: { text: 'It was. It was ever so good, last year’s. This one’s mine.', effect: finish },

    z1: { text: (g) => (gtEnd(g) === 'pillar' ? 'I’ve tried it since. It won’t go. I think you only get the one.' : 'Bion’s lent me volume two. I’m reading it out on Tuesdays. I do the breathing.'), next: 'z2' },
    z2: { text: (g) => (gtEnd(g) === 'pillar' ? 'Osk says everybody finds that. He went to see to something at the back. He’s very kind, but he’s always got that cold.' : 'They’ve asked if they can keep me on as Mage. I said, what for? And they said, well, somebody’s got to get up on the basket.') },
    y1: { text: 'Watch this. No. Don’t watch. It knows.', next: 'y2' },
    y2: { speaker: 'narrator', text: 'She puts a hand on the back of the pillar. Nothing happens. She goes on looking at the sea for a bit, as if she’d all morning.', next: 'y3' },
    y3: { text: 'There! Did you see?', next: 'y4' },
    y4: { speaker: 'narrator', text: 'The Tern’s looking at you.' },
  },
};

// ================================================================ The ones before her

const dorio: DialogueTree = {
  start: (g) => (at(g, Q) === 'mages' && !g.flag('gtDorio') ? 'd1' : at(g, Q) === 'turn' ? 'dt' : gtEnd(g) ? 'z' : g.flag('gtDorio') ? 'dd' : 'd0'),
  nodes: {
    d0: { text: 'Thirty-one years ago I turned the Tern, with this hand. Do you want to have a look at it?' },
    d1: { text: 'The Tern? With one hand! I’d a bream in the other. I was on my way home. I said, round you go. And round it went!', next: 'd2' },
    d2: { text: 'They carried me down to the harbour. I’ve not paid for a drink on Tern Day in thirty-one years.', options: [{ text: 'What did it feel like?', next: 'd3' }] },
    d3: { text: 'Feel like?', next: 'd4' },
    d4: { speaker: 'narrator', text: 'Nobody’s ever asked him. You can see him going to look for it.', next: 'd5' },
    d5: { text: 'Warm. On the back of my neck. As if there was somebody breathing.', options: [{ text: 'Was there?', next: 'd6' }] },
    d6: { speaker: 'narrator', text: 'He looks behind him. There’s only a gull.', next: 'd7' },
    d7: { text: 'I never felt a thing go out of me. I thought, that’s odd. And I was going to say so. And then they’d got me up on their shoulders.', next: 'd8' },
    d8: { text: 'You’ll not tell anybody? All the rest of them could do it. I’m the only one who was having them on.', effect: heard('gtDorio') },
    dd: { text: 'It was a bream. That part’s true.' },
    dt: { text: 'I come every year. I stand at the back. They like to have me to point at.' },
    z: { text: (g) => (gtEnd(g) === 'pillar' ? 'I saw hers. I was watching her face. I know that face. I’d forgotten what it was like, having it.'
      : gtEnd(g) === 'told' ? 'I tell it properly now. I’d a fish, and there was a man behind a pillar. They laugh twice as much, and they still won’t let me pay!'
      : 'An hour! And it went the wrong way. I’d have given my other hand for it.') },
  },
};
const lissa: DialogueTree = {
  start: (g) => (at(g, Q) === 'mages' && !g.flag('gtLissa') ? 'l1' : at(g, Q) === 'turn' ? 'lt' : gtEnd(g) ? 'z' : g.flag('gtLissa') ? 'll' : 'l0'),
  nodes: {
    l0: { text: 'Mind the mortar. It’s wet, and I’m not doing it again.' },
    l1: { text: 'No.', options: [{ text: 'I haven’t asked you anything yet.', next: 'l2' }] },
    l2: { text: 'It’ll be the Tern. It’s that week. I don’t talk about it.', options: [{ text: 'Did you turn it?', next: 'l3' }, { text: 'Anthe Korro can’t make it turn.', next: 'l4' }] },
    l3: { text: 'It turned. Ask anybody. They were all looking at it. I wasn’t. I was looking at my hand, and somebody sneezed.', next: 'l5' },
    l4: { speaker: 'narrator', text: 'She stops with the trowel in the air. A bit of mortar drops off it, on to her boot.', next: 'l3' },
    l5: { text: 'Behind the pillar. I cut stone. I know what a pillar sounds like.', next: 'l6' },
    l6: { text: 'I went home and told my mother I was ill. Six years they’ve asked me to go and say a word to the new one. What would I say? Hold your hand up, and hope?', next: 'l7' },
    l7: { text: 'The rest of them did it right. I’m the only one who had to be helped.', effect: heard('gtLissa') },
    ll: { text: 'You can tell her I said good luck. No. Don’t tell her I said anything.' },
    lt: { text: 'I’ve not been up here on the day since my own. I’m only looking at the pillar. It wants pointing.' },
    z: { text: (g) => (gtEnd(g) === 'pillar' ? 'She did it, I hear. They all do.' : gtEnd(g) === 'told' ? 'I’ve cut their names on the front of that pillar. The ones who stood behind. They’d only ever put their letters. It took me a week, and I sang.'
      : 'I went and said my word to her. I said, mind the pigeons. I couldn’t think of anything else. She wrote it down.') },
  },
};
const bion: DialogueTree = {
  start: (g) => (at(g, Q) === 'mages' && !g.flag('gtBion') ? 'b1' : at(g, Q) === 'turn' ? 'bt' : gtEnd(g) ? 'z' : g.flag('gtBion') ? 'bb' : 'b0'),
  nodes: {
    b0: { text: 'I’m in the middle of a chapter. It’s the feet.' },
    b1: { text: 'You’ve come about the book.', options: [{ text: 'What book?', next: 'b2' }, { text: 'I’ve come about the Tern.', next: 'b2' }] },
    b2: { text: '“The Turning of the Tern: A Practitioner’s Account.” It’s in two volumes. The breath’s in the second.', options: [{ text: 'What breath?', next: 'b3' }] },
    b3: { text: 'You empty the mind, and you place the feet. You breathe from under the belt. On the ninth breath, it turns.', options: [{ text: 'Is that how it went for you?', next: 'b4' }] },
    b4: { text: 'It went on the third. I wasn’t ready. I’d not placed my feet.', next: 'b5' },
    b5: { speaker: 'narrator', text: 'He shuts volume two. He keeps a hand flat on it, as you would with a lid.', next: 'b6' },
    b6: { text: 'I go up there at night. Twelve years, I’ve gone. I place my feet. It’s never moved again. Not by a hair.', next: 'b7' },
    b7: { text: 'The others only ever had to do it once, you see. Nobody’s ever asked them to do it again. So they don’t know whether they can.', options: [{ text: 'And you do.', next: 'b8' }] },
    b8: { text: 'I’m the only one who tried.', options: [{ text: 'Why go on with the book?', next: 'b9' }] },
    b9: { text: 'I’d told people it was coming.', effect: heard('gtBion') },
    bb: { text: 'Volume two’s the better one. It’s where I start to worry.' },
    bt: { text: 'Look at her feet. Oh, look where she’s put her feet.' },
    z: { text: (g) => (gtEnd(g) === 'pillar' ? 'She never placed her feet at all. I’ll have to take out a whole chapter.' : gtEnd(g) === 'told' ? 'I’m writing volume three. It’s very short. It’s mostly the word sorry, and a drawing of the pillar.'
      : 'I asked her what she’d done. She said you put your hand there, and you think about the sea. I’ve four hundred pages. I had to go and lie down.') },
  },
};

// ================================================================ Quest

const quests: Record<string, QuestDef> = {
  [Q]: {
    id: Q, name: 'One Good Tern', region: 'shelves', depth: 'quest',
    notes: (g, s) => ({
      anthe: 'The Mage of the City turns the bronze Tern to face the sea tomorrow, without touching it. This year’s Mage was drawn by lot, and she makes baskets. Osk Tamaris has a cold, and would like me to stand behind a pillar. First I’m to tell her not to worry.',
      mages: 'The Tern won’t turn for Anthe Korro. It’s turned for everybody before her. She’d like me to ask them how they did it, and not say why.',
      pillar: 'None of them did it. Each of them knows, and each of them thinks it’s only them. Lissa Orne heard somebody sneeze behind the pillar.',
      osk: 'The Readers of the Guild have been doing it for a hundred and sixty years. It’s all scratched on the back of the pillar. I want a word with Osk about his cold.',
      turn: how(g) === 'pillar' ? 'I said I’d do it. Anthe stands on the cross with her hand up. I stand behind the pillar with mine on the stone, and think about the sea.'
        : how(g) === 'told' ? 'It’s Tern Day, and they’ll all be up there. I’m to tell Anthe first. Osk’s going to stand near.' : 'Osk’s going to show Anthe the mark. It took him two years. It’s Tern Day.',
      done: how(g) === 'pillar' ? 'I turned the Tern. Anthe Korro felt it go right out of her hand. She’s asked Osk for a book.'
        : how(g) === 'told' ? 'Not one of them could ever do it. They all know that now. It took nine of them to push it round, and it wanted oiling.' : 'Anthe Korro turned the Tern herself. It took an hour, and it went the wrong way. It was hers.',
    } as Record<string, string>)[s ?? ''] ?? '',
    objectives: (g, s) => (s === 'anthe' ? [{ text: 'Tell Anthe Korro to stand on the cross, and not to worry', marker: 'gt_anthe' }]
      : s === 'mages' ? [{ text: 'Ask Dorio Pell, in the Agora', marker: 'gt_dorio', done: !!g.flag('gtDorio') }, { text: 'Ask Lissa Orne, by the archive', marker: 'gt_lissa', done: !!g.flag('gtLissa') }, { text: 'Ask Bion Vass, at the Lot hall', marker: 'gt_bion', done: !!g.flag('gtBion') }]
      : s === 'pillar' ? [{ text: 'Look at the back of the pillar by the Tern', marker: 'gtPillar' }]
      : s === 'osk' ? [{ text: 'See Osk Tamaris about his cold', marker: 'gt_osk' }]
      : s === 'turn' ? (how(g) === 'pillar' && g.flag('gtReady') && !g.flag('gtHeld') ? [{ text: 'Put your hand on the back of the pillar', marker: 'gtHold' }] : [{ text: how(g) === 'pillar' ? 'Talk to Anthe by the Tern' : 'Find Anthe by the Tern', marker: 'gt_anthe' }]) : []),
    marks: (g, s): Marks => (!s ? { gt_osk: '!' } : s === 'anthe' ? { gt_anthe: '?' } : s === 'osk' ? { gt_osk: '?' } : s === 'turn' ? { gt_anthe: '?' }
      : s === 'mages' ? Object.fromEntries(([['gt_dorio', 'gtDorio'], ['gt_lissa', 'gtLissa'], ['gt_bion', 'gtBion']] as const).filter(([, f]) => !g.flag(f)).map(([n]) => [n, '?' as const])) : {}),
    walk: { cast: ['gt_osk', 'gt_anthe', 'gt_dorio', 'gt_lissa', 'gt_bion'] },
  },
};

const readables: Record<string, Readable> = {
  gt_pillar: {
    title: 'The back of the pillar',
    body: 'There’s a hollow worn in the stone at the height of your chest, the shape of the flat of a hand. Round it, all the way up and all the way down, people have scratched things.\n\n'
      + 'The drawn man wept, so I did it for him. Just this once. — H.\n\nAgain. — H.\n\nRain. — H.\n\nShe told me afterwards it was God. I didn’t like to say. — P.T.\n\nHe had a FISH. — P.T.\n\n'
      + 'Cold. — O.T.\n\nSneezed!! Nobody noticed. — O.T.\n\nA hundred and sixty of them, one under another. The last one’s from a year ago, and it’s very small.\n\nI’m sorry, Teo. — O.T.',
    effect: (g) => { if (at(g, Q) === 'pillar') g.setStage(Q, 'osk'); },
  },
};
const H = TERN.hold;
const things: WorldThing[] = [
  { land: 'serra', id: 'gtPillar', x: H.x, y: TERN.y, z: H.z, label: 'Look at the back of the pillar', radius: 2.2, look: 'none', read: 'gt_pillar', when: (g) => at(g, Q) === 'pillar' || at(g, Q) === 'osk' || at(g, Q) === 'done' },
  { land: 'serra', id: 'gtHold', x: H.x, y: TERN.y, z: H.z, label: 'Put your hand in the hollow', radius: 2.2, look: 'none', when: (g) => at(g, Q) === 'turn' && how(g) === 'pillar' && !!g.flag('gtReady') && !g.flag('gtHeld'),
    use: (g) => { g.setFlag('gtHeld', 1); g.toast('It fits. You think about the sea. The stone goes warm, and your arm goes to sleep as far as the elbow. Somewhere on the other side of it, a very great many people breathe in.'); } },
];

// ================================================================ People

const OSK: Appearance = { skin: '#b98a68', hair: '#2a2422', hairStyle: 1, facial: 1, eyes: '#4a3a2e', tunic: '#6a6488', trim: '#d8cca8', shirt: '#ece6d6', trousers: '#4a4650', boots: '#2e2622', glasses: 'round', build: 0.9, height: 1.03, age: 0.35 } as Appearance;
const ANTHE: Appearance = { frame: 'f', skin: '#c4906a', hair: '#8a7e74', hairStyle: 4, eyes: '#5a4a30', tunic: '#c8783a', trim: '#ecdcb4', shirt: '#f0e8d4', trousers: '#6a4a34', boots: '#3a2c20', hat: 'kerchief', hatColor: '#3a6a8a', lashes: true, build: 1.1, height: 0.92, age: 0.6 };
const DORIO: Appearance = { skin: '#a8744e', hair: '#d8d4cc', hairStyle: 9, facial: 2, eyes: '#3a3a3a', tunic: '#3e6a7a', trim: '#d8c8a0', shirt: '#e8dcc4', trousers: '#4a3e34', boots: '#2a221c', build: 1.18, height: 0.98, age: 0.72 };
const LISSA: Appearance = { frame: 'f', skin: '#8e6244', hair: '#2a201c', hairStyle: 2, eyes: '#3a2c20', tunic: '#a89a84', trim: '#6a5f50', shirt: '#dcd2bc', trousers: '#5a5248', boots: '#2e2822', hat: 'band', hatColor: '#9a3a2a', lashes: true, build: 1.06, age: 0.32 };
const BION: Appearance = { skin: '#d0a27e', hair: '#6a5240', hairStyle: 1, facial: 3, eyes: '#5a6a5a', tunic: '#7a3a3a', trim: '#d8b868', shirt: '#f0e8d8', trousers: '#3a3436', boots: '#2a2220', build: 0.96, height: 1.0, age: 0.5 };
const who = (id: string, name: string, title: string, look: Appearance, p: [number, number, number], face: [number, number], when: ((g: GameApi) => boolean) | undefined, barks: string[]): NpcDef =>
  ({ land: 'serra', id, name, title, look, schedule: [{ from: 0, to: 24, at: [p[0], p[2]], face, anim: 'idle', y: p[1] }], when, barks }) as NpcDef;
const day = (g: GameApi) => at(g, Q) === 'turn', tuesdays = (g: GameApi) => gtEnd(g) === 'told', usual = (g: GameApi) => !day(g) && !tuesdays(g);
const Y = R.y, T: [number, number] = [TERN.x, TERN.z];
/** Where each of the three is, of an ordinary day. */
export const GT_SPOTS = { dorio: [2925.5, 30, 6050.5], lissa: [2828.5, 42, 6108.5], bion: [2832.5, 42, 6046.5] } as Record<'dorio' | 'lissa' | 'bion', [number, number, number]>;
const three = (key: 'dorio' | 'lissa' | 'bion', name: string, title: string, look: Appearance, face: [number, number], atTern: [number, number], inRoom: [number, number], barks: string[]): NpcDef[] => [
  who('gt_' + key, name, title, look, GT_SPOTS[key], face, usual, barks),
  who('gt_' + key + '_t', name, title, look, [atTern[0], Y, atTern[1]], T, day, []),
  who('gt_' + key + '_r', name, title, look, [inRoom[0], Y, inRoom[1]], [2817, 6209.5], tuesdays, ['Was that it? Did it move?', 'I breathed. I definitely breathed.']),
];
const npcs: NpcDef[] = [
  who('gt_osk', 'Osk Tamaris', 'Reader to the Mages’ Guild', OSK, [2812.4, Y, 6209.5], [2820, 6209.5], undefined, ['It’s cool in here. That’s all right. Come in.', 'Spines out, please.']),
  who('gt_anthe', 'Anthe Korro', 'Mage of the City, this year', ANTHE, [TERN.cross.x, Y, TERN.cross.z], T, undefined, ['Turn.', 'Please.']),
  ...three('dorio', 'Dorio Pell', 'Porter. Mage of the City, once', DORIO, [2925.5, 6056], [2831.5, 6204.5], [2820.8, 6207.9], ['With one hand!', 'I’d a bream in the other.']),
  ...three('lissa', 'Lissa Orne', 'Mason. Mage of the City, once', LISSA, [2824, 6108.5], [2828.2, 6211.2], [2814.8, 6211.2], ['Mind the mortar.', 'No.']),
  ...three('bion', 'Bion Vass', 'Mage of the City, once. Author', BION, [2838, 6046.5], [2834.2, 6204.2], [2820.8, 6211.4], ['It’s the feet, mostly.', 'Two volumes!']),
];

export const GOOD_TERN: RegionContent = {
  id: 'goodTern', npcs, quests, things, readables,
  dialogue: { gt_osk: osk, gt_anthe: anthe, ...Object.fromEntries((['', '_t', '_r'] as const).flatMap((k) => [['gt_dorio' + k, dorio], ['gt_lissa' + k, lissa], ['gt_bion' + k, bion]])) },
};
