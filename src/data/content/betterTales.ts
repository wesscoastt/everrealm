import type { DialogueTree, GameApi } from '../../game/api';
import { LEN, LISTEN, LUTE, mb, SHAFT } from '../../world/muchBetter';
import type { NpcDef } from '../npcs';
import type { ItemDef } from '../items';
import type { WorldThing } from '../places_regional';
import type { QuestDef } from '../quests';
import { at, type Marks } from './kit';
import { ambered, face, look, who, X } from './muchBetter';
import type { RegionContent } from './types';

// MUCH BETTER's other five stories (docs/MUCH_BETTER.md). Each of them's a joke about something, with somebody inside it.
//
//   mbRed "Red": the lights have a person for each colour. Amber's walked out. Everybody stops for Red and goes for Green, and nobody's ever
//     looked at Amber. Ask what people did with the three seconds.  hill -> three -> tell -> red -> done   mbLights = 'go' | 'minute' | 'street'
//   mbHold "Please Hold": Piers Lamb was hired for an afternoon, to play while people waited. He's only ever been given page one.
//     page -> enid -> choose -> done   mbHoldEnd = 'play' | 'both' | 'lost'
//   mbMill "Heavy Lifting": people pay to walk in a wheel that isn't joined to anything. Next door's a mill that can't get hands.
//     brick -> pin -> choose -> done   mbMill = 'tell' | 'secret' | 'double'
//   mbFans "Followers": Tarquin Bright's got eleven hundred of them, and they're all behind him. Then they're behind you.
//     stand -> walk -> choose -> done   mbFansEnd = 'back' | 'home' | 'wilf'
//   mbShelf "Some Assembly": Len Crouch went into Flatt & Sons for a shelf, a year last Tuesday.
//     find -> len -> flatt -> choose -> done   mbShelfEnd = 'home' | 'stay' | 'table'

const R = 'mbRed', H = 'mbHold', M = 'mbMill', F = 'mbFans', S = 'mbShelf';
const fl = (g: GameApi, k: string) => String(g.flag(k) ?? '');
const pay = (q: string, marks: number, xp: number) => (g: GameApi) => { g.setStage(q, 'done'); g.addMarks(marks); g.addXp('melee', xp); };

// ================================================================ Red

