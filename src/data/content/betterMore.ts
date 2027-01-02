import type { DialogueTree, GameApi } from '../../game/api';
import { MB, OVER } from '../../world/betterLand';
import { KEEP, SPIRE, THRONE } from '../../world/overmuch';
import type { ItemDef } from '../items';
import type { NpcDef } from '../npcs';
import type { WorldThing } from '../places_regional';
import type { QuestDef } from '../quests';
import type { ShopDef } from '../shops';
import { at, type Marks } from './kit';
import { face, look, who, X } from './muchBetter';
import type { RegionContent } from './types';

// The rest of MUCH BETTER (docs/MUCH_BETTER.md): Grabbit & Go inside and out, Old Money and its golf, the Castle and the two people who live at
// the top of it, and the way in from Hollin Ford that nobody's meant to know about.
//
//   The ride-through: the tube can't hear you, the hatch can't read its own writing, and bay three is where it all gets put right. mbOrder =
//     'in' (shouted) | 'bay' (sent round to wait) | '' ; mbRode once you've had a pie out of it.
//   mbPie "A Pie Out": King Gerald's never bought anything. He'd like to go and buy a pie, and not be the King.
//     mask -> out -> back -> done   mbKing = 'told' | 'cloth' | 'fifteen'
//   omTone "Lowering the Tone": Dame Ottoline's written to the Crumbs about their washing. Nell Crumb can't read.
//     nell -> dame -> done   omLetter = 'true' | 'kind' | 'self'

const K = 'mbPie', T = 'omTone', P = OVER.y, CU = OVER.u, KY = KEEP.y;
const fl = (g: GameApi, k: string) => String(g.flag(k) ?? '');
const pay = (q: string, marks: number, xp: number) => (g: GameApi) => { g.setStage(q, 'done'); g.addMarks(marks); g.addXp('melee', xp); };
const jokes: Record<string, number> = {}; const bump = (k: string): number => { const n = jokes[k] ?? 0; jokes[k] = n + 1; return n; };
const turns = (k: string, lines: string[]) => (g: GameApi) => { g.toast(lines[bump(k) % lines.length]); };

// ================================================================ The ride-through

const order = (v: string) => (g: GameApi) => g.setFlag('mbOrder', v);
const tube: DialogueTree = {
  start: (g) => (fl(g, 'mbOrder') ? 'w1' : g.flag('mbRode') ? 'r1' : 'a1'),
  nodes: {
    a1: { text: 'WELCOMETOGRABBITANDGOITSHOTORITSFREEWHATDOYOUWANT.', options: [{ text: 'A hot pie, please.', next: 'a2' }, { text: 'Pardon?', next: 'a1b' }] },
    a1b: { text: 'PARDON? WE DON’T DO THOSE ANY MORE.', options: [{ text: 'A hot pie, please.', next: 'a2' }] },
    a2: { text: (g) => (g.mounted?.() ? 'I CAN HEAR HOOVES. IS THAT WITH THE ORDER?' : 'I CAN’T HEAR A CART. ARE YOU A CART?'), options: [
      { text: 'Yes. I’m a cart.', next: 'b1' }, { text: 'No. I walked.', next: 'b2' }, { text: '[Make a noise like a cart]', next: 'b3' },
    ] },
    b1: { text: 'WHAT SORT?', options: [{ text: 'A small one.', next: 'b4' }, { text: 'A hungry one.', next: 'b4' }] },
    b2: { text: 'YOU CAN’T WALK THROUGH THE RIDE-THROUGH. IT’S NOT SAFE. THERE’S CARTS. ARE YOU SURE YOU’RE NOT A CART?', options: [{ text: 'I could be a cart.', next: 'b1' }, { text: '[Make a noise like a cart]', next: 'b3' }] },
    b3: { speaker: 'narrator', text: 'You do your best. There’s a bit with the wheels, and a horse at the end. Somebody in the queue looks at their own cart, and back at you.', next: 'b4' },
    b4: { text: 'LOVELY. WHAT DO YOU WANT?', options: [{ text: 'A hot pie.', next: 'c1' }] },
    c1: { text: 'ONE SALAD.', options: [{ text: 'No. A pie.', next: 'c2' }] },
    c2: { text: 'TWO SALADS.', options: [{ text: 'Pie. P, I, E.', next: 'c3' }, { text: 'Is there somebody else there?', next: 'c2b' }] },
    c2b: { text: 'THERE’S KIT. KIT’S FIFTEEN. DO YOU WANT KIT?', options: [{ text: 'I want a pie. P, I, E.', next: 'c3' }] },
    c3: { text: 'P FOR SALAD. I FOR. IS THERE AN I IN SALAD? HANG ON.', next: 'c4' },
    c4: { text: 'THERE ISN’T. NINE SALADS. DO YOU WANT THEM BIGGER?', options: [{ text: 'I don’t want them at all.', next: 'c5' }, { text: 'Yes. Go on. Bigger.', next: 'c6' }, { text: 'Sorry.', next: 'c7' }] },
    c5: { text: 'THEY COME LIKE THAT. GO ROUND TO THE HATCH!', effect: order('in') },
    c6: { text: 'WE’LL USE A SMALLER BOX. GO ROUND TO THE HATCH!', effect: order('in') },
    c7: { text: 'NINE SALADS AND A SORRY. GO ROUND TO THE HATCH!', effect: order('in') },
    w1: { text: (g) => (fl(g, 'mbOrder') === 'bay' ? 'YOU’RE IN BAY THREE. YOU’RE NOT, THOUGH, ARE YOU? I CAN HEAR YOU HERE.' : 'YOU’VE ORDERED. IT’S AT THE HATCH. IT’S ROUND THE SIDE, IT’S GOT PINCH IN IT.') },
    r1: { text: 'IS THAT THE SMALL CART?', options: [{ text: 'It is. The usual, please.', next: 'r2' }, { text: 'Just saying hello.', next: 'r3' }] },
    r2: { text: 'NINE SALADS. LOVELY. GO ROUND!', effect: order('in') },
    r3: { text: 'HELLO! THAT’S TWO MARKS. I’M JOKING. I THINK I’M JOKING. KIT! IS IT TWO MARKS?' },
  },
};
const paid = (g: GameApi) => { const first = !g.flag('mbRode'); if (g.marks >= 9) g.addMarks(-9); g.give('mb_pie', 1); g.setFlag('mbOrder', ''); g.setFlag('mbRode', 1); if (first) g.addXp('melee', 400); };
const hatch: DialogueTree = {
  start: (g) => (fl(g, 'mbOrder') === 'bay' ? 'h9' : g.flag('mbRode') ? 'q1' : 'h1'),
  nodes: {
    h1: { text: 'NUMBER FORTY-ONE! Nine salads, a left boot, and “sorry”!', options: [{ text: 'I ordered a pie.', next: 'h2' }, { text: 'Left boot?', next: 'h3' }] },
    h3: { text: 'It says boot. It might be “beet”. It might be me. I’d a list of my own on the back of it.', options: [{ text: 'I ordered a pie.', next: 'h2' }] },
    h2: { text: 'One pie? Just the one? Off the front of the menu? Nobody orders that through the tube. You’d never get it.', options: [{ text: 'I can see that.', next: 'h4' }, { text: 'They’re right behind you.', next: 'h5' }] },
    h5: { text: 'Those are for the people inside. You’re outside. If I gave you an inside one, where would it stop?', next: 'h4' },
    h4: { text: 'I’ll have to have one done fresh. Could you pull round to bay three?', options: [{ text: 'What’s wrong with bays one and two?', next: 'h6' }, { text: 'Bay three it is.', next: 'h7' }] },
    h6: { text: 'Nobody’s ever asked me that. It’s just always been three.', next: 'h7' },
    h7: { text: 'You’ll know it when you’re in it. Kit’ll bring it out. He’ll run. Don’t tell him to run, he just does.', effect: order('bay') },
    h9: { text: 'You want bay three, by the cone. It’s coming. It’s definitely coming.' },
    q1: { text: 'Nine salads! No, hang on. It’s YOU. One pie. I’ve got it here, I had it ready when I heard the wheels.', options: [{ text: '[Take the pie. 9 marks]', effect: paid }, { text: 'I don’t have wheels, Pinch.', next: 'q2' }] },
    q2: { text: 'I know. I know you don’t. I’ve never said.', options: [{ text: '[Take the pie. 9 marks]', effect: paid }] },
  },
};
const bay: DialogueTree = {
  start: () => 'k1',
  nodes: {
    k1: { speaker: 'narrator', text: 'A boy in a yellow cap comes round the corner at a flat run. He’s holding a bag out in front of him, as though it might go off.', next: 'k2' },
    k2: { text: 'Pie? Is it pie? Small cart, hungry?', options: [{ text: 'That’s me.', next: 'k3' }] },
    k3: { text: 'I looked in the bag. I’m not meant to. Only I’ve worked here since the summer, and I’ve never once seen one come out right. And it’s a PIE. It’s the pie you said.', options: [{ text: 'Is that so unusual?', next: 'k4' }, { text: 'You’ve made my day, Kit.', next: 'k5' }] },
    k4: { text: 'We’ve got a bell for it. It’s still in its wrapper.', next: 'k5' },
    k5: { text: 'Please don’t tell Pinch how we did it. He’ll only want to do it again. That’s nine marks.', options: [{ text: '[Take the pie. 9 marks]', effect: (g) => { paid(g); g.toast('It’s a pie. It’s hot. It’s what you asked for. You feel a bit odd about it.'); } }] },
  },
};

