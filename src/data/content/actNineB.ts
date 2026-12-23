import type { DialogueTree, GameApi } from '../../game/api';
import type { Appearance } from '../../entities/humanoid';
import type { QuestDef } from '../quests';
import { at, compSays, type Marks } from './kit';
import type { RegionContent } from './types';
import { doorstep, DROP, dropAt, houseAt, lipAt } from '../../world/cellarRow';
import { DELIA_LOOK } from './actSixB';
import { AMMET } from './actSevenB';
import { LIVIA_LOOK } from './actSevenD';
import { ROOK } from './actSevenE';
import { GRIET, HILDA } from './actSevenG';
import { CELIE } from './actSevenH';
import { NERINA } from './actEight';
import { CORNELIS } from './actEightC';
import { ACT_IX, DONE_IX, FROM_IX, npc, S, TRUDA, type Pt, type Way } from './actNine';

// THE HILL, the main story's ninth act, second part (docs/STORY_PLAN.md, "Act IX. The Hill, as built"):
//
//   LXXVII  What Hilda Wanted (storyHildaWanted). Both hospitals have moved into the lodging house on Cellar Row, because it's
//           the only warm street in Ambry, and Hilda has been carrying them bricks since four in the morning. She warms them in
//           the crook of the dragon's arm. Delia tells you why: their father's pit at Nether Hallow, the November it flooded, and
//           the letter Hilda found in his drawer when she was fourteen. You carry bricks. Then Hilda asks what Joan would do.
//           `hildaJoan` = 'check' (she'd have checked the sum), 'warm' (she'd have kept them warm) or 'ask' (she'd have
//           asked you). It comes back when Hilda has the saw in her hand (LXXXI).
//   LXXVIII The City Votes (storyCityVotes). You tell Truda which of the four you'll speak for, and she gives you till dark to find
//           three people whose hands will take others up with them: Griet Maes for the forges, Livia Kroes for the
//           wardens, Celie Roy for the coast. Each of them can be told the truth or something smoother (`a28G`, `a28L`, `a28C` =
//           'true' or 'smooth'). Then it's hands up in front of the dragon. `hillWay` = the way you spoke for; how near it was
//           is `voteBy` (0: a tie, and Truda's own hand).
//
// Next: LXXIX, The Way Down (storyWayDown, content/actNineC.ts).

const HW = 'storyHildaWanted', CV = 'storyCityVotes';
const hw = (g: GameApi) => at(g, HW), cv = (g: GameApi) => at(g, CV);
const DELIA = DELIA_LOOK as Appearance;

/** The lodging house, turned into a ward, and the barrow outside it. */
const WARD = doorstep('lodging'), BARROW = houseAt('lodging', 6.4, 2.2);
/** Bricks, in the crook of her arm: along the lip by her chin and elbow. */
const BRICKS: Pt[] = [2.58, 2.7, 3.12, 3.24].map((a) => dropAt(a, lipAt(a) + 2.6));
const got = (k: number) => (g: GameApi) => !!g.flag('a27B' + k);
const allGot = (g: GameApi) => [1, 2, 3, 4].every((k) => got(k)(g));

// ================================================================ LXXVII. What Hilda wanted