const redmond: DialogueTree = {
  start: (g) => { const s = at(g, R); return !s ? 'a1' : s === 'red' ? (fl(g, 'mbLights') === 'street' ? 's1' : fl(g, 'mbLights') === 'minute' ? 'm1' : 'g1') : s === 'done' ? 'z1' : 'w1'; },
  nodes: {
    a1: { text: 'Stop.', options: [{ text: 'I’m on the pavement.', next: 'a2' }] },
    a2: { text: 'Sorry. It’s habit. I’m Red. That’s my sister Green, over the way. It’s the family business, the lights.', options: [{ text: 'There’s three lamps.', next: 'a3' }, { text: 'Good to meet you, Red.' }] },
    a3: { text: 'There’s three of us. There WAS three of us. Amber’s gone. She came down the ladder nineteen days ago, and she said, “Did anybody see me do that?” And nobody had.', next: 'a4' },
    a4: { text: 'You can’t go straight from red to green. It’s not safe. There’s got to be something in the middle. So I’ve kept that side on red, till she’s back.', options: [{ text: 'For nineteen days?', next: 'a5' }] },
    a5: { text: 'They’ve named it after me. Red End. I don’t like to look.', options: [{ text: 'Where did she go?', next: 'a6' }, { text: 'That’s a shame.' }] },
    a6: { text: 'Up the Hill, under the letters. I’ve shouted. But I’ve only really got the one word. Would you go?', options: [{ text: 'I’ll talk to her.', effect: (g) => g.setStage(R, 'hill') }, { text: 'She’ll be back.' }] },
    w1: { text: (g) => (at(g, R) === 'three' ? 'What did people DO? When it was her? I don’t know. I was always getting ready.' : 'Is she eating?') },
    g1: { text: 'She’s back! She came up the ladder, and she said, “Budge up.” It’s moving. Look at it. It’s MOVING!', options: [{ text: 'It’s still only three seconds.', next: 'g2' }] },
    g2: { text: 'I know. But I watched, this time. There was a man on a cart, with a boy. And it went amber, and he did the lad’s button up. I never knew they did things.', effect: pay(R, 260, 3900) },
    m1: { text: 'Nine seconds! She’s got NINE! I’ve only got fifteen myself, and I’m on top.', options: [{ text: 'Are people cross?', next: 'm2' }] },
    m2: { text: 'The first day they were. Somebody threw a pie. Then there was one old girl who got down off her cart, and had a bit of a stretch. And they all sort of looked at her.', next: 'm3' },
    m3: { text: 'They get down now. All of them. They call it the Amber Minute. It isn’t a minute. Nobody’s said.', effect: pay(R, 260, 3900) },
    s1: { text: 'She’s not coming back, is she?', options: [{ text: 'No. She’s going to sit on the Hill for a bit.', next: 's2' }] },
    s2: { text: 'And what do I do? I can’t stay red for ever.', options: [{ text: 'They’ve got a mayor, Red. They’ve got a washing line. It isn’t a queue now.', next: 's3' }] },
    s3: { speaker: 'narrator', text: 'He gets up on his ladder, where he can see along it. It takes him a while. Somebody down there sees him looking, and they wave.', next: 's4' },
    s4: { text: 'It’s a street. I made a street! I thought I was holding them up.', effect: pay(R, 260, 3900) },
    z1: { text: (g) => (fl(g, 'mbLights') === 'street' ? 'I go down there for my tea, now. They’ve saved me a chair. It says RED on it.' : 'Stop. Look. She’s on.') },
  },
};
const olive: DialogueTree = { start: (g) => (fl(g, 'mbLights') ? 'z1' : 'a1'), nodes: {
  a1: { text: 'Go!', options: [{ text: 'Where?', next: 'a2' }, { text: '[Go]' }] },
  a2: { text: 'I don’t know. Nobody’s ever asked! They’ve always gone!' },
  z1: { text: (g) => (fl(g, 'mbLights') === 'street' ? 'I went up and saw her. We sat there. I said, “Go on, then, say something.” She said, “In a minute.” It was lovely.' : 'She gives me a nod, before I go on. She always did. I never told her I’d seen it.') },
} };
const amber: DialogueTree = {
  start: (g) => { const s = at(g, R); return s === 'hill' ? 'a1' : s === 'three' ? 'w1' : s === 'tell' ? 't1' : s ? 'z1' : 'x1'; },
  nodes: {
    x1: { text: 'You can sit down. You don’t have to. I won’t be long.' },
    a1: { text: 'Did Red send you? Did he shout “Stop”?', options: [{ text: 'He’s worried about you.', next: 'a2' }] },
    a2: { text: 'They stop for him. They go for Olive. Do you know what they do for me? They look at me, and they speed up.', next: 'a3' },
    a3: { text: 'Eleven years I was up there. Eight hundred times a day. And I came down, and I asked three people what came after green. And they said, “Red.”', options: [{ text: 'What did you want them to do?', next: 'a4' }] },
    a4: { text: 'I don’t know. It’s only three seconds. But it was mine, and I thought somebody might be using it.', options: [{ text: 'I could ask.', next: 'a5' }] },
    a5: { text: 'Ask who? All right. Ask anybody. If there’s three people who ever did one thing with it, I’d like to know what it was. I’d just like to know.', effect: (g) => g.setStage(R, 'three') },
    w1: { text: 'You can see all of it from here. Look. Red, and then green. It looks like a hiccup.' },
    t1: { text: 'Well? You’ve got a face on.', options: [{ text: 'The parking warden breathes in.', next: 't2' }] },
    t2: { text: 'Constance? She never does. What else?', options: [{ text: 'Hester at the mill used to wave to her dad. It was the only time he’d got a hand free.', next: 't3' }] },
    t3: { speaker: 'narrator', text: 'Amber doesn’t say anything. She’s looking at the crossing. From here you could cover it with your thumb.', options: [{ text: 'And the mayor of Red End got engaged in it.', next: 't4' }] },
    t4: { text: 'In three SECONDS?', options: [{ text: 'He said, “Well, are we or aren’t we?” It was amber. She says that if it had been green, she’d have said she’d think about it.', next: 't5' }] },
    t5: { speaker: 'narrator', text: 'She laughs until she’s got to hold on to the letter. Then it turns into the other thing for a bit, and you look at the view.', next: 't6' },
    t6: { text: 'So they were using it. I just couldn’t see. You can’t, from behind the lamp. What do I do, then?', options: [
      { text: 'Go back. It’s the best three seconds they’ve got.', next: 'e1', moral: { id: 'mbRed:go', a: 1, tr: { loyalty: 2, compassion: 1 }, npc: { mb_redmond: 15, mb_amber: 10, mb_olive: 10 }, note: 'Brought Amber back to the lights in Much Better.' } },
      { text: 'Go back, and make it longer. Make them wait for you.', next: 'e2', moral: { id: 'mbRed:minute', a: 1, tr: { courage: 2, compassion: 1 }, npc: { mb_redmond: 5, mb_amber: 15, mb_constance: 15 }, note: 'Told Amber to take as long as she liked about it.' } },
      { text: 'You’ve done your eleven years. Stay up here, if you like it.', next: 'e3', moral: { id: 'mbRed:street', tr: { compassion: 2, courage: 1 }, npc: { mb_amber: 15, mb_tapp: 15 }, note: 'Let Amber off the lights, and the queue turned into a street.' } },
    ] },
    e1: { text: 'I’d better have a wash. Tell Red I’m coming. Tell him to budge up.', effect: (g) => { g.setFlag('mbLights', 'go'); g.setStage(R, 'red'); } },
    e2: { text: 'Longer? Am I allowed? Who’d stop me? I’m AMBER. Nobody knows how long I am!', effect: (g) => { g.setFlag('mbLights', 'minute'); g.setStage(R, 'red'); } },
    e3: { text: 'I do like it. You can see when the boats are coming. I’m always the first to know, and then there’s a bit of time, and then everybody else does.', effect: (g) => { g.setFlag('mbLights', 'street'); g.setStage(R, 'red'); } },
    z1: { text: (g) => (fl(g, 'mbLights') === 'street' ? 'There’s a boat coming. Don’t tell them yet. Give it a minute.' : fl(g, 'mbLights') === 'minute' ? 'It’s my day off. They’ve got a boy in. He rushes it.' : 'It’s my day off. I came up to watch. It looks a lot better with me in it.') },
  },
};
const tapp: DialogueTree = {
  start: (g) => (at(g, R) === 'three' && !g.flag('mbAmb1') ? 'r1' : fl(g, 'mbLights') === 'street' ? 'z2' : fl(g, 'mbLights') ? 'z1' : 'a1'),
  nodes: {
    a1: { text: 'Welcome to Red End. Population thirty-one, and a goat. I’m the mayor. Are you joining, or visiting?', options: [{ text: 'How long have you been here?', next: 'a2' }, { text: 'Only visiting.' }] },
    a2: { text: 'Nineteen days. We don’t talk about before. We had a vote about the goat on Tuesday. It was close. The goat voted.', options: [{ text: 'You could turn round and go home.', next: 'a3' }] },
    a3: { text: 'And lose our PLACE?' },
    r1: { text: 'Welcome to Red End. Mind the washing.', options: [{ text: 'What did you do, when it used to go amber?', next: 'r2' }, { text: 'Carry on.', next: 'a1' }] },
    r2: { text: 'I’ll tell you exactly what I did. It was eight years ago, and I was on a cart next to Owen Tapp. We’d been walking out for six years. He’d never said a word about it.', next: 'r3' },
    r3: { text: 'We’re coming up to the lights, and it goes amber. He’s got to stop or go. And he says, “Well, Olwen, are we or aren’t we?” I said yes.', options: [{ text: 'Did he mean the lights?', next: 'r4' }] },
    r4: { speaker: 'narrator', text: 'The mayor looks along the queue. There’s a man on the third cart down, asleep, with the goat on his feet.', next: 'r5' },
    r5: { text: 'I’ve never asked.', effect: ambered(1) },
    z1: { text: 'We could all go now. Most of them did. But there’s some of us had just got the curtains up. You know how it is.' },
    z2: { text: 'It’s official! We’ve got a sign. We’ve got a dustman. He was behind me the whole time, and I never knew he was a dustman!' },
  },
};

// ================================================================ Please Hold