// ---------------------------------------------------------------- Inside

const kit: DialogueTree = {
  start: (g) => (fl(g, 'mbKing') === 'told' ? 'v1' : 'a1'),
  nodes: {
    a1: { text: 'HiwelcometoGrabbitandGoI’mKitI’mtheAssistanttotheAssistantManagerhowcanImakeithot.', options: [{ text: 'I’d like something hot.', effect: (g) => g.openShop('mb_grabbit') }, { text: 'Breathe, Kit.', next: 'a2' }] },
    a2: { text: 'Thanks. I’m fifteen. I’ve got KEYS.', options: [{ text: 'Where’s the Assistant Manager?', next: 'a3' }, { text: 'Where’s the Manager?', next: 'a4' }] },
    a3: { text: 'On her break. It’s quite a long break. I think she’s gone home, to be honest. I think she went in March.', options: [{ text: 'So you’re in charge?', next: 'a5' }] },
    a4: { text: 'There isn’t one. There’s a picture of one. We dust it.', options: [{ text: 'So you’re in charge?', next: 'a5' }] },
    a5: { text: 'I hadn’t thought of it like that. Oh, no. Oh, no, I AM.', options: [{ text: 'You’re doing very well.', next: 'a6' }] },
    a6: { text: 'I was Hand of the Month in September. Pinch was October. There’s only the two of us, so we take it in turns. It’s still nice, though.' },
    v1: { text: 'That man with the King’s face on came back! He did the voice again. He’s really good. He did the bins. What can I make hot?', options: [{ text: 'Something hot, please.', effect: (g) => g.openShop('mb_grabbit') }, { text: 'I’m fine, Kit.' }] },
  },
};
const dorrit: DialogueTree = {
  start: (g) => (fl(g, 'mbKing') === 'cloth' ? 'v1' : 'a1'),
  nodes: {
    a1: { text: 'Mind, love. It’s wet.', options: [{ text: 'It looks clean to me.', next: 'a2' }] },
    a2: { text: 'It’s been clean since the spring after I started. That’s eleven years. Nobody’s told me to stop.', options: [{ text: 'There’s other tables.', next: 'a3' }, { text: 'Doesn’t it drive you mad?', next: 'a3' }] },
    a3: { text: 'They do those with a mop. I do this one.', options: [{ text: 'Why this one?', next: 'a4' }] },
    a4: { text: 'It was the Plough, this place, when it was a place. They kept the one table, because it wouldn’t go through the door. My Stanley asked me to marry him at it. He’d his elbow in the gravy.', next: 'a5' },
    a5: { text: 'So I keep it nice. He’d have said I was fussing.' },
    v1: { text: 'He came again Thursday, in his mask. He still can’t wring out a cloth. I sat there, where I sat then, and I’d a cup of tea, and I didn’t do anything. An hour! I’d forgotten you could.' },
  },
};
const ned: DialogueTree = { start: () => 'a1', nodes: {
  a1: { text: 'You haven’t seen a little girl come out of that slide, have you?', options: [{ text: 'When did she go in?', next: 'a2' }] },
  a2: { text: 'Noon. It’s all right, she’s shouting. She says she lives there now. I’ve passed her up a pie.', options: [{ text: 'What’s all this on the table?', next: 'a3' }] },
  a3: { text: 'You get half a knight in every Glad Box. You want the other half, so you get another box. That’s the left half. That’s the left half. They’re all the left half. I’ve spent ninety marks, and I’ve got eleven men with one leg each.' },
} };

// ================================================================ Old Money

