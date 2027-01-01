import type { DialogueTree, DNode, GameApi } from '../../game/api';
import type { Appearance } from '../../entities/humanoid';
import type { QuestDef } from '../quests';
// (the Glass Kirk's floor, as in data/places_regional.ts, which loads half the game and would go round in a ring with this)
const TEMPLE = { x: 1190, z: 1800 };
import { COMPANIONS, type CompanionId } from '../companions';
import { at, compSays, film, hook, type Marks } from './kit';
import type { RegionContent } from './types';
import { ACT_X, N, alive, who } from './actTen';
import { AMMET } from './actSevenB';

// THE BOOK OF NAMES, third part and the end of the main story (docs/STORY_PLAN.md, "Act X. The Book of Names, as built").
//
//   LXXXIX  The Glass Kirk (storyGlassKirk). Everybody's brought a book: Hilda's black one, Holmsey's register, Northgate's roll, the
//           Crossing Roll, Delyth's, and Pryce's sheet of paper. Sela Orme starts a new volume, and asks whose name goes first
//           (`firstName`). In the old one there's a line you've read before: "Joan, who did not say what for." (`hildaTold`). Then
//           it's your turn (`whatFor`).
//   XC      The Count (storyCount). A stroke on the back of the stone; one evening round a fire in the square, with everyone who's
//           left; the bench; the closing cinematic (`afterRains`); and the travellers' board in the morning, with one mark on it that
//           nobody can read.
//
// There's no "next". A letter's in your coat, from the Debatable Land, and it can keep until after breakfast.

const GK = 'storyGlassKirk', CT = 'storyCount';
const gk = (g: GameApi) => at(g, GK), ct = (g: GameApi) => at(g, CT);
const K = (dx: number, dz: number): [number, number] => [TEMPLE.x + dx, TEMPLE.z + dz];
const elf = (g: GameApi) => g.race?.() === 'elf';
const f = (g: GameApi, k: string) => String(g.flag(k) ?? '');

// ================================================================ LXXXIX. The Glass Kirk

const BOOKS = ['tamar', 'gyda', 'ammet', 'delyth', 'pryce'] as const;
type Book = typeof BOOKS[number];
const has = (b: Book) => (g: GameApi) => !!g.flag('gkB:' + b);
const all = (g: GameApi) => BOOKS.every((b) => has(b)(g));
const put = (b: Book) => (g: GameApi) => { if (gk(g) !== 'books') return; g.setFlag('gkB:' + b, 1); if (all(g)) g.setStage(GK, 'first'); };