const piers: DialogueTree = {
  start: (g) => { const s = at(g, H), e = fl(g, 'mbHoldEnd'); return !s ? 'a1' : s === 'page' ? 'w1' : s === 'enid' ? 'w1' : s === 'choose' ? 'c1' : e === 'lost' ? 'z3' : e === 'both' ? 'z2' : 'z1'; },
  nodes: {
    a1: { speaker: 'narrator', text: 'He plays eleven bars of something pretty. It gets to where it’s just about to turn into something. Then it goes back to the beginning.', options: [{ text: 'What happens next?', next: 'a2' }, { text: '[Listen to it again]', next: 'a2' }] },
    a2: { text: 'I don’t know. That’s the end of page one.', next: 'a3' },
    a3: { text: 'They took me on for an afternoon. I was to play something while people held on. They gave me page one, and they said they’d send the other page down.', options: [{ text: 'When was that?', next: 'a4' }] },
    a4: { text: 'It was six years in March. I think about it all the time. I think there’s a bit in the minor. I dreamed it once, and I woke up, and it was the dog.', options: [{ text: 'Somebody must have page two.', next: 'a5' }, { text: 'Make something up.', next: 'a6' }] },
    a6: { text: 'I’ve tried! Everybody in the queue looked up. They all thought it was their turn. There was nearly a riot.', next: 'a5' },
    a5: { text: 'It’d be in the file room, round behind the windows. I can’t go. If I stop, they start hearing each other.', options: [{ text: 'I’ll look.', effect: (g) => g.setStage(H, 'page') }, { text: 'It’s a nice tune, what there is of it.' }] },
    w1: { speaker: 'narrator', text: 'He raises his eyebrows at you, and he doesn’t stop playing. It gets to where it’s about to turn into something. It doesn’t.' },
    c1: { text: 'Did you find it? You’ve found something. You’re standing differently.', options: [
      { text: '[Give him page two]', next: 'p1', moral: { id: 'mbHold:play', a: 1, tr: { honesty: 2 }, npc: { mb_piers: 20, mb_enid: -5 }, note: 'Gave the lutenist in the Hall of Listening his second page.' } },
      { text: 'Enid Roper’s got it. She’d like to turn the pages for you.', next: 'b1', moral: { id: 'mbHold:both', a: 2, tr: { compassion: 3, honesty: 1 }, npc: { mb_piers: 20, mb_enid: 20 }, note: 'Told Piers Lamb who’d got his second page, and why.' } },
      { text: 'It’s gone. It’s lost.', next: 'l1', moral: { id: 'mbHold:lost', tr: { deception: 2, compassion: 1 }, npc: { mb_enid: 15 }, note: 'Told the lutenist that his second page was lost.' } },
    ] },
    p1: { speaker: 'narrator', text: 'He props it up on his knee. He gets to the end of page one, and his hand stops, out of habit. Then it goes on.', next: 'p2' },
    p2: { speaker: 'narrator', text: 'There is a bit in the minor. Four hundred people put down what they’re holding. At the end nobody claps, because nobody knew it could end.', next: 'p3' },
    p3: { text: 'That’s it. That’s what happens. It goes home.', next: 'p4' },
    p4: { text: 'I’m going to have a sandwich. Then I’ll play it again from the top. I like it here. I only wanted to know.', effect: (g) => { g.take('mb_page', 1); g.setFlag('mbHoldEnd', 'play'); pay(H, 240, 3600)(g); } },
    b1: { text: 'The lady on the bench? She’s here every day. I thought she’d got a very long complaint.', options: [{ text: 'She hasn’t got a complaint.', next: 'b2' }] },
    b2: { speaker: 'narrator', text: 'He looks over. She’s looking at her gloves. He moves along his stool until there’s room on it for half of somebody else.', next: 'b3' },
    b3: { text: 'I’ll want a nod at the bottom of the page. It’s a proper job, is turning. You can’t be thinking about something else. You’ve got to come in every day.', effect: (g) => { g.take('mb_page', 1); g.setFlag('mbHoldEnd', 'both'); pay(H, 240, 3600)(g); } },
    l1: { speaker: 'narrator', text: 'He plays the eleven bars right through before he says anything.', next: 'l2' },
    l2: { text: 'Well. That’s that, then. I suppose it could be anything, now, couldn’t it? It could be anything at all.', effect: (g) => { g.take('mb_page', 1); g.setFlag('mbHoldEnd', 'lost'); pay(H, 240, 3600)(g); } },
    z1: { text: 'I do both pages, mornings. In the afternoon I only do the one. It keeps them on their toes.' },
    z2: { text: 'She turned over early on Monday. She said she wanted to know what happened. She KNOWS what happens.' },
    z3: { text: 'I’ve done forty-one endings so far. Some of them aren’t bad. I’m not in a hurry. I might be, when I find it.' },
  },
};
const enid: DialogueTree = {
  start: (g) => { const s = at(g, H), e = fl(g, 'mbHoldEnd'); return s === 'enid' ? 'a1' : s === 'choose' ? 'c1' : e === 'both' ? 'z2' : e ? 'z1' : 'x1'; },
  nodes: {
    x1: { text: 'Is that seat taken? No, I’m asking you. Do sit down. They’ll be hours.' },
    a1: { text: 'Do sit down. What are you in for?', options: [{ text: 'You took a page out of the file room. It was six years ago.', next: 'a2' }] },
    a2: { speaker: 'narrator', text: 'She’s got a big bag on her knee. She shuts it, though it was shut.', next: 'a3' },
    a3: { text: 'I came in about a gutter. He’d started that morning. He got to the end of the page, and he looked so surprised. So I came in the next day, about the gutter.', next: 'a4' },
    a4: { text: 'Then they found the other page, and they gave it to me to take over to him, because I was sitting nearest. And I thought, when he gets to the end of that, he’ll go home.', options: [{ text: 'And then what?', next: 'a5' }] },
    a5: { text: 'And then I’d have to, dear. They mended the gutter five years ago.', next: 'a6' },
    a6: { text: 'Everybody’s in such a hurry here. There’s only this room where people sit next to you. You’d better have it. I’ve kept it flat.', options: [{ text: '[Take it]', next: 'a7' }] },
    a7: { text: 'I do know how it ends. I can read music. I’ve never told a soul.', effect: (g) => { g.give('mb_page', 1); g.setStage(H, 'choose'); } },
    c1: { text: 'You do what you think best. I shan’t mind. I’ll mind a bit.' },
    z1: { text: (g) => (fl(g, 'mbHoldEnd') === 'lost' ? 'You’re a kind liar, dear. I’m not sure it’s a good thing to be. But you’re ever so good at it.' : 'He didn’t go home! He had a sandwich! I was sitting here with my coat on, like a fool, and he offered me half.') },
    z2: { text: 'I can’t talk. I’m working.' },
  },
};

// ================================================================ Heavy Lifting

