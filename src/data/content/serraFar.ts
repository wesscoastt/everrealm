import type { DialogueTree, DNode, GameApi } from '../../game/api';
import type { Appearance } from '../../entities/humanoid';
import { addOption, at, hook, type Marks } from './kit';
import type { RegionContent } from './types';
import type { QuestDef } from '../quests';
import type { NpcDef } from '../npcs';
import type { ItemDef } from '../items';
import type { WorldThing } from '../places_regional';
import { CUL, PER } from '../serraPeople';

// One for the Burnt Reach and one for the Sallow Wood (OWED 6). Where everything stands is data/serraPeople.ts; what shows is data/storyProps.ts.
//
// cuBrow, MIND YOUR EYEBROWS (Cullet). Nobody in Cullet has any eyebrows. Gerda's daughter Fenneke is marrying a boy from Ambry, and his mother has
//   written to ask whether it's true. So the whole town's bought false ones, off a pedlar with half a dog. The mother's down on the Steps and won't
//   come up. She knows which step's loose. She's Osk's sister Truus, who went off on the oyster boat thirty-four years ago, and hers are drawn on.
//   She didn't write because she was ashamed of Cullet. She wrote because she hoped somebody would say yes.
//       pedlar -> mother -> step -> osk -> choose (`cuBrowEnd` = 'bare' | 'kept' | 'plate') -> done
//
// prLoan, RETURN BY SPRING (Perch). Forty-one winters ago there were eleven babies in Perch and one goat, and Yarrow's boy was lent to the Foundling
//   House in Ambry, with a tag on him, like everything else from the Loan. They told her he'd died. She came home, and his tree had a leaf on it, so
//   she's never believed them. Tansy planted that tree in the night, because his had died too. It was the first she ever swapped. And now he's at the
//   foot of the stair with the tag in his hand. He numbers trees for the Hill Works, and he's numbered this one.
//       book -> tree -> tansy -> yarrow -> choose (`prLoanEnd` = 'back' | 'renew' | 'tag') -> done

const f = (g: GameApi, k: string) => g.flag(k);
const BR = 'cuBrow', LN = 'prLoan';
const bEnd = (g: GameApi) => f(g, 'cuBrowEnd') as 'bare' | 'kept' | 'plate' | undefined;
const lEnd = (g: GameApi) => f(g, 'prLoanEnd') as 'back' | 'renew' | 'tag' | undefined;
const finishB = (g: GameApi, e: 'bare' | 'kept' | 'plate') => { g.setFlag('cuBrowEnd', e); g.setStage(BR, 'done'); g.addMarks(260); g.addXp('melee', 6400); g.give('cu_brows', 1); };
const finishL = (g: GameApi, e: 'back' | 'renew' | 'tag') => { g.setFlag('prLoanEnd', e); g.setStage(LN, 'done'); g.addMarks(280); g.addXp('melee', 6800); g.give('pr_string', 1); };

// ================================================================ Mind Your Eyebrows

/** Who's got them on: Gerda from the start, and everybody else once you've seen hers. Coen's lost one. */
export const browsOn = (g: GameApi) => (!!at(g, BR) && at(g, BR) !== 'done') || bEnd(g) === 'kept';
const pair = (c: string, n = 5): Partial<Appearance> => ({ brows: n, browColor: c });
const DOG = { white: pair('#d8cdb8'), brown: pair('#8a5426'), black: pair('#2a2420'), one: pair('#8a5426', 6), patch: pair('#a8825a') };
export const CULLET_BROWS: Record<string, (g: GameApi) => Partial<Appearance> | null> = {
  cu_gerda: (g) => (browsOn(g) || !at(g, BR) ? DOG.brown : null),
  cu_osk: (g) => (browsOn(g) ? DOG.white : null),
  cu_dirkje: (g) => (browsOn(g) ? DOG.black : null),
  cu_coen: (g) => (browsOn(g) ? DOG.one : null),
  cu_wim: (g) => (browsOn(g) ? DOG.black : null),
  cu_annik: (g) => (browsOn(g) ? DOG.patch : null),
};

const gerdaNodes: Record<string, DNode> = {
  br1: { text: 'You noticed. Good. That’s what they’re for.', options: [{ text: 'What are they?', next: 'br2' }] },
  br2: { text: 'Eyebrows. Nobody’s got any here, it’s the heat. But my Fenneke’s getting married, to a boy from Ambry, and his mother’s coming.', next: 'br3' },
  br3: { text: 'She wrote. She asked me if it was true that nobody in Cullet’s got eyebrows. So now we have. Three marks a pair, and the whole town’s bought them.', options: [
    { text: 'Do they stay on?', next: 'br4' },
  ] },
  br4: { text: 'Mine came off in the chowder. Coen’s caught fire. There’s a man with a barrow, up the road. Would you ask him what he’s using for glue?', options: [
    { text: 'I’ll ask him.', next: 'br5', effect: (g) => g.setStage(BR, 'pedlar') },
    { text: 'You look fine without them.', next: 'br6' },
  ] },
  br5: { text: 'If he says honey, tell him I’ve got wasps.' },
  br6: { text: 'I know I do. She doesn’t. Go on, ask him.', effect: (g) => g.setStage(BR, 'pedlar') },
  brW: { text: (g) => (at(g, BR) === 'pedlar' ? 'The man with the barrow. Top of the road, by the sign. Follow the dog hair.' : 'She’s still down there. She’s been stood on those Steps since the boat went. I’ve sent down eleven people to be nice to her.') },
  brZ: { text: (g) => (bEnd(g) === 'bare' ? 'She’s been in my kitchen since six. She’s told me my chowder wants salt. It’s like having a daughter and a mother-in-law married off at me the same day.'
    : bEnd(g) === 'kept' ? 'She’s a lovely woman. Very particular. She went round that step without looking, and I thought, well. Ambry people must be used to steps.'
    : 'She’s with Osk. They’ve been in there for hours. I went to take them some clams, and they were arguing about a bucket.') },
};