const selaN: Record<string, DNode> = {
  a39s1: { text: (g) => `I had a letter to say that you’d be bringing something. It was very short. It had been written out a great many times first. You can feel it on the back of the paper.${f(g, 'speaker') === 'sela' ? ' And before you ask, the Charter can manage without a Speaker for one afternoon. I’ve told it where I am.' : ''}`, next: 'a39s2' },
  a39s2: N('You give her the black book. She doesn’t open it. She holds it shut between both hands, as you’d hold something to find out whether it was warm.', 'a39s3'),
  a39s3: {
    text: 'Did she say what she’d like done with it?',
    options: [{ text: '“She thought they ought to be on the same shelf.”', next: 'a39s4' }, { text: '“She wanted somebody to have read it.”', next: 'a39s5' }],
  },
  a39s4: { text: 'Then that’s where it’ll go. I’ve moved the candlesticks.', next: 'a39s6' },
  a39s5: { text: 'And have you? Yes. I can see that you have.', next: 'a39s6' },
  a39s6: { text: 'You’ve started something, I should tell you. They’ve been coming in since first bell. They’ve each got one under their arm, and they’ve each asked me if it’s the right place. I’ve run out of table.', next: 'a39s7' },
  a39s7: { text: 'Go and see what they’ve brought. I want to rule some lines. I’ve used up the old volume. I did the last page on the night of your flood.', effect: (g) => { if (gk(g) !== 'sela') return; if (g.has('hilda_blackbook')) g.take('hilda_blackbook'); g.setStage(GK, 'books'); } },
  a39sw: { text: 'They’re shy. It’s a hard thing to put down, when you’ve carried it that long. You could go and stand next to them.' },
  a39f1: N('There are six books on the table now, and one sheet of paper. None of them’s the same size as any of the others. Sela has put them in a row, and straightened it, and then gone back and straightened it again.', 'a39f2'),
  a39f2: { text: 'I’ve kept this for thirty years. People come in, and they say a name, and I put it down. I’ve never asked them why. I do ask if they’d like to say what for. About half of them do.', next: 'a39f3' },
  a39f3: { text: 'This is the new one.', next: 'a39f4' },
  a39f4: {
    text: 'It’s quite empty. I don’t like the first page. I never know how to start. You’ve been to all of these places. Whose name goes first?',
    options: [
      { text: '“Joan Harrowgate.”', effect: (g) => g.setFlag('firstName', 'joan'), next: 'a39fj' },
      { text: '“Tom Aske. He was thirteen.”', effect: (g) => g.setFlag('firstName', 'tom'), next: 'a39ft' },
      { text: '“The crew of the Gannet.”', effect: (g) => g.setFlag('firstName', 'gannet'), next: 'a39fg' },
      { text: '“Whoever comes in next.”', effect: (g) => g.setFlag('firstName', 'next'), next: 'a39fn' },
      { text: '“Leave it blank.”', effect: (g) => g.setFlag('firstName', 'blank'), next: 'a39fb' },
    ],
  },
  a39fj: N('She writes it. She’s got a plain hand, and she doesn’t hurry. “And what for?” she says. You tell her: somebody had to turn it, and she was the one who could reach. Sela writes that down as well.', 'a39j1'),
  a39ft: N('“I know that name,” says Sela. “It’s in hers. She’s inked it twice.” She writes it at the top of the page, and then the number, and she stops with her pen over the number. “They gave him a lamp to hold,” you say. She writes that down as well.', 'a39j1'),
  a39fg: N('“They’re in the last one,” says Sela. “They can be in both,” you say. She writes all eleven out again, from memory, in a column, and she doesn’t once look up to check.', 'a39j1'),
  a39fn: N('You both look at the door. Nobody comes in. And then somebody does: it’s a carter, in a wet hat, who only wants to know if there’s a privy. He’s called Hob Tannet. He’s from Cotter’s End. “What for?” says Sela. He thinks about it. “My knees,” he says.', 'a39j1'),
  a39fb: N('She looks at the line for a while, and then she nods, and she rules a second one underneath it, quite firmly, to keep the first one safe. “There’s always somebody that we didn’t hear about,” says Sela. “They can have that.”', 'a39j1'),
  a39j1: { text: 'There’s something else. I went back through the old one, when I’d had that letter. I wanted to see if they’d ever been here.', next: 'a39j2' },
  a39j2: N('She opens the old volume near the front, where the ink’s gone brown, and turns it round for you. You’ve read this page. “Joan, who did not say what for.”', 'a39j3'),
  a39j3: { text: 'She was about six. She had on a very good coat, and somebody else’s boots. I thought, there’s a child who has been told to wait outside.', next: 'a39j3b' },
  a39j3b: { text: 'I asked her what it was for, and she wouldn’t say. But she asked me for the rubber.', next: 'a39j4' },
  a39j4: N('She tilts the page to the window. There’s a place, next to the name, where the paper’s thin. You can see it with the light behind it. It’s in pencil, and it’s in capitals, and it was rubbed out very hard.', 'a39j5'),
  a39j5: N('HILDA.', 'a39j6'),
  a39j6: {
    text: 'So now I know what for. I’m not sure that it’s mine to send. But I could tell you that the post goes at four.',
    options: [
      { text: 'Write and tell Hilda.', effect: (g) => g.setFlag('hildaTold', 'yes'), next: 'a39j7' },
      { text: 'Leave it where Joan left it.', effect: (g) => g.setFlag('hildaTold', 'no'), next: 'a39j8' },
    ],
  },
  a39j7: N('It takes you an hour and five sheets of paper. In the end you put: “She came here when she was six, and asked them to look after you.” Sela reads it, and she gets the sealing-wax out, and she doesn’t say anything.', 'a39y1'),
  a39j8: N('“Yes,” says Sela. “She did ask for the rubber.” She shuts the book, and she keeps her hand on the cover for a moment, as you’d settle a dog.', 'a39y1'),
  a39y1: { text: 'And now it’s you. I’ve been leaving it. You’ve put everybody in this book but the one.', effect: (g) => { if (gk(g) === 'first') g.setStage(GK, 'yours'); }, next: 'a39y2' },
  a39y2: N((g) => (elf(g)
    ? 'She turns to the very back of the old volume, where she tries out her pens. There’s a small star there, in the margin, with a date by it. “You came in out of the rain, your first month here,” she says. “You only wanted to get dry. I’d never seen ears like those in my life. I thought, I’d better make a note of that.” She gives you the pen.'
    : 'She turns the new book round, so that it’s facing you, and she gives you the pen. It’s still warm from her hand.'), 'a39y3'),
  a39y3: {
    speaker: 'narrator', text: 'You write your name. It looks as it always looks. There’s a good deal of room after it.',
    options: [
      { text: '“The bell was broken.”', effect: (g) => g.setFlag('whatFor', 'bell'), next: 'a39y4' },
      { text: '“Somebody asked.”', effect: (g) => g.setFlag('whatFor', 'asked'), next: 'a39y4' },
      { text: '“Everybody who came down the hill.”', effect: (g) => g.setFlag('whatFor', 'hill'), next: 'a39y4' },
      { text: '“I was there.”', effect: (g) => g.setFlag('whatFor', 'there'), next: 'a39y4' },
      { text: 'Don’t say what for.', effect: (g) => g.setFlag('whatFor', 'none'), next: 'a39y5' },
    ],
  },
  a39y4: N('You blot it. Sela reads it upside down. She’s had a lot of practice.', 'a39y6'),
  a39y5: N('You put the pen down. “About half of them,” says Sela. She doesn’t mind at all.', 'a39y6'),
  a39y6: { text: 'There. That’s everybody. Until tomorrow.', effect: (g) => { if (gk(g) !== 'yours') return; g.storyTheme('wonder', 100); g.addMarks(800); g.setStage(GK, 'done'); } },
  a39z: { text: (g) => (f(g, 'hildaTold') === 'yes' ? 'I’ve had a letter back. It says, “Thank you.” And then there’s a page with nothing on it, and then it says “Thank you” again.' : 'It’s filling up. I had nine in before breakfast. One of them was a dog. I thought, well, why not?') },
};

