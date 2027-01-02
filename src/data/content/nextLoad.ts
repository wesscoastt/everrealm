import type { DialogueTree, DNode, GameApi } from '../../game/api';
import type { ItemDef } from '../items';
import type { NpcDef } from '../npcs';
import type { QuestDef } from '../quests';
import { addOption, at, hook, type Marks } from './kit';
import type { RegionContent } from './types';

// The Penhallows and the Mallows, after The Morning Post (content/crownroad/gate.ts) and The Honest Weight: three things that happen to one family, with real time
// between them (game/Families.ts keeps the time). The Families page of the journal (data/families.ts) has the tree.
//
// fmWed, NEXT LOAD. Jem Mallow and Rosie Penhallow are getting married, and her grandfather won't say he'll come. He's weighmaster of Ansbury, and he's shut the scale
//   once in his life: for a morning, fifteen years ago, to bury his daughter and her husband. He was back by noon, with Rosie, who was four, and nowhere to put her
//   down. So he put her in the pan, and she stopped crying, and he wrote down what she came to. CHILD, ONE. 2 ST 11 LB. NO TOLL.
//     osric -> rosie (`fmHow` = 'scale': they marry at the scale, between loads | 'hob': Hob Tannet minds it, who once proved it wrong | 'you': you mind it, and miss
//     the wedding) -> hob / mind -> day -> done. `fmWedAt` is when.
// fmBorn: nine realm months after that (four and a half days of ours), a daughter. She's named by whoever walks in next, which is you: `fmBaby`.
// fmHeir, AFTER ME. Osric's seventy-eight. It's the Charter's scale, so a child in the pan ought to have paid. He paid hers: a mark a week, for fifteen years, in a
//   biscuit tin. It'd hold the Weighhouse. It'd buy the ropewalk. `fmHeirEnd` = 'rosie' | 'tansy' | 'carters', and each of them does something in the world
//   (game/Families.ts).

const W = 'fmWed', H = 'fmHeir';
const how = (g: GameApi) => String(g.flag('fmHow') ?? '');
const heir = (g: GameApi) => String(g.flag('fmHeirEnd') ?? '');
const went = (g: GameApi) => String(g.flag('rosieChoice') ?? '');
const wed = (g: GameApi) => at(g, W) === 'done';
export const babyName = (g: GameApi) => String(g.flag('fmBaby') ?? '');
/** Where it's held, and who's standing about for it: only while you're near enough to see, so that nobody else's story is ever short of a person. */
const place = (g: GameApi) => (how(g) === 'hob' ? 'e' : 's');
const on = (w: 's' | 'e') => (g: GameApi) => !!g.flag('fmHere') && place(g) === w && (at(g, W) === 'day' || !!g.flag('fmParty'));
export const WEDDING = { s: { x: 822, y: 24, z: 326.7 }, e: { x: 486.5, y: 20, z: 258 } } as const;
const rosieId = (g: GameApi) => (went(g) === 'home' && !wed(g) ? 'rosieHome' : 'rosie_rope');
const asked = (g: GameApi, k: string) => !!g.flag('fmAsk:' + k);
const ask = (k: string) => (g: GameApi) => { g.setFlag('fmAsk:' + k, 1); if (['rosie', 'tansy', 'hob'].every((q) => asked(g, q))) g.setStage(H, 'tell'); };

const n = (text: DNode['text'], o: Partial<DNode> = {}): DNode => ({ text, ...o });
const narr = (text: DNode['text'], o: Partial<DNode> = {}): DNode => ({ speaker: 'narrator', text, ...o });