const loek: DialogueTree = {
  start: (g) => { const s = at(g, BR); return s === 'pedlar' ? 'l1' : s === 'done' ? 'z' : 'hi'; },
  nodes: {
    hi: { text: 'Eyebrows! Moustaches, side whiskers! Fine, medium and doctor.', options: [{ text: 'Doctor?', next: 'hd' }, { text: 'No, thank you.' }] },
    hd: { text: 'You’d trust a man with those. Wouldn’t you? I’d let him take my leg off.' },
    l1: { text: 'Eyebrows! Fine, medium and doctor! What am I doing? You’ve got some. Is it for a friend?', options: [
      { text: 'What do you stick them on with?', next: 'l2' },
      { text: 'What’s happened to your dog?', next: 'l5' },
    ] },
    l2: { text: 'Honey and flour.', options: [{ text: 'That’s a cake.', next: 'l3' }] },
    l3: { text: 'It won’t hurt them, though. I had some pitch, and I thought, no. They’ve got to come off again some day. I’ve got principles.', options: [
      { text: 'What are they made of?', next: 'l4' },
      { text: 'Whose dog is that?', next: 'l5' },
    ] },
    l4: { text: 'Hair.', options: [{ text: 'Whose?', next: 'l5' }] },
    l5: { speaker: 'narrator', text: 'The dog comes round the barrow. From the front it’s a fine big shaggy dog. From the back, it isn’t. It looks very pleased with itself.', next: 'l6' },
    l6: { text: 'Biscuit gets half. We’ve talked about it. He’s not cold, he’s got the other end.', next: 'l7' },
    l7: { text: 'There’s only one person hasn’t bought. A lady, off the boat this morning. She looked at mine, and said, “Those’ll go up the minute you open the Old Lady’s door.”', options: [
      { text: 'What did she mean?', next: 'l8' },
    ] },
    l8: { text: 'I don’t know. I thought perhaps it was a saying they’ve got in Ambry. She’s down on those Steps, if you want to ask her.', effect: (g) => { g.setStage(BR, 'mother'); g.toast('The Old Lady’s what Cullet calls its biggest furnace.'); } },
    z: { text: (g) => (bEnd(g) === 'kept' ? 'They all want a second pair, for best! Biscuit’s had to go on to his legs.' : 'Not a pair sold since the wedding. I don’t mind. Biscuit was getting a draught. Do you know anywhere with no moustaches?') },
  },
};