const delia: DialogueTree = {
  start: (g) => (hw(g) === 'delia' ? 'd1' : 'z'),
  nodes: {
    d1: { text: (g) => (g.flag('deliaWith') === 'joan' ? 'I came away from the edge. I\'d sat there three days, and I thought, Joan would have been bored stiff by now.' : 'She was in the bed next to mine when I dropped off, and she wasn\'t there at four.'), next: 'd2' },
    d2: { text: 'Hilda\'s got a barrow. She\'s pushing bricks up and down that lane. She sets them against the dragon till they\'re hot, and then she wheels them round to the lodging house and puts them in people\'s beds.', next: 'd3' },
    d3: { text: (g) => (g.flag('emptyWarn') === 'bells' ? 'On that leg! She\'s hung her stick on the barrow, and she\'s using the barrow for a stick. I said, let someone else have a turn. She told me what a brick weighs.' : 'I said, let someone else have a turn. She told me what a brick weighs.'), next: 'd4' },
    d4: {
      text: 'There\'s nobody left who knows this but me and her. Joan did. Can I tell you? I don\'t like being half of all the people who know a thing.',
      options: [{ text: 'Tell me.', next: 'd5' }, { text: 'Is it about your father?', next: 'd5' }],
    },
    d5: { text: 'Father had a pit, before he had anything. Coal, at Nether Hallow. It flooded, one November. There were twenty-nine men down it. I was one, so I don\'t remember. Hilda was fourteen. She did his books.', next: 'd6' },
    d6: { text: 'And after, she was putting his desk straight, and she found a letter in the drawer. It was off the head man on the night shift. It said, the wall at the far end is thin and it sweats. It was dated June.', next: 'd7' },
    d7: {
      text: 'She took it in to him. She thought he\'d say he never saw it.',
      options: [{ text: 'What did he say?', next: 'd8' }],
    },
    d8: { text: 'He said he\'d put it by, because he didn\'t know what it would cost to mend. He was going to find out. He\'d been meaning to find out since June.', next: 'd9' },
    d9: { speaker: 'narrator', text: 'Delia has picked up a cloth. There\'s nothing on the table to wipe.', next: 'd10' },
    d10: { text: 'She went out and bought that book with her own money. She went round to twenty-nine houses and asked them how you spelled it.', next: 'd10b' },
    d10b: { text: 'And she made him promise. He was a grown man, he was crying, and she stood there in her pinafore and made him promise that nobody\'d ever get hurt by us again without one of us had sat down first and worked it out.', next: 'd11' },
    d11: { text: 'That\'s all she ever wanted. It wasn\'t money. She thought if you wrote it down before, it wouldn\'t happen. And then it kept happening, and she kept writing it down.', next: 'd12' },
    d12: { speaker: 'narrator', text: (g) => compSays(g, {
      wenna: 'Wenna doesn’t say anything for a bit. “I threw a man in a ditch once, for working for her,” she says. “I’d still do it. I might help him out of it after.”',
      ottilie: '“June,” says Ottilie. She’s gone quite white. “He had five months.”',
      tam: 'Tam has taken his hat off, and looks as though he doesn’t know how it got into his hand.',
      wend: '“We’d have asked her to come and live with us,” says Wend. “At fourteen. We’d have gone and fetched her.”',
    }), next: 'd13' },
    d13: { text: 'She\'s at the lodging house. The tall one, on the north side. Take her this, it\'s cheese. She won\'t eat it, but she\'ll put it in her pocket, and then she\'ll have it.', effect: (g) => { if (hw(g) === 'delia') g.setStage(HW, 'hilda'); } },
    z: { text: (g) => (hw(g) === 'done' || cv(g) ? 'She slept. Four hours, in a chair, with her mouth open. I drew a picture.' : 'Did she put it in her pocket? She did, didn\'t she?') },
  },
};

const hilda: DialogueTree = {
  start: (g) => (hw(g) === 'hilda' ? 'h1' : hw(g) === 'bricks' ? 'h7' : hw(g) === 'ward' ? 'w1' : 'z'),
  nodes: {
    h1: { text: 'Mind the barrow. Is that cheese? She thinks I don\'t know. Thank you.', next: 'h2' },
    h2: { speaker: 'narrator', text: 'She puts it in her pocket. There\'s soot to her elbows, and she\'s got somebody\'s shawl tied round her middle. Through the door behind her you can see beds, four to a room, and more in the passage.', next: 'h3' },
    h3: { text: 'Ninety-four. That\'s both hospitals. I had all the coal carried up to them yesterday, and the sisters burned it, and it got to forty-one degrees in the big ward. So at midnight we carried them down here. It\'s the only warm street in Ambry.', next: 'h4' },
    h4: {
      text: 'You see how that looks.',
      options: [
        { text: 'They\'re lying next to the dragon to keep warm.', next: 'h5' },
        { text: 'Nine days.', next: 'h5' },
      ],
    },
    h5: { text: 'And so is she. We\'re all in the same bed, and there\'s one blanket. I said that to the Council and they wrote it down as if I\'d been clever.', next: 'h6' },
    h6: { text: 'Bricks. I put them down by her chin and behind her elbow. Twenty minutes does it. She doesn\'t mind if you\'re quick, and she doesn\'t mind if you hum. There are four ready. I\'d go myself, but my hands have stopped shutting.', effect: (g) => { if (hw(g) === 'hilda') g.setStage(HW, 'bricks'); } },
    h7: { text: 'Hold them in your coat. If it smells of singeing it\'s ready, and if it smells of burning it\'s your coat.' },

    w1: { speaker: 'narrator', text: 'She takes them from you one at a time and wraps each one in flannel, with the corners in. An old man in the passage puts his feet on his and shuts his eyes. "Ooh, you beauty," he says, to the brick.', next: 'w2' },
    w2: { text: 'Delia told you about Nether Hallow. You\'ve got your hat in your hand.', next: 'w3' },
    w3: { text: 'I\'ve read a good many letters since that one. People do write. They always write, you know, there\'s always one. "The wall is thin and it sweats." I\'ve got so I can find it in any drawer in any office. I\'ve never once been in time.', next: 'w4' },
    w4: { text: 'I bought up the debt so it\'d be me. That\'s all. Somebody was going to own the Hill, and I thought, let it be somebody who counts.', next: 'w4b' },
    w4b: { text: 'And I passed that glass on a schedule, as "insulation, various".', next: 'w5' },
    w5: { text: 'Whichever of the four they pick, it goes across my desk. I own the pipes, and the pipes are in the way of all of it. I could stop any of them with a signature. I shan\'t.', next: 'w5b' },
    w5b: { text: 'But I\'ve been up since four trying to work out which, and I keep getting to the end of the column and there\'s nobody there to say "Hm".', next: 'w6' },
    w6: {
      text: 'You were with her at the end. What would Joan do?',
      options: [
        { text: 'She\'d check the sum. And then she\'d check who wrote it.', effect: (g) => g.setFlag('hildaJoan', 'check'), next: 'w7' },
        { text: 'She\'d look at those beds.', effect: (g) => g.setFlag('hildaJoan', 'warm'), next: 'w8' },
        { text: 'She\'d ask you. She read everything you ever sent her, too.', effect: (g) => g.setFlag('hildaJoan', 'ask'), next: 'w9' },
      ],
    },
    w7: { text: 'Yes. She\'d send it back with a ring round the seven. I used to dread the post.', next: 'w10' },
    w8: { text: 'She would. She\'d say, "What does it weigh, and can he lift it?" And she\'d never have asked who was paying. I used to think that was a fault in her.', next: 'w10' },
    w9: { speaker: 'narrator', text: 'Hilda puts down the flannel. She picks it up again, and folds it in four, and then in eight.', next: 'w9b' },
    w9b: { text: 'Did she? All of it? There was one in the spring that was only about drains.', next: 'w10' },
    w10: { text: 'I\'ll put my hand up tomorrow with everybody else. One hand. I\'m not telling you which. I\'d like somebody to find out by looking.', effect: (g) => { if (hw(g) === 'ward') { g.compRapport('ottilie', 1); g.setStage(HW, 'done'); } } },
    z: { text: (g) => (cv(g) === 'done' ? 'Well. Now I know what I\'m signing.' : 'Go and find Truda Haverkamp. I\'ve ninety-four to turn over.') },
  },
};

