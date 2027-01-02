import type { DialogueTree, DNode, DOption, GameApi } from '../../game/api';
import type { ItemDef } from '../items';
import type { NpcDef } from '../npcs';
import type { QuestDef } from '../quests';
import { BENCH, CREW, EXPEDITIONS, EXPEDITION_BY, OFFICE, nextStop, runOf, went, type CrewId } from '../expeditions';
import { at, type Marks } from './kit';
import type { RegionContent } from './types';

// Oake & Tripp, Expeditions (the brief's System 18; the going is game/Expeditions.ts, and who and what is data/expeditions.ts).
//
// exOake, WENT ON. They've a door. They were going to have an office, and the door came first. A year ago Mr Oake locked it, and went out to see where the milestones
//   count from, with the key in his coat. There's no wall. Mrs Tripp won't go round. It's her own door, and she isn't a burglar. So she's run the firm for a year from
//   a crate in front of it, and everywhere that you go for her, he's been, and there's a note: ‘Went on. O.’ He found the key in his pocket at the first place. He's
//   been meaning to turn round ever since, and every time he does, he thinks of her face, and goes a bit further.
//     out (five expeditions; `exp:<id>` is what you did with each, and `exTell` the one that she hasn't heard about) -> home -> done.
//     `exp:oake` = 'home': he comes back with you, and gives it to her himself | 'key': you take it, and he goes on.

const Q = 'exOake';
const n = (text: DNode['text'], o: Partial<DNode> = {}): DNode => ({ text, ...o });
const narr = (text: DNode['text'], o: Partial<DNode> = {}): DNode => ({ text, speaker: 'narrator', ...o });
const tell = (g: GameApi) => String(g.flag('exTell') ?? '');
const open = (g: GameApi) => at(g, Q) === 'done';
const home = (g: GameApi) => open(g) && went(g, 'oake') === 'home';
const first = (g: GameApi) => EXPEDITIONS.find((e) => !went(g, e.id));
const plan = (g: GameApi) => g.setFlag('exOpen', 1);
const bye: DOption = { text: 'Goodbye, Mrs Tripp.' };
const go: DOption = { text: 'I’d like to go somewhere.', effect: plan, cond: (g) => !runOf(g) };