const truus: DialogueTree = {
  start: (g) => { const s = at(g, BR); return s === 'mother' ? 'm1' : s === 'step' || s === 'osk' ? 'w' : s === 'choose' ? 't1' : s === 'done' ? 'z' : 'hi'; },
  nodes: {
    hi: { text: 'I’m only looking at the view.' },
    m1: { text: 'You’ll be from up there. Have they given you a pair? No. Good.', options: [{ text: 'You’re the groom’s mother.', next: 'm2' }] },
    m2: { text: 'I’m Mevrouw Kruit. I asked one civil question in a letter. And I’ve been met off the boat by eleven people with dog on their faces.', options: [
      { text: 'They’re trying to be nice.', next: 'm3' },
      { text: 'Aren’t you coming up?', next: 'm4' },
    ] },
    m3: { text: 'I know they are. That’s what’s so awful about it.', next: 'm4' },
    m4: { text: 'I’m coming up presently. I’m looking at the view.', next: 'm5' },
    m5: { speaker: 'narrator', text: 'The view’s the sea. She’s got her back to it. She’s looking up the Steps, at the smoke.', options: [{ text: 'It’s steep. Mind how you go.', next: 'm6' }] },
    m6: { text: 'It’s only the ninth you’ve to watch. It rocks.', options: [{ text: 'How do you know that?', next: 'm7' }] },
    m7: { text: 'I came up it.', next: 'm8' },
    m8: { speaker: 'narrator', text: 'She’s standing on the sixth.', effect: (g) => g.setStage(BR, 'step') },
    w: { text: 'I’m only looking at the view. It’s very good. There’s a lot of it.' },

    t1: { text: 'You’ve been up to see him. You’ve got his ash on your boots.', options: [{ text: 'He marks the step, every spring. So you’ll know how long dinner’s been.', next: 't2' }] },
    t2: { speaker: 'narrator', text: 'She laughs. Then she has to hold on to something, and it’s you.', next: 't3' },
    t3: { text: 'I was eighteen. I wanted to live somewhere you could have a white tablecloth.', next: 't3b' },
    t3b: { text: 'I told my husband I’d had a fever, and that’s where they’d gone. I told my son.', next: 't4' },
    t4: { text: 'And then he comes home and he says, “Mother, I’ve met a glassblower. She’s got no eyebrows.” I had to go and stand in the pantry.', next: 't5' },
    t5: { text: 'So I wrote and asked. I thought somebody would write back and say, “Yes, it’s true, come and see.” And they all went out and bought a dog.', options: [
      { text: 'Wash them off. Go up as you are.', next: 'b1', moral: { id: 'cuBrow:bare', a: 2, tr: { honesty: 2, compassion: 1 }, npc: { cu_truus: 15, cu_osk: 15, cu_gerda: 10 } } },
      { text: 'It’s your business. I won’t say a word.', next: 'k1', moral: { id: 'cuBrow:kept', a: 0, tr: { loyalty: 2, honesty: -1 }, npc: { cu_truus: 20, cu_osk: 5 } } },
      { text: 'See Osk first. The wedding can wait an hour.', next: 'p1', moral: { id: 'cuBrow:plate', a: 2, tr: { compassion: 2 }, npc: { cu_osk: 20, cu_truus: 15 } } },
    ] },

    b1: { speaker: 'narrator', text: 'She goes down to the water and scrubs her face with her sleeve. It takes some time. They were good ones. Then she walks up, and steps over the ninth.', next: 'b2' },
    b2: { speaker: 'narrator', text: 'The whole town’s round the table in its eyebrows. She looks at them, and they look at her. Nobody can find anything to say.', next: 'b3' },
    b3: { as: 'cu_osk', text: 'You’re late. It’s cold.', next: 'b4' },
    b4: { text: 'It was cold when I left. You never could do fish.', next: 'b5' },
    b5: { speaker: 'narrator', text: 'Osk takes hold of his left eyebrow and pulls. It’s the loudest noise you’ve ever heard at a wedding. Then everybody’s at it. The dog gets most of them back.', effect: (g) => finishB(g, 'bare') },

    k1: { text: 'Thank you. I’ll tell them one day. It’s just that it’s her day. It oughtn’t to be mine.', next: 'k2' },
    k2: { speaker: 'narrator', text: 'So she goes up, and she’s Mevrouw Kruit, and everybody’s very polite. Osk shakes her hand. He holds it a bit longer than you’d need to.', next: 'k3' },
    k3: { as: 'cu_osk', text: 'You’ll sit here. It’s the best place. We’ve not always had one, but we’ve got a cloth.', next: 'k4' },
    k4: { speaker: 'narrator', text: 'It’s white. There isn’t another white thing in Cullet. It’s still got the creases in, from thirty-four years in a drawer.', next: 'k5' },
    k5: { speaker: 'narrator', text: 'She puts her hand flat on it. Neither of them says anything. He passes her the salt before she’s asked for it.', effect: (g) => finishB(g, 'kept') },

    p1: { text: 'He’ll shout.', options: [{ text: 'Probably.', next: 'p2' }] },
    p2: { speaker: 'narrator', text: 'He doesn’t. He looks at her for about as long as it takes to say it. Then he gets a plate out from under a cloth.', next: 'p3' },
    p3: { as: 'cu_osk', text: 'It’s not the same one. I did a fresh one every spring. I’m not an animal.', next: 'p4' },
    p4: { text: 'Is that the good plate? That’s Mother’s good plate. You let me have that plate, and you’ve chipped it.', next: 'p5' },
    p5: { as: 'cu_osk', text: 'You chipped it.', next: 'p6' },
    p6: { speaker: 'narrator', text: 'They’re still at it an hour later, when the music starts. She’s eaten all of it. Somebody had better go and tell the bridegroom he’s got an uncle.', effect: (g) => finishB(g, 'plate') },

    z: { text: (g) => (bEnd(g) === 'bare' ? 'I’ve had them on since I was eighteen. Do you know, you can feel the weather.'
      : bEnd(g) === 'kept' ? 'It’s a good cloth. Somebody’s looked after that.'
      : 'He’s kept my bucket. I said, what do you want with my bucket? He said, it’s not your bucket. So I’ll be stopping till we’ve settled that.') },
  },
};

const oskNodes: Record<string, DNode> = {
  br1: { text: 'My sister. Where’ve you heard that name? Oh. You’ve been on the Steps.', next: 'br2' },
  br2: { text: 'She went off on the oyster boat. She was eighteen. She said she wanted to live somewhere you could have a white tablecloth. It’s a fair point. Ours are grey.', options: [
    { text: 'And the marks?', next: 'br3' },
  ] },
  br3: { text: 'One every spring. Thirty-four. It isn’t sad. She said not to keep her dinner, so I kept it. That’s so she knows how long it’s been.', options: [
    { text: 'What did she look like?', next: 'br4' },
  ] },
  br4: { text: 'Like me. Less of it. She used to draw her eyebrows on, with a burnt cork.', next: 'br4b' },
  br4b: { text: 'She always did them a bit too high. She looked as if somebody had just told her something.', next: 'br5' },
  br5: { speaker: 'narrator', text: 'You think about Mevrouw Kruit, down on the sixth step. You did wonder what had surprised her.', effect: (g) => g.setStage(BR, 'choose') },
  brZ: { text: (g) => (bEnd(g) === 'bare' ? 'She’s told me the ninth step wants seeing to. I said, I know it does. I’ve been leaving it, so she’d know where she was.'
    : bEnd(g) === 'kept' ? 'Nice woman, that Mevrouw Kruit. I’ve not done a mark this spring. I thought, no. That’s enough marks.'
    : 'It is my bucket.') },
};