const hester: DialogueTree = {
  start: (g) => { const s = at(g, M); return at(g, R) === 'three' && !g.flag('mbAmb2') ? 'r1' : !s ? 'a1' : s === 'brick' || s === 'pin' ? 'w1' : s === 'choose' ? 'c1' : 'z1'; },
  nodes: {
    r1: { text: 'We’re shut. We’re open, but we’re shut.', options: [{ text: 'What did you do, when the light was amber?', next: 'r2' }, { text: 'What’s wrong with the mill?', next: 'a1' }] },
    r2: { text: 'My dad drove the flour cart. I was little, and I’d stand on the corner and wait. He’d have the reins in both hands all day. He’d got two big horses. He couldn’t wave.', next: 'r3' },
    r3: { text: 'But it’d go amber, and he’d have to pull up. So he’d get one hand loose. It was just for a second. He’d go like that.', next: 'r4' },
    r4: { speaker: 'narrator', text: 'She shows you. It isn’t much of a wave. She does it down by her side, as though there’s somebody who oughtn’t to see.', effect: ambered(2) },
    a1: { text: 'We’re shut. We’re open, but we’re shut. I’ve got the corn, and I’ve got the stones, and there’s nothing to turn them.', options: [{ text: 'It’s a windmill.', next: 'a2' }, { text: 'Sorry to hear it.' }] },
    a2: { text: 'It was. Then they built Head Office, and there’s been no wind since. So I had the sails down. I asked about, for men to turn it by hand. Nobody’ll do it. They say it’s hard, and they’re tired.', options: [{ text: 'What are they tired from?', next: 'a3' }] },
    a3: { speaker: 'narrator', text: 'Hester points at the wall. Through it you can hear feet, and somebody shouting “FOUR MILES!”, and applause.', next: 'a4' },
    a4: { text: 'There’s two great wheels in there, with people running in them. They’re not joined to anything. People PAY. It’s nine marks a month! It’s thirty feet from my stones!', options: [{ text: 'I could have a word with Brick.', next: 'a5' }, { text: 'That’s progress.' }] },
    a5: { text: 'I’ve had a word. He said I could join. But there’s an old shaft goes through the wall, from when it was all one barn. It only wants a pin.', effect: (g) => g.setStage(M, 'brick') },
    w1: { text: (g) => (at(g, M) === 'pin' ? 'It’ll be where the shaft comes out of his wall. There’s a hole for the pin. Give it a good clout.' : 'Go round and see Brick. Mind your toes, they drop things.') },
    c1: { speaker: 'narrator', text: 'The stones are going round. Hester’s got her hand under the spout, and flour’s coming out on to it. She hasn’t said anything for a while.', next: 'c2' },
    c2: { text: 'That’s a sack an hour. That’s the whole island’s bread. Do I tell them?', options: [
      { text: 'Tell them. They ought to know that it’s for something.', next: 't1', moral: { id: 'mbMill:tell', a: 2, tr: { honesty: 3 }, npc: { mb_hester: 10, mb_brick: 15 }, note: 'Had the members of Toil told that they were grinding the corn.' } },
      { text: 'They’re happy. So are you. Say nothing.', next: 's1', moral: { id: 'mbMill:secret', a: -1, tr: { deception: 2 }, npc: { mb_hester: 10 }, note: 'Joined Toil’s wheel to the mill, and told nobody.' } },
      { text: 'Tell them, and charge them double.', next: 'd1', moral: { id: 'mbMill:double', tr: { greed: 2, honesty: 1 }, npc: { mb_hester: 15, mb_brick: 10 }, note: 'Told the members of Toil they were grinding corn, and put the price up.' } },
    ] },
    t1: { speaker: 'narrator', text: 'She goes round with a loaf. She stands in the door until the clapping stops. “You made that,” she says. “Just now. Well, it’ll be that by four o’clock.”', next: 't2' },
    t2: { speaker: 'narrator', text: 'Nobody says anything. Then a big man gets down out of the wheel, and he comes over and takes hold of the loaf with both hands. You’d think that it was asleep.', next: 't3' },
    t3: { text: 'They want to know how many they did yesterday. They want to know where it WENT. One of them’s crying. I’ve said they can come and see it bagged.', effect: (g) => { g.setFlag('mbMill', 'tell'); pay(M, 250, 3700)(g); } },
    s1: { text: 'I’ll know, though. I’ll hear them through the wall. I’ll feel as though I ought to clap.', effect: (g) => { g.setFlag('mbMill', 'secret'); pay(M, 250, 3700)(g); } },
    d1: { text: 'Double? They’ll never.', options: [{ text: 'Call it “real flour.”', next: 'd2' }] },
    d2: { speaker: 'narrator', text: 'By the time you’ve found your hat, there’s a queue at Toil that goes back to the crossing. They’ve painted GENUINE WORK on the door.', next: 'd3' },
    d3: { text: 'There’s a list. I’ve got a LIST. My dad did this for forty years, and he had a bad back, and nobody gave him a towel.', effect: (g) => { g.setFlag('mbMill', 'double'); pay(M, 250, 3700)(g); } },
    z1: { text: (g) => (fl(g, 'mbMill') === 'secret' ? 'Hear that? Eleven miles, she’s done. That’s forty loaves. I left one on her step. I didn’t say what for.' : fl(g, 'mbMill') === 'double' ? 'There’s one man pays extra to carry the sacks to the cart. I don’t like to ask what he does for a living.' : 'They come in on their day off, and they sit and look at the stones. I’ve had to put a bench out.') },
  },
};

// ================================================================ Followers

const tarquin: DialogueTree = {
  start: (g) => { const s = at(g, F), e = fl(g, 'mbFansEnd'); return !s ? 'a1' : s === 'stand' ? 'b1' : s === 'walk' ? 'w1' : s === 'choose' ? 'c1' : e === 'back' ? 'z1' : e === 'home' ? 'z2' : 'z3'; },
  nodes: {
    a1: { text: 'You can be in it, if you like. Stand there. Not there. You’re in my light.', options: [{ text: 'In what?', next: 'a2' }, { text: 'I’m only going past.' }] },
    a2: { text: 'My day. I’m Tarquin Bright. I’ve eleven hundred followers. Turn round and have a look. They’re just there.', options: [{ text: '[Turn round]', next: 'a3' }] },
    a3: { speaker: 'narrator', text: 'They are just there. They go back as far as the theatre. They’re all holding a cup of water, the way he’s holding his.', next: 'a4' },
    a4: { text: 'I get up at four. I drink water. I look at the sea, and Wilf paints me looking at it, and he puts it up in the square. I’ve got nothing to sell. That’s what’s so good about it.', options: [{ text: 'What do you want me for?', next: 'a5' }] },
    a5: { text: 'I’m “Out With Ordinary People” on Fridays. I want somebody who’s obviously come a long way, and hasn’t washed. Just stand at the back. Don’t do anything interesting.', options: [{ text: '[Stand at the back]', next: 'b1', effect: (g) => g.setStage(F, 'stand') }, { text: 'I’ll pass.' }] },
    b1: { speaker: 'narrator', text: 'Wilf paints. It takes forty minutes. Tarquin laughs at something off to the left, and he holds it, until there’s sweat on his lip. You scratch your nose.', next: 'b2' },
    b2: { speaker: 'narrator', text: 'Behind you there’s a noise like pigeons taking off. Eleven hundred people have scratched their noses.', next: 'b3' },
    b3: { text: 'What was that? What did you do? Don’t do that. They’re not looking at me. Why aren’t they looking at me?', options: [{ text: 'I’ll go for a walk.', next: 'b4' }] },
    b4: { speaker: 'narrator', text: 'You go for a walk. So does everybody else.', effect: (g) => { g.setFlag('mbFans', 7); g.setFlag('mbFanAt', 0); g.setStage(F, 'walk'); } },
    w1: { text: 'Have you still got them? Give them BACK!' },
    c1: { speaker: 'narrator', text: 'There’s nobody behind him. He’s sitting on the kerb with his cup of water. You’d have walked past him. People have been.', next: 'c2' },
    c2: { text: 'I was a baker’s boy. I used to take the bread round at four in the morning. I did it nine years. And one day I stopped and looked at the sea, and a woman stopped as well. She was the first one.', next: 'c3' },
    c3: { text: 'I thought, if I do that again tomorrow, she might come back. I don’t even like water.', options: [
      { text: '[To the crowd] He’s the one who gets up at four. Go on. He’s over there.', next: 'e1', moral: { id: 'mbFans:back', a: 1, tr: { compassion: 2 }, npc: { mb_tarquin: 20, mb_wilf: -5 }, note: 'Gave Tarquin Bright his followers back.' } },
      { text: '[To the crowd] Go home. All of you. Do something, and don’t show anybody.', next: 'e2', moral: { id: 'mbFans:home', a: 1, tr: { honesty: 2, courage: 1 }, npc: { mb_tarquin: -5, mb_wilf: 5 }, note: 'Told eleven hundred people to go home and do something.' } },
      { text: '[To the crowd] Who do you think painted them? That’s Wilf. Look at THAT.', next: 'e3', moral: { id: 'mbFans:wilf', a: 2, tr: { honesty: 1, generosity: 2 }, npc: { mb_wilf: 25, mb_tarquin: 5 }, note: 'Pointed out to eleven hundred people who’d done the painting.' } },
    ] },
    e1: { speaker: 'narrator', text: 'They go back to him, in ones and twos. The last is a woman of about fifty, with a basket. She says, “I only came for the sea, the first time. But you looked so cold.”', next: 'e1b' },
    e1b: { text: 'That’s her. That’s the first one! Wilf, don’t paint this. Put it down. Put the brush DOWN.', effect: (g) => { g.setFlag('mbFans', 0); g.setFlag('mbFansEnd', 'back'); pay(F, 230, 3500)(g); } },
    e2: { speaker: 'narrator', text: 'There’s a long silence. Somebody says, “I used to do a bit of wood carving.” Somebody else says, “DID you?” They go off up the street, talking. They take the whole crowd with them.', next: 'e2b' },
    e2b: { text: 'What do I do now?', next: 'e2c' },
    e2c: { speaker: 'narrator', text: 'Across the road, the baker’s putting his shutters up. He’s got flour on his elbows, and he’s short-handed, and it’s nearly four.', effect: (g) => { g.setFlag('mbFans', 0); g.setFlag('mbFansEnd', 'home'); pay(F, 230, 3500)(g); } },
    e3: { speaker: 'narrator', text: 'Wilf goes red to the ears. He’s eleven, and he’s painted that sea every morning for two years, with Tarquin in front of it. Nobody’s ever looked round the edges.', next: 'e3b' },
    e3b: { speaker: 'narrator', text: '“That’s a wave,” says a man, very close to it. “That’s what they do. That’s exactly what they DO.” Tarquin gets up, and he comes and looks as well. He’s in the way. He moves.', next: 'e3c' },
    e3c: { text: 'I never saw those. I was always facing the other way. Wilf, they’re good. Have they always been good?', effect: (g) => { g.setFlag('mbFans', 0); g.setFlag('mbFansEnd', 'wilf'); pay(F, 230, 3500)(g); } },
    z1: { text: 'I got up at six today. There was nearly a walk-out. She brought me a scarf.' },
    z2: { text: 'I do the bread, mornings. People say, “Oh, it’s you.” They mean it’s the bread. It’s very restful.' },
    z3: { text: 'I hold the easel. You’ve got to keep absolutely still. I’m extremely good at it.' },
  },
};
const wilf: DialogueTree = { start: (g) => (fl(g, 'mbFansEnd') === 'wilf' ? 'z1' : 'a1'), nodes: {
  a1: { text: 'He wants it to look like he’s just woken up. I’ve done him just waking up fourteen times. He has to have a lie-down after.', options: [{ text: 'It’s a good sea.', next: 'a2' }] },
  a2: { text: 'Is it? He said to leave it out. I do it quick, when he’s having his hair seen to.' },
  z1: { text: 'I did one with nobody in it! A lady bought it. She’s put it where her window is!' },
} };