const b = (k: Book, first: DNode['text'], mid: string, last: string, again: string): DialogueTree => ({
  start: (g) => (has(k)(g) || gk(g) !== 'books' ? 'z' : 'a'),
  nodes: { a: { text: first, next: 'b' }, b: N(mid, 'c'), c: { text: last, effect: put(k) }, z: { text: again } },
});
const TREES: Record<Book, DialogueTree> = {
  tamar: b('tamar', (g) => (f(g, 'parishEnd') === 'sink' ? 'It’s the Holmsey register. I went down for it. It was the last thing in the vestry, and it was the only thing that I wanted.' : 'It’s the Holmsey register. It’s been in the bell-tower with me, in a biscuit tin. It didn’t seem right that it was only me who could read it.'),
    'It’s swollen to twice its thickness, and every page has gone the colour of tea. It starts in a good clear hand, with a christening. It goes on for two hundred years. It stops on a Sunday.',
    'Ralph Sweet, Sexton. That’s mine. He’s put, “Rang until the water came in at the door.” I read that the night before yours. I think that’s why I’d got my boots on.', 'I keep going to check that it’s dry.'),
  gyda: b('gyda', 'Northgate’s roll. I’ve only brought the one volume. There are forty, and it was my own mule.',
    'It’s as heavy as a door. Every night has a line: who kept the gate, and what the weather was, and how many came back. For most of two hundred and sixty years the last column says the same as the first.',
    'Ursel Hale kept it for thirty-one of them. I’ve put a ribbon in. They’re not grand, you know. There’s a whole week that’s only about a goat. I thought that somebody ought to know we’d done it.', 'It’s strange, being indoors at this time of night. I keep listening for the bar.'),
  ammet: b('ammet', 'We had a great many more names than this when we set out.',
    (() => 'It isn’t a book. It’s a long strip of something like silk, rolled on a bone. The letters are silver, and you can’t read them. About a third of the way down, a great number of them have a small bar drawn through.')(),
    'You call it the Crossing Roll. We call it “Who Is Here.” Each evening it was read out, and each one answered. Later on it was quicker to read. I should like it to be somewhere with a window.', 'It has been read by other people. I find that it weighs less.'),
  delyth: b('delyth', 'It’s my grey one. It’s everybody from the night. I did it properly. I asked them how to spell it.',
    'It’s got a sheep on the cover, in ink. Inside there are seventy-four names. She’s put where each one came from, and what they were doing when they heard the bell. “Peeling a potato,” it says. “Asleep.” “In the middle of proposing.”',
    'She said yes! I asked. I’ve put that as well. And I’ve left the last line for you to do, because I still don’t know what you’d say.', 'It’s on the table! It’s next to the really old one! They look nice.'),
  pryce: b('pryce', (g) => (f(g, 'pryceStays') === 'no' ? 'I was asked to go home. This is on the way. It’s only forty miles on the way.' : 'I’ve done the top level. I’m back at the bottom one on Firstday. I asked for the afternoon.'),
    'It’s the one sheet, folded in four. He’s copied it out again, so that the columns are straight. He holds it over the table for some time, and his hand’s quite steady, and he doesn’t let go.',
    'It hasn’t got a cover. I did think of having it bound. And then I thought, no. It’d only look as though I was pleased with it.', 'She’s put it at the end of the row. She didn’t put it in a drawer. I’d expected a drawer.'),
};