const fenneke: DialogueTree = {
  start: (g) => (at(g, BR) === 'done' ? 'z' : 'a'),
  nodes: {
    a: { text: 'Is she up yet? Matthijs says she’s only shy. He says she cried when he told her about me, and then she went and stood in the pantry.', options: [
      { text: 'You’re not wearing any.', next: 'b' }, { text: 'Good luck.' },
    ] },
    b: { text: 'I asked him. He said he’d miss my face.' },
    z: { text: (g) => (bEnd(g) === 'bare' ? 'I married a boy from Ambry to get away from Uncle Osk’s jokes. He’s my uncle now. He wasn’t before. He was just a man.' : bEnd(g) === 'kept' ? 'She asked me what we use for burns. I told her goose fat. She said, “Goose? I’d have thought seal.” And then she went pink.' : 'We had the first dance without her. Then we heard a plate go. So that’s all right.') },
  },
};
const matthijs: DialogueTree = { start: () => 'a', nodes: {
  a: { text: (g) => (bEnd(g) === 'bare' ? 'She had a fever. That’s what she always said. I’ve told doctors.' : bEnd(g) === 'kept' ? 'Mother’s having a wonderful time. She never dances. And she knows all the words! I said, “How do you know the words?” She said they were easy words.' : 'I’ve got an uncle! I’ve only been married since four!') },
} };

// ================================================================ Return by Spring

const govert: DialogueTree = {
  start: (g) => { const s = at(g, LN); return !s ? 'g1' : s === 'choose' ? 'c1' : s === 'done' ? 'z' : 'w'; },
  nodes: {
    g1: { text: 'Excuse me. Is the Loan open? I’ve got something to hand back.', options: [{ text: 'It’s up the stair, and round.', next: 'g2' }, { text: 'I couldn’t tell you.' }] },
    g2: { text: 'I know where it is. I’ve been stood here since eight.', options: [{ text: 'What are you handing back?', next: 'g3' }] },
    g3: { speaker: 'narrator', text: 'He holds out a wooden tag on a bit of string. The writing’s been gone over, so it wouldn’t fade. “LOAN. One boy. Return by spring.”', options: [{ text: 'Who’s the boy?', next: 'g4' }] },
    g4: { text: 'It’s me. I was left at the Foundling House in Ambry with that round my foot. I’m forty-one. I’m a bit late.', next: 'g5' },
    g5: { text: 'I thought it was somebody’s joke. Then they sent me out here to work. There was a coil of rope on that stair, and it’s the same writing.', next: 'g6' },
    g6: { text: 'It might be nothing. Would you take it up, and ask if I’m in the book? Don’t tell them I’m down here. I’d like to be able to go home.', options: [
      { text: 'I’ll ask.', effect: (g) => { g.setStage(LN, 'book'); g.toast('You’ve got the tag. It’s very light, and it’s been held a lot.'); } },
      { text: 'Ask them yourself.', next: 'g7' },
    ] },
    g7: { text: 'Yes. That’s what I’ve been saying to myself. Since eight.' },
    w: { text: 'Don’t hurry. I’ve told them at work that I’m measuring something.' },

    c1: { text: 'Well? Am I in the book?', options: [{ text: 'You are. So is your mother. She’s mending a basket.', next: 'c2' }] },
    c2: { speaker: 'narrator', text: 'He sits down on the stair. Then he takes his cap off, to have something to hold. His ears are long, and they’re pointed, and they’re bright red.', next: 'c3' },
    c3: { text: 'They told me those were from the cold. What’s she like?', options: [
      { text: 'She wants to know if your ears are warm.', next: 'c4' },
    ] },
    c4: { text: 'There’s something else. Do you see that number? That’s mine. I did it on Tuesday.', next: 'c4b' },
    c4b: { text: 'I go round for the Hill Works, and I number the trees. It means it comes down in the spring.', next: 'c5' },
    c5: { text: 'You don’t look up. You’d never get round, if you looked up. Eighty-eight. I wrote eighty-eight on it, and somebody up there was singing.', next: 'c6' },
    c6: { text: 'I’ve a wife, and three girls, and it’s a good job. What do I say to her?', options: [
      { text: 'All of it. Start with the number.', next: 'b1', moral: { id: 'prLoan:back', a: 2, tr: { honesty: 3 }, npc: { pr_govert: 10, pr_yarrow: 15, pr_sedge: 10 } } },
      { text: 'Say hello. The number can wait.', next: 'r1', moral: { id: 'prLoan:renew', a: 0, tr: { compassion: 2, honesty: -2 }, npc: { pr_govert: 20, pr_yarrow: 10 } } },
      { text: 'You needn’t go up. I’ll give her the tag.', next: 't1', moral: { id: 'prLoan:tag', a: 0, tr: { compassion: 1, loyalty: 1 }, npc: { pr_govert: 10, pr_yarrow: -5 } } },
    ] },

    b1: { speaker: 'narrator', text: 'He looks at the number for a while. Then he pulls his sleeve down over his hand and rubs it out, and goes up the stair before he can stop.', next: 'b2' },
    b2: { as: 'pr_yarrow', text: 'You’re late.', next: 'b3' },
    b3: { text: 'I number trees for the Hill Works. I’ve numbered this one. I’ve rubbed it out. I didn’t know it was anybody’s. That’s all of it. I’m Govert. Hello.', next: 'b4' },
    b4: { speaker: 'narrator', text: 'She’s got hold of both his ears, and she’s rubbing them, hard, as if he’d been out in the snow. You don’t think she’s heard a word.', next: 'b5' },
    b5: { as: 'pr_yarrow', text: 'How many have you numbered?', next: 'b6' },
    b6: { text: 'Eighty-eight.', next: 'b7' },
    b7: { as: 'pr_yarrow', text: 'Then you’ve a lot of rubbing out to do. You’ll want your supper first.', effect: (g) => finishL(g, 'back') },

    r1: { text: 'It can wait. Yes. I’ll tell her I’m in trees. That’s true. I am in trees.', next: 'r2' },
    r2: { as: 'pr_yarrow', text: 'You’re late.', next: 'r3' },
    r3: { speaker: 'narrator', text: 'She feeds him. Then she feeds him again. He shows her a picture of the girls, and she asks him, very politely, whether she might keep it till the spring.', next: 'r4' },
    r4: { as: 'pr_sedge', text: 'If he’s going home, it’s a renewal. I’ll put him down for another year. He’s to be brought back in April, and there’s a fine.', next: 'r5' },
    r5: { as: 'pr_yarrow', text: 'What do you do, love? Are you in work?', next: 'r6' },
    r6: { text: 'I count trees.', next: 'r7' },
    r7: { as: 'pr_yarrow', text: 'Oh, that’s lovely. Somebody ought to.', effect: (g) => finishL(g, 'renew') },

    t1: { text: 'Would you? Tell her I had enough to eat. I did, mostly. Tell her it was warm.', next: 't2' },
    t2: { speaker: 'narrator', text: 'He pulls his cap back down. He rubs the number out with his sleeve, all of it. Then he walks off down the road, quite fast.', next: 't3' },
    t3: { speaker: 'narrator', text: 'Yarrow turns the tag over and over. She looks at the string, where it’s been mended, and mended again.', next: 't4' },
    t4: { as: 'pr_yarrow', text: 'He’s kept it dry. Forty-one years, and he’s kept it dry. Was he wearing a hat?', options: [{ text: 'Yes.', next: 't5' }] },
    t5: { as: 'pr_yarrow', text: 'Good.', effect: (g) => finishL(g, 'tag') },

    z: { text: (g) => (lEnd(g) === 'back' ? 'I’ve done thirty-one. It’s harder than putting them on. You’ve got to look up. The Hill Works wrote. I’ve used the back of it to light the stove.' : 'This is Jet. She’s my youngest. She’s six. I’ve told them at work it’s measles.') },
  },
};
const jet: DialogueTree = { start: () => 'a', nodes: {
  a: { text: 'My ears do that as well! Mine do it, and Dad’s, and hers. Mum said it was the cold!', options: [{ text: 'Do you like it here?', next: 'b' }, { text: 'They’re very good ears.' }] },
  b: { text: 'You can see the river through the floor. There’s a number on the tree like the ones Dad does. I told Granny. She said, isn’t that nice.' },
} };