// ================================================================ Some Assembly

const ida: DialogueTree = {
  start: (g) => { const s = at(g, S), e = fl(g, 'mbShelfEnd'); return !s ? 'a1' : s === 'done' ? (e === 'stay' ? 'z2' : e === 'home' ? 'z1' : 'z3') : s === 'back' ? (e === 'stay' ? 's1' : e === 'home' ? 'h1' : 't1') : 'w1'; },
  nodes: {
    a1: { text: 'Are you going in? If you’re going in, would you mind looking out for my husband?', options: [{ text: 'What does he look like?', next: 'a2' }, { text: 'I’m not going in.' }] },
    a2: { text: 'Tired. He went in for a shelf. It was a year last Tuesday.', options: [{ text: 'A YEAR?', next: 'a3' }] },
    a3: { text: 'I don’t think he’s lost. I’ve been round twice. The second time I saw his coat on the back of a door. It looked as if it lived there. So I came out again.', options: [{ text: 'Why didn’t you say something?', next: 'a4' }] },
    a4: { text: 'Our Joan got married, and she went to live on Murra. It was very quiet. He did the whole house up. He did every room. And then there weren’t any more, and he said he’d go and get a shelf.', next: 'a5' },
    a5: { text: 'I just want to know if he’s eating. His name’s Len.', options: [{ text: 'I’ll find him.', effect: (g) => g.setStage(S, 'find') }, { text: 'I’ll keep an eye out.' }] },
    w1: { text: 'Is he eating? Has he got a clean shirt? You needn’t tell me. Just nod.' },
    h1: { speaker: 'narrator', text: 'Len’s already there. He’s got his coat on, and a parcel under his arm. Neither of them seems to know who goes first.', next: 'h2' },
    h2: { text: 'Did you get the shelf?', next: 'h3' },
    h3: { speaker: 'narrator', text: '“I did,” says Len. “I had to wait for a peg.” She takes the other end of it. They go off down the pavement with it between them, very slowly, and everybody has to go round.', effect: pay(S, 240, 3600) },
    s1: { text: 'He wants me to what?', options: [{ text: 'Move in. He’s done you a kitchen.', next: 's2' }] },
    s2: { text: 'It’s a SHOP. People walk through!', options: [{ text: 'He says it’s like having people round.', next: 's3' }] },
    s3: { speaker: 'narrator', text: 'Ida looks at the door marked OUT. She picks up her bag. Then she goes round, past you, to the one marked IN. “I’ll have to follow the arrows,” she says. “It’ll be ages. Tell him to put the kettle on.”', effect: pay(S, 240, 3600) },
    t1: { text: 'What’s that noise? There’s people SINGING in there.', options: [{ text: 'They’re putting a table together. Everybody is. Len’s got the pegs.', next: 't2' }] },
    t2: { speaker: 'narrator', text: 'You can see it from the door. They’ve pushed the sitting rooms together. There’s a table forty feet long, made out of every box in the shop. There’s sixty people round it who came in for a lamp.', next: 't3' },
    t3: { text: 'He’s laughing. Look at him. He’s got flour on him. Where’s he got FLOUR from? Is there room for one more, do you think?', effect: pay(S, 240, 3600) },
    z1: { text: 'It’s up. It’s not straight. We put Joan’s picture on it, and it slides down to the end, and every night he puts it back.' },
    z2: { text: 'It’s Bedroom Twelve, and through to Kitchens. We have people in all day. I’ve sold four of the chairs, and I didn’t mean to.' },
    z3: { text: 'It’s Tuesdays. Everybody brings a box and a pudding. Mr Flatt comes. He brings his father’s chair, and nobody’s allowed to fix it.' },
  },
};
const len: DialogueTree = {
  start: (g) => { const s = at(g, S), e = fl(g, 'mbShelfEnd'); return s === 'find' ? 'a1' : s === 'flatt' ? 'w1' : s === 'choose' ? 'c1' : s === 'back' ? 'y1' : e ? (e === 'stay' ? 'z2' : 'z3') : 'x1'; },
  nodes: {
    x1: { text: 'This one’s taken. Eleven’s free, if you’re stopping. The bed’s a bit hard.' },
    a1: { text: 'This one’s taken. Oh. You’ve not come about a bed.', options: [{ text: 'Are you Len Crouch? Ida’s outside.', next: 'a2' }] },
    a2: { speaker: 'narrator', text: 'He puts his cup down. He puts it on a coaster. There’s washing on the line, and it’s been ironed.', next: 'a3' },
    a3: { text: 'I only came for a shelf. I got it out of the box to check it, and there was a peg missing. So I opened another one, to see. And there was one missing out of that.', next: 'a4' },
    a4: { text: 'I’ve done four hundred and twelve boxes. There’s always one gone. It’s never the same one. I can’t take it home like that, can I? I can’t go home with a shelf that’s nearly right.', options: [{ text: 'Is it the shelf, Len?', next: 'a5' }] },
    a5: { text: 'You do a room. And it’s done. And then you’re just stood in it, the two of you. There’s always another room here. They move the walls.', options: [{ text: 'What if I found your pegs?', next: 'a6' }] },
    a6: { text: 'There’s four hundred and twelve of them! Somebody must have them. I asked Mr Flatt, and he went a funny colour, and he gave me a biscuit.', effect: (g) => g.setStage(S, 'flatt') },
    w1: { text: 'He’s at the front. You’ll have to go out past the lamps, and come round again. I’ll still be here.' },
    c1: { speaker: 'narrator', text: 'You put the jar on his table. He looks at it. He takes the lid off, and he picks one out, and he holds it up against the light.', next: 'c2' },
    c2: { text: 'That’s the one off my shelf. I’d know it anywhere. So that’s that. I’ve no reason to stay, then, have I?', options: [
      { text: 'Go home, Len. Put the shelf up. Ida’ll hold the other end.', next: 'h1', moral: { id: 'mbShelf:home', a: 1, tr: { compassion: 2, loyalty: 1 }, npc: { mb_ida: 15, mb_len: 10 }, note: 'Got Len Crouch out of Flatt & Sons, with his shelf.' } },
      { text: 'Ask Ida in. You’ve got a better kitchen than most people.', next: 's1', moral: { id: 'mbShelf:stay', tr: { compassion: 2, courage: 1 }, npc: { mb_ida: 10, mb_len: 20, mb_flatt: 10 }, note: 'Talked Ida Crouch into moving into a furniture shop.' } },
      { text: 'There’s four hundred pegs there. Get everybody in, and finish the lot.', next: 't1', moral: { id: 'mbShelf:table', a: 2, tr: { generosity: 2, compassion: 1 }, npc: { mb_ida: 15, mb_len: 15, mb_flatt: 15 }, note: 'Had every box in Flatt & Sons finished, all in one go.' } },
    ] },
    h1: { text: 'She’ll say it’s not straight.', options: [{ text: 'It won’t be.', next: 'h2' }] },
    h2: { text: 'No. I’ll get my coat.', effect: (g) => { g.take('mb_pegs', 1); g.setFlag('mbShelfEnd', 'home'); g.setStage(S, 'back'); } },
    s1: { text: 'Ida? Live HERE? She’d want curtains. There’s curtains in Nine. Would you ask her? I’d go, only I’d have to follow the arrows, and I might see a lamp.', effect: (g) => { g.take('mb_pegs', 1); g.setFlag('mbShelfEnd', 'stay'); g.setStage(S, 'back'); } },
    t1: { text: 'All of it? There’s people been walking round here since breakfast. They’re all carrying a bit of something. They’ve none of them got anybody to hold the other end.', options: [{ text: 'You’ve got the pegs.', next: 't2' }] },
    t2: { text: 'I have, haven’t I? You’d better go and get Ida. Tell her I’ll want the big pan.', effect: (g) => { g.take('mb_pegs', 1); g.setFlag('mbShelfEnd', 'table'); g.setStage(S, 'back'); } },
    y1: { text: 'Is she still out there? What’s she wearing? It doesn’t matter. Go on, go on.' },
    z2: { text: 'Wipe your feet. Ida’s got a list of who doesn’t.' },
    z3: { text: 'I’m only here for Tuesday. I’ve got a house, you know.' },
  },
};