// ---------------------------------------------------------------- Mrs Tripp
const tripp: Record<string, DNode> = {
  a1: n('Don’t try the handle. It’s locked.', { next: 'a2' }),
  a2: narr('There’s a door standing up in the grass, in its frame. It’s a good one, painted green, with a brass letterbox. There’s no wall. There’s no roof. Behind it there’s a desk, and a carpet, and a lamp, and a year of leaves.', { options: [{ text: 'Mrs Tripp, there’s no wall.', next: 'a3' }, { text: 'Who’s got the key?', next: 'a4' }] }),
  a3: n('I know there’s no wall. The wall’s on order. I’m not going round my own front door like a burglar.', { options: [{ text: 'Who’s got the key?', next: 'a4' }] }),
  a4: n('Mr Oake. He’s Oake, and I’m Tripp. He locked up on a Thirdday, and he said that he’d not be long. He’d had a thought about milestones.', { options: [{ text: 'When was this?', next: 'a5' }] }),
  a5: n('It was a year ago. I’m not worried. He writes it on things: ‘Went on.’ People bring me them. I’ve got a drawer for them. It’s in the desk.', { next: 'a6' }),
  a6: narr('You both look at the desk.', { next: 'a7' }),
  a7: n('So. It’s expeditions. You choose somewhere, and you choose three of that lot on the logs, and I tell you what it costs. Then you come back, as a rule.', { next: 'a8', effect: (g) => { if (!at(g, Q)) g.setStage(Q, 'out'); } }),
  a8: n('And if you should see him, you might mention the door.', { options: [go, bye] }),

  main: n((g) => {
    const r = runOf(g);
    if (r) return r.at === 'meet' ? `They’ve gone on ahead. They’ll be stood in ${EXPEDITION_BY[r.id].where}, with the bags, looking at the time.` : 'You’re on an expedition. I can’t talk to you. You’re out.';
    if (home(g)) return 'He’s in. He’s got his feet on the desk. I’ve told him about it, and he’s taken them off, and now they’re back. I’ve never been so annoyed. Where would you like to go?';
    if (open(g)) return 'Do come in. Mind the step. There isn’t one, but it’s on order. Where would you like to go?';
    return 'Good morning. I’d ask you in.';
  }, { options: [go, { text: 'Where’s Mr Oake now?', next: 'w1', cond: (g) => open(g) && !home(g) }, { text: 'Why don’t you go round it?', next: 'r1', cond: (g) => !open(g) }, { text: 'How are the walls coming?', next: 'w3', cond: open }, bye] }),
  r1: n('Because then he’d have been right to lock it.', { next: 'r2' }),
  r2: narr('She straightens the ledger on the crate. It was already straight.', { options: [go, bye] }),
  w1: n('I had a card this morning. It’s a picture of a cliff. It says, ‘Went on,’ and then underneath it says, ‘Hope you’re sat down.’', { next: 'w2' }),
  w2: n('I am. I’m sat at my desk. I’ve put it on the wall. I’ve put it where the wall’ll be.', { options: [go, bye] }),
  w3: n('We’ve had a window. Nobody can see what’s wrong with it. I look out of it, and there’s the outside, and I think, that’s all anybody wants.', { options: [go, bye] }),

  // What she says to each of them
  tNought: n((g) => (went(g, 'nought') === 'yard' ? 'You moved it? By how much?' : went(g, 'nought') === 'sit' ? 'And what did you do, when you got there?' : 'And was it there?'), { next: 'tN2' }),
  tN2: narr((g) => (went(g, 'nought') === 'yard' ? 'You tell her. It was a yard. She looks at the Turnpike for some time. There are sixty-one milestones on it.' : went(g, 'nought') === 'sit' ? 'You tell her that you sat down behind it, where there isn’t any road, and had your dinner. She writes down what you had.' : 'You give her the rubbing. It’s a nought. She holds it up to the light, in case there’s anything behind it.'), { next: 'tN3' }),
  tN3: n((g) => (went(g, 'nought') === 'yard' ? 'They’re all wrong, then. Every one of them, to everywhere. Oh, he’d have loved that.' : 'So it does start somewhere. He’ll have been pleased. He never could abide a thing that was just there.'), { next: 'tN4' }),
  tN4: narr('You give her the note. ‘Found it. It’s only a stone. Sat on it. Put my hand in my pocket. Oh dear. Went on. O.’', { next: 'tN5' }),
  tN5: n('‘Oh dear’? He’s never said ‘oh dear’ in his life. What was in his pocket?', { effect: (g) => g.setFlag('exTell', 0), options: [go, bye] }),

  tBell: n('Well? What does it sound like?', { next: 'tB2' }),
  tB2: narr((g) => (went(g, 'bell') === 'hit' ? 'You tell her that you hit it with a spade, and it went ‘clunk’.' : went(g, 'bell') === 'hang' ? 'You tell her that you made it a clapper. You tell her that it’s an E.' : 'You tell her that you all stood there until it was dark, and nobody spoke, and then you all went and had your tea. You can’t tell her what it sounds like.'), { next: 'tB3' }),
  tB3: n((g) => (went(g, 'bell') === 'hit' ? 'Clunk. Two hundred years they’ve been coming down off that hill with tears in their eyes. I’ll not tell a soul.' : went(g, 'bell') === 'hang' ? 'An E. So now it’s a bell. Was it better, before? No, don’t tell me. I’ve got enough to lie awake with.' : 'No. They never can. It’s beautiful, though?'), { next: 'tB4' }),
  tB4: narr('You give her the note. ‘Stood here all day. Thought I heard somebody knocking. Went on. O.’', { next: 'tB5' }),
  tB5: n('I did knock. The first week. I knocked every morning, in case he’d come back in the night and was shy about it.', { effect: (g) => g.setFlag('exTell', 0), options: [go, bye] }),

  tTable: n('Was it still there? Was it laid?', { next: 'tT2' }),
  tT2: narr((g) => (went(g, 'table') === 'sat' ? 'You tell her that it’s been served. It was cold ham, and there were only the four of you, but you’d all had a wash.' : went(g, 'table') === 'wash' ? 'You tell her that you cleared it, and washed up, and stacked it. It took all afternoon. You found eleven spoons.' : 'You show her the egg. It’s two hundred years old. Neither of you wants to be the one holding it.'), { next: 'tT3' }),
  tT3: n((g) => (went(g, 'table') === 'sat' ? 'Good. You can’t leave a table like that. Somebody’d gone to some trouble.' : went(g, 'table') === 'wash' ? 'You did the washing-up, for a king, two hundred years late. I think that’s the best-mannered thing I ever heard.' : 'Put it down. No, not there. Not there, either. Keep it. It’s yours.'), { next: 'tT4' }),
  tT4: narr('You give her the note. It was under a plate, and the plate’s been used. ‘Had the egg. Turned back as far as the trees. Couldn’t. Went on. O.’', { next: 'tT5' }),
  tT5: n('Couldn’t what? He could always get through a few trees.', { effect: (g) => g.setFlag('exTell', 0), options: [go, bye] }),

  tPost: n((g) => (went(g, 'post') === 'left' ? 'And had it anything in it?' : 'Is that for me? It’s got my name on. That’s his writing. He always does the T like a gallows.'), { next: 'tP2' }),
  tP2: narr((g) => (went(g, 'post') === 'left' ? 'You tell her there was one letter, and you could see through the slot whose writing it was. You left it for the postman. While you’re telling her, a rider from the Charter Post gets down off his horse behind you. He’s got one letter.' : went(g, 'post') === 'read' ? 'She looks at the envelope, and she looks at you. It’s been opened, and it’s been stuck down again with jam. She doesn’t say anything about it. She opens it.' : 'She turns it over, twice, and then she opens it with her thumb. It takes her a good while to read, for how short it is.'), { next: 'tP3' }),
  tP3: narr('‘Dear Tripp. I’ve got the key. It was in my coat. I found it at the first place, and I thought, she’ll be stood outside. I kept meaning to turn round. But then I’d think of your face. I’m in the Burnt Reach by now, I should think. It’s as far as there is. I’m sorry about the door. Oake.’', { next: 'tP4' }),
  tP4: n('What’s the matter with my face?', { next: 'tP5' }),
  tP5: narr('She reads it again. She folds it up, and she looks for a drawer to put it in, and there isn’t one on this side.', { next: 'tP6' }),
  tP6: n('You’ll have to go and get him. Tell him that I’m not cross. Tell him that I am, but I’ll have finished by the time he’s here.', { effect: (g) => g.setFlag('exTell', 0), options: [go, bye] }),

  // The end of it: he's brought it himself
  h1: n('You’ve been a year.', { next: 'h2' }),
  h2: narr('He’s standing next to you, with his hat in his hands. He’s been practising something since the Burnt Reach. He did it for you twice, and it was good. He’s forgotten all of it.', { next: 'h3' }),
  h3: n('It was in my coat, Tripp.', { as: 'ex_oake_h', next: 'h4' }),
  h4: n('I know it was in your coat. I’ve known for a while. I’ve been thinking what to say about it, and I’ve got it down to eleven pages.', { next: 'h5' }),
  h5: narr('She holds out her hand, and he puts the key in it. Neither of them lets go for a second.', { next: 'h6' }),
  h6: n('Well, come on. You’re letting the cold in.', { next: 'h7' }),
  h7: narr('It turns. The door opens. It sticks a bit at the bottom. She gives it a push with her foot, as if she’d done it every morning for a year. She wipes her shoes. She goes in.', { next: 'h8' }),
  h8: narr('There are two chairs. He waits until she’s sat down. Then he shuts the door behind him, quite quietly, and they both look at it.', { next: 'z9' }),
  // or you have
  k1: n('Is that it? It’s smaller than I remember.', { next: 'k2' }),
  k2: narr('You put the key in her hand. She looks at it for a while, and then past you, up the road. There isn’t anybody on it.', { next: 'k3' }),
  k3: n('He’s not coming, then.', { options: [{ text: 'He says there’s always a bit more, and he’d like to see it.', next: 'k4' }] }),
  k4: n('There is. He used to sit in there, and look at that map, and I’d say to myself, he isn’t here now. Did he look well?', { options: [{ text: 'He looked well. He’s sorry about the door.', next: 'k5' }] }),
  k5: n('He can be sorry from there. It’ll keep him warm.', { next: 'k6' }),
  k6: narr('It turns. The door opens. It sticks a bit at the bottom. She gives it a push with her foot, as if she’d done it every morning for a year. She wipes her shoes. She goes in.', { next: 'k7' }),
  k7: narr('There are two chairs. She sits in hers. She blows the leaves off the blotter, and opens the top drawer, and puts the key in with all his notes.', { next: 'z9' }),
  z9: n('Now, then. Where were we? No, you’ll have to knock.', { effect: (g) => { g.setStage(Q, 'done'); g.setFlag('exEnd', 1); g.give('furn_ex_key'); g.addMarks(300); g.addXp('melee', 4000); } }),
};