// ================================================================ XC. The Count

const FIRE = { x: 150.5, z: 191 }, BENCH = { x: 150.5, z: 188 };
const SEATS = (['wenna', 'ottilie', 'tam', 'wend', 'ned', 'dave', 'fdave', 'daejon', 'disa'] as CompanionId[]).map((id, i) => ({ id, at: [[2.7, 0.2], [-2.6, -0.4], [1.9, 2.4], [-1.5, 2.5], [0.2, 3.1], [3.9, -1.7], [4.1, 1.5], [-3.2, -2.2], [-2.8, 1.7]].map(([x, z]) => [FIRE.x + x, FIRE.z + z] as [number, number])[i] }));
const last = (say: DNode['text'], ask: string, answer: DNode['text']): DialogueTree => ({ start: () => 'a', nodes: { a: { text: say, options: [{ text: ask, next: 'b' }, { text: 'Sit with them for a bit.' }] }, b: { text: answer } } });
const EVE: Record<CompanionId, DialogueTree> = {
  wenna: last((g) => (f(g, 'ridersEnd') === 'coat' ? 'Prowse has asked me to take the coat back. Properly. Captain of the south road. I said I’d think about it, and he said, “Hale, you’ve never thought about anything in your life.”' : 'Prowse asked me what I’m going to do now. I said I’d got a cart. He said that wasn’t a job. I said it was a good cart.'),
    'What will you do?', 'I signed for nine barrels once, when there were six. I’ve been riding about ever since, looking for the other three. I think I can stop. I thought that I’d mind more. Pass me that bread.'),
  ottilie: last('I’ve measured this square. I did it while you were talking to Maud. It’s out of true by nine inches, and nobody’s ever noticed, and it’s PERFECT.', 'Are you going back to Ambry?', 'On Sixthday. They’ve got me a desk. But I thought that I’d walk as far as the coast, and there’s a hill on the way with something wrong with its shadow. You could come. You could just come and look!'),
  tam: last((g) => (f(g, 'tamEnd') === 'double' ? 'I’ve had a drink with Aubrey. I told him that all that last year’s letters were lies. He said he knew. He said that the spelling got better.' : 'I’ve had a drink with Aubrey. It was the worst hour of either of our lives. We’re doing it again on Thirdday.'),
    'How much do you owe?', 'Nobody! I went round. I’ve been round the whole lot of them, and I’m four marks up. I don’t know what to do with my hands. Do you fancy a game?'),
  wend: last('I asked that woman with the torch what this village is for. She said, “What do you mean, for?” I have been thinking about it since dinner. It’s the best answer that I’ve had from anybody.', 'Do you miss the ship?', 'I miss knowing where everyone was. But I’ve been listening, and you can hear all of it from here. The mill, and the hen, and that man who coughs. It’s only a bigger ship. It’s got a better floor.'),
  ned: last('I’ve started the new book. I’ve done tonight already. I’ve drawn everybody, and I’ve drawn the fire, and I got you the right size!', 'What happens in the next bit?', 'I don’t know! That’s why I bought a thick one.'),
  dave: last('That lamp by the bridge wanted trimming. I’ve done it. I’ve done the one by the inn as well. And the smithy.', 'Sit down, Dave.', 'I am sitting down. I’m sitting down directly. Do you know, I don’t believe there’s one left that wants doing. That’s a funny feeling. Becky would say, “Well, have your tea, then.” I’ll have my tea.'),
  fdave: last('There was a trout in that riverbed, when it was dry. Big as my leg. I picked him up, and I looked at him, and he looked at me. I put him in a bucket.', 'And did you eat him?', 'Eat him? I put him back! He’d had a terrible day. I’ll get him in the spring. Fair’s fair. He knows that I’m coming.'),
  daejon: last('I came down that hill third from the front. I’d got a lamp in my hand, and there were sixty people behind me looking at it, to see where to put their feet.', 'How was that?', 'It was all right. I kept it up high. I think that I’d been holding it too low, all these years. I was only ever lighting my own boots.'),
  disa: last('The paper sent a man. He wants to know who rang the bell. I’ve told him it was the goose.', 'There isn’t a goose.', 'There’s going to be. He’s drawing it now. It’s got my moustache. You’ll thank me. You’d have had people round.'),
};
const near = (g: GameApi) => ct(g) === 'evening';
const STROKE = { x: 162.4, z: 181.8 };
const WHAT: Record<string, string> = { bell: 'THE BELL WAS BROKEN', asked: 'SOMEBODY ASKED', hill: 'EVERYBODY WHO CAME DOWN THE HILL', there: 'I WAS THERE', none: 'DID NOT SAY' };