// ================================================================ LXXVIII. The city votes

const way = (g: GameApi) => g.flag('hillWay') as Way;
const by = <T,>(g: GameApi, o: Record<Way, T>): T => o[way(g)] ?? o.sallow;
const seen = (k: 'G' | 'L' | 'C') => (g: GameApi) => g.flag('a28' + k) as 'true' | 'smooth' | undefined;
const say = (k: 'G' | 'L' | 'C', how: 'true' | 'smooth') => (g: GameApi) => { if (cv(g) !== 'three') return; g.setFlag('a28' + k, how); if (seen('G')(g) && seen('L')(g) && seen('C')(g)) g.setStage(CV, 'vote'); };
/** How many of the three came over, less one if Wend had to say you asked her to keep quiet. */
const margin = (g: GameApi) => Math.max(0, (['G', 'L', 'C'] as const).filter((k) => seen(k)(g) === 'true').length - (g.flag('wendSpoke') === 'asked' ? 1 : 0));

const truda: DialogueTree = {
  start: (g) => (cv(g) === 'truda' ? 't1' : cv(g) === 'three' ? 't9' : cv(g) === 'vote' ? 'v1' : 'z'),
  nodes: {
    t1: { text: 'It\'s today. They\'re coming in from the farms. There\'s a man on the school roof selling apples, and there\'s only half a school.', next: 't2' },
    t2: { text: 'You\'ll speak, and you\'ll speak for one of them. I\'m not having anybody stand up in front of that animal and say there\'s something in all four. I could say that. I\'ve been saying it for three days.', next: 't3' },
    t3: {
      text: 'So. Which?',
      options: [
        { text: 'The Corvo\'s way. Kill her while she sleeps, and keep the city warm.', effect: pick('corvo'), next: 't4' },
        { text: 'The Sallows\' way. Pull out every pipe, and let her sleep under us.', effect: pick('sallow'), next: 't4' },
        { text: 'The Bassa\'s way. Open the south, and let her go.', effect: pick('bassa'), next: 't4' },
        { text: 'The Far Folk\'s way. Give her the heart of the ship.', effect: pick('heart'), next: 't4' },
        { text: 'Give me a while longer.', next: 't3b' },
      ],
    },
    t3b: { text: 'You\'ve got till I\'ve finished this bun.' },
    t4: { speaker: 'narrator', text: 'She writes it on the back of her hand, under where the nine was. Then she looks at it.', next: 't5' },
    t5: { text: (g) => by(g, {
      corvo: 'It works. I\'ll say that for it. I keep looking for somebody to tell me it doesn\'t.',
      sallow: 'My husband\'s a baker. I\'ll have to go home and tell him, whichever way it goes. I\'ll do it after supper.',
      bassa: 'It\'s very neat. I don\'t trust neat. But I looked at her this morning, and I\'d like her to see the sea.',
      heart: 'Three thousand of them. I\'ve a loft I could clear. Everybody\'s got a loft. That\'s what I\'d say, if it was me up there.',
    }), next: 't6' },
    t6: { text: 'You can\'t talk round a whole city by dark. You can do three people. There\'s always three, and everybody else is watching what they do.', next: 't7' },
    t7: { text: 'Griet Maes, for the forges. She\'s by the cooper\'s. Livia Kroes, from the cathedral, she\'s round by the chapel. And that\'s Celie Roy off the coast road, by the tents. She\'s walked for two days with forty people, and she says nobody asked her.', next: 't8' },
    t8: { text: 'They\'ve all been lied to by experts. That\'s my only advice.', effect: (g) => { if (cv(g) === 'truda') g.setStage(CV, 'three'); } },
    t9: { text: (g) => `${['', 'One', 'Two', 'All three'][(['G', 'L', 'C'] as const).filter((k) => !seen(k)(g)).length]} left to see. It gets dark at five.` },

    v1: { speaker: 'narrator', text: 'It\'s nearly dark. There are people on every roof, and sitting along the walls, and all the way up Founders\' Lane with lanterns. Nobody has gone down past the cooper\'s. They\'ve left a space round her, as you would for somebody asleep on a bench.', next: 'v2' },
    v2: { text: 'Right. You\'ve all had your say, and some of you\'ve had it twice. This one goes last. They\'ve been down there. Hush.', next: 'v3' },
    v3: { speaker: 'narrator', text: (g) => by(g, {
      corvo: 'You say it plainly. She woke because of what we took, and she\'ll wake again, and next time she\'ll be hungry. You say it\'s a killing, and you won\'t have it called anything else. You say what it buys, and how many beds there are in the lodging house.',
      sallow: 'You say it plainly. She was here first. The heat was never the city\'s, and nobody in it ever got a bill from her. You say what it\'ll cost, forge by forge, and you don\'t round it down.',
      bassa: 'You say it plainly. She doesn\'t want us. She wants to be warm. There\'s a place where she could be, and the hill would be only a hill. You say who owns that place, and since when, and Nerina Bassa stands up so that everyone can see her.',
      heart: 'You say it plainly. There\'s one thing in the world big enough to keep her warm that isn\'t us. It belongs to three thousand people who\'ve nowhere to go. You say they aren\'t selling it this time.',
    }), next: 'v4' },
    v4: { text: 'Hands. And keep them up, I\'ve only got the two eyes.', next: 'v5' },
    v5: { speaker: 'narrator', text: (g) => { const n = (['G', 'L', 'C'] as const).filter((k) => seen(k)(g) === 'true'), who = { G: 'Griet Maes\'s goes up, black to the wrist, and then all along the cooper\'s roof the forges go up after it', L: 'Livia Kroes puts hers up like someone taking an oath, and there are five hundred people in this city who\'ve been waiting to see what she\'d do', C: 'Celie Roy doesn\'t put hers up. She gets up on a crate, so that nobody can say they didn\'t count her, and then she puts it up' }; return n.length ? n.map((k) => who[k]).join('. ') + '.' : 'Nobody wants to be first. There\'s one, and it goes down again. Then a boy on his father\'s shoulders puts up both of his, and is told he can\'t.'; }, next: 'v6' },
    v6: { speaker: 'narrator', text: (g) => (g.flag('hildaJoan') === 'warm' ? 'You look for Hilda. She\'s in the door of the lodging house, with a brick in one arm. The other one\'s up.' : g.flag('hildaJoan') === 'check' ? 'You look for Hilda. She\'s counting under her breath. She gets to the end, and nods, and puts up her own.' : 'You look for Hilda. She\'s looking at the place on the edge where Joan used to lie. Then she puts up her hand, flat, like that: wait. And then the rest of the way.'), next: 'v7' },
    v7: { speaker: 'narrator', text: (g) => (margin(g) >= 3 ? 'Truda Haverkamp counts it once. She doesn\'t need to count the other.' : margin(g) === 2 ? 'Truda Haverkamp counts it twice, and it comes out the same: two hundred in it, out of nine thousand.' : margin(g) === 1 ? 'Truda Haverkamp counts it three times. It comes out at eleven, and nine, and eleven.' : 'Truda Haverkamp counts it. She counts it again. She sits down on the bench, and looks at her hand, and says a word that rope sellers know.'), next: 'v8' },
    v8: { text: (g) => (margin(g) > 0 ? 'That\'s carried. God help us, that\'s carried.' : 'It\'s level. It\'s dead level. So it\'s me.'), next: 'v9' },
    v9: { speaker: 'narrator', text: (g) => (margin(g) > 0 ? 'Nobody cheers. A good many people sit down. Somebody near the back is crying, and somebody else is telling them it\'s all right, in the voice you use when you don\'t know.' : 'She looks at the old man in his rugs, and at Rook, and the hat with the bee on it, and Ammet standing very straight. Then she looks at you, for a long time. Then she puts it up.'), next: 'v10' },
    v10: { text: (g) => by(g, {
      corvo: 'Then that\'s what we\'re doing. We\'ll do it quickly, and there\'ll be no selling of apples.',
      sallow: 'Then that\'s what we\'re doing. Somebody go and tell the forges to finish what\'s in the fire.',
      bassa: 'Then that\'s what we\'re doing. Miss Bassa, stay where you are. You and I are going to talk about those three hundred glassblowers.',
      heart: 'Then that\'s what we\'re doing. Elder, I don\'t know what you say to that. Where I come from we say, "Wipe your feet."',
    }), effect: (g) => { if (cv(g) === 'vote') { g.setFlag('voteBy', margin(g)); g.setStage(CV, 'done'); } } },
    z: { text: (g) => (g.flag('voteBy') === 0 ? 'I put my hand up. I keep looking at it.' : 'I sell rope. I\'m going to go home tonight and hold some.') },
  },
};
function pick(w: Way) { return (g: GameApi) => { if (cv(g) === 'truda') g.setFlag('hillWay', w); }; }