// ---------------------------------------------------------------- Mr Oake
const oake: Record<string, DNode> = {
  m1: narr('There’s a tent, and a kettle, and a man in a folding chair with his boots off. He’s looking at the edge of the world. He’s got a biscuit. He isn’t lost at all.', { next: 'm2' }),
  m2: n('Hello! Have you come far? You must have. There isn’t anywhere near.', { options: [{ text: 'Mr Oake? Mrs Tripp sent me.', next: 'm3' }] }),
  m3: narr('He puts the biscuit down. He puts his hand in his coat, and then he takes it out again, slowly. There’s a key in it.', { next: 'm4' }),
  m4: n('Has she been stood outside this whole time?', { options: [{ text: 'She’s got a crate.', next: 'm5' }, { text: 'There isn’t a wall, Mr Oake.', next: 'm6' }] }),
  m5: n('A crate! Oh, that’s worse. Is it a good one? No, don’t tell me.', { next: 'm7' }),
  m6: n('I know there’s no wall. But you’ve met her. Did she go round?', { options: [{ text: 'No.', next: 'm7' }] }),
  m7: n('I only meant to go as far as the stone. And there it was in my pocket, and I thought, I’ll turn round in a minute. And there was a bit more road.', { next: 'm8' }),
  m8: n('I’ve turned round forty times. I’ve got quite good at it. I go a hundred yards, and then I think about what I’ll say.', { options: [{ text: 'What will you say?', next: 'm9' }] }),
  m9: n('‘It was in my coat.’ That’s as far as I’ve got. It’s been a year.', { next: 'm10' }),
  m10: narr('He looks at the key. He looks at where the land stops, and there’s a bit of smoke, and behind it, just about, there’s some more.', { options: [
    { text: 'Come home, and say that.', next: 'mH', moral: { id: 'exOake:home', a: 1, tr: { honesty: 2, compassion: 1 }, npc: { ex_tripp: 10, ex_oake: 5 }, note: 'Brought Mr Oake home, to say to her face that the key had been in his coat.' } },
    { text: 'Give me the key. You’ve not finished.', next: 'mK', moral: { id: 'exOake:key', a: 1, tr: { generosity: 2, compassion: 1 }, npc: { ex_tripp: 5, ex_oake: 10 }, note: 'Took Mrs Tripp her key, so that Mr Oake could go and see the rest of it.' } } ] }),
  mH: n('Just that? Just ‘it was in my coat’? And then what happens?', { options: [{ text: 'I don’t know. I’d like to see it, though.', next: 'mH2' }] }),
  mH2: n('So would I. I’ll get my boots. Would you mind walking in front? I’m inclined to turn round.', { effect: (g) => g.setFlag('exPick', 'home') }),
  mK: narr('He puts it in your hand, and shuts your fingers on it. Then he breathes out. It sounds as if he hasn’t since last Thirdday twelvemonth.', { next: 'mK2' }),
  mK2: n('Tell her that there’s always a bit more, and I’d like to see it. Tell her I’m sorry about the door. Did she keep my notes? I thought that she might like to know where I was.', { next: 'mK3' }),
  mK3: n('She’ll be in by Sixthday, then. At her desk. Oh, that’s lovely. I’ve not enjoyed a view properly for a year.', { effect: (g) => g.setFlag('exPick', 'key') }),
  mAfter: n('I’ve been looking at that bit over there. It’s probably nothing. Do you want a biscuit?'),
  h1: n((g) => (at(g, Q) === 'done' ? 'She’s moved my chair. It’s four inches. She says that it’s always been there. It’s very nice to be told off by somebody that you know.' : 'I’ll just stand here. I’ll go in a minute. You go first.')),
};