// ---------------------------------------------------------------- Next Load
const garth: Record<string, DNode> = {
  fw1: n('Our Jem’s getting wed. Sixthday. I’ve made them a wheel. There’s nothing to put it on, but it’s what I do.', { options: [{ text: 'Who’s he marrying?', next: 'fw2' }] }),
  fw2: n('Rosie Penhallow, from the Weighhouse. So I went up to Ansbury to ask her grandfather would he come. I’d my good boots on. I stood in the line.', { next: 'fw3' }),
  fw3: n('I said my piece. He said, ‘Next load.’', { options: [{ text: 'Was that a no?', next: 'fw4' }] }),
  fw4: n('That’s what I didn’t know. So I went round, and stood in the line again. He said it again.', { next: 'fw5' }),
  fw5: n('I’ve forty cousins coming. She’s got him, and young Robin, and Robin’s nine. I can’t have forty down one side, and a gap. Would you ask him? He might say it different, to you.', {
    options: [{ text: 'I’ll ask him.', effect: (g) => g.setStage(W, 'osric') }, { text: 'Not just now.' }],
  }),
  fwW: n((g) => (at(g, W) === 'osric' ? 'He’ll be at the scale. He’s always at the scale. That’s the whole trouble.'
    : at(g, W) === 'day' ? 'Go on, then! They’ll not start without you. Jem’s put a collar on.'
    : 'See what Rosie says. She’s been reading that old man since she was four. I only do wheels.')),
};
const osric: Record<string, DNode> = {
  fo1: n('Name and load. Oh. It’s you.', { options: [{ text: 'Are you going to Rosie’s wedding?', next: 'fo2' }] }),
  fo2: n('It’s on a weekday.', { options: [{ text: 'They could have it on another day.', next: 'fo3' }] }),
  fo3: n('Then it’d be on another weekday. If I shut the scale, every load that comes up that hill is whatever the man driving it says it is.', { options: [{ text: 'Have you never shut it?', next: 'fo4' }] }),
  fo4: narr('He gets a day book out from under the counter. It’s an old one. He doesn’t have to look for the page. It falls open there.', { next: 'fo5' }),
  fo5: narr('THIRDDAY. SHUT TILL NOON. And under that, in the same hand: CHILD, ONE. 2 ST 11 LB. NO TOLL.', { next: 'fo6' }),
  fo6: n('That’s fifteen years ago. I buried my daughter that morning. Averil. And her husband. It was the one cart, on the hill. I was back by noon.', { next: 'fo7' }),
  fo7: n('Rosie was four. I had her by the hand, and there was a line to the gate, and I’d nowhere to put her down. So I put her in the pan.', { next: 'fo8' }),
  fo8: n('She stopped crying. She wanted to know what she came to. So I did it properly.', { next: 'fo9' }),
  fo9: narr((g) => (went(g) === 'gone'
    ? 'There are three letters in the back of the book, from Gullmouth. They’ve been opened, and folded again the way they came. ‘I’ve not answered,’ says Osric. ‘I didn’t know what to put.’'
    : 'He turns the book round, to face him, and squares it up with the edge of the counter.'), { next: 'fo10' }),
  fo10: n('It’s the one time I’ve left this scale for family. I’d as soon there weren’t two. Tell her that I’ve a full day, Sixthday. Next load.', { effect: (g) => g.setStage(W, 'rosie') }),
  foW: n((g) => (at(g, W) === 'day' ? (how(g) === 'hob' ? 'I’m going. I’m showing Hob Tannet where the weights are. He says he knows where the weights are. I’m going in a minute.' : 'They’re on their way up. All of them. I’ve swept the pans.')
    : 'I’ve said. Next load.')),

  // You have the scale for the day
  fm1: n('Rosie’s written to me. You’re to have the scale on Sixthday. She hasn’t asked me. It’s more of a notice.', { next: 'fm2' }),
  fm2: narr('He puts the weights out along the counter, from the biggest down. Then he moves the last one a quarter of an inch.', { next: 'fm3' }),
  fm3: n('If a man tells you it’s lighter than that, he’s wrong. If he tells you it’s heavier, he’s ill, and you want to sit him down. I’ll be back by noon.', { options: [{ text: 'Go on. You’ll be late.', next: 'fm4' }, { text: 'Not today.' }] }),
  fm4: narr('He goes. He looks back from the corner. The first load’s barley, seven sacks. The carter leans on the tailboard while you’re reading the beam, and looks at a cloud.', {
    options: [{ text: 'Stand off it, please.', next: 'fm5' }, { text: 'Barley, seven. Carter, one.', next: 'fm5b' }],
  }),
  fm5: n('He stands off it. It goes up by eleven stone. ‘Was I?’ he says.', { speaker: 'narrator', next: 'fm6' }),
  fm5b: narr('He’s delighted. Nobody’s ever weighed him before. He makes you write it on a bit of sacking, so that he can show his wife.', { next: 'fm6' }),
  fm6: narr('The second’s a woman with something under a cloth. She says it’s a cheese. Cheese is a farthing a pound less than poultry. The cheese looks at you.', {
    options: [{ text: 'Goose, one.', next: 'fm7' }, { text: 'Cheese, one. Loud.', next: 'fm7' }],
    effect: (g) => g.setFlag('fmGoose', 1),
  }),
  fm7: narr('The third’s a Harrowgate clerk with a box. He says you needn’t trouble, because it’s written on the side. It comes to nineteen pounds more than what’s written on the side.', { next: 'fm8' }),
  fm8: narr('He’s very surprised. You think that he was surprised before you’d put it on. Noon goes by, and there’s nobody at the corner. Two o’clock goes by. You do forty-one loads.', { next: 'fm9' }),
  fm9: narr('The light’s going when you hear them. There’s a fiddle coming up from the south gate, and a good many people who don’t know the words.', { effect: (g) => g.setStage(W, 'day') }),
};
const rosie: Record<string, DNode> = {
  fr1: n('Garth’s sent you to ask Grandfather. Don’t tell me. He said, ‘Next load.’', { options: [{ text: 'He showed me the day book.', next: 'fr2' }] }),
  fr2: n((g) => (went(g) === 'gone' ? 'He showed you that? He won’t answer a letter, and he’s showed you that?' : 'He showed you that? I found it when I was eleven. I was doing his sums for him.'), { next: 'fr3' }),
  fr3: n('He did it every birthday, after. There’s a page at the back with nothing on it but me. I thought that everybody’s grandfather did. I used to tell the other children what they came to. They were very upset.', { next: 'fr4' }),
  fr4: n('It isn’t that he doesn’t want to come. The last time he left that scale, he came back with a child, and no daughter. He’s been stood there ever since, in case.', { next: 'fr5' }),
  fr5: n('I want him there. I don’t mind where ‘there’ is. What would you do?', {
    options: [
      { text: 'Get married at the scale, in between loads.', next: 'frS', moral: { id: 'fmWed:scale', tr: { loyalty: 1, compassion: 1 }, npc: { osric: 15, rosie_rope: 10 } } },
      { text: 'Ask Hob Tannet to mind it. He’d never let it read heavy.', next: 'frH', moral: { id: 'fmWed:hob', tr: { honesty: 1, compassion: 1 }, npc: { hob: 15, osric: 10 } } },
      { text: 'I’ll mind it. You’ll have to do it without me.', next: 'frY', moral: { id: 'fmWed:you', tr: { generosity: 2 }, npc: { rosie_rope: 20, osric: 15 }, note: 'Missed a wedding in Cotter’s End, to mind the Ansbury scale so that the bride’s grandfather could go.' } },
    ],
  }),
  frS: n('In the market? With the carters there? He’ll charge us for it. He’ll put us in the book.', { next: 'frS2' }),
  frS2: n('Oh, he’ll put us in the book! Yes. That’s the one. I’ll get word to Corporal Strake. She writes down everything that goes past her, so she might as well write this.', { effect: (g) => { g.setFlag('fmHow', 'scale'); g.setStage(W, 'day'); } }),
  frH: n('Hob? He’s the one who told the whole market it was wrong.', { next: 'frH2' }),
  frH2: n('Oh, that’s good. Grandfather can’t say he doesn’t trust him, can he? He’d have to say why. You ask Hob. I’ll tell Garth to put the boards out.', { effect: (g) => { g.setFlag('fmHow', 'hob'); g.setStage(W, 'hob'); } }),
  frY: n('But you’d miss it! You’d miss the whole thing. I wanted you at the front.', { options: [{ text: 'Somebody’s got to stand there. It needn’t be him.', next: 'frY2' }, { text: 'I’ve changed my mind.', next: 'fr5' }] }),
  frY2: n('Right. Then read it twice, and don’t let them lean on it. They all lean. I’ll write to him, tonight. I won’t ask. If I ask, he’ll say it again.', { effect: (g) => { g.setFlag('fmHow', 'you'); g.setStage(W, 'mind'); } }),
  frW: n((g) => (at(g, W) === 'osric' ? 'Sixthday. I’ve told everybody Sixthday. I’ve not told Grandfather. Garth said that he’d do it, in his good boots.'
    : at(g, W) === 'hob' ? 'Have you asked Hob yet? Don’t let him make a speech.'
    : at(g, W) === 'mind' ? 'He’s had my letter. Go and take it off him, before he thinks of something.'
    : how(g) === 'hob' ? 'Cotter’s End, on the green! What are you doing here? What am I doing here?' : 'At the scale! What are you doing here? What am I doing here?')),
};
const hob: Record<string, DNode> = {
  fh1: n('Mind the Weighhouse? Me? I stood in this market and told everybody that it was wrong.', { options: [{ text: 'That’s why she’s asking you.', next: 'fh2' }] }),
  fh2: n((g) => (g.flag('hwChoice') === 'refund' ? 'He paid us all back, you know. It took him till Martinmas. He came to the house with it, in a bag. He’d weighed the bag.' : 'I never did see my money for that summer. You can tell him so. No. Don’t tell him. It’s a wedding.'), { next: 'fh3' }),
  fh3: n('What if one of mine comes through? I’ve two loads on, Sixthday. Do I weigh my own?', { options: [{ text: 'You’ll have to.', next: 'fh4' }, { text: 'Who else would you trust?', next: 'fh4' }] }),
  fh4: n('I’ll be stood there, arguing with myself. Bel’ll want to come up and watch. All right. Tell them I’m honoured. Tell them that I had to think about it.', { effect: (g) => g.setStage(W, 'day') }),
};