const griet: DialogueTree = {
  start: (g) => (cv(g) === 'three' && !seen('G')(g) ? 'g1' : 'z'),
  nodes: {
    g1: { text: (g) => (g.flag('joanName') === 'said' ? 'I read the notice. Joan Harrowgate, and why. I\'ve got eleven people sat at home, and I couldn\'t find anyone to be angry with. I was quite put out.' : 'I read the notice. "Harrowgate & Daughters." We went round and broke her windows. She\'d had them taken out already, and stacked, so we wouldn\'t cut ourselves.'), next: 'g2' },
    g2: { text: (g) => by(g, {
      corvo: 'So it\'s the old man\'s way you\'re after. My furnace had a beat to it. I put it out myself, the night I found out why. Now you want me to light it off her.',
      sallow: 'So it\'s the Sallows\' way. That\'s my furnace out. That\'s all forty of them out.',
      bassa: 'So it\'s send her south. That\'s nice for her. That\'s still my furnace out.',
      heart: 'So it\'s the ship\'s thing. That keeps her warm. I didn\'t hear anybody say it did my furnace.',
    }), next: 'g3' },
    g3: {
      text: 'What do I tell my floor?',
      options: [
        { text: (g: GameApi) => by(g, { corvo: 'That it\'ll be burning her. Tell them it\'s that, every day, and it pays.', sallow: 'That it\'s finished. That they\'ll have to learn something else, and it\'ll be hard.', bassa: 'That it\'s finished. The Hill won\'t ever be warm enough to work iron on again.', heart: 'That it\'s finished for you. Eighty years, maybe, before that hill can spare any.' }), effect: say('G', 'true'), next: 'g4' },
        { text: (g: GameApi) => by(g, { corvo: 'That she won\'t feel it.', sallow: 'That something will turn up.', bassa: 'That the Bassa will see everyone right.', heart: 'That the Far Folk may have some other way of doing it.' }), effect: say('G', 'smooth'), next: 'g5' },
      ] as DialogueTree['nodes'][string]['options'],
    },
    g4: { text: 'Right. Well, that\'s what it is, then. I can say that. I\'ve said worse at a graveside, and to more people.', next: 'g4b' },
    g4b: { text: 'I\'d sooner have it from you than read it. My hand\'s yours. It\'s not clean.' },
    g5: { text: 'Is that what I tell them? I had an owner once who used to say that. Same words. He had a lovely voice.', next: 'g5b' },
    g5b: { text: 'I\'ll see what I think when it comes to it. Mind yourself, there\'s ice on that step. I never thought I\'d say that in this street.' },
    z: { text: (g) => (cv(g) === 'done' ? 'I\'ve been to look at the furnace. I sat on the step of it. It\'s a good shape, for a thing with nothing in it.' : 'I\'ll be up on that roof.') },
  },
};