const gate: DialogueTree = { start: (g) => (g.flag('omTie') ? 'b1' : 'a1'), nodes: {
  a1: { text: 'Name?', options: [{ text: '[Give your name]', next: 'a2' }, { text: 'What’s it for?', next: 'a3' }] },
  a3: { text: 'The list. You’ve got to be on the list, or you can’t come in. Name?', options: [{ text: '[Give your name]', next: 'a2' }] },
  a2: { text: 'You’re not on it.', options: [{ text: 'Is anybody on it?', next: 'a4' }, { text: 'Could you put me on it?', next: 'a5' }] },
  a5: { text: 'I’m not allowed to write on it. I’m only allowed to look.', options: [{ text: 'Is anybody on it?', next: 'a4' }] },
  a4: { speaker: 'narrator', text: 'They turn it round. It’s a very good piece of paper. There’s nothing on it at all.', next: 'a6' },
  a6: { text: 'They all go round the barrier, over the grass. I shout. They wave. It works out quite well, really. There’s a path.' },
  b1: { text: 'That’s a club tie. I can’t ask you anything, in that tie. Good afternoon.' },
} };
const steward: DialogueTree = { start: (g) => (!g.flag('omTie') ? 'a1' : g.flag('golfAce') ? 'c1' : 'b1'), nodes: {
  a1: { text: 'We do ask for a jacket.', options: [{ text: 'I’ve got armour.', next: 'a2' }, { text: 'I’ve got a sword.', next: 'a3' }] },
  a2: { text: 'Is it a BLAZER?', options: [{ text: 'It’s got buttons on it.', next: 'a4' }] },
  a3: { text: 'Most of the members have. It’s over the fireplace. And under it there’s a jacket.', options: [{ text: 'What if I haven’t got one?', next: 'a4' }] },
  a4: { text: 'I’ll lend you the tie. Everybody’s worn it. I’ve never seen one of them in a jacket, if I’m honest. I just like to ask.', effect: (g) => g.setFlag('omTie', 1), next: 'b1' },
  b1: { text: 'Will you be playing?', options: [{ text: 'How does it go?', next: 'b2' }, { text: 'Who built a golf course in a castle?', next: 'b4' }, { text: 'Not today.' }] },
  b2: { text: 'There’s a small ball, and a long way off there’s a small hole. You hit the one until it’s in the other. You’ve four clubs. The long one goes furthest. The little one’s for when you’re nearly there, and that’s when it goes wrong.', next: 'b3' },
  b3: { text: 'Hold it back for harder. Watch the flag for the wind. Don’t hit anybody, and if you do, it’s FORE. You shout it after, mostly. It starts at the back door.' },
  b4: { text: 'It was the jousting. Only people kept being hurt, and it was over so quickly. This way they’re out for four hours, and they only hurt themselves.' },
  c1: { text: 'In ONE? You did it in ONE? I’ve worked here nineteen years. I’ve had to go and sit down. I AM sitting down. I’m sitting down inside.' },
} };
const coral: DialogueTree = { start: () => 'a1', nodes: {
  a1: { text: 'What’ll it be? There’s water, there’s water with a lemon near it, and there’s the one the members have.', options: [{ text: 'What do the members have?', next: 'a2' }, { text: 'Let’s see it.', effect: (g) => g.openShop('om_bar') }] },
  a2: { text: 'It’s the water. It’s forty marks. They say they can taste the difference, and I expect they can. It’s about thirty-nine marks.', options: [{ text: 'I’ll have a look.', effect: (g) => g.openShop('om_bar') }, { text: 'I’ll stay thirsty.' }] },
} };
const fenella: DialogueTree = { start: (g) => (Number(g.flag('buggySunk') ?? 0) > 1 ? 'c1' : g.flag('buggySunk') ? 'b1' : 'a1'), nodes: {
  a1: { text: 'Fifteen marks, and bring it back. Or don’t. They find their own way home, mostly.', options: [{ text: 'How do you drive one?', next: 'a2' }, { text: 'Can it swim?', next: 'a3' }] },
  a2: { text: 'Same as a horse, only it’s not pleased to see you. It goes where you point it. If it whistles, that’s good. If it stops whistling, get out.', options: [{ text: 'Can it swim?', next: 'a3' }] },
  a3: { text: 'It can’t swim. You’re the fourth today that’s asked me. Why’s everybody ask that? What are you all PLANNING?' },
  b1: { text: 'One sank. I heard it from here. I’m not saying it was you. You’re just very damp.' },
  c1: { text: (g) => `That’s ${g.flag('buggySunk')} of mine at the bottom of something. I’ve started a board. Hire another, I don’t mind. I get paid by the buggy.` },
} };
const pike: DialogueTree = { start: () => 'a1', nodes: {
  a1: { text: 'I saw you. Nine minutes ago. You slowed down.', options: [{ text: 'I was looking at the dragon.', next: 'a2' }, { text: 'Is that a crime?', next: 'a3' }] },
  a3: { text: 'It’s in the book. Everything’s in the book. “Stranger. Slowed.” Were you looking at the dragon?', options: [{ text: 'I was.', next: 'a2' }] },
  a2: { text: 'It’s only a fountain. It was four of them, really. The real ones. Orme’s Gap was the last, and she’d have had my arm off, and do you know, I’ve never been so happy in my life.', next: 'a4' },
  a4: { text: 'And they gave me the house. And today I wrote to a man about his hedge.', options: [{ text: 'You could go back out.', next: 'a5' }, { text: 'Was it a good letter?', next: 'a6' }] },
  a5: { text: 'I’m sixty-eight. My knee tells me when it’s Wednesday.', next: 'a7' },
  a6: { text: 'It was a very good letter. I said “furthermore”. I frightened him.', next: 'a7' },
  a7: { text: 'You go on. I’ve got to write you down. You’ve STOPPED, now.' },
} };
const arthur: DialogueTree = { start: () => 'a1', nodes: {
  a1: { text: 'Is that one number five?', options: [{ text: 'It’s got a number on it.', next: 'a2' }] },
  a2: { text: 'They’ve all got a number on. I only remember it’s the one with the door.', options: [{ text: 'How long have you lived here?', next: 'a3' }] },
  a3: { text: 'Since the spring. I’ve been going in at that one. There’s a lady there, and three children, and they give me my supper.', options: [{ text: 'Is it your house?', next: 'a4' }] },
  a4: { text: 'I don’t think so. I hadn’t got any children. They’re very nice about it. The middle one’s teaching me to whistle.', next: 'a5' },
  a5: { text: 'I’ll find it, one of these days. I’m not looking quite as hard as I was.' },
} };

// ---------------------------------------------------------------- Lowering the Tone