/** The day itself. Corporal Strake marries people the way she does everything else. */
const scale = (g: GameApi) => place(g) === 's';
const strake: Record<string, DNode> = {
  d1: n('Names and load.', { next: 'd2' }),
  d2: narr((g) => (how(g) === 'you' ? 'They were married at noon, on the green, and you weren’t there. But the bride says it isn’t finished. So they’ve all walked up the hill in the dark with lanterns, and Osric Penhallow’s in the middle. He’s got barley in his hair.'
    : how(g) === 'scale' ? 'Jem says his name. Rosie says hers, and then she says it again, slower, so the Corporal can spell it. Strake writes them both in the gate book, under a load of turnips.'
    : 'Jem says his name. Rosie says hers, and then she says it again, slower, so the Corporal can spell it. Strake writes them both in the gate book. She’s walked four miles with it under her arm.'), { next: 'd3' }),
  d3: n((g) => (scale(g) ? 'Now they’ve to sit. It’s a Cotter’s End thing. You put them on the two ends of a plank, and whoever goes up gets the last word, for good. We’ve no plank. We’ve got that.' : 'Now they’ve to sit. It’s a Cotter’s End thing. One on each end, and whoever goes up gets the last word, for good. Her mother and I did it on a door.'), { as: 'garth', next: 'd4' }),
  d4: narr((g) => (scale(g) ? 'So the groom’s in one pan, holding on to the chains, and the bride’s in the other, in her good dress. She looks as if she’s done it before.' : 'So the groom’s on one end of a board, across a cart axle, and the bride’s on the other, in her good dress. She’s sitting up very straight. She looks as if she’s done it before.'), { next: 'd5' }),
  d5: narr('Jem goes down. Rosie goes up. Forty cousins cheer. Bee Mallow throws a handful of barley, and then the bag.', { next: 'd6' }),
  d6: n('It’s four pounds! He checked it!', { as: 'fm_bee_s', next: 'd7' }),
  d7: narr('Osric Penhallow is looking at the beam. It isn’t level. He’s been looking at it for as long as he can.', { next: 'd8' }),
  d8: narr((g) => (scale(g) ? 'He gets the stone weight off the counter, and puts it in with her. He puts in the seven pound. He puts in the four.' : 'He’s got the small set in his coat. Nobody asks why he’s brought it to a wedding. He puts the seven pound in her lap, and then the four, and the two.'), { next: 'd9' }),
  d9: narr('It still isn’t level, and he’s out of weights. He stands there with his hand on his chest. Then he lifts the chain off over his head, and puts that in her lap, too.', { next: 'd10' }),
  d10: narr('It comes up level. You could stand a cup on it.', { next: 'd11' }),
  d11: n('There.', { as: 'osric', next: 'd12' }),
  d12: n('What do I come to?', { as: 'rosie', next: 'd13' }),
  d13: n('The same as him.', { as: 'osric', next: 'd14' }),
  d14: n('That’s in. ‘Married, two.’ I’ve put no toll.', { next: 'd15' }),
  d15: narr((g) => (how(g) === 'scale' ? 'There’s a line of carts behind them, all the way down to the south gate. ‘Is this going to be long?’ says the man at the front.'
    : how(g) === 'hob' ? 'It’s dusk before Hob Tannet comes down the hill. He gives Osric the day’s sheet, with both hands. There are eleven loads on it. One of them’s his own, and he’s charged himself a penny over, to be safe.'
    : 'Osric reads your sheet by somebody’s lantern. He reads all of it. ‘Goose,’ he says, after a while. ‘She told me that was a cheese. She’s told me that for six years.’'), { next: 'd16' }),
  d16: n((g) => (how(g) === 'scale' ? 'Yes.' : 'I said that I’d be back by noon.'), { as: 'osric', next: 'd17' }),
  d17: narr((g) => (how(g) === 'scale' ? 'And he sits down on the step of the Weighhouse, next to forty cousins, and somebody gives him a pie. Later he writes it in the day book. SIXTHDAY. SHUT FROM NOON. WEDDING.'
    : 'He gets the day book out, and finds the line, and writes it in. He shows it to you, before it’s dry. SIXTHDAY. WEIGHMASTER ABSENT, DAWN TO DARK. WEDDING.'), { next: 'd18' }),
  d18: n('That’s from Jem and me. I made two, in case. It’s a good wheel. You’ll think of something to put it on.', {
    as: 'garth', effect: (g) => { g.setFlag('fmParty', 1); g.setStage(W, 'done'); g.give('furn_wedwheel'); g.addMarks(95); g.addXp('melee', 900); },
  }),
  dP: n('I’ve written the whole thing down. What they ate, as well. You were ‘one, walking, armed’.'),
};