const livia: DialogueTree = {
  start: (g) => (cv(g) === 'three' && !seen('L')(g) ? 'l1' : 'z'),
  nodes: {
    l1: { text: 'I\'ve been saying the evening office out here. There are only the two of us, me and her. She breathes on the responses.', next: 'l2' },
    l2: { text: 'We swore to keep the sleeper. That\'s all it says in the book. It never says what for, and it never says what from. I\'ve been wondering lately if they\'d noticed they\'d left that out.', next: 'l3' },
    l3: { text: (g) => by(g, {
      corvo: 'And you\'ll stand up there tonight and ask us to hold her while she\'s killed. I held her once. I was holding the wrong end.',
      sallow: 'And you\'ll stand up tonight and ask us to let her go back to sleep. I ought to be glad. I\'m only wondering who\'ll sit with her.',
      bassa: 'And you\'ll stand up tonight and send her away. There\'s been a warden on this hill for three hundred years. There\'d be nothing on it to ward.',
      heart: 'And you\'ll stand up tonight and put a strange light in her bed. She might not know it. I didn\'t know what to make of it myself.',
    }), next: 'l4' },
    l4: {
      text: 'I\'m not clever about these things. Tell me what a warden would be for, if it goes your way.',
      options: [
        { text: (g: GameApi) => by(g, { corvo: 'Nothing. You swore to keep her, and I\'m asking you to break it. I think it\'s that or the beds.', sallow: 'What you were always for. Except that you\'d know why, and you\'d have to tell people no.', bassa: 'Go with her. It\'s a long way, and she\'ll be frightened, and you\'re the only one she lets near.', heart: 'There\'ll be two things asleep in that hill, and one of them belongs to people who can\'t bear to look. Sit with both.' }), effect: say('L', 'true'), next: 'l5' },
        { text: (g: GameApi) => by(g, { corvo: 'You\'d be remembered. There\'d be a window.', sallow: 'Nothing would change. You\'d hardly notice.', bassa: 'You could keep the hill. It\'s a very nice hill.', heart: 'I\'m sure they\'d find you something.' }), effect: say('L', 'smooth'), next: 'l6' },
      ] as DialogueTree['nodes'][string]['options'],
    },
    l5: { speaker: 'narrator', text: (g) => by(g, {
      corvo: 'She shuts her eyes. You think that\'s going to be all. Then she nods, once, and turns away from the dragon so that it won\'t see her face.',
      sallow: 'She thinks about it for the length of three breaths, and they\'re long ones. “I\'d like that,” she says. “I\'ve never told anybody no in my life. I\'ll practise.”',
      bassa: 'She looks down at her shoes. They\'re thin ones, for walking up and down a church. “I\'ll want boots,” says Livia Kroes.',
      heart: '“Both,” she says. She tries it over. “Yes. I\'ve room for both.”',
    }) },
    l6: { text: 'That\'s kind of you. It isn\'t what I asked. I\'ll pray about it, and I\'ll put my hand up if I\'m told to.' },
    z: { text: (g) => (cv(g) === 'done' ? 'I\'ve told her. I told her in the old words, and then I told her in ordinary ones, in case.' : 'She\'s shifted a bit. She likes the psalms. She doesn\'t like the sermon.') },
  },
};