const dame: DialogueTree = {
  start: (g) => { const s = at(g, T), e = fl(g, 'omLetter'); return !s ? 'a1' : s === 'nell' ? 'w1' : s === 'dame' ? (e === 'true' ? 't1' : e === 'kind' ? 'k1' : 's1') : e === 'true' ? 'y1' : e === 'kind' ? 'y2' : 'y3'; },
  nodes: {
    a1: { text: 'You. Are you with them?', options: [{ text: 'With who?', next: 'a2' }] },
    a2: { text: 'The Crumbs. At the north end. They WON it. In a raffle. They’d gone in for the ham.', options: [{ text: 'Good for them.', next: 'a3' }, { text: 'What have they done?', next: 'a3' }] },
    a3: { text: 'Look at the battlements! There’s a line across the battlements, and on it there are PANTS. I can see them from my breakfast. It lowers the tone.', options: [{ text: 'Have you talked to them?', next: 'a4' }] },
    a4: { text: 'One doesn’t talk to people. One writes. I’ve written. I’ve been nine days writing it, and nobody will take it up there.', options: [{ text: 'I’ll take it.', next: 'a5' }, { text: 'It’s only washing.' }] },
    a5: { text: 'Put it into her hand. Don’t stay. I’m told they offer people things.', effect: (g) => { g.give('om_letter', 1); g.setStage(T, 'nell'); } },
    w1: { text: 'Have you given it to her? What did her face do?' },
    t1: { speaker: 'narrator', text: 'She’s looking up at the Crumbs’. There’s nothing on the battlements now but battlements.', next: 't2' },
    t2: { text: 'They took it in. All of it. The same afternoon.', options: [{ text: 'It’s what you asked for.', next: 't3' }, { text: 'Aren’t you pleased?', next: 't3' }] },
    t3: { text: 'I used to know what day it was. The big sheets were Monday. The boy’s football things were Saturday. I’ve sat here since breakfast, and it could be any day at all.', next: 't4' },
    t4: { text: 'I’ve lived here nine years, and that’s the only house where I knew what anybody was DOING.', options: [{ text: 'You could write another letter.', next: 't5' }, { text: 'You could go and tell them.', next: 't5' }] },
    t5: { text: 'I have done. It took me four minutes. It says “Please”. And it’s got two of my good sheets wrapped round it, because I haven’t got a line. Would you run up with it? No. Give it back. I’ve got legs.', effect: pay(T, 180, 900) },
    k1: { text: 'What did you SAY to them? They came to the door. All of them! With a CAKE!', options: [{ text: 'What did you do?', next: 'k2' }] },
    k2: { text: 'I hadn’t got enough cups. I’ve got forty rooms, and I’d got one cup. The little one had his out of a vase.', next: 'k3' },
    k3: { text: 'She thanked me for my letter. She said nobody’d ever written to her before. She’s going to have it framed.', options: [{ text: 'Did you tell her what it said?', next: 'k4' }, { text: 'You could let her.', next: 'k4' }] },
    k4: { text: 'I opened my mouth to. And the boy asked if I’d like to see him do a handstand.', next: 'k5' },
    k5: { text: 'If that woman ever learns to read, I shall have to move. Get me some cups, would you? No, I’ll go. I’ll get eight.', effect: pay(T, 180, 900) },
    s1: { text: 'She sent it BACK? Unopened? She said WHAT?', options: [{ text: 'She said to come and say it.', next: 's2' }] },
    s2: { text: 'I did. I went up there. I’d got it all ready, all the way up the road. And she put a wet sheet in my arms and said, “Hold that end, would you, love?”', next: 's3' },
    s3: { text: 'So I held it. It’s quite a knack. You have to walk towards each other.', options: [{ text: 'Did you tell her about the tone?', next: 's4' }] },
    s4: { text: 'I told her she wanted more pegs. She said come Thursday, that’s towels. I’ve bought a hat for it.', effect: pay(T, 180, 900) },
    y1: { text: 'It’s Monday. Look at that! You could see it from the sea!' },
    y2: { text: 'I can’t stop. I’ve got eight for tea. I’ve got EIGHT.' },
    y3: { text: 'It’s all in the corners. People don’t know. I didn’t.' },
  },
};
const nell: DialogueTree = {
  start: (g) => { const s = at(g, T), e = fl(g, 'omLetter'); return s === 'nell' ? 'a1' : s === 'dame' ? 'w1' : s === 'done' ? (e === 'true' ? 'y1' : e === 'kind' ? 'y2' : 'y3') : 'z1'; },
  nodes: {
    z1: { text: 'Come in, if you’re coming! Mind the moat, he’s got his boats in it. Have you eaten? You haven’t eaten.', options: [{ text: 'You won all this?', next: 'z2' }, { text: 'I’m only looking.' }] },
    z2: { text: 'In a raffle! Ted wanted the ham. We’ve got eleven bedrooms. We sleep in the two, they’re all frightened of the others.', options: [{ text: 'What are the neighbours like?', next: 'z3' }] },
    z3: { text: 'Shy. I’ve asked them all in, and they look at their shoes. There’s one lives in the broken one, on her own, looks up here every morning. I wave. I think it’s her eyes.' },
    a1: { text: 'For me? A letter? With a WAX thing on? Ted. TED! We’ve got a letter!', options: [{ text: 'It’s from Dame Ottoline.', next: 'a2' }] },
    a2: { speaker: 'narrator', text: 'She holds it by the edges, and looks at it for some time. Then she holds it out to you.', next: 'a3' },
    a3: { text: 'I never got my reading. There were nine of us, and I’d the babies. What’s she say? Is it nice? It’s such lovely writing.', options: [
      { text: '[Read her what it says]', next: 'r1' }, { text: '[Read her something else]', next: 'r2' }, { text: 'She ought to tell you herself.', next: 'r3' },
    ] },
    r1: { text: '“An eyesore, Madam, and I am obliged to look at it. I ask you to consider what sort of person hangs out their washing on a castle.”', speaker: 'narrator', next: 'r1b' },
    r1b: { text: 'Oh. Well, it’s only where it’s windy.', next: 'r1c' },
    r1c: { text: 'I thought she was waving. Ted! Leave that, love. Come and help me get it in.', effect: (g) => { g.take('om_letter', 1); g.setFlag('omLetter', 'true'); g.setStage(T, 'dame'); g.deed?.({ id: 'omLetter', note: 'Read Nell Crumb a cruel letter, just as it was written.', tr: { honesty: 2 } }); } },
    r2: { text: 'You look at “eyesore”, and you look at Nell. You say it says that Dame Ottoline’s lived here for nine years, and would like to know her neighbours.', speaker: 'narrator', next: 'r2b' },
    r2b: { text: 'I KNEW it. I said to Ted, that woman’s lonely. Doesn’t it go on, though, for just that?', options: [{ text: 'She’s put it several ways.', next: 'r2c' }] },
    r2c: { text: 'We’ll go down. We’ll all go down. Ted, get the big cake! And put some trousers on, we’re going OUT!', effect: (g) => { g.take('om_letter', 1); g.setFlag('omLetter', 'kind'); g.setStage(T, 'dame'); g.deed?.({ id: 'omLetter', note: 'Read Nell Crumb a kinder letter than the one she’d been sent.', tr: { compassion: 2, deception: 1 } }); } },
    r3: { text: 'Is it bad, then?', options: [{ text: 'It’s long.', next: 'r3b' }] },
    r3b: { text: 'If it’s long, it’s bad. You take it back to her, with the wax on. Tell her I’m in all day, and she can come and say it, and there’ll be tea. I don’t bite. Ted does, but only his nails.', effect: (g) => { g.take('om_letter', 1); g.setFlag('omLetter', 'self'); g.setStage(T, 'dame'); g.deed?.({ id: 'omLetter', note: 'Sent Dame Ottoline’s letter back, and told her to say it herself.', tr: { courage: 1, honesty: 1 } }); } },
    w1: { text: (g) => (fl(g, 'omLetter') === 'true' ? 'We’ve got it on the banisters. It’ll dry. It’ll just take till Friday.' : fl(g, 'omLetter') === 'kind' ? 'Have you seen Ted’s good trousers? We’re going VISITING.' : 'Is she coming? I’ve got the kettle on. Is she coming, or is she writing?') },
    y1: { text: 'She came up herself! With sheets! Silk, they are, I’m frightened to peg them. She said would I put ours back where they were. She said PLEASE.' },
    y2: { text: 'She’s got a cup for each of us now, with our names underneath. And she’s teaching me my letters! I’ve asked her to start me on that one in the frame. She went ever such a funny colour.' },
    y3: { text: 'You wouldn’t think it to look at her, but she’s got a lovely strong arm. We did nine sheets. She laughed at Ted’s pants. Not nastily. They’re funny pants.' },
  },
};

// ================================================================ The Castle

const rodney: DialogueTree = { start: () => 'a1', nodes: {
  a1: { text: 'Halt! Have you booked?', options: [{ text: 'To get into a castle?', next: 'a2' }, { text: 'Yes.', next: 'a3' }] },
  a2: { text: 'It’s open ten till four. It used to be you’d want a ram, and ladders. Now it’s four marks, and they’ve stopped taking it.', options: [{ text: 'So can I go in?', next: 'a4' }] },
  a3: { text: 'You haven’t. Nobody has. I wouldn’t know where you’d do it.', options: [{ text: 'So can I go in?', next: 'a4' }] },
  a4: { text: 'Everybody can go in. That’s what I can’t get used to. I did three years learning how to stop people.' },
} };
const wendeline: DialogueTree = { start: () => 'a1', nodes: {
  a1: { text: 'And on my left, the PAST! Are you with the tour?', options: [{ text: 'Is there a tour?', next: 'a2' }, { text: 'How old’s the castle?', next: 'a3' }] },
  a2: { text: 'There’s me. I walk, and I hold this stick up, and I find that people collect.', options: [{ text: 'How old’s the castle?', next: 'a3' }] },
  a3: { text: 'Eight hundred years! That’s the stones. The stones are eight hundred years old. They’ve been a castle for about forty.', options: [{ text: 'Who’s the statue?', next: 'a4' }, { text: 'Does the King live here?', next: 'a5' }] },
  a4: { text: 'The King’s great grandfather. He stood on the hill and said, “This’ll do.” It’s carved over the gate. It’s very moving, in the original. It was in the original that he said it.', options: [{ text: 'Does the King live here?', next: 'a5' }] },
  a5: { text: 'Somewhere! We’re not to say. But if you look up at the tower, about six, you’ll see somebody putting the milk out.' },
} };
const tapsell: DialogueTree = { start: () => 'a1', nodes: {
  a1: { text: 'Have you taken a number?', options: [{ text: 'No.', next: 'a2' }, { text: 'What number are they on?', next: 'a3' }] },
  a2: { text: 'Then you’re four thousand and twelve. Do keep hold of it.', options: [{ text: 'What number are they on?', next: 'a3' }] },
  a3: { text: (g) => (fl(g, 'mbKing') === 'fifteen' && at(g, K) === 'done' ? 'Nineteen. NINETEEN. I’ve had to send out for a second nail to hang them on.' : 'Fourteen. We’ve been on fourteen since the old King. It’s a good number. We know where we are with it.'), options: [{ text: 'Could I just talk to him?', next: 'a4' }, { text: 'I’ll wait.' }] },
  a4: { text: 'Oh, anybody can talk to him. He’s just there. It’s only if you want something that you need a number.' },
} };
const ambrose: DialogueTree = { start: (g) => (fl(g, 'mbKing') === 'fifteen' && (at(g, K) === 'back' || at(g, K) === 'done') ? 'v1' : 'a1'), nodes: {
  a1: { text: 'Are you fourteen?', options: [{ text: 'I’m four thousand and twelve.', next: 'a2' }] },
  a2: { text: 'Ah. I’m fifteen.', options: [{ text: 'You’re next!', next: 'a3' }] },
  a3: { text: 'I’ve been next for thirty-one years. I was forty. It’s a position, being next. People nod.', options: [{ text: 'What did you come about?', next: 'a4' }] },
  a4: { text: 'A bridge. There’s a stream at the bottom of our lane, and my daughter had to go round by the mill to get to her school. I thought I’d ask if they’d put a plank over.', next: 'a5' },
  a5: { text: 'She’s thirty-eight. She’s got a boat.' },
  v1: { text: 'He came down off the step. HE did. He said, “Who’s fifteen?” and I couldn’t stand up, I’d gone to sleep from the knees. So he sat down on the floor. And we did the plank. He’s drawn it himself. It’s a bit wide.' },
} };