// ---------------------------------------------------------------- What's there
const pick = (v: string) => (g: GameApi): void => g.setFlag('exPick', v);
const finds: Record<string, DialogueTree> = {
  nought: { start: (g) => (went(g, 'nought') ? 'z' : 'a'), nodes: {
    a: narr('It’s a milestone. It’s about as high as your knee, and it’s got moss on it. It’s the same as every other milestone on the Turnpike, except for what it says. It says 0.', { next: 'b' }),
    b: narr('In front of it, there’s the beginning of a road. It’s only grass now, but you can see where it meant to go. Behind it, there isn’t one. There’s a note, held down with a pebble.', { options: [
      { text: 'Take a rubbing of it, for Mrs Tripp.', next: 'c1' }, { text: 'Move it. About a yard.', next: 'c2', moral: { id: 'exNought:yard', tr: { deception: 1 }, note: 'Moved the Nought Stone by a yard, so that every milestone on the Turnpike is wrong.' } }, { text: 'Sit down behind it, and have your dinner.', next: 'c3' } ] }),
    c1: narr('You hold the paper, and somebody does the charcoal. It comes out very well. It’s a nought. Everybody says how like it is.', { effect: pick('rub') }),
    c2: narr('It takes all four of you. It’s deeper than it looks. Then you stand back. Nothing’s different, and every milestone from here to the sea is a lie. Nobody will ever know. You all shake hands.', { effect: pick('yard') }),
    c3: narr('You all sit in a row with your backs against it, where nothing’s any distance from anywhere. It’s very restful. It’s the first time in two days that nobody’s said how far it is.', { effect: pick('sit') }),
    z: narr((g) => (went(g, 'nought') === 'yard' ? 'It’s still there. It’s still a yard out. Somebody’s put a daisy on it.' : 'It’s still there. It’s still nought.'), { effect: pick('again') }),
  } },
  bell: { start: (g) => (went(g, 'bell') ? 'z' : 'a'), nodes: {
    a: narr('There’s a bell on the hill, in a frame, with the whole of the Scarth behind it. It’s as big as a cow. You go and look up inside it. There’s no clapper. There’s no hook for one. There’s not a mark in there.', { next: 'b' }),
    b: narr('The wind drops. Nobody says anything. After a bit you notice that none of you has said anything for some time, and that you’ve all taken your hats off.', { options: [
      { text: 'Hit it with something.', next: 'c1' }, { text: 'Make it a clapper.', next: 'c2' }, { text: 'Keep listening.', next: 'c3' } ] }),
    c1: narr('It goes ‘clunk’. Something flies up out of the heather, a long way off. You all look at each other, and then you all look at the spade.', { effect: pick('hit') }),
    c2: narr('It’s a fence post and a bit of chain. You give the rope to whoever’s youngest. It’s an E. It goes right out over the hill, and it comes back, and there’s a dog barking somewhere that’s never heard it before.', { effect: pick('hang') }),
    c3: narr('You keep listening. The sun goes down. When you next look round, somebody’s crying, and somebody’s smiling, and it’s cold, and you couldn’t say what it was. But it was beautiful. You’d swear to it.', { effect: pick('hear') }),
    z: narr((g) => (went(g, 'bell') === 'hang' ? 'You give it one pull, for luck. It’s still an E.' : 'You take your hats off. You stand there for a while. Then you put them on again.'), { effect: pick('again') }),
  } },
  table: { start: (g) => (went(g, 'table') ? 'z' : 'a'), nodes: {
    a: narr('There’s a long table under the trees, with a cloth on it, and it’s laid for twelve. The plates have got moss on. The cloth’s mostly leaves. In front of every chair there’s an egg, in an egg cup.', { next: 'b' }),
    b: narr('One of them’s been eaten. The spoon’s been wiped, and laid across the plate, the way you do. There’s a note under it. It’s a good table. You can tell that somebody was very worried about it.', { options: [
      { text: 'Sit down. We’ll have our dinner here.', next: 'c1' }, { text: 'Clear it. We’ll wash up.', next: 'c2' }, { text: 'Take an egg.', next: 'c3' } ] }),
    c1: narr('You have cold ham, and the last of the bread. Somebody passes the salt, and it’s gone solid. Nobody puts their elbows on the table. At the end you all sit there, not wanting to be the first to get down.', { effect: pick('sat') }),
    c2: narr('There’s a stream. You wash, and they dry. It takes until dark. Then you fold the cloth, corner to corner, with somebody on the other end of it, and walk towards each other.', { effect: pick('wash') }),
    c3: narr('You choose one. It’s very light. Nobody will walk next to you on the way home.', { effect: pick('egg') }),
    z: narr('It’s all still there. You sit down for a minute. It’d be rude not to.', { effect: pick('again') }),
  } },
  post: { start: (g) => (went(g, 'post') ? 'z' : 'a'), nodes: {
    a: narr('There’s a post box. It’s standing up on its own in the middle of the Greywaste, painted Charter blue. There’s a little card in the front of it. NEXT COLLECTION, it says, and somebody’s written, ‘in the spring’.', { next: 'b' }),
    b: narr('You look in through the slot, all of you, one after another. There’s a letter in there. There’s just the one. It’s to Mrs Tripp, Oake & Tripp, The Door, behind the Waystation.', { options: [
      { text: 'Get it out, and take it to her.', next: 'c1' }, { text: 'Get it out, and read it.', next: 'c2', moral: { id: 'exPost:read', tr: { deception: 1, honesty: -1 }, note: 'Read Mrs Tripp’s letter, and stuck it down again with jam.' } }, { text: 'Leave it. It’s been posted.', next: 'c3' } ] }),
    c1: narr('It takes a bent fork and a good deal of advice. You put it in your inside pocket. You find that you’re walking rather carefully.', { effect: pick('took') }),
    c2: narr('You’ve read it before anybody can say that you shouldn’t. Then it goes round. It’s about a key. Nobody says anything for a mile. Then somebody says, ‘We’d better stick that down again,’ and somebody’s got some jam.', { effect: pick('read') }),
    c3: narr('You leave it. It’s the post. Somebody gives the box a bit of a polish with their sleeve, while you’re there, and a rider comes over the hill. He’s as surprised as you are. ‘I’m early,’ he says.', { effect: pick('left') }),
    z: narr('You post something. It’s only a card, to yourself. It says that you’re having a nice time.', { effect: pick('again') }),
  } },
};