const celie: DialogueTree = {
  start: (g) => (cv(g) === 'three' && !seen('C')(g) ? 'c1' : 'z'),
  nodes: {
    c1: { text: (g) => (g.flag('strikeEnd') === 'alone' ? 'Forty of us. We walked. We\'ve had one day in seven off since you stood up with us, and it turns out you can get as far as Ambry on two.' : 'Forty of us. We walked. There\'s frost on the cane. Jem brought me a bit of it in his hand to ask what it was.'), next: 'c2' },
    c2: { text: 'I\'m not here about the cane. I heard there was a vote. I said, who\'s voting? They said Ambry. I said, who\'s been stood on that pipe for forty years? So we came.', next: 'c3' },
    c3: { text: (g) => by(g, {
      corvo: 'You want her dead, and the heat kept here. I can see why you\'d like that, if you lived here.',
      sallow: 'You want it all put back. Then our ground goes cold, and it\'s one crop a year, and two of the three estates will shut.',
      bassa: 'You want the warm sent down past us to the Reach. It\'ll go right under my bed. It won\'t stop.',
      heart: 'You want the star people\'s stove. That\'s good for her, and it\'s good for them. Our ground goes cold either way, does it?',
    }), next: 'c4' },
    c4: {
      text: 'So who\'ve you left out? There\'s always somebody. It\'s been us every time so far.',
      options: [
        { text: (g: GameApi) => by(g, { corvo: 'You. You\'ll get none of the heat and all of the cold, and nobody in Ambry has said so.', sallow: 'You. Some of your people will lose their work over this, and nobody up here has counted them.', bassa: 'Three hundred glassblowers, on the Reach. And you. It\'ll go by under you, and you won\'t see a mark of it.', heart: 'You. It mends the hill and it mends her, and it does nothing for the coast.' }), effect: say('C', 'true'), next: 'c5' },
        { text: 'Nobody. We\'ve thought of everyone this time.', effect: say('C', 'smooth'), next: 'c6' },
      ] as DialogueTree['nodes'][string]['options'],
    },
    c5: { text: 'There. That didn\'t hurt, did it? It did, I can see it did.', next: 'c5b' },
    c5b: { text: 'You say that up there tonight. Say it with the numbers. Then when they come to write the paper after, they can\'t say they didn\'t know we were stood here. You do that, and I\'ll put my hand up for the devil.' },
    c6: { text: 'Have you? That\'s good. That\'s the first time ever.', next: 'c6b' },
    c6b: { text: 'We\'ll be over there by the tents. All forty of us. Not being left out.' },
    z: { text: (g) => (cv(g) === 'done' ? 'We\'re stopping for the paper. I want to see it before it\'s dry.' : 'Jem wants to know if she\'s Treacle\'s mother. I said go and ask her. He\'s gone.') },
  },
};