// ---------------------------------------------------------------- The baby
const baby: Record<string, DNode> = {
  fb1: n('Seven pounds and four ounces. Bett’s scale made it seven pounds seven, so we knew.', { next: 'fb2' }),
  fb2: n('Grandfather came down on the Post. He’s never been on it. He’d the small scale on his knee, the whole way, and he wouldn’t let them put it on the roof.', { next: 'fb3' }),
  fb3: narr('There’s a cot slung from two posts by the bench. It’s all rope, in knots you’ve never seen, and there isn’t a loose end on it anywhere.', { next: 'fb4' }),
  fb4: n('She’s three weeks old, and she’s got no name. I want Averil, for my mother. Jem wants Ellin, for his gran. Bee wrote to say it had better be Barley. We said that we’d ask the next person who walked in.', {
    options: [
      { text: 'Averil.', effect: (g) => g.setFlag('fmBaby', 'Averil'), next: 'fbA' },
      { text: 'Ellin.', effect: (g) => g.setFlag('fmBaby', 'Ellin'), next: 'fbE' },
      { text: 'Barley.', effect: (g) => g.setFlag('fmBaby', 'Barley'), next: 'fbB' },
    ],
  }),
  fbA: n('Averil Mallow. Somebody’ll have to tell him. I’ll put it in a letter. No. I’ll take her up there, and he can write it down himself.', { next: 'fb5' }),
  fbE: n('Ellin Mallow. Jem’s going to be unbearable. He’s down the far end of the walk. Listen, he’s heard you. He’s stopped.', { next: 'fb5' }),
  fbB: n('Bee’s seven! You can’t let her pick! Barley Mallow. Oh, no. It’s good. She looks like one. Oh, Bee’s going to be impossible.', { next: 'fb5' }),
  fb5: narr((g) => `In the day book at the Ansbury Weighhouse, there’s a new line. CHILD, ONE. 7 LB 4 OZ. NO TOLL. By the end of the week somebody’s put ‘${babyName(g)}’ after it, in the margin, very small.`, { effect: (g) => { g.addXp('melee', 400); } }),
};