const BOARD = (g: GameApi): string => `It's a wide plank under a little roof, with rows of names cut into it. You must have walked past it a hundred times. When you got off the cart it was the first thing you saw, and you thought that it was a menu.

The newest line's at the foot. It was cut this morning. There's still sawdust in the letters, and it's Nance's work, because the N's are the right way round.

It's your name.

HOLLIN FORD, it says after it. And then, because Sela Orme told Delyth, and Delyth told everyone: ${WHAT[f(g, 'whatFor')] ?? WHAT.none}.

There's something underneath.

It's small, and it's very deep, and whoever did it did it in one go, without lifting the chisel. It isn't a letter. It might be a hammer, or a door. It's low down on the plank, where you'd put it if you were about four feet tall.

"That wasn't there last night," says Tamsin. She's come over with a bun. "I don't know who did it. I heard tapping. I thought that it was Pell." She rubs it with her thumb. "I had a fellow through from the Marches who said they've got one the same. On a cairn. He said that the cairn moves."

There's a letter in your coat, from the north. It's about a river with a flag on both sides. It's waited this long.

You have the bun.`;

const QUESTS: Record<string, QuestDef> = {
  [GK]: {
    id: GK, name: 'The Glass Kirk', story: { chapter: 89, title: 'The Glass Kirk', act: ACT_X }, next: [CT, 'stroke'],
    notes: (g, s) => (s === 'sela' ? 'I’ve still got Hilda’s black book in my coat. It’s for Sela Orme, at the Glass Kirk.'
      : s === 'books' ? 'I’m not the only one who’s brought a book. They’re all standing about in the Kirk, not liking to put them down.'
        : s === 'first' ? 'They’re all on the table. Sela’s ruled the first page of a new one.'
          : s === 'yours' ? 'There’s one name that hasn’t gone in yet.'
            : `There are six books and a sheet of paper on one shelf at the Glass Kirk, and a new one that’s only just started. The first line is ${({ joan: 'Joan Harrowgate', tom: 'Tom Aske, aged thirteen', gannet: 'the crew of the Gannet', next: 'Hob Tannet, of Cotter’s End, for his knees', blank: 'blank, for whoever we didn’t hear about' } as Record<string, string>)[f(g, 'firstName')] ?? 'blank'}. I’m in it as well.`),
    objectives: (g, s) => (s === 'sela' || s === 'first' || s === 'yours' ? [{ text: s === 'sela' ? 'Take Hilda’s black book to Sela Orme' : s === 'first' ? 'Go back to Sela' : 'Write your name', marker: 'sela' }]
      : s === 'books' ? BOOKS.map((x) => ({ text: ({ tamar: 'See what Tamar Sweet has brought', gyda: 'See what Gyda Thwaite has brought', ammet: 'See what Ammet has brought', delyth: 'See what Delyth has brought', pryce: 'See what Aubrey Pryce has brought' } as Record<Book, string>)[x], done: has(x)(g), marker: 'a39_' + x })) : []),
    marks: (g, s): Marks => (s === 'books' ? Object.fromEntries(BOOKS.filter((x) => !has(x)(g)).map((x) => ['a39_' + x, '?' as const])) : s === 'done' ? {} : { sela: '?' }),
    walk: {
      cast: ['sela', ...BOOKS.map((x) => 'a39_' + x)],
      from: { quests: { storyCamp9: 'done', storyPacketHome: 'done', storyHollinFord: 'done', storyBigWater: 'done', storyPryceLast: 'done', [GK]: 'sela' }, flags: {}, items: [['hilda_blackbook', 1]], each: [{ pryceStays: 'yes', parishEnd: 'sink' }, { pryceStays: 'no', speaker: 'sela' }] },
    },
  },
  [CT]: {
    id: CT, name: 'The Count', story: { chapter: 90, title: 'The Count', act: ACT_X },
    notes: (_g, s) => (s === 'stroke' ? 'Delyth wants one more thing doing to the stone at Hollin Ford, and she says that it has to be me.'
      : s === 'evening' ? 'There’s a fire in the square at Hollin Ford, and everybody who’s come this far is sitting round it. The bench is free.'
        : s === 'board' ? 'It’s morning. Somebody’s been at the travellers’ board.'
          : 'The bell was broken, and I mended it, and one thing led to another. I’ve a letter in my coat from a place called the Debatable Land. I can go anywhere I like.'),
    objectives: (g, s) => (s === 'stroke' ? [{ text: g.flag('ctTold') ? 'Cut a stroke on the back of the stone' : 'Talk to Delyth, by the Ford Bell', marker: g.flag('ctTold') ? 'a40Stroke' : 'a40_delyth' }] : s === 'evening' ? [{ text: 'Sit down on the bench, when you’re ready', marker: 'a40Bench' }] : s === 'board' ? [{ text: 'Read the travellers’ board', marker: 'a40Board' }] : []),
    marks: (g, s): Marks => (s === 'stroke' && !g.flag('ctTold') ? { a40_delyth: '?' } : {}),
    walk: {
      cast: ['a40_delyth', ...SEATS.map((c) => 'a40_' + c.id)],
      from: { quests: { storyCamp9: 'done', storyPacketHome: 'done', storyHollinFord: 'done', storyBigWater: 'done', storyPryceLast: 'done', [GK]: 'done', [CT]: 'stroke' }, flags: { 'comp:wenna:joined': 1, 'comp:tam:joined': 1 }, each: [{ whatFor: 'bell' }, { whatFor: 'none' }] },
    },
  },
};