const line = (text: string): DialogueTree => ({ start: () => 'a', nodes: { a: { text } } });

// ================================================================ The quests

const THREE: Record<'G' | 'L' | 'C', [string, string]> = { G: ['Talk to Griet Maes, by the cooper\'s', 'a28_griet'], L: ['Talk to Livia Kroes, by the chapel', 'a28_livia'], C: ['Talk to Celie Roy, by the tents', 'a28_celie'] };
const WAY_IS: Record<Way, string> = { corvo: 'the Corvo\'s way: kill her while she sleeps', sallow: 'the Sallows\' way: pull out the pipes, and let her sleep', bassa: 'the Bassa\'s way: draw the warm ground south, and let her follow it', heart: 'the Far Folk\'s way: set the ship\'s heart in the Hill, to keep her warm' };

const QUESTS: Record<string, QuestDef> = {
  [HW]: {
    id: HW, name: 'What Hilda Wanted', story: { chapter: 77, title: 'What Hilda Wanted', act: ACT_IX }, next: [CV, 'truda'],
    notes: (g, s) => {
      if (s === 'delia') return 'The vote is the day after tomorrow. Delia Harrowgate is by the soup table, wiping it.';
      if (s === 'hilda') return 'When Hilda was fourteen her father\'s pit flooded, with twenty-nine men in it, and she found the letter that had warned him. She\'s been trying to be the one who reads the letter in time ever since. She\'s at the lodging house, on the north side of the Drop.';
      if (s === 'bricks') return 'Both hospitals are in the lodging house, because Cellar Row is the only warm street in Ambry. Hilda is heating bricks against the Old Mother to put in the beds. There are four ready.';
      if (s === 'ward') return 'Four hot bricks, for Hilda, at the lodging house.';
      return 'Whatever the city chooses goes across Hilda\'s desk, because she owns the pipes. She says she won\'t stand in the way of any of it. She asked me what Joan would have done.';
    },
    objectives: (g, s) => {
      if (s === 'delia') return [{ text: 'Talk to Delia, at the soup table', marker: 'a27_delia' }];
      if (s === 'hilda') return [{ text: 'Find Hilda at the lodging house, on the north side of the Drop', marker: 'a27_hilda' }];
      if (s === 'bricks') return BRICKS.map((_, i) => ({ text: 'Take a hot brick from beside the Old Mother', done: got(i + 1)(g), marker: 'a27Brick' + (i + 1) }));
      if (s === 'ward') return [{ text: 'Take the bricks to Hilda', marker: 'a27_hilda' }];
      return [];
    },
    marks: (_g, s): Marks => (s === 'delia' ? { a27_delia: '?' } : s === 'hilda' || s === 'ward' ? { a27_hilda: '?' } : {}),
    walk: { cast: ['a27_delia', 'a27_hilda'], from: { quests: { ...DONE_IX, storyFourWays: 'done', storyWendSpeaks: 'done', [HW]: 'delia' }, flags: { ...FROM_IX, wayLean: 'open', wendSpoke: 'clean' } } },
  },
  [CV]: {
    id: CV, name: 'The City Votes', story: { chapter: 78, title: 'The City Votes', act: ACT_IX }, next: ['storyWayDown', 'truda'],
    notes: (g, s) => {
      if (s === 'truda') return 'It\'s the day of the vote. Truda Haverkamp wants to know which of the four I\'ll speak for. Whatever I say up there is probably what will happen.';
      if (s === 'three') return `I'm speaking for ${WAY_IS[way(g)]}. There are three people the rest of the city will be watching, and all three have been lied to before.`;
      if (s === 'vote') return 'I\'ve talked to all three. Truda is ready to call for hands.';
      return `Ambry voted, with its hands up, in front of the dragon. It's ${WAY_IS[way(g)]}. ${g.flag('voteBy') === 0 ? 'It was a dead tie, and Truda Haverkamp broke it.' : Number(g.flag('voteBy')) >= 3 ? 'It wasn\'t close.' : 'It was close.'}`;
    },
    objectives: (g, s) => {
      if (s === 'truda') return [{ text: 'Tell Truda Haverkamp which way you\'ll speak for', marker: 'a28_truda' }];
      if (s === 'three') return (['G', 'L', 'C'] as const).map((k) => ({ text: THREE[k][0], done: !!seen(k)(g), marker: THREE[k][1] }));
      if (s === 'vote') return [{ text: 'Go back to Truda, and speak', marker: 'a28_truda' }];
      return [];
    },
    marks: (g, s): Marks => (s === 'truda' || s === 'vote' ? { a28_truda: '?' } : s === 'three' ? Object.fromEntries((['G', 'L', 'C'] as const).filter((k) => !seen(k)(g)).map((k) => [THREE[k][1], '?' as const])) : {}),
    walk: { cast: ['a28_truda', 'a28_griet', 'a28_livia', 'a28_celie'], from: { quests: { ...DONE_IX, storyFourWays: 'done', storyWendSpeaks: 'done', storyHildaWanted: 'done', [CV]: 'truda' }, flags: { ...FROM_IX, wayLean: 'open', wendSpoke: 'clean', hildaJoan: 'check' } } },
  },
};