// ---------------------------------------------------------------- After Me
const osricHeir: Record<string, DNode> = {
  ga1: n('I’m seventy-eight. I read the beam wrong twice last month. I caught it, both times. That isn’t the same as not doing it.', { next: 'ga2' }),
  ga2: n('When I stop, the Charter puts the scale out to whoever’ll pay the most to hold it. That’ll be Harrowgate. They’d weigh everybody’s barley, and then they’d buy it.', { next: 'ga3' }),
  ga3: narr('He reaches under the counter, and gets out a biscuit tin. It takes him both hands.', { next: 'ga4' }),
  ga4: n('‘Child, one. No toll.’ I thought about that, afterwards. It’s not my scale. It’s the Charter’s. Nobody goes over it for nothing. So I paid hers.', { next: 'ga5' }),
  ga5: n('A mark a week. I put it in on Thirddays. She was in and out of that pan till she was nineteen. It’s seven hundred and eighty.', { options: [{ text: 'You told her they were biscuits.', next: 'ga6' }, { text: 'What’s it for?', next: 'ga6b' }] }),
  ga6: n('She asked me for one, when she was eight. I said they were stale. I’ve felt bad about that.', { next: 'ga6b' }),
  ga6b: n((g) => (went(g) === 'home' ? 'It’s hers. It’d hold this scale for twenty years. Or it’d do something else. I kept her here a winter that she didn’t want. I can’t ask her again.' : 'It’s hers. It’d hold this scale for twenty years. Or it’d do something else. I don’t know what she wants. I wrote and told her to go. I can’t very well write and tell her to come back.'), { next: 'ga7' }),
  ga7: n('You ask her. And there’s the child with the chalk, who’s here all day. And Hob Tannet’s been saying something behind his hand. Ask all of them. I’ll be here.', { options: [{ text: 'I’ll ask them.', effect: (g) => g.setStage(H, 'ask') }, { text: 'Later.' }] }),
  gaW: n('Rosie, and the child, and Hob Tannet. I’ve not said anything to any of them. I thought it’d come better from somebody who doesn’t count.'),
  gt1: n('Well? What does it come to?', {
    options: [
      { text: 'It’s Rosie’s scale. She wants it. She didn’t like to say.', next: 'gR', moral: { id: 'fmHeir:rosie', tr: { honesty: 1, loyalty: 1 }, npc: { rosie_rope: 20, osric: 15 }, note: 'Told an old man in Ansbury that his granddaughter wanted his job. Neither of them had liked to mention it.' } },
      { text: 'Buy Rosie and Jem the ropewalk. And teach Tansy Wade the scale.', next: 'gT', moral: { id: 'fmHeir:tansy', tr: { compassion: 1, generosity: 1 }, npc: { tansy: 25, ferris: 15, jem_rope: 15 }, note: 'Had the weighmaster of Ansbury take on a girl of ten, who’d been getting it right in chalk.' } },
      { text: 'Lend it to the carters. Let them hold it between them.', next: 'gC', moral: { id: 'fmHeir:carters', tr: { honesty: 1, generosity: 1 }, npc: { hob: 25, garth: 10, maren: -10 }, note: 'Had nineteen carters take on the Ansbury scale, with a tin of money that had been kept for a child.' } },
      { text: 'I’ve still to think about it.' },
    ],
  }),
  gR: n('She said that? In words?', { options: [{ text: 'She said that she doesn’t say it in case you hear.', next: 'gR2' }] }),
  gR2: n('I’m not deaf.', { next: 'gR3' }),
  gR3: narr('He straightens the weights. He does it from the wrong end, and has to start again.', { next: 'gR4' }),
  gR4: n('She’ll want the counter moved. She’s wanted it moved since she was twelve. It’s in the light.', { next: 'gR5' }),
  gR5: n('It can be moved.', { next: 'gEnd' }),
  gT: n('The child who chalks? She’d have to be shown everything. She’d have to be told to look at the beam. No. She’s been doing it, hasn’t she? She’s been doing it on my step.', { options: [{ text: 'Eleven out of twelve.', next: 'gT2' }] }),
  gT2: n('The other one was a man asleep under a sheet. I had that wrong, as well. I’d have to stay till she can see over it. That’s four years. I’ll be eighty-two.', { options: [{ text: 'You’ll be eighty-two anyway.', next: 'gT3' }] }),
  gT3: narr('He takes the chain off, and holds it out over the counter. Tansy Wade puts it on. It comes down to her knees. She looks at the load on the pan, and then at Osric, and she says it out loud.', { next: 'gT4' }),
  gT4: n('Nine stone two! Next load!', { as: 'tansy', next: 'gEnd' }),
  gC: n('Hob Tannet.', { options: [{ text: 'And eighteen others.', next: 'gC2' }] }),
  gC2: n('Nineteen carters on one scale. They’ll argue over every ounce. They’ll be at it till dark. There’s not one of them would let another get away with a turnip.', { next: 'gC3' }),
  gC3: n('I’d want a chair. I’d like to see that.', { next: 'gC4' }),
  gC4: narr('The chain goes on a nail over the counter, where all of them can see it. Whoever’s on the scale that day puts it on. By the end of the week, they’ve had to write down who’s had it.', { next: 'gEnd' }),
  gEnd: narr('The tin’s empty by the evening. He washes it out, and puts it back under the counter. The next Thirdday, you see him put a mark in it.', { next: 'gEnd2' }),
  gEnd2: n((g) => (babyName(g) ? `Well, she’s been over it. ${babyName(g)}. Nobody goes over it for nothing.` : 'Well, she’s been over it. Seven pounds four. Nobody goes over it for nothing.'), {
    effect: (g) => { g.setStage(H, 'done'); g.addMarks(160); g.addXp('melee', 1400); },
  }),
  gAfter: n((g) => (heir(g) === 'rosie' ? 'She’s moved the counter. It’s better. I haven’t told her. I said that it was all right, and she said, ‘I know what that means.’'
    : heir(g) === 'tansy' ? 'She’s quicker than I was. She’s had a box made, to stand on. She says it isn’t because she’s short. She says it’s so that she can lean on people.'
    : 'They’d an hour and a half over a sack of onions this morning. Nobody gave way. It was right to the half ounce. I’ve never enjoyed a day so much.'), { options: [{ text: 'Goodbye, Osric.' }] }),
  gWed: n((g) => (heir(g) ? 'They’re well. I’ve a page for it, at the back.' : g.flag('fmBorn') ? (babyName(g) ? `${babyName(g)} was ten pounds and an ounce, at Lady Day. She’ll not lie still for it. Her mother was just the same.` : 'Seven pounds four. She hasn’t got a name. I’ve left a space.')
    : how(g) === 'you' ? 'I’ve kept your sheet. It’s in with the others. There’s nothing wrong with it. I looked.' : 'I still have people come up, and ask me if I do weddings.'), { options: [{ text: 'Goodbye, Osric.' }] }),
};
const rosieHeir: Record<string, DNode> = {
  gr1: n('Seven hundred and eighty? In the biscuit tin? He told me those were stale!', { next: 'gr2' }),
  gr2: n('There’s a column down the side of the day book, with an R on the top. I did his sums for ten years, and I never could get it to come out. I thought that it was Repairs.', { options: [{ text: 'Do you want the scale, Rosie?', next: 'gr3' }] }),
  gr3: narr('She looks down the walk. Jem’s a long way off, going backwards.', { next: 'gr4' }),
  gr4: n('I’d like it so much that I don’t say so, in case he hears. I like it here. But nobody argues about rope.', { next: 'gr5' }),
  gr5: n('And Bett’s sixty-eight, and she wants to stop. She’d sell us the walk for seven hundred. Jem’s never said a thing. He went red, and talked to me about tar.', { next: 'gr6' }),
  gr6: n('So that’s one each way. Don’t you dare tell me that it balances.', { effect: ask('rosie') }),
  grAfter: n((g) => (heir(g) === 'rosie' ? 'I’m up there four days, and down here three. Jem says I come back louder. I’ve moved the counter. Grandfather said that it was all right, so he likes it.'
    : heir(g) === 'tansy' ? 'It’s ours! From the jack to the far post. Bett comes in every morning to tell us that we’re doing it wrong. I think she’s having a lovely time.'
    : 'They’ve paid us the first quarter. Forty marks, and they’d had it weighed. Jem’s bought some tar. I said, was that what you wanted? And he said no, but it’s very good tar.'), { options: [{ text: 'Goodbye, Rosie.' }] }),
  grWed: n((g) => (g.flag('fmBorn') ? (babyName(g) ? `Look at her. ${babyName(g)}’s found the end of a rope. Jem’s so proud that he’s had to go outside.` : 'We’ve still no name. We’re calling her ‘you’.')
    : how(g) === 'scale' ? 'We’re in the gate book, under the turnips. I went and looked. ‘Married, two.’ Jem wants it on the wall.'
    : how(g) === 'you' ? 'You did forty-one loads, and he couldn’t find a thing wrong with it. He looked all night. I’ve never seen him so put out.' : 'He stayed till dark! He danced, you know. It was one dance. He counted.'), { options: [{ text: 'Goodbye, Rosie.' }] }),
};
const tansy: Record<string, DNode> = {
  gs1: n('I do the loads. I do them in chalk, on the step, before he says it. I have a guess, and then he says, and then I know if I’m right.', { options: [{ text: 'How often are you right?', next: 'gs2' }] }),
  gs2: n('Eleven times today. Out of twelve. The other one was a man asleep in the back.', { next: 'gs3' }),
  gs3: n('He knows I’m there. He never used to say them out loud. He does, now. He says them that way.', { next: 'gs4' }),
  gs4: narr('She points to the step. There’s a good deal of chalk on it. It goes back a long way.', { options: [{ text: 'Would you like to do it yourself?', next: 'gs5' }] }),
  gs5: n('I’m only ten. You’ve got to see over it. I can see over it if I stand on the half-hundredweight. I’ve tried. Don’t tell him I tried.', { effect: ask('tansy') }),
  gsAfter: n((g) => (heir(g) === 'tansy' ? 'I’ve got a chain! I’ve got to take it off for tea. Da cried. He said it was the wind, and we were indoors.' : 'I still do them in chalk. I had twelve out of twelve. He came out from behind the counter, to look.')),
};
const hobHeir: Record<string, DNode> = {
  gh1: n('It’s only talk. It’s only me and Abel, and a few more. Nineteen.', { options: [{ text: 'What are you saying?', next: 'gh2' }] }),
  gh2: n('There’s nineteen of us go over that scale every week. We’ve paid for it ten times. And not one of us ever had a say in it, bar me, and I had to shout.', { next: 'gh3' }),
  gh3: n('So what if we held it, between us? Nobody could lean on it, because we’d all be watching each other. It’d be terrible! It’d be fair, though.', { next: 'gh4' }),
  gh4: n('We’d pay her back. Forty marks a quarter, and it’s done in five years. Bel worked it out. She says it’s as long as nobody’s ox dies. She looked at mine when she said it.', { effect: ask('hob') }),
  ghAfter: n((g) => (heir(g) === 'carters' ? 'It’s my day on, Secondday. I did Abel’s load, and he did mine, and neither of us has spoken to the other since. It’s working a treat.' : 'We’d have made a mess of it. I know we would. I’d have liked to see it, though. Three sacks for three, and me in the chain.')),
};