// ================================================================ Notes

const ends = (k: string, t: Record<string, string>) => (g: GameApi) => t[fl(g, k)] ?? '';
const quests: Record<string, QuestDef> = {
  [R]: { id: R, name: 'Red', region: 'serra', depth: 'quest',
    notes: (g, s) => ({
      hill: 'There’s a person behind every lamp at the crossing. Amber’s walked out, because nobody ever looks at her. So the east road’s been on red for nineteen days. She’s up on the Hill, under the letters.',
      three: 'She wants to know if anybody ever did anything with her three seconds. I said I’d ask three people.',
      tell: 'One of them breathed in. One of them waved. One of them got engaged. I think Amber ought to hear it.',
      red: 'I’ll tell Red how it went.',
      done: ends('mbLights', { go: 'Amber’s back up the ladder, and the whole east road’s moving.', minute: 'The light’s amber for nine seconds now. People get down and have a stretch.', street: 'Amber’s staying up on the Hill. Red End isn’t a queue. It’s a street.' })(g),
    } as Record<string, string>)[s ?? ''] ?? '',
    objectives: (g, s) => (s === 'hill' ? [{ text: 'Find Amber, up on the Hill', marker: 'mb_amber' }] : s === 'three' ? [{ text: 'Ask the mayor of Red End', marker: 'mb_tapp', done: !!g.flag('mbAmb1') }, { text: 'Ask Hester, at the mill', marker: 'mb_hester', done: !!g.flag('mbAmb2') }, { text: 'Ask the parking warden', marker: 'mb_constance', done: !!g.flag('mbAmb3') }]
      : s === 'tell' ? [{ text: 'Tell Amber', marker: 'mb_amber' }] : s === 'red' ? [{ text: 'Talk to Red, at the Lights', marker: 'mb_redmond' }] : []),
    marks: (g, s): Marks => (!s ? { mb_redmond: '!' } : s === 'hill' || s === 'tell' ? { mb_amber: '?' } : s === 'three' ? { ...(g.flag('mbAmb1') ? {} : { mb_tapp: '?' as const }), ...(g.flag('mbAmb2') ? {} : { mb_hester: '?' as const }), ...(g.flag('mbAmb3') ? {} : { mb_constance: '?' as const }) } : s === 'red' ? { mb_redmond: '?' } : {}),
    walk: { cast: ['mb_redmond', 'mb_amber', 'mb_tapp', 'mb_hester', 'mb_constance'] } },
  [H]: { id: H, name: 'Please Hold', region: 'serra', depth: 'quest',
    notes: (g, s) => ({
      page: 'Piers Lamb’s been playing the same eleven bars in the Hall of Listening for six years. They only ever gave him page one. Page two ought to be in the file room, behind the windows.',
      enid: 'There’s a slip in the file where page two should be. “Taken across to the lute, by E. Roper. Six years ago.” She didn’t take it very far. She’s on the front bench.',
      choose: 'Enid kept it, because when he gets to the end he’ll go home, and then she’d have to. I’ve got page two. He’s looking at me.',
      done: ends('mbHoldEnd', { play: 'It does go into the minor. It ends by going home. He had a sandwich, and he started again.', both: 'Enid turns the pages. It’s a proper job. You’ve got to come in every day.', lost: 'I told Piers it was lost. He’s writing the end himself. He’s done forty-one so far.' })(g),
    } as Record<string, string>)[s ?? ''] ?? '',
    objectives: (_g, s) => (s === 'page' ? [{ text: 'Look in the file room, behind the windows', marker: 'mbFile' }] : s === 'enid' ? [{ text: 'Talk to Enid Roper, on the front bench', marker: 'mb_enid' }] : s === 'choose' ? [{ text: 'Talk to Piers', marker: 'mb_piers' }] : []),
    marks: (_g, s): Marks => (!s ? { mb_piers: '!' } : s === 'enid' ? { mb_enid: '?' } : s === 'choose' ? { mb_piers: '?' } : {}),
    walk: { cast: ['mb_piers', 'mb_enid'] } },
  [M]: { id: M, name: 'Heavy Lifting', region: 'serra', depth: 'quest',
    notes: (g, s) => ({
      brick: 'Hester’s mill has got no wind, and nobody will turn it by hand. Thirty feet away, people are paying to run in a wheel that isn’t joined to anything. I might have a look at it.',
      pin: 'There’s an old shaft between the wheel and the mill. All it wants is the pin knocking in.',
      choose: 'The mill’s going. The runners don’t know that it’s them. Hester wants to know if we should tell them.',
      done: ends('mbMill', { tell: 'They know, and one of them cried. They come in on their day off to look at the stones.', secret: 'The mill goes round. Nobody in Toil knows why it feels heavier.', double: 'It’s “real flour” now, and it’s eighteen marks a month. There’s a waiting list.' })(g),
    } as Record<string, string>)[s ?? ''] ?? '',
    objectives: (_g, s) => (s === 'brick' ? [{ text: 'Look at the wheel, in Toil', marker: 'mbWheelT' }] : s === 'pin' ? [{ text: 'Knock the pin in, where the shaft comes out of Toil’s back wall', marker: 'mbPin' }] : s === 'choose' ? [{ text: 'Talk to Hester, at the mill', marker: 'mb_hester' }] : []),
    marks: (_g, s): Marks => (!s ? { mb_hester: '!' } : s === 'choose' ? { mb_hester: '?' } : {}),
    walk: { cast: ['mb_hester'] } },
  [F]: { id: F, name: 'Followers', region: 'serra', depth: 'quest',
    notes: (g, s) => ({
      stand: 'Tarquin Bright has eleven hundred followers, and they’re all standing behind him. He wants me at the back of a picture.',
      walk: 'I scratched my nose, and now they’re following me. I might see how far they’ll go. Once round the crossing, and up to the Roundabout.',
      choose: 'They’ve been everywhere with me. There’s nobody behind Tarquin at all.',
      done: ends('mbFansEnd', { back: 'I gave them back. The first one had only come for the sea.', home: 'I told them to go home and do something. One of them carves.', wilf: 'They’re all looking at Wilf’s pictures. Tarquin holds the easel.' })(g),
    } as Record<string, string>)[s ?? ''] ?? '',
    objectives: (g, s) => (s === 'stand' ? [{ text: 'Stand at the back', marker: 'mb_tarquin' }] : s === 'walk' ? [{ text: 'Lead them over the stripes on Better Street', marker: 'mbFanA', done: !!g.flag('mbFanA') }, { text: 'Lead them out on to the Green', marker: 'mbFanB', done: !!g.flag('mbFanB') }] : s === 'choose' ? [{ text: 'Talk to Tarquin', marker: 'mb_tarquin' }] : []),
    marks: (_g, s): Marks => (!s ? { mb_tarquin: '!' } : s === 'stand' || s === 'choose' ? { mb_tarquin: '?' } : {}),
    walk: { cast: ['mb_tarquin'] } },
  [S]: { id: S, name: 'Some Assembly', region: 'serra', depth: 'quest',
    notes: (g, s) => ({
      find: 'Len Crouch went into Flatt & Sons for a shelf, a year last Tuesday. Ida doesn’t think that he’s lost. I’m to follow the arrows.',
      flatt: 'Len’s living in Bedroom Twelve. There’s a peg missing from every box in the shop, and he can’t go home with a shelf that’s nearly right. Mr Flatt went a funny colour when he asked.',
      choose: 'I’ve got the pegs. Mr Flatt had them in a jar. They’re for Len.',
      back: 'Ida’s still outside.',
      done: ends('mbShelfEnd', { home: 'The shelf’s up. It isn’t straight.', stay: 'They live in Bedroom Twelve, and through to Kitchens. People drop in.', table: 'They finished every box in the shop, and it made one table. They do it on Tuesdays now.' })(g),
    } as Record<string, string>)[s ?? ''] ?? '',
    objectives: (_g, s) => (s === 'find' ? [{ text: 'Find Len Crouch in Flatt & Sons. Follow the arrows', marker: 'mb_len' }] : s === 'flatt' ? [{ text: 'Ask Mr Flatt about the pegs', marker: 'mb_flatt' }] : s === 'choose' ? [{ text: 'Take the pegs to Len', marker: 'mb_len' }] : s === 'back' ? [{ text: 'Talk to Ida, outside', marker: 'mb_ida' }] : []),
    marks: (_g, s): Marks => (!s ? { mb_ida: '!' } : s === 'find' || s === 'choose' ? { mb_len: '?' } : s === 'flatt' ? { mb_flatt: '?' } : s === 'back' ? { mb_ida: '?' } : {}),
    walk: { cast: ['mb_ida', 'mb_len', 'mb_flatt'] } },
};