const maskPay = (g: GameApi) => { if (g.marks >= 12) g.addMarks(-12); g.give('mb_mask', 1); g.setStage(K, 'out'); };
const gerald: DialogueTree = {
  start: (g) => { const s = at(g, K), e = fl(g, 'mbKing'); return !s ? 'a1' : s === 'mask' ? 'w1' : s === 'done' ? (e === 'told' ? 'y1' : e === 'cloth' ? 'y2' : 'y3') : 'w2'; },
  nodes: {
    a1: { text: 'Hello. I’m the King. You don’t have to do anything about it.', options: [{ text: 'Your Majesty.', next: 'a2' }, { text: 'What’s it like?', next: 'a3' }] },
    a2: { text: 'Gerald. It’s on the mugs. What did you come up by? The road? Did you come past Grabbit & Go?', next: 'a4' },
    a3: { text: 'Draughty. Did you come up through the town? Did you come past Grabbit & Go?', next: 'a4' },
    a4: { text: 'You can smell it up here, when it’s in the south. I’ve ruled this island for twenty-six years, and I’ve never bought a pie.', options: [{ text: 'You could send somebody.', next: 'a5' }, { text: 'You could just go.', next: 'a6' }] },
    a5: { text: 'I did once. It came on a silver thing, and they’d taken the pastry off for me. They’d thought it was the packaging.', next: 'a6' },
    a6: { text: 'I want to stand in a queue. I want somebody to say “Next”, and it’s me, and they don’t look up. I can’t go like this. They’d put a carpet down.', options: [{ text: 'You need a disguise.', next: 'a7' }, { text: 'I don’t think I can help.' }] },
    a7: { text: 'They sell my face in the gift shop. Card, with a bit of elastic. Half the town’s got one on by Saturday. Nobody’d look twice at a man with the King’s face, if it was a bad one.', next: 'a8' },
    a8: { text: 'Only I can’t buy it. It’s Maureen on the till. Would you? I’ll meet you down there. I’ll go out by the cabbages.', effect: (g) => g.setStage(K, 'mask') },
    w1: { text: 'Have you got it? Did she say anything? She’ll have said something.' },
    w2: { text: 'Shh. I’m not here. I’m at Grabbit & Go. That’s where I am.' },
    y1: { text: 'I do the bins now, Thursdays. I told the lad twice more who I was. He says it’s uncanny, and would I do it at his mum’s birthday.' },
    y2: { text: 'You have to fold it, before you wring it. Did you know? Nobody’s ever told me I was doing something wrong before. She told me nine times.' },
    y3: { text: 'I’ve done five of them this week! They don’t want much, do they? I’d got it into my head they’d all want something enormous.' },
  },
};
const maureen: DialogueTree = {
  start: (g) => { const s = at(g, K), e = fl(g, 'mbKing'); return s === 'mask' ? 'a1' : s === 'back' ? 'b1' : s === 'done' ? (e === 'told' ? 'y1' : e === 'cloth' ? 'y2' : 'y3') : 'z1'; },
  nodes: {
    z1: { text: 'Mugs, tea cloths, King on a stick. Everything’s got his face on. I’ve gone off it, a bit.', options: [{ text: 'You run the shop?', next: 'z2' }, { text: 'Let’s have a look.', effect: (g) => g.openShop('mb_gifts') }] },
    z2: { text: 'I’m the Queen, love. Somebody’s got to keep the roof on. It’s four acres of roof. He waves, and I sell the waving.', options: [{ text: 'Let’s have a look.', effect: (g) => g.openShop('mb_gifts') }, { text: 'I’ll let you get on.' }] },
    a1: { text: 'A mask? Just the one? For a party, is it?', options: [{ text: 'It’s for a friend.', next: 'a2' }, { text: 'It’s for the King.', next: 'a3' }] },
    a3: { text: 'I know who it’s for. He’s been stood by the south window with his mouth open since Tuesday.', next: 'a4' },
    a2: { text: 'Has your friend got a bit of egg on his collar? He’s been stood by the south window with his mouth open since Tuesday.', next: 'a4' },
    a4: { text: 'Take the small one. The big one gives him a neck. Twelve marks. And make him wear his scarf, and don’t tell him I knew. He’s never had a secret before, he’ll be so pleased.', options: [{ text: '[Take the mask. 12 marks]', effect: maskPay }] },
    b1: { text: 'He’s back. He came in through the cabbages. He’s got gravy on his ear, and he’s told me he was in the library. What happened?', options: [{ text: '[Tell her about the clapping]', next: 'b2', cond: (g) => fl(g, 'mbKing') === 'told' }, { text: '[Tell her about the table]', next: 'b3', cond: (g) => fl(g, 'mbKing') === 'cloth' }, { text: '[Tell her about number fifteen]', next: 'b4', cond: (g) => fl(g, 'mbKing') === 'fifteen' }] },
    b2: { text: 'He told them he was the King, and they CLAPPED? Oh, that’s the nicest thing I ever heard. Twenty-six years he’s been frightened he wasn’t doing it right.', next: 'b5' },
    b3: { text: 'He wiped a table. He’s never wiped his own chin. And he’s going back? To wipe it again?', next: 'b5' },
    b4: { text: 'I wondered what the noise was. They’re on sixteen! I’ve had Tapsell in here in tears, asking if we’ve got any more numbers.', next: 'b5' },
    b5: { text: 'We’ve only the three rooms, you know, up there. The rest of it’s just to be looked at. I think he’d got to thinking he was, too. Here. That’s out of the till, and don’t argue.', effect: pay(K, 220, 1000) },
    y1: { text: 'He practises in the glass. “Hi, welcome to Grabbit and Go.” He’s getting it quite fast.' },
    y2: { text: 'He did our table last night. I’ve never seen such a mess. I had to go in the other room, I was that proud.' },
    y3: { text: 'He’s late for his tea every night now. “I’ve only got four hundred and six to go, Maureen.” I keep it warm.' },
  },
};
/** Him, with his own face on over his own face. */
const gerry: DialogueTree = {
  start: () => 'a1',
  nodes: {
    a1: { speaker: 'narrator', text: 'There’s a man by the till in a good coat and a card mask of the King. Under the edge of the mask, the chin’s the same. Nobody’s looked at him once.', next: 'a2' },
    a2: { text: 'I queued! There were two in front, and one of them PUSHED IN. And then he said “Next”. Did you hear him? He never looked up!', options: [{ text: 'Did you get your pie?', next: 'a3' }] },
    a3: { text: 'I got a salad. There’s a pie under it. It’s burnt my whole mouth. It’s the best thing I’ve ever eaten.', next: 'a4' },
    a4: { text: 'He asked me for a name, for the bag. I said Gerald. He said, “Like the King?” And I said yes. And he said, “Is he any good?”', options: [{ text: 'What did you say?', next: 'a5' }] },
    a5: { text: 'I said I didn’t know. I don’t. Nobody ever says. They bow, and you can’t tell anything from the top of a head.', next: 'a6' },
    a6: { text: 'I’ve got till the gate shuts. I’m here, and nobody knows me. What would you do with it?', options: [
      { text: 'Tell them who you are.', next: 't1' },
      { text: 'Give that woman a hand with her table.', next: 'c1' },
      { text: 'There’s a man in your hall who’s been next for thirty-one years.', next: 'f1' },
    ] },
    t1: { speaker: 'narrator', text: 'He climbs on a stool, and takes off the mask. “I AM YOUR KING,” he says. It goes very quiet. Then Kit starts to clap.', next: 't2' },
    t2: { speaker: 'narrator', text: '“That’s BRILLIANT,” says Kit. “You’ve even got the nose.” They’re all clapping. Somebody wants him to do the wave.', next: 't3' },
    t3: { text: 'They liked me. They don’t think it’s me, and they LIKED me. He’s offered me Thursdays!', effect: (g) => { g.take('mb_mask', 1); g.setFlag('mbKing', 'told'); g.setStage(K, 'back'); } },
    c1: { speaker: 'narrator', text: 'He goes over. He asks Dorrit if he might have a go, and she looks at him for a bit, and gives him the cloth. He does it very badly. She tells him so.', next: 'c2' },
    c2: { speaker: 'narrator', text: 'Then she does something she hasn’t done for eleven years. She sits down at it.', next: 'c3' },
    c3: { text: 'I’ve missed a bit. She says I’ve missed a lot of it. I’m to come back on Thursday, and bring my own cloth!', effect: (g) => { g.take('mb_mask', 1); g.setFlag('mbKing', 'cloth'); g.setStage(K, 'back'); } },
    f1: { text: 'Thirty-one years? For ME? What does he want?', options: [{ text: 'A plank.', next: 'f2' }, { text: 'Go and ask him.', next: 'f2' }] },
    f2: { speaker: 'narrator', text: 'He looks at his pie. He wraps what’s left of it in the bag, and puts it in his coat.', next: 'f3' },
    f3: { text: 'I thought they did it. I thought somebody was DOING them. I’ve got to go. Tell Maureen I’ll be late for my tea.', effect: (g) => { g.take('mb_mask', 1); g.setFlag('mbKing', 'fifteen'); g.setStage(K, 'back'); } },
  },
};