const quests: Record<string, QuestDef> = {
  [W]: {
    id: W, name: 'Next Load', region: 'crownroad', depth: 'quest',
    notes: (g, s) => {
      if (s === 'osric') return 'Jem Mallow’s marrying Rosie Penhallow on Sixthday. His father asked her grandfather to come. Osric, who keeps the Ansbury scale, said, “Next load.” He said it twice. Garth doesn’t know what it means.';
      if (s === 'rosie') return 'Osric’s shut the scale once, for a morning, fifteen years ago, to bury his daughter and her husband. He came back with Rosie, and had nowhere to put her down, so he weighed her. He won’t shut it again. Rosie should know what he said.';
      if (s === 'hob') return 'If Hob Tannet minds the scale, Osric can go to Cotter’s End. It was Hob who found out, last summer, that it was reading heavy. Nobody’s less likely to let it happen again.';
      if (s === 'mind') return 'I’ve said that I’ll mind the Ansbury scale on Sixthday, so that Osric can go to the wedding. Read it twice. Don’t let them lean on it.';
      if (s === 'day') return how(g) === 'hob' ? 'It’s Sixthday, and they’re on the green at Cotter’s End. Corporal Strake’s got the book.' : how(g) === 'you' ? 'They’ve all come up the hill to the scale, with lanterns. Rosie says that it isn’t finished.' : 'It’s Sixthday. They’re getting married at the scale on the Ansbury market, in between loads. Corporal Strake’s got the book.';
      return `Jem Mallow and Rosie Penhallow are married. They sat them ${how(g) === 'hob' ? 'on the two ends of a board' : 'in the two pans of the Ansbury scale'}, and Osric made it level with his own chain. ${how(g) === 'scale' ? 'He shut the scale from noon.' : 'He wasn’t back by noon.'}`;
    },
    objectives: (g, s) => (s === 'osric' ? [{ text: 'Ask Osric Penhallow if he’s going to the wedding', marker: 'osric' }]
      : s === 'rosie' ? [{ text: 'Tell Rosie what her grandfather said', marker: rosieId(g) }]
      : s === 'hob' ? [{ text: 'Ask Hob Tannet to mind the scale', marker: 'hob' }]
      : s === 'mind' ? [{ text: 'Take the scale from Osric for the day', marker: 'osric' }]
      : s === 'day' ? [{ text: how(g) === 'hob' ? 'Go to the wedding at Cotter’s End' : 'Go to the wedding at the Ansbury scale', marker: 'fm_strake_' + place(g) }] : []),
    marks: (g, s): Marks => (!s ? (at(g, 'crElope') === 'done' && at(g, 'honestWeight') === 'done' ? { garth: '!' } : {}) : s === 'osric' || s === 'mind' ? { osric: '?' } : s === 'rosie' ? { [rosieId(g)]: '?' } : s === 'hob' ? { hob: '?' } : s === 'day' ? { ['fm_strake_' + place(g)]: '?' } : {}),
    walk: { cast: ['garth', 'osric', 'rosie_rope', 'hob', 'fm_strake_s', 'fm_strake_e'], from: { quests: { crElope: 'done', honestWeight: 'done' }, flags: { rosieChoice: 'letter', hwChoice: 'refund', fmHere: 1 } } },
  },
  [H]: {
    id: H, name: 'After Me', region: 'crownroad', depth: 'quest',
    notes: (g, s) => {
      if (s === 'ask') return 'Osric’s put a mark a week in a biscuit tin since Rosie was four, for the toll she never paid. It’s seven hundred and eighty. It’d keep the Ansbury scale out of Harrowgate’s hands. It’d do other things, too. He wants to know what people want, and he can’t ask them.';
      if (s === 'tell') return 'Rosie wants the scale, and hasn’t said so. Jem wants the ropewalk, and hasn’t said so. Tansy Wade can read a load by eye, and the carters want to hold the scale between them. Osric’s waiting to hear what it comes to.';
      return heir(g) === 'rosie' ? 'Rosie’s weighmaster of Ansbury. She’s moved the counter.' : heir(g) === 'tansy' ? 'Rosie and Jem have the ropewalk. Tansy Wade has a chain down to her knees, and a box to stand on, and Osric’s staying till she can see over the scale.' : 'Nineteen carters hold the Ansbury scale between them, and they argue over every ounce. Osric’s got a chair.';
    },
    objectives: (g, s) => (s === 'ask' ? [{ text: 'Ask Rosie Mallow what she wants', marker: 'rosie_rope', done: asked(g, 'rosie') }, { text: 'Ask Tansy Wade about her chalk', marker: 'tansy', done: asked(g, 'tansy') }, { text: 'Ask Hob Tannet what he’s been saying', marker: 'hob', done: asked(g, 'hob') }]
      : s === 'tell' ? [{ text: 'Tell Osric what it comes to', marker: 'osric' }] : []),
    marks: (g, s): Marks => (!s ? (g.flag('fmHeirOpen') ? { osric: '!' } : {}) : s === 'ask' ? { ...(asked(g, 'rosie') ? {} : { rosie_rope: '?' }), ...(asked(g, 'tansy') ? {} : { tansy: '?' }), ...(asked(g, 'hob') ? {} : { hob: '?' }) } as Marks : s === 'tell' ? { osric: '?' } : {}),
    walk: { cast: ['osric', 'rosie_rope', 'tansy', 'hob'], from: { quests: { crElope: 'done', honestWeight: 'done', fmWed: 'done' }, flags: { rosieChoice: 'letter', hwChoice: 'refund', fmHow: 'hob', fmBorn: 1, fmBaby: 'Barley', fmHeirOpen: 1 } } },
  },
};
for (const [k, e] of [['gR5', 'rosie'], ['gT3', 'tansy'], ['gC3', 'carters']] as const) osricHeir[k].effect = (g) => g.setFlag('fmHeirEnd', e);