const quests: Record<string, QuestDef> = {
  [Q]: {
    id: Q, name: 'Went On', region: 'crownroad', depth: 'quest',
    notes: (g, s) => {
      const t = tell(g), e = first(g);
      if (s === 'home') return went(g, 'oake') === 'home' ? 'Mr Oake’s coming home with the key. He’s going to say that it was in his coat.' : 'I’ve got the key to Mrs Tripp’s door. Mr Oake’s gone on. There was a bit more.';
      if (s === 'done') return home(g) ? 'The door’s open. Oake and Tripp are both in, and she’s moved his chair.' : 'The door’s open. Mrs Tripp’s at her desk, and she gets a card from him every week. He’s still going.';
      if (t) return `I’ve been to see what was in ${EXPEDITION_BY[t]?.where ?? 'the wilds'}. Mr Oake had been there first. He left a note. Mrs Tripp will want to see it.`;
      return `Mrs Tripp’s been locked out of her office for a year. It’s only a door, with no wall, but she won’t go round. Her partner’s got the key, and he went on an expedition, and then he went on. ${e ? `The next place on his list is in ${e.where}.` : ''} She’ll send me, once I’m up to it, with three people and a bag.`;
    },
    objectives: (g, s) => {
      const r = runOf(g), e = first(g);
      if (s === 'done') return [];
      if (r) { const [x, z] = nextStop(r), E = EXPEDITION_BY[r.id]; return [{ text: r.at === 'meet' ? `Meet the others in ${E.where}` : r.at === 'there' ? `See what’s there: ${E.find.toLowerCase()}` : r.leg < 2 ? `Walk to the ${r.leg ? 'second' : 'first'} camp` : 'Walk to the end of it', marker: `at:${x},${z}` }]; }
      if (s === 'home') return [{ text: 'See Mrs Tripp about the door', marker: 'ex_tripp' }];
      if (tell(g)) return [{ text: 'Show Mrs Tripp the note', marker: 'ex_tripp' }];
      return e ? [{ text: `Take an expedition to ${e.where} (level ${e.level})`, marker: 'ex_tripp' }] : [];
    },
    marks: (g, s): Marks => (!s ? { ex_tripp: '!' } : s === 'home' || (s === 'out' && tell(g) && !runOf(g)) ? { ex_tripp: '?' } : {}),
    walk: { cast: ['ex_tripp'], from: { quests: { [Q]: 'home' }, flags: { 'exp:nought': 'rub', 'exp:bell': 'hear', 'exp:table': 'sat', 'exp:post': 'took', 'exp:oake': 'home' } } },
  },
};