const delyth: DialogueTree = {
  start: (g) => (ct(g) === 'stroke' ? (g.flag('ctTold') ? 'z' : 'd1') : 'z2'),
  nodes: {
    d1: { text: 'Come round the back. Nobody’s looked at the back.', next: 'd2' },
    d2: N('It’s rough, as it came off the isle. Low down in one corner, somebody has cut two short lines, side by side, with a ruler.', 'd3'),
    d3: { text: 'They did it every year, up there. They all stood round, and they counted who was left, and somebody cut a stroke. Even the last year, when it was nine. I used to think that it was the saddest thing I’d ever heard.', next: 'd4' },
    d4: { text: 'And then I thought, no. You don’t count people if you’ve given up. You only do it if you’re going to do it again.', next: 'd5' },
    d5: { text: (g) => `I’ve done Nine-and-Pell’s, and I’ve done the sixty-four. That’s those. This one’s for the year. ${g.has('holm_mark') ? 'You’ve still got my chisel! I can see it. It’s got my name on.' : 'You can borrow my chisel. It’s got my name on.'} You do it. Don’t think about it. If you think about it, it goes crooked.`, effect: (g) => { if (ct(g) === 'stroke') g.setFlag('ctTold', 1); } },
    z: { text: 'Round the back! One good one!' },
    z2: { text: 'It’s a bit crooked. I love it. Don’t you touch it.' },
  },
};