// ---------------------------------------------------------------- The people who're there for it
type Look = NpcDef['look'];
const rosieLook: Look = { skin: '#f0cfb0', hair: '#6a4a2a', hairStyle: 1, eyes: '#5a6a7a', tunic: '#f0e8d4', trim: '#c8a04a', trousers: '#e4dac2', boots: '#6a4a30', lashes: true, build: 0.92, age: 0.17 } as Look;
const jemLook: Look = { skin: '#c89070', hair: '#2a2018', hairStyle: 0, eyes: '#3a2a1a', tunic: '#3a5a7a', trim: '#f0e8d4', trousers: '#4a4034', boots: '#2a1e14', build: 1.05, age: 0.17 } as Look;
const garthLook: Look = { skin: '#c88a62', hair: '#4a3a2a', hairStyle: 0, beard: true, eyes: '#4a3a2a', tunic: '#7a3a2e', trim: '#d8b060', trousers: '#3a3430', boots: '#2a1e14', build: 1.1, age: 0.55 } as Look;
const osricLook: Look = { skin: '#f0cfb0', hair: '#c8c4bc', hairStyle: 0, eyes: '#5a6a7a', tunic: '#2e3a5a', trim: '#e0c060', trousers: '#2a2a34', boots: '#1e1a18', cape: '#4a2a3a', build: 0.92, height: 1.02, age: 0.7 } as Look;
const beeLook: Look = { skin: '#d8a078', hair: '#4a3020', hairStyle: 2, eyes: '#4a3a2a', tunic: '#e0b84a', trim: '#f4ead0', trousers: '#6a5a44', boots: '#4a3a2a', lashes: true, build: 0.85, height: 0.66, age: 0 } as Look;
const cousin = (skin: string, hair: string, hs: number, tunic: string, age: number, o: Partial<Look> = {}): Look => ({ skin, hair, hairStyle: hs, eyes: '#4a3a2a', tunic, trim: '#e8d8b0', trousers: '#4a4038', boots: '#2e2218', build: 1.04, age, ...o } as Look);