// ---------------------------------------------------------------- The people on the logs
const SAY: Record<CrewId, [string, string, string[]]> = {
  cleeve: ['I’m a doctor. I was told that there’d be fresh air and interesting injuries. So far there’s been fresh air.', 'I see you’re favouring the left. No? Well, give it a day or two.', ['Put your tongue out. No, I’m only asking.', 'You can tell a great deal from a boot.']],
  gudge: ['I dig. That’s it, really. Is there something you’d like dug?', 'If there’s birds, I’d like to know beforehand.', ['Good bit of ground, this. I’ve not touched it.', 'Is that a pigeon?']],
  brimble: ['Do you see that? On the log, by Dr Cleeve. Don’t tell her. It’s a male.', 'I only need a minute, wherever we stop. Or forty.', ['Oh, you beauty.', 'It’s all right, it’s only tasting you.']],
  anstey: ['I cook. I’ll tell you what’s in it, if you ask. It’s better if you don’t.', 'I do like to sing while I walk. It keeps everybody’s spirits up. They’ve never said, but I can tell.', ['Who’s had my good spoon?', 'There’s nothing wrong with turnip!']],
  parrish: ['I’m good with locks. I was in the trade. I’m not now. It’s all in the past, and nobody saw me.', 'Is this yours? I found it. It was in your pocket, so I thought it might be.', ['Nice buttons. Are they sewn on?', 'I’ve only got my hands in my pockets. My own pockets.']],
  tapper: ['I’ve been everywhere, me. I’ll not say that I meant to.', 'I know a short cut. It took me three years. It was a lovely three years.', ['It’s that way. Or it was.', 'I came here to post a letter, in the year of the big snow.']],
  lovibond: ['I draw maps. I don’t draw them the way that people would like them. I draw them the way that it is.', 'This log’s four inches nearer the road than it was on Firstday. I’ve said nothing.', ['No, it’s north of that.', 'Who’s moved the tree?']],
  stannard: ['Corporal Stannard. Retired. There’s eight of us on these logs. There’d better be eight when I look round.', 'I don’t lose people. I’ve mislaid a few, and I went back.', ['Five, six, seven, eight.', 'Who coughed?']],
};
const crewTree = (id: CrewId): DialogueTree => {
  const c = CREW.find((q) => q.id === id)!;
  return { start: (g: GameApi) => (Number(g.flag('exFire:' + id) ?? 0) >= 3 ? 'k' : 'main'), nodes: {
    main: n(SAY[id][0], { options: [{ text: 'What would I be paying for?', next: 'b' }, { text: 'I’ll bear it in mind.' }] }),
    b: narr(`${c.good} ${c.bad} It’s ${c.wage} marks for the trip. Mrs Tripp does the money.`, { next: 'd' }),
    d: n(SAY[id][1], { options: [{ text: 'I’ll bear it in mind.' }] }),
    k: n({ cleeve: 'Are we going out again? I’ve packed. I’ve been packed since we got back.', gudge: 'I’ve been thinking about that wren.', brimble: 'I kept you a beetle. You needn’t take it with you. I only wanted you to know that there’s one that’s yours.', anstey: 'I’ve saved you some. It isn’t turnip. Don’t tell them.', parrish: 'I’ve not got anything of yours. I checked. It felt a bit strange, so I went and put something in your pocket.', tapper: '‘There you are.’ I’ve always wanted to be the one that says it.', lovibond: 'I’ve inked it in. Your hill. You can’t rub it out now, and nor can I.', stannard: 'One. I start with you, these days. Then I do the rest.' }[id], { options: [{ text: 'We’ll go out again soon.' }] }),
  } } as DialogueTree;
};
const faces = (x: number, z: number): [number, number] => [x + (x < OFFICE.x ? 4 : -4), z];
const away = (id: CrewId) => (g: GameApi): boolean => !runOf(g)?.crew.includes(id);
const X = OFFICE.x, Z = OFFICE.z;
const trippLook = { skin: '#e8c0a0', hair: '#8a8078', hairStyle: 2, eyes: '#4a5a4a', tunic: '#2e5a48', trim: '#e0c890', trousers: '#33403a', boots: '#2a2018', lashes: true, build: 1, age: 0.65, glasses: true } as unknown as NpcDef['look'];
const oakeLook = { skin: '#c88a66', hair: '#e0dcd0', hairStyle: 3, eyes: '#3a5a7a', tunic: '#8a6a3a', trim: '#d8c8a0', trousers: '#4a4a3a', boots: '#3a2a1c', facial: 3, build: 1.06, height: 1.04, age: 0.7, hat: 'wide', hatColor: '#6a5a3a' } as unknown as NpcDef['look'];
const people: NpcDef[] = [
  { id: 'ex_tripp', name: 'Mrs Tripp', title: 'Oake & Tripp, Expeditions', look: trippLook, schedule: [{ from: 0, to: 24, at: [X - 1.9, Z - 2.6], face: [X - 1.5, Z - 9], anim: 'idle' }], when: (g: GameApi) => !open(g), barks: ['Don’t lean on it.', 'We’re open. I’m open. It’s shut.', 'No, he’s out.'] } as NpcDef,
  { id: 'ex_tripp_in', name: 'Mrs Tripp', title: 'Oake & Tripp, Expeditions', look: trippLook, like: 'ex_tripp', schedule: [{ from: 0, to: 24, at: [X - 0.9, Z + 3.1], face: [X - 0.4, Z - 4], anim: 'idle' }], when: open, barks: ['Shut the door, there’s a draught.', 'You might have knocked.', 'Mind the step.'] } as unknown as NpcDef,
  { id: 'ex_oake', name: 'Mr Oake', title: 'Went on', look: oakeLook, schedule: [{ from: 0, to: 24, at: [EXPEDITION_BY.oake.route[3][0] + 1.6, EXPEDITION_BY.oake.route[3][1] - 1.4], face: [EXPEDITION_BY.oake.route[3][0] + 1.6, EXPEDITION_BY.oake.route[3][1] - 9], anim: 'idle' }], when: (g: GameApi) => runOf(g)?.id === 'oake' || !!g.flag('exOakeStay'), barks: ['There’s always a bit more.', 'Biscuit?'] } as unknown as NpcDef,
  { id: 'ex_oake_h', name: 'Mr Oake', title: 'Oake & Tripp, Expeditions', look: oakeLook, schedule: [{ from: 0, to: 24, at: [X + 1.4, Z - 3.2], face: [X, Z], anim: 'idle' }], when: (g: GameApi) => at(g, Q) === 'home' && went(g, 'oake') === 'home', barks: ['In a minute.'] } as unknown as NpcDef,
  { id: 'ex_oake_in', name: 'Mr Oake', title: 'Oake & Tripp, Expeditions', look: oakeLook, like: 'ex_oake_h', schedule: [{ from: 0, to: 24, at: [X + 1.7, Z + 2.4], face: [X - 1, Z + 3], anim: 'idle' }], when: home, barks: ['Four inches. I can tell.', 'I’m in. Look at me.'] } as unknown as NpcDef,
  ...CREW.map((c) => ({ id: 'ex_' + c.id, name: c.name, title: c.trade, look: c.look, schedule: [{ from: 0, to: 24, at: BENCH[c.id], face: faces(...BENCH[c.id]), ...(c.id === 'stannard' ? { anim: 'idle' } : { anim: 'seated', sitOn: 0.47 }) }], when: away(c.id), barks: SAY[c.id][2] } as unknown as NpcDef)),
];
const trippStart = (g: GameApi): string => (at(g, Q) === 'home' ? (went(g, 'oake') === 'home' ? 'h1' : 'k1') : at(g, Q) === 'done' ? 'main' : !at(g, Q) ? 'a1' : tell(g) && !runOf(g) ? { nought: 'tNought', bell: 'tBell', table: 'tTable', post: 'tPost' }[tell(g)] ?? 'main' : 'main');