// ================================================================ Three on a jetty (the way in from Hollin Ford)

const judge: DialogueTree = { start: () => 'a1', nodes: {
  a1: { text: 'We get one a month, about. They always look so surprised. It’s the privy, isn’t it? At Hollin Ford?', options: [{ text: 'You KNOW about it?', next: 'a2' }] },
  a2: { text: 'We’ve written to them. They’ve written back. They say there’s nothing wrong with it at their end.' },
} };

const quests: Record<string, QuestDef> = {
  [K]: {
    id: K, name: 'A Pie Out', region: 'serra', depth: 'quest',
    notes: (g, s) => ({
      mask: 'King Gerald’s ruled Much Better for twenty-six years, and he’s never bought a pie. He wants to go and queue for one, as nobody in particular. They sell masks of him in his own gift shop.',
      out: 'I’ve got the mask. The Queen knew who it was for. He’s slipped out by the cabbages, and he’ll be at Grabbit & Go.',
      back: fl(g, 'mbKing') === 'told' ? 'He told them he was the King, and nobody believed him. They clapped. He’s never been so pleased. The Queen will want to know why he’s got gravy on his ear.' : fl(g, 'mbKing') === 'cloth' ? 'He wiped Dorrit’s table, badly, and she sat down at it for the first time in eleven years. The Queen will want to know where he’s been.' : 'He’s gone back up to see number fifteen. He left half his pie. The Queen will want to know what’s going on in the hall.',
      done: fl(g, 'mbKing') === 'told' ? 'The King does the bins at Grabbit & Go on Thursdays. They think he’s a very good likeness.' : fl(g, 'mbKing') === 'cloth' ? 'The King goes down on Thursdays and wipes a table, so that Dorrit can sit at it.' : 'They’ve got past fourteen. The King’s doing them himself, one at a time, sitting on the floor.',
    } as Record<string, string>)[s ?? ''] ?? '',
    objectives: (_g, s) => (s === 'mask' ? [{ text: 'Buy a mask of the King, in the Castle’s gift shop', marker: 'mb_maureen' }] : s === 'out' ? [{ text: 'Find the King at Grabbit & Go', marker: 'mb_gerry' }] : s === 'back' ? [{ text: 'Tell the Queen, in the gift shop', marker: 'mb_maureen' }] : []),
    marks: (_g, s): Marks => (!s ? { mb_gerald: '!' } : s === 'mask' || s === 'back' ? { mb_maureen: '?' } : s === 'out' ? { mb_gerry: '?' } : {}),
    walk: { cast: ['mb_gerald', 'mb_maureen', 'mb_gerry'] },
  },
  [T]: {
    id: T, name: 'Lowering the Tone', region: 'serra', depth: 'quest',
    notes: (g, s) => ({
      nell: 'The Crumbs won their castle in a raffle, and they hang their washing on the battlements. Dame Ottoline’s been nine days writing them a letter about it. I’m to put it in Nell Crumb’s hand.',
      dame: fl(g, 'omLetter') === 'true' ? 'Nell can’t read. I read it to her, just as it was. She’s taken the washing in. Dame Ottoline’s got what she wanted.' : fl(g, 'omLetter') === 'kind' ? 'Nell can’t read. I read her a different letter, and it was a good deal nicer. The whole family’s gone down to see Dame Ottoline, with a cake.' : 'Nell’s sent it back with the wax still on. If Dame Ottoline’s got something to say, she can come and say it, and there’ll be tea.',
      done: fl(g, 'omLetter') === 'true' ? 'The washing’s back on the battlements, and two of the sheets are silk. Dame Ottoline knows what day it is again.' : fl(g, 'omLetter') === 'kind' ? 'Dame Ottoline’s bought eight cups. Nell’s having the letter framed.' : 'Dame Ottoline does towels on Thursdays. It’s all in the corners.',
    } as Record<string, string>)[s ?? ''] ?? '',
    objectives: (_g, s) => (s === 'nell' ? [{ text: 'Give the letter to Nell Crumb, at the north end of the lake', marker: 'om_nell' }] : s === 'dame' ? [{ text: 'See how Dame Ottoline’s taken it', marker: 'om_dame' }] : []),
    marks: (_g, s): Marks => (!s ? { om_dame: '!' } : s === 'nell' ? { om_nell: '?' } : s === 'dame' ? { om_dame: '?' } : {}),
    walk: { cast: ['om_dame', 'om_nell'] },
  },
};