const sedgeNodes: Record<string, DNode> = {
  ln1: { speaker: 'narrator', text: 'Sedge turns it over. Then she turns it back, and holds it up against a tag on the shelf behind her.', next: 'ln2' },
  ln2: { text: 'That’s my mother’s writing. She had the Loan before me. Where did you get this?', options: [{ text: 'Is it in the book?', next: 'ln3' }] },
  ln3: { speaker: 'narrator', text: '“The winter of the bad ice,” says the book. “One boy, nine weeks, Yarrow’s. Lent to the Foundling House at Ambry, for the milk. Return by spring.”', next: 'ln4' },
  ln4: { text: 'There were eleven babies that winter, and one goat. She went for him in March, as soon as the road was open. They told her he’d died in the February.', next: 'ln5' },
  ln5: { text: 'She told my mother not to cross it out. So it’s not crossed out. It’s the only thing in this book that never came back. That and a ladder.', next: 'ln6' },
  ln6: { text: 'Everyone who’s born here has a tree, over at the Seed House. His is still there. Go and look at it. And then tell me what I’m meant to write.', effect: (g) => g.setStage(LN, 'tree') },
  lnZ: { text: (g) => (lEnd(g) === 'back' ? '“Returned.” I wrote that. Then I looked at it for a bit, and I put “in fair condition”. So now it’s only the ladder.' : lEnd(g) === 'renew' ? 'He’s out till April. It’s the longest loan in the book, and I’ve had to start a new page for him.' : 'I don’t know how to put it. The tag’s come back. I’ve left the line open.') },
};
const tansyNodes: Record<string, DNode> = {
  ln1: { text: 'That’s Yarrow’s boy’s. It’s done well. You’ve been reading my tags.', options: [{ text: 'He didn’t die. I’ve met him.', next: 'ln2' }] },
  ln2: { speaker: 'narrator', text: 'Tansy sits down on the edge of the bed. She’s sitting on somebody’s seedling. She doesn’t notice, and it’s some time before she says anything.', next: 'ln3' },
  ln3: { text: 'That isn’t his tree.', next: 'ln4' },
  ln4: { text: 'His died, the same winter. It was my first year. She came up that stair with nothing in her arms, and I hadn’t the heart.', next: 'ln5' },
  ln5: { text: 'So I put another in, in the night, and tied his tag on it. In the morning it had a leaf out. And she said, “He’s alive, then.”', next: 'ln6' },
  ln6: { text: 'I’ve had forty-one years of that. Every spring, she comes and looks, and she’s so pleased. I thought it was the worst thing I ever did. And he’s alive?', options: [
    { text: 'He’s alive. He’s late.', next: 'ln7' },
    { text: 'I won’t tell her about the tree.', next: 'ln7' },
  ] },
  ln7: { text: 'Well. It’s a better tree than I took it for. She’s on the stair tree, outside the mender’s. Be careful how you say it. She’ll drop whatever she’s holding.', effect: (g) => g.setStage(LN, 'yarrow') },
};