const f = (id: string, name: string, model: string, a: string, b: string, desc: string): ItemDef => ({ id, name, kind: 'collectible', rarity: 'uncommon', stack: true, value: 30, icon: { shape: 'shield', a, b }, desc, stats: 'Furniture: set it down in a house of your own', furn: { model } } as unknown as ItemDef);
export const OAKE_AND_TRIPP: RegionContent = {
  id: 'oakeAndTripp', quests, npcs: people,
  dialogue: {
    ex_tripp: { start: trippStart, nodes: tripp },
    ex_tripp_in: { start: () => 'main', nodes: { main: tripp.main, w1: tripp.w1, w2: tripp.w2, w3: tripp.w3, r1: tripp.r1, r2: tripp.r2 } },
    ex_oake: { start: (g: GameApi) => (went(g, 'oake') ? 'mAfter' : 'm1'), nodes: oake },
    ex_oake_h: { start: () => 'h1', nodes: { h1: oake.h1 } }, ex_oake_in: { start: () => 'h1', nodes: { h1: oake.h1 } },
    ...Object.fromEntries(CREW.map((c) => ['ex_' + c.id, crewTree(c.id)])),
    ...Object.fromEntries(Object.entries(finds).map(([k, t]) => ['exf_' + k, t])),
  },
  items: [
    f('furn_ex_nought', 'The Nought Stone, in charcoal', 'sv_ex_f_nought', '#d8d0c0', '#3a3a3a', 'A rubbing of the first milestone on the Turnpike, in a frame. It’s a nought.'),
    f('furn_ex_bell', 'A small deaf bell', 'sv_ex_f_bell', '#b8863a', '#5a4020', 'They sell them in Kelderby. There’s nothing in it. Visitors will tell you how nice it sounds.'),
    f('furn_ex_egg', 'A king’s egg', 'sv_ex_f_egg', '#f0e8d4', '#5a7a5a', 'It’s in a cup, and it’s two hundred years old. Don’t put it near a window.'),
    f('furn_ex_post', 'A very small post box', 'sv_ex_f_post', '#2f528f', '#e0c060', 'Charter blue. You can put a letter in it. Nobody comes.'),
    f('furn_ex_key', 'A door', 'sv_ex_f_door', '#2e6a50', '#d8b04a', 'It’s from Mrs Tripp. It’s in its frame, and it’s got a letterbox. The wall’s on order.'),
  ],
};