// ================================================================ People and things

const L = {
  red: look({ skin: '#dca080', hair: '#8a3a24', facial: 1, tunic: '#c8322a', trim: '#f4efe2', trousers: '#2c3038', build: 1.12, age: 0.42 }),
  olive: look({ frame: 'f', skin: '#dca080', hair: '#8a3a24', hairStyle: 2, tunic: '#3a9a54', trim: '#f4efe2', trousers: '#2c3038', build: 0.98, age: 0.34, lashes: true }),
  amber: look({ frame: 'f', skin: '#dca080', hair: '#a8522a', hairStyle: 6, freckles: true, tunic: '#e8a020', trim: '#f4efe2', trousers: '#2c3038', build: 0.94, age: 0.38, lashes: true }),
  tapp: look({ frame: 'f', skin: '#a8704c', hair: '#3a2c24', hairStyle: 2, tunic: '#5a3a6a', trim: '#d8a840', trousers: '#4a4448', build: 1.16, age: 0.5, lashes: true, hat: 'feathered', hatColor: '#c8322a' }),
  piers: look({ skin: '#e0b898', hair: '#6a5040', hairStyle: 1, tunic: '#4a6a8a', trim: '#e0d4b4', build: 0.86, age: 0.34 }),
  enid: look({ frame: 'f', skin: '#dcb498', hair: '#e8e4da', hairStyle: 2, tunic: '#8a5a7a', trim: '#f0e8d8', trousers: '#5a4a54', build: 0.9, height: 0.95, age: 0.88, lashes: true }),
  hester: look({ frame: 'f', skin: '#8a5a3c', hair: '#1e1814', hairStyle: 2, tunic: '#d8ccb0', trim: '#8a6a4a', apron: true, hat: 'kerchief', hatColor: '#c8a070', build: 1.1, age: 0.44, lashes: true }),
  tarquin: look({ skin: '#e0b494', hair: '#e8c85a', hairStyle: 1, tunic: '#f4efe2', trim: '#e8a0a8', trousers: '#f4efe2', build: 0.98, height: 1.04, age: 0.2 }),
  wilf: look({ skin: '#c89070', hair: '#3a2820', tunic: '#6a7a5a', trim: '#e0702a', apron: true, build: 0.78, height: 0.76, age: 0 }),
  ida: look({ frame: 'f', skin: '#d8a888', hair: '#a09488', hairStyle: 4, tunic: '#4a7a8a', trim: '#e8dcc0', trousers: '#4a4448', build: 1.04, age: 0.62, lashes: true }),
  len: look({ skin: '#dcb090', hair: '#8a8078', facial: 1, tunic: '#a86a4a', trim: '#e8dcc0', trousers: '#6a5a4a', boots: '#c8b090', build: 1.08, age: 0.64 }),
};
const FY = MB_Y();
function MB_Y(): number { return mb(0, 0).y; }
const npcs: NpcDef[] = [
  who('mb_redmond', 'Red Tallow', 'The lights, top', L.red, X(8.6, 28.8), face(4, 28), ['Stop.', 'No. Still red.']),
  who('mb_olive', 'Green Tallow', 'The lights, bottom', L.olive, X(-7.6, 11.6), face(-3, 12), ['Go!']),
  who('mb_amber', 'Amber Tallow', 'The lights, middle', L.amber, [mb(5.5, 0).x, 0, mb(0, -74).z], face(5, 0), ['Wait for it.'], undefined, { y: undefined }),
  who('mb_tapp', 'Olwen Tapp', 'Mayor of Red End', L.tapp, X(54.4, 28.9), face(54.4, 22), ['Mind the washing.', 'All those in favour? The goat?']),
  who('mb_piers', 'Piers Lamb', 'Page one', L.piers, X(LUTE.u, LUTE.v), face(LUTE.u + 5, LUTE.v - 2), ['And back to the top.'], undefined, { held: 'lute' }),
  who('mb_enid', 'Enid Roper', 'The front bench', L.enid, X(26.9, -1.6), face(21, 3), ['Is that seat taken?']),
  who('mb_hester', 'Hester Grist', 'Miller', L.hester, X(-51.6, 3.6), face(-54, 7), ['Listen to them. Listen to them run.']),
  who('mb_tarquin', 'Tarquin Bright', 'Looks at the sea', L.tarquin, X(13.6, -25.6), face(9, -21), ['Don’t get me from the left.']),
  who('mb_wilf', 'Wilf', 'Paints him doing it', L.wilf, X(11.2, -22.6), face(13.6, -25.6), ['Hold still. No, stiller.']),
  who('mb_ida', 'Ida Crouch', 'Waiting outside', L.ida, X(10.8, 39.4), face(12, 34.5), ['He only went in for a shelf.']),
  who('mb_len', 'Len Crouch', 'Bedroom Twelve', L.len, X(LEN.u, LEN.v + 0.9), face(41, 36.5), ['Wipe your feet.'], (g) => !['home'].includes(fl(g, 'mbShelfEnd'))),
];
const q = (g: GameApi, quest: string, stage: string) => at(g, quest) === stage;
const thing = (id: string, u: number, v: number, label: string, when: (g: GameApi) => boolean, use: (g: GameApi) => void, radius = 2.4): WorldThing => ({ land: 'serra', id, x: mb(u, v).x, z: mb(u, v).z, y: FY, label, radius, look: 'none', when, use });
const led = (k: string, text: string) => (g: GameApi) => { g.setFlag(k, 1); if (g.flag('mbFanA') && g.flag('mbFanB')) { g.setStage(F, 'choose'); g.toast('They’d follow you into the sea. You’d better see Tarquin.'); } else g.toast(text); };
const things: WorldThing[] = [
  thing('mbFile', 22, LISTEN.v0 + 2.6, 'Look under L, for Lute', (g) => q(g, H, 'page'), (g) => { g.setStage(H, 'enid'); g.toast('It’s a folder with nothing in it but a slip. “Page two: taken across to the lute, by E. Roper.” It’s dated six years ago.'); }),
  thing('mbWheelT', -28.4, 0.5, 'Look at what the wheel’s joined to', (g) => q(g, M, 'brick'), (g) => { g.setStage(M, 'pin'); g.toast('The axle goes through the back wall, and stops. There’s another one on the far side, a foot away, that goes to the mill. Somebody took the pin out. The runner gives you a thumbs up.'); }),
  thing('mbPin', SHAFT.u1 + 7.5, SHAFT.v, 'Knock the pin in', (g) => q(g, M, 'pin'), (g) => { g.hear?.('anvil'); g.setFlag('mbMill', 'joined'); g.setStage(M, 'choose'); g.toast('You give it a clout. The shaft shivers, and it starts to turn. Inside Toil, somebody shouts, “HILL SETTING!” There’s a cheer. Next door, for the first time in two years, there’s a low, slow grumble.'); }, 3),
  thing('mbFanA', 0.5, 50.5, 'Take them over the stripes', (g) => q(g, F, 'walk') && !g.flag('mbFanA'), led('mbFanA', 'You cross. They cross. It takes some time. Carts back up as far as the quay. “How MANY of you are there?” somebody shouts.'), 4),
  thing('mbFanB', 74.5, 47, 'Walk on the grass', (g) => q(g, F, 'walk') && !g.flag('mbFanB'), led('mbFanB', 'You step on the grass. There’s a gasp. Then eleven hundred people step on it after you, and some of them take their shoes off. It’s only ever been for looking at.'), 4),
];
const items: ItemDef[] = [{ id: 'mb_page', name: 'Page two', kind: 'quest', stack: false, value: 0, icon: { shape: 'letter', a: '#f0e8d0', b: '#3a2a1a' }, desc: 'The rest of the tune. There’s a bit in the minor. It’s been kept very flat.' } as ItemDef];

export const BETTER_TALES_CONTENT: RegionContent = { id: 'betterTales', npcs, quests, things, items, dialogue: { mb_redmond: redmond, mb_olive: olive, mb_amber: amber, mb_tapp: tapp, mb_piers: piers, mb_enid: enid, mb_hester: hester, mb_tarquin: tarquin, mb_wilf: wilf, mb_ida: ida, mb_len: len } };