const yarrow: DialogueTree = {
  start: (g) => { const s = at(g, LN); return s === 'yarrow' ? 'y1' : s === 'choose' ? 'w' : s === 'done' ? 'z' : 'hi'; },
  nodes: {
    hi: { text: 'Hold that end, would you? No, that one. There. Thank you, dear. You can let go.' },
    y1: { text: 'Hold that end, would you? There. Sedge says you’ve been asking about my boy.', options: [{ text: 'What happened?', next: 'y2' }] },
    y2: { text: 'I lent him. He’d have starved here, and they had cows. I put a tag on him, so they’d know he was coming back.', next: 'y3' },
    y3: { text: 'They said he’d died in the February. I said, when in the February? And they didn’t know. You’d know a thing like that.', next: 'y4' },
    y4: { text: 'And then I came home, and there was a leaf on his tree. So somebody’s got him.', next: 'y4b' },
    y4b: { text: 'I hope he’s had enough to eat. I hope his ears are warm. He’d such cold ears.', options: [
      { text: 'What would you say to him?', next: 'y5' },
      { text: 'What if he isn’t what you’d hoped for?', next: 'y6' },
    ] },
    y5: { text: 'I’d say, “You’re late.” And then I’d feed him.', effect: (g) => g.setStage(LN, 'choose') },
    y6: { text: 'He was nine weeks old, dear. I hadn’t got as far as hoping. I was trying to get him off to sleep.', effect: (g) => g.setStage(LN, 'choose') },
    w: { text: 'You’ve gone a funny colour. Have you been up too high? Go down and have a sit on the stair.' },
    z: { text: (g) => (lEnd(g) === 'back' ? 'He snores. I lie there and listen to it. I don’t think he knows I don’t sleep.' : lEnd(g) === 'renew' ? 'He counts trees. Did he tell you? I’ve told everybody. I said, my son counts trees, for a living. They all went very quiet. I think they were impressed.' : 'I’ve put the tag back on his tree. There were two on it, for a minute. I took the old one off. I don’t know whose that was.') },
  },
};

// ================================================================ Quests

const quests: Record<string, QuestDef> = {
  [BR]: {
    id: BR, name: 'Mind Your Eyebrows', region: 'burnt', depth: 'quest',
    notes: (g, s) => ({
      pedlar: 'Nobody in Cullet has eyebrows, and a woman from Ambry is coming to a wedding. So the whole town’s bought false ones from a man with a barrow. They won’t stay on. Gerda wants to know what he’s using for glue.',
      mother: 'The pedlar’s glue is honey and flour, and the eyebrows are his dog. But a lady off the boat told him they’d “go up the minute you open the Old Lady’s door”. How does a lady from Ambry know what Cullet calls its furnace?',
      step: 'Mevrouw Kruit’s on the sixth step of the stair to the sea, and she hasn’t been any higher. She told me the ninth one rocks.',
      osk: 'Somebody called Truus scratched her name on the ninth step when she left. There are thirty-four marks under it. Osk will know who she was.',
      choose: 'Truus is Osk’s sister. She went off on the oyster boat thirty-four years ago, and she used to draw her eyebrows on a bit too high. So does Mevrouw Kruit.',
      done: bEnd(g) === 'bare' ? 'Truus came up the Steps with a clean face, and the whole of Cullet took its eyebrows off.' : bEnd(g) === 'kept' ? 'Mevrouw Kruit danced at her son’s wedding. I never said a word, and nor did Osk.' : 'Truus went to see her brother first. He’d kept her dinner.',
    } as Record<string, string>)[s ?? ''] ?? '',
    objectives: (_g, s) => (s === 'pedlar' ? [{ text: 'Ask the pedlar about his glue', marker: 'cu_loek' }] : s === 'mother' ? [{ text: 'Talk to the groom’s mother, on the Steps', marker: 'cu_truus' }]
      : s === 'step' ? [{ text: 'Look at the ninth step', marker: 'cuStepThing' }] : s === 'osk' ? [{ text: 'Ask Osk who Truus was', marker: 'cu_osk' }] : s === 'choose' ? [{ text: 'Talk to Mevrouw Kruit', marker: 'cu_truus' }] : []),
    marks: (_g, s): Marks => (!s ? { cu_gerda: '!' } : s === 'pedlar' ? { cu_loek: '?' } : s === 'mother' || s === 'choose' ? { cu_truus: '?' } : s === 'osk' ? { cu_osk: '?' } : {}),
    walk: { cast: ['cu_gerda', 'cu_loek', 'cu_truus', 'cu_osk'] },
  },
  [LN]: {
    id: LN, name: 'Return by Spring', region: 'sallow', depth: 'quest',
    notes: (g, s) => ({
      book: 'There’s a man at the foot of the stair at Perch with a tag he’s had since he was a baby. “LOAN. One boy. Return by spring.” He wants to know if he’s in the book, and he doesn’t want anybody to know he’s there.',
      tree: 'He’s in the book. He’s Yarrow’s son, and he was lent to Ambry for the winter, forty-one years ago. They told her he’d died. Sedge says his tree’s still growing at the Seed House.',
      tansy: 'The tree’s the tallest in the bed. Yarrow’s tied a bit of wool round it for every year. I ought to talk to Tansy, who looks after them.',
      yarrow: 'It isn’t his tree. His died that first winter, and Tansy put another in its place in the night, so Yarrow wouldn’t know. And all this time he’s been alive. I’ve got to talk to his mother.',
      choose: 'She’d say, “You’re late,” and then she’d feed him. He’s still at the foot of the stair.',
      done: lEnd(g) === 'back' ? 'Govert Maas went up and told his mother all of it. He’s rubbing out the numbers, one tree at a time.' : lEnd(g) === 'renew' ? 'Govert Maas went up and had his supper. He’s on loan for another year. He didn’t tell her what the number’s for.' : 'I gave Yarrow the tag. She asked me if he was wearing a hat.',
    } as Record<string, string>)[s ?? ''] ?? '',
    objectives: (_g, s) => (s === 'book' ? [{ text: 'Ask Sedge to look in the book', marker: 'pr_sedge' }] : s === 'tree' ? [{ text: 'Find the boy’s tree at the Seed House', marker: 'prLoanTree' }]
      : s === 'tansy' ? [{ text: 'Ask Tansy about the tree', marker: 'pr_tansy' }] : s === 'yarrow' ? [{ text: 'Talk to Yarrow', marker: 'pr_yarrow' }] : s === 'choose' ? [{ text: 'Go back to the man at the foot of the stair', marker: 'pr_govert' }] : []),
    marks: (_g, s): Marks => (!s ? { pr_govert: '!' } : s === 'book' ? { pr_sedge: '?' } : s === 'tansy' ? { pr_tansy: '?' } : s === 'yarrow' ? { pr_yarrow: '?' } : s === 'choose' ? { pr_govert: '?' } : {}),
    walk: { cast: ['pr_govert', 'pr_sedge', 'pr_tansy', 'pr_yarrow'] },
  },
};