export const ACT_TEN_C: RegionContent = {
  id: 'actTenC',
  npcs: [
    who('a39_tamar', 'tamar', 'Tamar Sweet', 'Salvage diver', K(-1.5, 9.5), K(0, 4), (g) => !!gk(g) && gk(g) !== 'done'),
    who('a39_gyda', 'ng_gatekeeper', 'Gyda Thwaite', 'Gatekeeper of Northgate', K(2.2, 10.2), K(0, 4), (g) => !!gk(g) && gk(g) !== 'done'),
    who('a39_ammet', null, 'Ammet', 'Elder of the Long Quiet', K(5.8, 8.2), K(0, 2), (g) => !!gk(g) && gk(g) !== 'done', { look: AMMET as Appearance }),
    who('a39_delyth', 'delyth', 'Delyth Morgan', 'Keeper of the stones', K(-4, 10.4), K(-5.5, 6.5), (g) => !!gk(g) && gk(g) !== 'done'),
    who('a39_pryce', 'pryce', 'Aubrey Pryce', 'With a sheet of paper', K(8.6, 5.6), K(0, 2), (g) => !!gk(g) && gk(g) !== 'done', { look: { skin: '#e8c4a4', hair: '#4a3a2a', hairStyle: 0, eyes: '#6a5a3a', tunic: '#5a4e42', trim: '#8a7c68', trousers: '#2a2a30', boots: '#1a1614', build: 0.9, height: 1.05, age: 0.5 } }),
    who('a40_delyth', 'delyth', 'Delyth Morgan', 'Keeper of the stones', [160.4, 183.8], [161.9, 180.3], (g) => !!ct(g), { barks: ['Sixty-four, and nine, and Pell.'] }),
    ...SEATS.map((c) => who('a40_' + c.id, null, COMPANIONS[c.id].name, COMPANIONS[c.id].title, c.at, [FIRE.x, FIRE.z], (g) => near(g) && alive(g, c.id), { look: COMPANIONS[c.id].look as Appearance })),
  ],
  dialogue: {
    ...Object.fromEntries(BOOKS.map((x) => ['a39_' + x, TREES[x]])), a40_delyth: delyth,
    ...Object.fromEntries(SEATS.map((c) => ['a40_' + c.id, EVE[c.id]])),
  },
  hooks: (D) => {
    hook(D, 'sela', (g) => (gk(g) === 'sela' ? 'a39s1' : gk(g) === 'books' ? 'a39sw' : gk(g) === 'first' ? 'a39f1' : gk(g) === 'yours' ? 'a39y1' : gk(g) === 'done' && ct(g) !== 'done' ? 'a39z' : undefined), selaN);
    hook(D, 'maud', (g) => (near(g) ? 'a40m1' : undefined), { a40m1: { text: 'They’ve eaten everything. I’ve not been so pleased in years. Go and sit down. You make the place look untidy, standing about.' } });
    hook(D, 'dilly', (g) => (near(g) ? 'a40d1' : undefined), { a40d1: { text: 'Is that lady REALLY off a ship in the sky? Can I ring the bell for her?', next: 'a40d2' }, a40d2: { text: 'Maud says I can ring it once. If it’s for a fire. And there’s a fire THERE.' } });
  },
  quests: QUESTS,
  things: [
    { id: 'a40Stroke', x: STROKE.x, z: STROKE.z, label: 'Cut a stroke on the stone', radius: 3.6, when: (g) => ct(g) === 'stroke' && !!g.flag('ctTold'), use: (g) => { g.hear?.('anvil'); g.toast('One more. It isn’t quite straight'); g.storyTheme('wonder', 120); if (g.compActive()) g.compDismiss(); g.setStage(CT, 'evening'); } },
    { id: 'a40Bench', x: BENCH.x, z: BENCH.z, label: 'Sit down', radius: 2.4, when: (g) => ct(g) === 'evening', use: (g) => film(g, 'afterRains', () => { if (ct(g) === 'evening') g.setStage(CT, 'board'); g.storyTheme('wonder', 60); }) },
    { id: 'a40Board', x: 161.3, z: 194.4, label: 'Read the newest line', radius: 2.8, read: 'a40BoardR', when: (g) => ct(g) === 'board' },
  ],
  readables: {
    a40BoardR: { title: 'The travellers’ board', body: BOARD, effect: (g) => { if (ct(g) === 'board') { g.addMarks(1500); g.setStage(CT, 'done'); } } },
  },
  pieces: [
    { id: 'a40Fire', kind: 'campfire', x: FIRE.x, z: FIRE.z, y: 19, ry: 0, when: near },
  ],
  skies: [
    { at: [160, 186], r: 220, when: near, hour: 19.6, rain: 0, name: 'The last of the light' },
    { at: [160, 186], r: 220, when: (g) => ct(g) === 'board', hour: 8, rain: 0, name: 'After the rains' },
  ],
  scenes: [
    {
      id: 'a40Eve', at: [BENCH.x, BENCH.z], r: 9, when: near, shots: true,
      beats: [
        { who: 'maud', to: [153.6, 187.2], face: 'you', anim: 'talk', say: 'There you are. We’ve been keeping that bench for you. I had to hit somebody.', shot: 'close' },
        { who: 'joss', to: [155.2, 188.6], face: 'you', anim: 'talk', say: 'Is it right that there’s a dragon? Only I’ve got ewes.', shot: 'close' },
        { who: 'maud', face: 'joss', anim: 'talk', say: (g) => compSays(g, { wend: 'It’s asleep, Joss. The tall girl says so. Let them sit down.' }) || 'It’s asleep, Joss. Let them sit down.', with: 'joss', shot: 'over' },
      ],
    },
  ],
};