const L = {
  kit: look({ skin: '#dcb090', hair: '#8a5a30', freckles: true, tunic: '#c8322a', trim: '#ffe08a', hat: 'cap', hatColor: '#ffe08a', build: 0.8, height: 0.94, age: 0.06 }),
  dorrit: look({ frame: 'f', skin: '#d8a888', hair: '#d8d4cc', hairStyle: 2, tunic: '#c8322a', trim: '#ffe08a', trousers: '#5a4a4a', apron: true, build: 1.04, age: 0.82, lashes: true }),
  ned: look({ skin: '#b8805a', hair: '#2a1e18', facial: 1, tunic: '#5a7a8a', trim: '#e8dcc0', build: 1.06, age: 0.36 }),
  gate: look({ skin: '#c89070', hair: '#4a4038', tunic: '#1f2f4a', trim: '#d8b04a', trousers: '#1f2f4a', hat: 'cap', hatColor: '#1f2f4a', build: 1.08, age: 0.5 }),
  steward: look({ skin: '#e0b898', hair: '#8a8480', facial: 2, tunic: '#1f2f4a', trim: '#f4efe2', trousers: '#8a8478', build: 0.92, age: 0.7 }),
  coral: look({ frame: 'f', skin: '#8a5a40', hair: '#1e1612', hairStyle: 4, tunic: '#f4efe2', trim: '#1f2f4a', trousers: '#1f2f4a', apron: true, build: 0.96, age: 0.3, lashes: true }),
  fenella: look({ frame: 'f', skin: '#c8906a', hair: '#a85a2a', hairStyle: 1, freckles: true, tunic: '#5a4632', trim: '#d0a040', trousers: '#3a3430', apron: true, build: 1, age: 0.34, lashes: true }),
  pike: look({ skin: '#d0a080', hair: '#e4e0d6', facial: 3, tunic: '#6a2a2a', trim: '#d8c27a', trousers: '#4a4438', build: 1.22, height: 1.04, age: 0.8 }),
  dame: look({ frame: 'f', skin: '#e4c0a4', hair: '#dcd8d0', hairStyle: 2, tunic: '#4a2a5a', trim: '#e8d8a0', trousers: '#4a2a5a', build: 0.9, height: 1.02, age: 0.86, lashes: true, hat: 'circlet', hatColor: '#d8d0c0' }),
  nell: look({ frame: 'f', skin: '#dca888', hair: '#b86a3a', hairStyle: 1, freckles: true, tunic: '#5a8a6a', trim: '#f4e0b0', trousers: '#6a5a4a', apron: true, build: 1.16, age: 0.42, lashes: true }),
  ted: look({ skin: '#d8a080', hair: '#6a4a30', facial: 1, tunic: '#e8dcc0', trim: '#a8743a', trousers: '#5a6a7a', build: 1.24, age: 0.44 }),
  arthur: look({ skin: '#dcb498', hair: '#c8c0b0', tunic: '#7a6a5a', trim: '#d8c8a0', build: 0.9, age: 0.76 }),
  rodney: look({ skin: '#a8704c', hair: '#1e1814', tunic: '#8a1f2a', trim: '#f4ead0', trousers: '#2c3038', hat: 'band', hatColor: '#d8b04a', build: 1.24, height: 1.06, age: 0.3 }),
  wendeline: look({ frame: 'f', skin: '#e0b494', hair: '#d8a850', hairStyle: 4, tunic: '#3a7a8a', trim: '#f4efe2', trousers: '#3a4a5a', build: 0.96, age: 0.28, lashes: true }),
  tapsell: look({ skin: '#e0bca0', hair: '#3a3430', tunic: '#1c1c20', trim: '#f4efe2', trousers: '#1c1c20', build: 0.86, height: 1.06, age: 0.66 }),
  ambrose: look({ skin: '#c89878', hair: '#e8e4da', facial: 2, tunic: '#6a7a5a', trim: '#d8c8a0', build: 0.94, age: 0.84 }),
  gerald: look({ skin: '#e0b494', hair: '#b8a890', facial: 1, tunic: '#8a1f2a', trim: '#f0d890', trousers: '#4a3a3a', hat: 'circlet', hatColor: '#f0c040', build: 1.18, age: 0.64 }),
  gerry: look({ skin: '#f4e8d8', hair: '#b8a890', facial: 1, tunic: '#5a5046', trim: '#8a8070', trousers: '#4a3a3a', hat: 'cap', hatColor: '#5a5046', build: 1.18, age: 0.64 }),
  maureen: look({ frame: 'f', skin: '#d8a888', hair: '#a8683a', hairStyle: 2, tunic: '#5a6a9a', trim: '#f0d890', trousers: '#3a4260', apron: true, hat: 'circlet', hatColor: '#f0c040', build: 1.12, age: 0.6, lashes: true }),
  judge: look({ frame: 'f', skin: '#a8704c', hair: '#e0dcd4', hairStyle: 2, tunic: '#f4efe2', trim: '#8a6ab0', trousers: '#8a6ab0', build: 1, age: 0.78, lashes: true }),
};
const npcs: NpcDef[] = [
  who('mb_kit', 'Kit Larkin', 'Assistant to the Assistant Manager', L.kit, X(-21.9, 77.4), face(-17, 77.4), ['Hiwelcometo. Sorry. Hi.', 'Is it hot? Is it hot ENOUGH?']),
  who('mb_dorrit', 'Dorrit Stamper', 'The one table', L.dorrit, X(-18.9, 72.6), face(-17.6, 71.4), ['Mind, it’s wet.', 'He’d his elbow in the gravy.']),
  who('mb_ned', 'Ned Fairley', 'Waiting for the slide', L.ned, X(-17.3, 79.3), face(-16, 77.6), ['Poppy! It’s getting dark!', 'That’s another left half.']),
  who('mb_gerry', 'A man with the King’s face on', 'Nobody in particular', L.gerry, X(-18.4, 76.2), face(-21, 77), ['He never even looked up!'], (g) => at(g, K) === 'out'),
  who('om_gate', 'Dudley Marsh', 'The list', L.gate, X(-121.4, 18.2), face(-115, 18.2), ['You’re not on the list.', 'Not the grass! Oh, go on.']),
  who('om_steward', 'Percival Dunnock', 'Club steward', L.steward, X(-163.4, 5.6), face(-160, 2), ['We do ask for a jacket.']),
  who('om_coral', 'Coral Finch', 'The bar', L.coral, X(-154.4, -4.4), face(-154.4, 0), ['It’s the water. It’s always the water.']),
  who('om_fenella', 'Fenella Cogg', 'Steam buggies', L.fenella, X(-142.6, 11.4), face(-142.6, 17), ['It can’t swim!', 'If it stops whistling, get out.']),
  who('om_pike', 'Sir Gawen Pike', 'Retired', L.pike, X(-227.2, 97.4), face(-227.2, 103), ['“Stranger. Slowed.”', 'FURTHERMORE.']),
  who('om_dame', 'Dame Ottoline Marrable', 'The broken one', L.dame, X(-271.4, 63.6), face(-264, 40), ['There are PANTS.', 'One writes.']),
  who('om_nell', 'Nell Crumb', 'We won it', L.nell, X(-262, 25.6), face(-262, 19), ['Have you eaten?', 'Ted! Get them a chair!']),
  who('om_ted', 'Ted Crumb', 'He wanted the ham', L.ted, X(-256.4, 25.4), face(-254, 19), ['I’d only gone in for the ham.', 'Eleven bedrooms. I can’t find my other shoe.']),
  who('mb_arthur', 'Arthur Penn', 'Number five, or possibly seven', L.arthur, X(-68.5, 58.6), face(-66, 54), ['Is it that one?', 'It’s the one with the door.']),
  who('mb_rodney', 'Rodney Stack', 'The Castle gate', L.rodney, X(CU + 3.4, -161.6, P), face(CU + 1, -150), ['Halt! Sorry. Habit. Go on.', 'Have you booked?']),
  who('mb_wendeline', 'Wendeline Ash', 'Tours', L.wendeline, X(CU - 6.5, -189, P), face(CU - 4, -180), ['And on my left, the PAST!', 'Do keep up! There’s nobody there, is there.']),
  who('mb_tapsell', 'Tapsell', 'The King’s man', L.tapsell, X(CU - 6.4, -233, KY), face(CU, -229), ['Fourteen.', 'Do keep hold of your number.']),
  who('mb_ambrose', 'Ambrose Tully', 'Fifteen', L.ambrose, X(CU + 6.6, -251.6, KY), face(CU + 2, -258), ['I’m next.', 'Fourteen must be due back any time.']),
  who('mb_gerald', 'King Gerald', 'The King', L.gerald, X(THRONE.u - 1.8, -261.2, THRONE.y), face(THRONE.u, -250), ['Can you smell that? It’s in the south.', 'You don’t have to bow. You’ll only lose your hat.'], (g) => at(g, K) !== 'out'),
  who('mb_maureen', 'Queen Maureen', 'The gift shop', L.maureen, X(CU - 29.6, -192, P), face(CU - 36, -192), ['King on a stick, two for twenty.', 'That’s not for sitting on, that’s for buying.']),
  who('om_judge', 'Bettine Loft', 'Judging', L.judge, X(-231.2, 70, MB.y), face(-231.2, 60), ['Nine. I’d have pointed my toes.', 'There’s one due about now.'], (g) => !!g.flag('mbFell')),
  who('om_judge2', 'Wat Hurst', 'Judging', L.ned, X(-229.8, 69.6, MB.y), face(-230.6, 60), ['Four. Their hat came off.'], (g) => !!g.flag('mbFell')),
  who('om_judge3', 'Merrily Oakes', 'Judging', L.coral, X(-231.6, 67.6, MB.y), face(-230.6, 60), ['Nine and a half! They waved!'], (g) => !!g.flag('mbFell')),
];
const thing = (id: string, u: number, v: number, label: string, use: (g: GameApi) => void, y = MB.y, radius = 2.2, when?: (g: GameApi) => boolean): WorldThing => ({ land: 'serra', id, x: MB.x + u, z: MB.z + v, y, label, radius, look: 'none', use, ...(when ? { when } : {}) });
const pinch = { name: 'Pinch Morley', title: 'The hatch, Grabbit & Go', look: look({ skin: '#dca888', hair: '#b8522e', hairStyle: 1, freckles: true, tunic: '#c8322a', trim: '#ffe08a', hat: 'cap', hatColor: '#ffe08a', apron: true, build: 0.84, age: 0.1 }) };
const things: WorldThing[] = [
  thing('mbTube', -32.2, 71.5, 'Shout into the tube', (g) => g.playScene('mb_tubeTalk', { name: 'The tube', title: 'Grabbit & Go', look: pinch.look }), MB.y, 3),
  thing('mbHatchT', -28.2, 75.9, 'Collect your order', (g) => g.playScene('mb_hatchTalk', pinch), MB.y, 2.6, (g) => fl(g, 'mbOrder') === 'in'),
  thing('mbBayT', -29.4, 82.6, 'Wait in bay three', (g) => { const n = bump('mbBayN'); if (n % 3 < 2) { g.toast(['You wait in bay three. There’s a cone. You and the cone wait.', 'It’s definitely coming. You can hear somebody saying so.'][n % 3]); return; } g.playScene('mb_bayTalk', { name: 'Kit Larkin', title: 'Running', look: L.kit }); }, MB.y, 2.6, (g) => fl(g, 'mbOrder') === 'bay'),
  thing('mbSlideT', -15.4, 78, 'Look up the slide', turns('mbSlideN', ['“GO AWAY,” says the slide. “IT’S MY HOUSE.”', 'A hand comes out of the slide and takes your sleeve, and has a look at it, and gives it back.', '“HAVE YOU GOT ANY PIE?” says the slide.'])),
  thing('mbThroneT', CU - 50, -180.4, 'Try out the throne', turns('mbThroneN', ['You sit on it. You feel you ought to knight somebody. There’s only a mug.', '“YOU SIT, YOU BUY,” says a card on the arm. You get up again, slowly, as if you’d been going to.', 'It squeaks. The real one squeaks as well. It’s very well made.']), P),
  thing('mbKingsT', CU - 30, -254, 'Look at the kings', turns('mbKingsN', ['It’s King Gerald the First. He’s got a moustache.', 'It’s King Gerald the Second. He’s the same man, in a hat.', 'It’s King Gerald the Third, with a dog. The dog’s in all of them. It’s a different dog.']), KY),
  thing('mbWaveT', CU - 28, -262, 'Try the Department of Waving', turns('mbWavingN', ['There’s a diagram. It’s from the elbow. You’ve been doing it from the wrist all your life.', 'There’s a form for a small wave, a form for a big wave, and a form that’s only for the sea.', 'Somebody’s left a glove on a stick. It’s waving. It’s quite draughty in here.']), KY + 5),
  thing('mbMazeT', CU + 42.5, -214, 'You’re in the middle of the maze', turns('mbMazeN', ['There’s a bench, and a card. “WELL DONE. NOW GO BACK.”', 'Somebody’s scratched eleven days into the bench. Then they’ve scratched “oh, there it is”.', 'You sit down. It’s the quietest place on the island. You don’t tell anybody.']), P),
  thing('mbViewT', CU - 3, -243, 'Put a mark in for the view', (g) => { if (g.marks < 1) { g.toast('You haven’t got a mark. You look at it anyway. Nobody can stop you.'); return; } g.addMarks(-1); turns('mbViewN', ['You put a mark in. Nothing happens. You look out of the window. It’s all there: the sea, the town, the letters from behind. It’s worth a mark.', 'From behind, the letters on the Hill say RETTEB HCUM. It sounds like somewhere you’d go on purpose.'])(g); }, SPIRE.y + 10),
  { id: 'hfPrivy', x: 125.9, z: 197.5, label: 'The privy. It says OUT OF ORDER', radius: 2.2, look: 'none', use: (g: GameApi) => g.playScene('hf_privy', { name: 'The privy', title: 'Out of order', look: L.judge }) } as WorldThing,
];
const privy: DialogueTree = { start: (g) => (g.flag('mbFell') ? 'b1' : 'a1'), nodes: {
  a1: { speaker: 'narrator', text: 'OUT OF ORDER, it says, on a board nailed across the door. Under that, in a different hand: NO, REALLY. And under that, very small: wear something you don’t mind getting wet.', options: [{ text: '[Put your ear to the door]', next: 'a2' }, { text: '[Leave it alone]' }] },
  a2: { speaker: 'narrator', text: 'There’s a draught. It’s coming up. A long way down there’s blue, and a gull goes across it, underneath you.', options: [{ text: '[Go in]', effect: (g) => g.fallIn?.() }, { text: '[Use a bush instead]' }] },
  b1: { speaker: 'narrator', text: 'The board’s back up. NO, REALLY. There’s a gull in there again.', options: [{ text: '[Go in]', effect: (g) => g.fallIn?.() }, { text: '[Use a bush instead]' }] },
} };
const items: ItemDef[] = [
  { id: 'mb_mask', name: 'The King, in card', kind: 'quest', stack: false, value: 0, icon: { shape: 'letter', a: '#f4e8d8', b: '#b8a890' }, desc: 'Two holes, a beard, and a bit of elastic. It’s not very like him. It’s quite like everybody else.' } as ItemDef,
  { id: 'om_letter', name: 'Dame Ottoline’s letter', kind: 'quest', stack: false, value: 0, icon: { shape: 'letter', a: '#f8f4e8', b: '#8a1f2a' }, desc: 'Nine days’ work, with a seal on it the size of a biscuit. She’s underlined something so hard it’s come through the back.' } as ItemDef,
  { id: 'om_water', name: 'The members’ usual', kind: 'food', rarity: 'common', stack: true, value: 1, icon: { shape: 'jar', a: '#d8ecf4', b: '#f0e070' }, heal: 6, desc: 'It’s water. A lemon’s been past it.' } as ItemDef,
  { id: 'mb_mug', name: 'Mug with the King on it', kind: 'trophy', rarity: 'common', stack: true, value: 3, icon: { shape: 'jar', a: '#f4efe2', b: '#8a1f2a' }, desc: 'If you put something hot in it, his eyebrows go up.' } as ItemDef,
  { id: 'mb_kingstick', name: 'King on a stick', kind: 'trophy', rarity: 'common', stack: true, value: 4, icon: { shape: 'letter', a: '#8a1f2a', b: '#f0c040' }, desc: 'You twirl it and he waves. It’s from the elbow.' } as ItemDef,
];
const shops: Record<string, ShopDef> = {
  mb_gifts: { id: 'mb_gifts', name: 'The Gift Shop', owner: 'mb_maureen', stock: [{ item: 'mb_mug', price: 14 }, { item: 'mb_kingstick', price: 19 }], buyRate: () => 0.1, footer: () => 'Every penny goes on the roof. It’s a big roof.' },
  om_bar: { id: 'om_bar', name: 'The Nineteenth', owner: 'om_coral', stock: [{ item: 'om_water', price: 40 }], buyRate: () => 0.02, footer: () => 'There isn’t a smaller one. There’s a cheaper glass, but you have to face the wall.' },
};
export const BETTER_MORE_CONTENT: RegionContent = {
  id: 'betterMore', npcs, quests, things, items, shops,
  dialogue: { mb_tubeTalk: tube, mb_hatchTalk: hatch, mb_bayTalk: bay, mb_kit: kit, mb_dorrit: dorrit, mb_ned: ned, om_gate: gate, om_steward: steward, om_coral: coral, om_fenella: fenella, om_pike: pike, om_dame: dame, om_nell: nell, om_ted: { start: () => 'a1', nodes: { a1: { text: 'I’d only gone in for the ham. I still think about it. It was THAT big.' } } }, mb_arthur: arthur, mb_rodney: rodney, mb_wendeline: wendeline, mb_tapsell: tapsell, mb_ambrose: ambrose, mb_gerald: gerald, mb_maureen: maureen, mb_gerry: gerry, om_judge: judge, om_judge2: judge, om_judge3: judge, hf_privy: privy },
};