const FIDDLE = (c: { x: number; z: number; y: number }, w: string): Partial<NpcDef> => ({ schedule: [{ from: 0, to: 24, at: [c.x - 4.9, c.z + 1.9], face: [c.x, c.z], anim: 'perform', held: 'inst_fiddle', play: { tunes: w === 's' ? ['ladyday', 'haulholmsey'] : ['haulholmsey', 'ladyday'], part: 'lead' } } as NpcDef['schedule'][number]] });
const people = (): NpcDef[] => (['s', 'e'] as const).flatMap((w) => {
  const c = WEDDING[w], seat = w === 's' ? 1.32 : 1.55, up = w === 's' ? 0.25 : 0.58;
  const stand = (id: string, name: string, title: string, look: Look, dx: number, dz: number, barks: string[], o: Partial<NpcDef> = {}): NpcDef => ({
    id: `fm_${id}_${w}`, name, title, look, schedule: [{ from: 0, to: 24, at: [c.x + dx, c.z - dz], face: [c.x, c.z + 0.1], anim: 'idle' }], when: on(w), barks, ...o,
  } as NpcDef);
  const sit = (id: string, name: string, look: Look, dx: number, barks: string[]): NpcDef => ({ ...stand(id, name, 'Getting married', look, dx, 0.16, barks), schedule: [{ from: 0, to: 24, at: [c.x + dx, c.z + 0.16], y: c.y + up, face: [c.x + dx, c.z + 4], anim: 'sit' }] } as NpcDef);
  return [
    stand('strake', 'Hulda Strake', 'Corporal, with the book', osricLook, 0, -2.5, ['Names and load.'], { like: 'strake' }),
    sit('rosie', 'Rosie Penhallow', rosieLook, seat, ['Is it level? Don’t tell me.', 'I’ve been heavier than this. I was fourteen.']),
    sit('jem', 'Jem Mallow', jemLook, -seat, ['Don’t make me laugh. It swings.', 'I’ve got a collar on.']),
    stand('garth', 'Garth Mallow', 'Father of the groom', garthLook, 3.1, -1.7, ['It’s a good wheel, is that.', 'I said I’d not cry, and I’ve not. Yet.']),
    stand('osric', 'Osric Penhallow', 'Weighmaster of Ansbury', osricLook, 3.0, 1.5, ['It isn’t level.'], { like: 'osric' }),
    stand('bee', 'Bee Mallow', 'In charge of the barley', beeLook, -2.9, -1.5, ['It’s four pounds! I’ve got to throw all of it!', 'I’m seven.']),
    stand('cousin1', 'A cousin', 'One of forty', cousin('#c89470', '#6a4a2a', 0, '#5a7048', 0.4, { beard: true }), -3.4, 1.4, ['I’m a cousin.', 'Which one’s the groom?']),
    stand('cousin2', 'Another cousin', 'One of forty', cousin('#d8a880', '#8a5a34', 1, '#8a5a6a', 0.35, { lashes: true }), -4.4, 0.4, ['So am I.', 'She’s got a lovely sense of balance.']),
    stand('cousin3', 'A cousin by marriage', 'One of forty', cousin('#b07a54', '#a8a098', 2, '#6a5a8a', 0.75, { hat: 'kerchief', hatColor: '#e8dcc0' } as Partial<Look>), 4.4, 0.1, ['I came for the pies.', 'Sit up straight, girl! You’re tipping it!']),
    stand('cousin4', 'A tall cousin', 'One of forty', cousin('#d09a74', '#c8924a', 3, '#3e6a72', 0.2, { height: 1.08, build: 0.94 } as Partial<Look>), -2.6, 2.6, ['They put me at the back.', 'I can see everything. It’s very moving.']),
    stand('cousin5', 'A small cousin', 'One of forty', cousin('#e0b48c', '#8a4a2a', 4, '#c86a5a', 0, { height: 0.6, build: 0.82, lashes: true } as Partial<Look>), 1.5, 2.3, ['I can’t see anything!', 'Has she gone up?']),
    stand('fiddle', 'Uncle Tam', 'The fiddle', cousin('#b8825c', '#8a8078', 0, '#4a5a3a', 0.65, { facial: 2, hat: 'cap', hatColor: '#5a4a34' } as Partial<Look>), -4.9, -1.9, ['I know four. This is the quick one.'], FIDDLE(c, w)),
  ];
});
/** What they say if you talk to them: they've each got one thing to say, and it's their day. */
const tree = (text: DNode['text'], after?: DNode['text']): DialogueTree => ({ start: () => 'main', nodes: { main: { text: (g: GameApi) => { const t = wed(g) && after ? after : text; return typeof t === 'function' ? t(g) : t; } } } } as DialogueTree);
const TREES: Record<string, DialogueTree> = {
  rosie: tree('Talk to the Corporal. I’ve got to sit still. He’s looking at the beam.', 'I’m Rosie Mallow. I’ve written it down twice, to see what it looks like. It adds up.'),
  jem: tree('I can’t get down. If I get down, she goes through the floor.', 'I go down, and she goes up. So I’ve had my last word. I think it was ‘tar’.'),
  garth: tree('He came. Look at him, he’s stood there. I didn’t have to put my boots on again.', 'I’d a speech. It’s about wheels. Nobody’s asked for it. I’ll do it when they’ve had a drink.'),
  osric: tree('I’ve a full day. I said so.', 'I had a daughter who’d have liked this. I thought I’d say so to somebody. Thank you. That’s all.'),
  bee: tree('I’ve got to wait till they go up and down. Is it now?', 'I threw the bag! It hit a cousin!'),
  cousin1: tree('We’ve come up from Long Acre. All of us. We’re related to the wheel.'), cousin2: tree('He’s my cousin. He’s my cousin as well. I don’t know who that is.'), cousin4: tree('I’m told it’s level. It looked level to me from the start, but then everything does, from up here.'), cousin5: tree('I’m four. I had a pie, and I had another pie.'), fiddle: tree('They’ve asked for a slow one. I don’t know a slow one. I’ll play the quick one, and think about something sad.'),
  cousin3: tree('I’ve been to nineteen of these. It’s the first I’ve seen anybody get a receipt.'),
};
export const NEXT_LOAD: RegionContent = {
  id: 'nextLoad', quests, npcs: people(),
  dialogue: {
    ...Object.fromEntries(Object.entries(TREES).flatMap(([k, t]) => [[`fm_${k}_s`, t], [`fm_${k}_e`, t]])),
    ...Object.fromEntries(['s', 'e'].map((w) => [`fm_strake_${w}`, { start: (g: GameApi) => (wed(g) ? 'dP' : 'd1'), nodes: strake } as DialogueTree])),
  },
  items: [
    { id: 'furn_wedwheel', name: 'Garth’s other wheel', kind: 'collectible', rarity: 'uncommon', stack: true, value: 30, icon: { shape: 'shield', a: '#a8844a', b: '#c8443a' }, desc: 'A cartwheel, true all the way round, with ribbons on it. He made two, in case.', stats: 'Furniture: set it down in a house of your own', furn: { model: 'sv_wedwheel' } } as unknown as ItemDef,
  ],
  hooks: (D: Record<string, DialogueTree>) => {
    const s = (g: GameApi) => at(g, W), h = (g: GameApi) => at(g, H);
    hook(D, 'garth', (g) => (!s(g) ? (at(g, 'crElope') === 'done' && at(g, 'honestWeight') === 'done' ? 'fw1' : undefined) : s(g) !== 'done' ? 'fwW' : undefined), garth);
    hook(D, 'osric', (g) => (s(g) === 'osric' ? 'fo1' : s(g) === 'mind' ? 'fm1' : s(g) === 'rosie' || s(g) === 'hob' || s(g) === 'day' ? 'foW' : h(g) === 'ask' ? 'gaW' : h(g) === 'tell' ? 'gt1' : !h(g) && g.flag('fmHeirOpen') ? 'ga1' : undefined), { ...osric, ...osricHeir });
    hook(D, 'hob', (g) => (s(g) === 'hob' ? 'fh1' : h(g) === 'ask' && !asked(g, 'hob') ? 'gh1' : undefined), { ...hob, ...hobHeir });
    hook(D, 'tansy', (g) => (h(g) === 'ask' && !asked(g, 'tansy') ? 'gs1' : h(g) === 'done' ? 'gsAfter' : undefined), tansy);
    const r = (g: GameApi) => (s(g) === 'rosie' ? 'fr1' : s(g) && s(g) !== 'done' ? 'frW' : undefined);
    hook(D, 'rosieHome', r, rosie);
    hook(D, 'rosie_rope', (g) => r(g) ?? (wed(g) && g.flag('fmBorn') && !babyName(g) ? 'fb1' : h(g) === 'ask' && !asked(g, 'rosie') ? 'gr1' : h(g) === 'done' ? 'grAfter' : wed(g) ? 'grWed' : undefined), { ...rosie, ...baby, ...rosieHeir });
    addOption(D, 'osric', 'main', { text: 'How’s the family?', cond: (g) => wed(g) && h(g) !== 'done', next: 'gWed' });
    for (const k of ['after_refund', 'after_quiet']) { D.osric.nodes[k].options ??= [{ text: 'Goodbye, Osric.' }]; addOption(D, 'osric', k, { text: 'How’s the family?', cond: (g) => wed(g) && h(g) !== 'done', next: 'gWed' }); addOption(D, 'osric', k, { text: 'Who’s on the scale?', cond: (g) => h(g) === 'done', next: 'gAfter' }); }
    D.hob.nodes.after.options ??= [{ text: 'Goodbye, Hob.' }]; addOption(D, 'hob', 'after', { text: 'How’s the scale?', cond: (g) => h(g) === 'done', next: 'ghAfter' });
  },
};