const third = (g: GameApi) => !!hw(g) && !cv(g);
const fourth = (g: GameApi) => !!cv(g) && !at(g, 'storyWayDown');
const round = (a: number, r: number) => dropAt(a, lipAt(a) + r);

export const ACT_NINE_B: RegionContent = {
  id: 'actNineB',
  npcs: [
    npc('a27_delia', 'Delia Harrowgate', 'Harrowgate & Daughters', DELIA, S(0, -1.3), S(0, 6), third),
    npc('a27_hilda', 'Hilda Harrowgate', 'Partner, Harrowgate & Daughters', HILDA, WARD, DROP, (g) => third(g) || fourth(g)),
    npc('a28_delia', 'Delia Harrowgate', 'Harrowgate & Daughters', DELIA, S(-3.4, -1.3), S(0, 6), fourth),
    npc('a28_truda', 'Truda Haverkamp', 'Rope seller, and the Council this winter', TRUDA, S(0, -1.3), S(0, 6), fourth),
    npc('a28_griet', 'Griet Maes', 'Speaks for the forgemasters', GRIET, round(2.02, 6), DROP, fourth),
    npc('a28_livia', 'Livia Kroes', 'Warden of Saint Ilse', LIVIA_LOOK, round(3.72, 4.4), DROP, fourth),
    npc('a28_celie', 'Celie Roy', 'Head cutter, the Long Row', CELIE, S(-5.6, 4.2), DROP, fourth),
    npc('a28_cornelis', 'Cornelis Corvo', 'Of the Corvo bank', CORNELIS, S(-3, 1.6), S(0, 0), fourth),
    npc('a28_nerina', 'Nerina Bassa', 'Of the Bassa bank', NERINA, S(3, 1.6), S(0, 0), fourth),
    npc('a28_rook', 'Rook', 'Head of the ring', ROOK, S(5.4, 1.8), DROP, fourth),
    npc('a28_ammet', 'Elder Ammet', 'Keeper of the Crossing Roll', AMMET, S(5, -0.6), DROP, fourth),
  ],
  dialogue: {
    a27_delia: delia, a28_delia: delia, a27_hilda: hilda, a28_truda: truda, a28_griet: griet, a28_livia: livia, a28_celie: celie,
    a28_cornelis: line('I\'ve voted in this city sixty times. It\'s the first time I\'ve had to do it sitting next to the thing itself.'),
    a28_nerina: line('My aunt\'s written back. It just says, "Smile." I\'ve decided I shan\'t.'),
    a28_rook: line('At the ring we go on talking till nobody minds any more. It can take a month. I\'ll say this for hands, it\'s quick.'),
    a28_ammet: line('I\'ve told them. Last night, in the keel hall. Nobody shouted. A little boy came up after and gave me his drawing back.'),
  },
  quests: QUESTS,
  things: BRICKS.map((p, i) => ({ land: 'serra' as const, id: 'a27Brick' + (i + 1), x: p.x, z: p.z, label: 'Take the brick', radius: 2.2, when: (g: GameApi) => hw(g) === 'bricks' && !got(i + 1)(g), use: (g: GameApi) => { g.setFlag('a27B' + (i + 1), 1); g.toast(['It\'s almost too hot to hold. Her elbow goes up and down beside you like a boat at a quay.', 'There\'s a brick in the crook of her arm, and somebody\'s baked an apple on it.', 'Her chin\'s as long as a cart. You hum. One eye opens a crack, and looks at the brick, and shuts.', 'She\'s breathing out. It smells like a struck flint, and it blows your coat open.'][i]); if (allGot(g)) g.setStage(HW, 'ward'); } })),
  pieces: [
    ...BRICKS.map((p, i) => ({ id: 'a27Br' + i, kind: 'hotbrick' as const, x: p.x, z: p.z, ry: i, when: (g: GameApi) => !!hw(g) && !got(i + 1)(g) })),
    { id: 'a27Barrow', kind: 'barrow', x: BARROW.x, z: BARROW.z, ry: 0.6, when: (g) => third(g) || fourth(g) },
  ],
};