const things: WorldThing[] = [
  { id: 'cuStepThing', ...CUL.ninth, label: 'Look at the ninth step', radius: 2.2, look: 'none', when: (g) => at(g, BR) === 'step',
    use: (g) => { g.setStage(BR, 'osk'); g.toast('It rocks. Somebody’s scratched on it with a bit of glass: “TRUUS. GONE OFF ON THE OYSTER BOAT. DON’T KEEP MY DINNER.” Under it there are thirty-four marks in a row. The last one’s fresh.'); } },
  { id: 'prLoanTree', ...PER.treeAt, label: 'Read the tag: Yarrow’s boy', radius: 2.2, look: 'none', when: (g) => at(g, LN) === 'tree',
    use: (g) => { g.setStage(LN, 'tansy'); g.toast('“Yarrow’s boy,” says the tag. It’s the tallest in the bed. There’s a bit of wool tied round it for every year, and the lowest have gone into the bark.'); } },
];

// ================================================================ People

const LOEK: Appearance = { skin: '#dcae90', hair: '#8a5426', hairStyle: 3, facial: 2, brows: 5, browColor: '#8a5426', eyes: '#4a6a7a', tunic: '#8a3a4a', trim: '#d8b04a', shirt: '#e8dcc0', trousers: '#4a4650', boots: '#2a2018', hat: 'feathered', hatColor: '#3f5a4a', age: 0.35, build: 1.0 };
const TRUUS: Appearance = { frame: 'f', skin: '#b88060', hair: '#8a8478', hairStyle: 5, brows: 7, browColor: '#1e1814', eyes: '#5a4a34', tunic: '#3a3f5a', trim: '#e8e4da', cape: '#2a2e44', trousers: '#2a2a34', boots: '#1a1614', lashes: true, age: 0.55, build: 1.02 };
const FENN: Appearance = { frame: 'f', skin: '#b07a54', hair: '#5a3a22', hairStyle: 4, brows: 4, eyes: '#4a6a3a', tunic: '#c8dcd0', trim: '#4f9a86', trousers: '#8aa89c', boots: '#3a2e26', lashes: true, age: 0.18, build: 1.1 };
const MATT: Appearance = { skin: '#d8a888', hair: '#4a3626', hairStyle: 2, eyes: '#5a4a34', tunic: '#3a4a6a', trim: '#e8e4da', shirt: '#f0ece0', trousers: '#2e3040', boots: '#1a1614', age: 0.2, build: 0.95 };
const GOV: Appearance = { race: 'elf', skin: '#d4b4a4', hair: '#6a5238', hairStyle: 1, facial: 1, eyes: '#b0d098', tunic: '#5a5048', trim: '#a83a2a', shirt: '#d8ccb4', trousers: '#3a3632', boots: '#2a2018', hat: 'cap', hatColor: '#4a443c', age: 0.45, build: 1.0 };
const YARROW: Appearance = { race: 'elf', frame: 'f', skin: '#ccb4a8', hair: '#d8d4c8', hairStyle: 4, eyes: '#b0d098', tunic: '#7a6a4a', trim: '#c86a4a', trousers: '#2e3424', boots: '#3a2e22', apron: true, lashes: true, age: 0.85, build: 0.95 };
const JET: Appearance = { race: 'elf', frame: 'f', skin: '#dcc0b0', hair: '#7a5a3a', hairStyle: 4, eyes: '#b8d8a0', tunic: '#b8503a', trim: '#e8dcc0', trousers: '#4a4650', boots: '#2a2018', lashes: true, age: 0, build: 0.66 };
type P = { x: number; y: number; z: number };
const who = (id: string, name: string, title: string, look: Appearance, p: P, face: { x: number; z: number }, when: ((g: GameApi) => boolean) | undefined, barks: string[]): NpcDef =>
  ({ land: 'serra', id, name, title, look, schedule: [{ from: 0, to: 24, at: [p.x, p.z], face: [face.x, face.z], anim: 'idle', y: p.y }], when, barks }) as NpcDef;
const wed = (g: GameApi) => at(g, BR) === 'done';
const npcs: NpcDef[] = [
  who('cu_loek', 'Loek Pruys', 'Eyebrows, moustaches, side whiskers', LOEK, CUL.loek, CUL.road, undefined, ['Fine, medium and doctor!', 'Sit, Biscuit. Not that end.']),
  who('cu_truus', 'Mevrouw Kruit', 'The groom’s mother', TRUUS, CUL.sixth, { x: CUL.sixth.x, z: CUL.sixth.z - 8 }, (g) => !wed(g) && !!at(g, BR), ['I’m only looking at the view.']),
  who('cu_truus_b', 'Truus', 'Osk’s sister', { ...TRUUS, brows: 4, cape: undefined } as Appearance, CUL.truusT, CUL.feast, (g) => bEnd(g) === 'bare', ['It wants salt.', 'Who taught you to pour?']),
  who('cu_truus_k', 'Mevrouw Kruit', 'The groom’s mother', { ...TRUUS, cape: undefined } as Appearance, CUL.truusT, CUL.feast, (g) => bEnd(g) === 'kept', ['What a nice cloth.']),
  who('cu_truus_p', 'Truus', 'Osk’s sister', { ...TRUUS, brows: 4, cape: undefined } as Appearance, CUL.truusO, CUL.plate, (g) => bEnd(g) === 'plate', ['That’s my bucket.', 'You’ve chipped it.']),
  who('cu_fenneke', 'Fenneke Slater', 'To be married', FENN, CUL.fenn, CUL.road, (g) => !wed(g), ['Is she up yet?']),
  who('cu_fenneke_w', 'Fenneke Kruit', 'Married', FENN, CUL.fennT, CUL.feast, wed, ['Have some. There’s clams.']),
  who('cu_matthijs', 'Matthijs Kruit', 'Married', MATT, CUL.mattT, CUL.feast, wed, ['Isn’t she wonderful?']),
  who('pr_govert', 'Govert Maas', 'Waiting', GOV, PER.govert, PER.stair, (g) => at(g, LN) !== 'done', ['I’ll go up in a minute.']),
  who('pr_govert_b', 'Govert', 'Yarrow’s boy', { ...GOV, hat: 'none', tunic: '#6a6a48', trim: '#8a7a4a' } as Appearance, PER.govertB, PER.yarrow, (g) => lEnd(g) === 'back', ['Thirty-one.', 'I look up now. I trip over things.']),
  who('pr_govert_r', 'Govert Maas', 'On loan', { ...GOV, hat: 'none' } as Appearance, PER.govertB, PER.yarrow, (g) => lEnd(g) === 'renew', ['I’m in trees.']),
  who('pr_jet', 'Jet Maas', 'Six', JET, PER.jet, PER.yarrow, (g) => lEnd(g) === 'renew', ['Mine do that too!', 'You can see the river!']),
  who('pr_yarrow', 'Yarrow', 'Mends baskets', YARROW, PER.yarrow, PER.ribs, undefined, ['Hold that end.', 'There. You can let go.']),
];

const items: ItemDef[] = [
  { id: 'cu_brows', name: 'A pair of eyebrows, doctor', kind: 'collectible', rarity: 'rare', stack: false, value: 0, icon: { shape: 'pelt', a: '#8a5426', b: '#d8cdb8' }, desc: 'They were a dog. You’d trust a man with these.' },
  { id: 'pr_string', name: 'A bit of string, mended twice', kind: 'collectible', rarity: 'rare', stack: false, value: 0, icon: { shape: 'whistle', a: '#a89a78', b: '#6a5a40' }, desc: 'It was round a baby’s foot, and then it was round a wooden tag for forty-one years. Whoever had it couldn’t tie knots at first, and then he could.' },
];

export const SERRA_FAR: RegionContent = {
  id: 'serraFar', items, npcs, quests, things,
  dialogue: { cu_loek: loek, cu_truus: truus, cu_truus_b: truus, cu_truus_k: truus, cu_truus_p: truus, cu_fenneke: fenneke, cu_fenneke_w: fenneke, cu_matthijs: matthijs, pr_govert: govert, pr_govert_b: govert, pr_govert_r: govert, pr_jet: jet, pr_yarrow: yarrow },
  hooks: (D) => {
    hook(D, 'cu_gerda', () => undefined, gerdaNodes);
    addOption(D, 'cu_gerda', 'a', { text: 'What’s that on your face?', next: 'br1', cond: (g) => !at(g, BR) });
    addOption(D, 'cu_gerda', 'a', { text: 'About the wedding.', next: 'brW', cond: (g) => !!at(g, BR) && at(g, BR) !== 'done' });
    addOption(D, 'cu_gerda', 'a', { text: 'How’s Fenneke’s mother-in-law?', next: 'brZ', cond: (g) => at(g, BR) === 'done' });
    hook(D, 'cu_osk', () => undefined, oskNodes);
    addOption(D, 'cu_osk', 'hi', { text: 'Who was Truus?', next: 'br1', cond: (g) => at(g, BR) === 'osk' });
    addOption(D, 'cu_osk', 'hi', { text: 'How was the wedding?', next: 'brZ', cond: (g) => at(g, BR) === 'done' });
    hook(D, 'pr_sedge', () => undefined, sedgeNodes);
    addOption(D, 'pr_sedge', 'hi', { text: 'I’ve got something of yours. It’s late.', next: 'ln1', cond: (g) => at(g, LN) === 'book' });
    addOption(D, 'pr_sedge', 'hi', { text: 'What did you write in the book?', next: 'lnZ', cond: (g) => at(g, LN) === 'done' });
    hook(D, 'pr_tansy', (g) => (at(g, LN) === 'tansy' ? 'ln1' : undefined), tansyNodes);
  },
};
