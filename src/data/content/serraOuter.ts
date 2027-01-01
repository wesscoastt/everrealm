import type { DialogueTree, DNode, GameApi } from '../../game/api';
import type { Appearance } from '../../entities/humanoid';
import { at, type Marks } from './kit';
import type { RegionContent } from './types';
import type { QuestDef } from '../quests';
import type { NpcDef } from '../npcs';
import type { ItemDef } from '../items';
import type { WorldThing } from '../places_regional';
import { CLEMENT_HOME, LAN, PLACIDE, ROW_SCALE, SACK } from '../serraPeople';

// Two more for Serra's thinnest lands (OWED 6). Where everything stands is data/serraPeople.ts; what shows is data/storyProps.ts.
//
// dbNephews, THREE NEPHEWS (Langrigg, the Debatable Land). Effie Routledge has three nephews staying. She's not got any nephews. They came in
//   October, in the night, one after another, and each of them said, "Hello, Auntie." Each is out of a different army, and each thinks the other two
//   are real Routledges, and is frightened of them. Clement Tubb sat down when everybody else stood up. Lucien Marchand had the casting vote and said
//   he'd like to think about it. Beppe Tosi isn't even a deserter: his contract ran out and nobody told him where the boat was. Serjeant Ketteridge
//   is at the end of the street with a discharge for Clement, because Ada Thorley counts everybody in and she's one short.
//   `dbNephewEnd` = 'told' (one table, and hands up who's a Routledge) | 'quiet' (Effie gets a wall out of it) | 'home' (Clement goes home to Scarrow).
//
// cmThumb, A HEAVY THUMB (the Long Row, after the brood's gone). Aldert Vlam weighs things by himself at night and they come out a tenth under what the
//   book says. Placide Mott has done the weighing since he was nineteen, with his thumb on the beam. It's the weight that's wrong: there's lead in it.
//   He put it there, for two marks, and that same afternoon his mother came up with a load. He's been leaning on it for fifty-five years.
//   `cmThumbEnd` = 'out' (he tells the Row) | 'hush' (you take the lead out at night) | 'vlam' (the Exchange sends a true one, and Placide a pension).

const f = (g: GameApi, k: string) => g.flag(k);
const N = 'dbNephews', T = 'cmThumb';
const nEnd = (g: GameApi) => f(g, 'dbNephewEnd') as 'told' | 'quiet' | 'home' | undefined;
const tEnd = (g: GameApi) => f(g, 'cmThumbEnd') as 'out' | 'hush' | 'vlam' | undefined;
const met = (g: GameApi) => ['dod', 'wat', 'sim'].filter((k) => !!f(g, 'dbN:' + k)).length;

// ================================================================ Three Nephews

const effie: DialogueTree = {
  start: (g) => { const s = at(g, N); return !s ? 'e1' : s === 'three' ? 'w1' : s === 'serjeant' ? 'w2' : s === 'choose' ? 'c0' : 'z'; },
  nodes: {
    e1: { text: 'Are you stopping, or are you passing? I only ask because I’ve got three stopping, and I can’t do four.', options: [{ text: 'Three what?', next: 'e2' }, { text: 'I’m passing.' }] },
    e2: { text: 'Nephews. I’ve not got any nephews.', options: [{ text: 'Then who are they?', next: 'e3' }] },
    e3: { text: 'They came in October, in the night, one after another. Each of them said, “Hello, Auntie.” Well, what do you say to that? I said, wipe your feet.', next: 'e4' },
    e4: { text: 'They’ve done the roof. They’ve dug the garden twice. They’re no trouble. But you can’t ask who a person is once you’ve been washing his socks for three months.', next: 'e5' },
    e5: { text: 'Would you find out? Dod’s at this end of the wall, Wat’s at that end, and Sim’s with the hens. Don’t let on I don’t know.', options: [
      { text: 'I’ll ask them.', effect: (g) => g.setStage(N, 'three') },
      { text: 'Not today.' },
    ] },
    w1: { text: 'Go careful with them. They’re jumpy. It’s each other they’re jumpy of, and I can’t think why. They share a bed.' },
    w2: { text: 'There’s a serjeant at the end of the street with her hands in her pockets. She’s been there since breakfast. I took her an egg.' },

    c0: { text: 'Well? Who’ve I got?', options: [{ text: 'One from each army. They all think the other two are real.', next: 'c1' }] },
    c1: { text: 'So there’s not one of them mine.', next: 'c2' },
    c2: { speaker: 'narrator', text: 'She goes on wiping her hands for some time after they’re dry. Then she looks in through the window, at the table, and counts something.', next: 'c3' },
    c3: { text: 'Four plates. I’d got used to it. What would you do?', options: [
      { text: 'Sit them down at one table, and say it.', next: 't1', moral: { id: 'dbNephews:told', a: 2, tr: { honesty: 2, compassion: 1 }, npc: { ln_effie: 15, ln_dod: 10, ln_wat: 10, ln_sim: 10 } } },
      { text: 'Say nothing. They’ve nearly finished the wall.', next: 'q1', moral: { id: 'dbNephews:quiet', a: 0, tr: { loyalty: 1, honesty: -1 }, npc: { ln_effie: 20 } } },
      { text: 'Clement can go home. This is his discharge.', next: 'h1', moral: { id: 'dbNephews:home', a: 2, tr: { compassion: 2, loyalty: 1 }, npc: { ln_dod: 20, ln_serj: 15, ln_effie: -5 } } },
    ] },

    t1: { speaker: 'narrator', text: 'It’s mutton, and then it’s pudding. Nobody says anything till the second helping. Then Effie puts down her fork. “Hands up,” she says, “who’s a Routledge.”', next: 't2' },
    t2: { speaker: 'narrator', text: 'They look at one another. It takes a long time. Nobody puts a hand up, and then Effie does.', next: 't3' },
    t3: { as: 'ln_dod', text: 'You’re not? You’re neither of you? I’ve been saying “hoots” since October!', next: 't4' },
    t4: { as: 'ln_wat', text: 'I have eaten the stomach. Twice. I asked for more of it, so that you would not suspect.', next: 't5' },
    t5: { as: 'ln_sim', text: 'Aye.', next: 't6' },
    t6: { text: 'Well. I’ve got three beds’ worth of blankets on one bed, and I’m not putting them away. You’ll finish that wall. Wipe your feet.', effect: (g) => finishN(g, 'told') },

    q1: { text: 'That’s what I thought. Dod won’t stop while he thinks Wat’s watching him. And Wat won’t stop while he thinks Dod is. I’ll have a wall by the spring.', next: 'q2' },
    q2: { text: 'I’ll tell them when there’s nothing left wants mending.', next: 'q3' },
    q3: { speaker: 'narrator', text: 'She looks round at the gate, and the gutter, and the hen house. Then she goes over and loosens another slat on the hen house.', effect: (g) => finishN(g, 'quiet') },

    h1: { speaker: 'narrator', text: 'He reads it three times. Then he goes in, and comes out in his own coat. It’s green. The other two stand in the door and look at it.', next: 'h2' },
    h2: { as: 'ln_dod', text: 'It’s been grand, Auntie. I mean, it’s been lovely. I don’t talk like that.', next: 'h3' },
    h3: { text: 'I know you don’t, pet. Nobody does.', next: 'h4' },
    h4: { as: 'ln_wat', text: 'He was from the Charter? I have slept beside the Charter? He had the warm side!', next: 'h5' },
    h5: { text: 'That’s two, then. I’ll leave his plate out. It only makes the shelf look funny.', effect: (g) => finishN(g, 'home') },

    z: { text: (g) => (nEnd(g) === 'told' ? 'They had a row this morning about whose turn it was for the hens. A proper one, with shouting. I stood and listened to it. I’ve always wanted nephews.'
      : nEnd(g) === 'quiet' ? 'The wall’s done. It doesn’t meet in the middle. They each think it’s the other one’s fault, and they’re both being very nice about it.'
      : 'He’s written. He’s put “Dear Auntie”. I’ve got it behind the clock.') },
  },
};
function finishN(g: GameApi, e: 'told' | 'quiet' | 'home'): void { g.setFlag('dbNephewEnd', e); g.setStage(N, 'done'); g.addMarks(260); g.addXp('melee', 6200); g.give('ln_sock', 1); }
const heard = (k: string) => (g: GameApi) => { g.setFlag('dbN:' + k, 1); };

const dod: DialogueTree = {
  start: (g) => { const s = at(g, N); return s === 'done' ? 'z' : s && s !== 'three' ? 'y' : s === 'three' ? (f(g, 'dbN:dod') ? 'y' : 'd1') : 'hi'; },
  nodes: {
    hi: { text: 'Hoots. Grand day. I’m Dod. I’m from here.' },
    d1: { text: 'Hoots. Grand day, bonny. I’m from here. I’m from that house there. You ask either of my cousins.', options: [{ text: 'There’s a green sash sticking out of your collar.', next: 'd2' }] },
    d2: { text: 'Oh, Lord. Is there? Don’t tell Wat and Sim. Please. They’re real ones. You should see them eat.', options: [{ text: 'Who are you?', next: 'd3' }] },
    d3: { text: 'Clement Tubb. I’m from Scarrow. I’ve never said “bonny” in my life. I’m with the Charter. I was.', next: 'd4' },
    d4: { text: 'We took Tarras on the Monday and lost it on the Tuesday. On the Wednesday they said, we’re taking Tarras. Everybody stood up, and I found I hadn’t.', next: 'd5' },
    d5: { text: 'I saw a light. I thought, what do you say to people? So I said, “Hello, Auntie.” I’d got an auntie. It just came out.', effect: heard('dod') },
    y: { text: 'Is Wat looking? He’s been looking at my end all morning. He’s got a very straight look, for a fisherman.' },
    z: { text: (g) => (nEnd(g) === 'told' ? 'Lucien’s teaching me to vote. Beppe’s teaching me to say no. Auntie’s teaching me hens.' : 'I’ve done my half. I don’t want to say anything about Wat’s half. He’s family.') },
  },
};
const clement: DialogueTree = { start: () => 'x', nodes: { x: { text: 'I said “hoots” to my mum, by accident, and she had to sit down. I’m building her a wall. Will you tell Auntie I’m eating?' } } };
const wat: DialogueTree = {
  start: (g) => { const s = at(g, N); return s === 'done' ? 'z' : s && s !== 'three' ? 'y' : s === 'three' ? (f(g, 'dbN:wat') ? 'y' : 'v1') : 'hi'; },
  nodes: {
    hi: { text: 'Good evening. I am Wat, a simple fisherman of this coast.' },
    v1: { text: 'Good evening. I am a simple fisherman of this coast.', options: [{ text: 'What do you fish for?', next: 'v2' }] },
    v2: { text: 'Fish.', options: [{ text: 'Those are Assembly boots.', next: 'v3' }] },
    v3: { text: 'There are no boots. That is the official position. Did my cousin send you? He watches me. He says “hoots”, and I do not know what it means.', options: [{ text: 'Nobody sent me. What happened?', next: 'v4' }] },
    v4: { text: 'Lucien Marchand, of Callis. There was a vote, on whether to go forward. It was forty to forty. I had not voted. They all turned round.', next: 'v5' },
    v5: { text: 'I said, I should like to think about it. I said, I will take a short walk. It has been three months. I am still thinking.', next: 'v6' },
    v6: { text: 'You will not tell the cousins? They boil a pudding in a stomach. If they will do that to a pudding, what would they do to me?', effect: heard('wat') },
    y: { text: 'Please do not stand there. It looks as though we are talking.' },
    z: { text: (g) => (nEnd(g) === 'told' ? 'We have put the wall to a vote. It was three to one that it is straight. Auntie says it is her wall and she has four votes.' : nEnd(g) === 'quiet' ? 'The wall does not meet. I was perfectly level. I have said nothing. One does not correct a Routledge.' : 'It is colder on that side of the bed. I did not expect to miss the Charter.') },
  },
};
const sim: DialogueTree = {
  start: (g) => { const s = at(g, N); return s === 'done' ? 'z' : s && s !== 'three' ? 'y' : s === 'three' ? (f(g, 'dbN:sim') ? 'y' : 's1') : 'hi'; },
  nodes: {
    hi: { text: 'Aye.' },
    s1: { text: 'Aye.', options: [{ text: 'You’re one of the nephews?', next: 's2' }] },
    s2: { text: 'Aye.', options: [{ text: 'Say something else.', next: 's3' }] },
    s3: { speaker: 'narrator', text: 'He looks at the wall, where the other two are. He looks at the hens. He leans in very close.', next: 's4' },
    s4: { text: 'Was it the “aye”? Is it not right? I thought it was going so well! Beppe Tosi, from Ostra. I was with the Captain-General. Her cooking is terrible!', next: 's5' },
    s5: { text: 'I am not a deserter! My contract finished, on the thirty-first of October. Nobody told me where the boat was. I knocked here to ask the way.', next: 's6' },
    s6: { text: 'I said, “Hello, Auntie,” to be polite. At home we say it to everybody. And she said wipe your feet, and there was a pie.', next: 's7' },
    s7: { text: 'Then I saw the other two. I thought, those are her nephews, they’ll take me for a spy. So I said “aye”.', effect: heard('sim') },
    y: { text: 'Aye.' },
    z: { text: (g) => (nEnd(g) === 'told' ? 'I talk now! They say I talk too much! Dod has asked me if I’d go back to “aye”, for mornings!' : 'Aye.') },
  },
};
const serj: DialogueTree = {
  start: (g) => { const s = at(g, N); return s === 'serjeant' ? 'k1' : s === 'done' ? 'z' : 'y'; },
  nodes: {
    k1: { text: 'You’ve been in and out of that garden. I’m not asking. I’m stood on truce ground with my hands in my pockets. Ketteridge, serjeant, the Charter.', options: [{ text: 'Who are you looking for?', next: 'k2' }] },
    k2: { text: 'Nobody. I’d like to stop looking. Clement Tubb. He’s twenty. He’s been missing since October, and the Marshal counts everybody in, and she’s one short.', next: 'k3' },
    k3: { text: 'She goes out and looks in the ditches. By herself, with a lamp, when she thinks we’re asleep. I can’t have another winter of it.', next: 'k4' },
    k4: { text: 'So that’s his discharge, signed, and dated before he went. Give it him, or light your pipe with it. I only want to say he wasn’t in a ditch.', options: [
      { text: 'He isn’t in a ditch.', next: 'k5' },
      { text: 'I’ve only met Routledges.', next: 'k6' },
    ] },
    k5: { text: 'Right. Right, then. I’ll tell her that tonight. Is he eating?', effect: (g) => g.setStage(N, 'choose') },
    k6: { text: 'Course you have. Are they eating all right? The Routledges?', effect: (g) => g.setStage(N, 'choose') },
    y: { text: 'I’m not looking at anything. That’s a nice wall. One end of it’s a nice wall.' },
    z: { text: 'I told her. She rubbed the number out on the board and wrote it in again, one higher. Then she went to bed. She slept till eight.' },
  },
};

// ================================================================ A Heavy Thumb

const strike = (g: GameApi) => { const s = g.stage('storyStrike'); return !!s && s !== 'done'; };
const open = (g: GameApi) => g.stage('storyBrood') === 'done' && !strike(g);

const vlamNodes: DialogueTree['nodes'] = {
  tw1: { text: 'You’ve got a trustworthy face. I don’t mean it as a compliment. I mean I need one. It’s the scale.', options: [{ text: 'What’s wrong with it?', next: 'tw2' }, { text: 'Another time.' }] },
  tw2: { text: 'I came down one night and weighed Tuesday’s cane again, by myself. It was a tenth under what’s in the book. I did Wednesday’s. It was a tenth under.', options: [{ text: 'Cane dries out.', next: 'tw3' }] },
  tw3: { text: 'I thought of that. So I had them weigh the anvil. A hundred and ten pounds. I did it again at dinner time. A hundred. Anvils don’t dry out.', next: 'tw4' },
  tw4: { text: 'Placide Mott does the weighing. He’s done it since he was nineteen, and he’s seventy-four. I can’t ask him. He keeps offering me a chair.', next: 'tw5' },
  tw5: { text: 'There’s a sack of flour at the cookhouse, from the Exchange. Fifty pounds, and sealed. Put it on the scale, and keep everybody’s hands off. Would you?', options: [
    { text: 'I’ll weigh it.', effect: (g) => g.setStage(T, 'sack') },
    { text: 'Weigh it yourself.', next: 'tw6' },
  ] },
  tw6: { text: 'I did. It was dark. I knocked it over, and a dog came.' },
  twW: { text: 'The flour’s at the cookhouse, at the top of the street. The scale’s just there. I’m going to stand here and look at the chimney.' },
};

const placide: DialogueTree = {
  start: (g) => { const s = at(g, T); return s === 'talk' ? 'p1' : s === 'done' ? 'z' : s === 'scale' ? 'y' : 'hi'; },
  nodes: {
    hi: { text: 'Mind the beam. Sit down, if you like. There’s a chair. I never use it, I can’t reach from there.' },
    y: { text: 'You want to put that on? By yourself? Go on, then. I’ll stand back.' },
    p1: { text: 'You had your hands off it. I was watching. Forty-five, was it?', options: [{ text: 'The weight’s wrong. There’s lead in it.', next: 'p2' }] },
    p2: { text: 'Five pounds and two ounces of it. I ought to know. I put it in.', options: [{ text: 'You did?', next: 'p3' }] },
    p3: { text: 'I was nineteen. The agent was a Mr Crol. He said, drill it, fill it, and there’s two marks for you. I’d never had two marks.', next: 'p3b' },
    p3b: { text: 'So they’d cut fifty-five, and he’d pay them for fifty. That was the idea of it.', options: [{ text: 'And then you put your thumb on it.', next: 'p4' }] },
    p4: { text: 'That same afternoon. My mother came up with a load. I saw what it said, and I saw her look at what it said. And my hand went out.', next: 'p5' },
    p5: { text: 'It’s been out ever since. I can do five pounds and two ounces in my sleep. I do do it in my sleep. My wife used to move my arm.', options: [{ text: 'Why not just take the lead out?', next: 'p6' }] },
    p6: { text: 'You’d see. And then it’s who did it, and I’m stood in front of forty-one people saying it was me. I thought, I’ll do it when I’m older.', next: 'p7' },
    p7: { speaker: 'narrator', text: 'He holds out his right hand to show you. The thumb doesn’t straighten.', next: 'p8' },
    p8: { text: 'Mr Vlam’s quite right. There’s a thief here. What’ll you tell him?', options: [
      { text: 'Nothing. You’re going to tell them.', next: 'o1', moral: { id: 'cmThumb:out', a: 2, tr: { honesty: 3 }, npc: { lr_placide: 10, a14_celie: 15 } } },
      { text: 'Nothing. Let me have the weight for a night.', next: 'u1', moral: { id: 'cmThumb:hush', a: 1, tr: { compassion: 2, honesty: -1 }, npc: { lr_placide: 20 } } },
      { text: 'The truth. He isn’t Mr Crol.', next: 'v1', moral: { id: 'cmThumb:vlam', a: 1, tr: { honesty: 2, courage: 1 }, npc: { a14_vlam: 20, lr_placide: 5 } } },
    ] },
    o1: { speaker: 'narrator', text: 'He has you ring the cookhouse bell. They come down the street in ones and twos. He tells them. It doesn’t take long. He doesn’t leave out the two marks.', next: 'o2' },
    o2: { as: 'a14_celie', text: 'We know you lean on it. My gran knew you leaned on it. We thought you were robbing them.', next: 'o3' },
    o3: { text: 'You never said!', next: 'o4' },
    o4: { as: 'a14_celie', text: 'Well, you’d have stopped.', next: 'o5' },
    o5: { speaker: 'narrator', text: 'Nobody can think what to say after that. Then somebody at the back wants to know what he spent the two marks on. It was a hat.', effect: (g) => finishT(g, 'out') },
    u1: { speaker: 'narrator', text: 'It takes you half the night, with a bradawl and a candle. The lead comes out in one piece. You fill the hole with beeswax and boot black.', next: 'u2' },
    u2: { speaker: 'narrator', text: 'In the morning Vlam weighs the anvil again, twice, with nobody near it. A hundred and ten. He goes and sits down in the boiling house.', next: 'u3' },
    u3: { text: 'Fifty. Look at that. It says it all by itself.', next: 'u4' },
    u4: { speaker: 'narrator', text: 'Somebody puts a load on. He keeps his right hand in his lap, with the left one on top of it, like something he’s been asked to look after.', effect: (g) => finishT(g, 'hush') },
    v1: { as: 'a14_vlam', text: 'A tenth, off everybody, every day, for fifty-five years. And he’s put it back. Every day. By hand.', next: 'v2' },
    v2: { as: 'a14_vlam', text: 'I came down here in the dark to catch the only man who’s ever kept this estate honest.', next: 'v3' },
    v3: { as: 'a14_vlam', text: 'I’ll send to the Exchange for a true one. Brass, with a ribbon. I can’t have him doing it, not now it’s written down.', next: 'v4' },
    v4: { as: 'a14_vlam', text: 'But there’s a pension. There’s a form for it. Nobody’s ever asked me for the form.', effect: (g) => finishT(g, 'vlam') },
    z: { text: (g) => (tEnd(g) === 'out' ? 'They’ve let me keep on. It’s a true one now. I still lean, now and then, and Celie slaps my hand.' : tEnd(g) === 'hush' ? 'I don’t know what to do with it. The hand. I’ve taken up whittling. Do you want a duck? I’ve got eleven ducks.' : 'Three marks a week, for sitting down. Mr Vlam brings it himself. He offers me a chair. I say, it’s my chair.') },
  },
};
function finishT(g: GameApi, e: 'out' | 'hush' | 'vlam'): void { g.setFlag('cmThumbEnd', e); g.setStage(T, 'done'); g.addMarks(240); g.addXp('melee', 5800); g.give(e === 'hush' ? 'lr_duck' : 'lr_lead', 1); }

// ================================================================ Quests

const quests: Record<string, QuestDef> = {
  [N]: {
    id: N, name: 'Three Nephews', region: 'debatable', depth: 'quest',
    notes: (g, s) => ({
      three: 'Effie Routledge, in Langrigg, has three nephews staying with her. She hasn’t got any nephews. She’d like to know who they are, and she doesn’t want them to know she’s asking.',
      serjeant: 'Dod’s from the Charter, Wat’s from the Assembly, and Sim’s from the League. Each of them thinks the other two are real Routledges. And there’s a Charter serjeant standing at the end of the street.',
      choose: 'Serjeant Ketteridge has given me a discharge for Clement Tubb. Effie wants to know who she’s got. She’ll ask me what I’d do.',
      done: nEnd(g) === 'told' ? 'Effie sat all three of them down and asked who was a Routledge. They’re staying.' : nEnd(g) === 'quiet' ? 'Nobody’s told anybody anything, and Effie Routledge has got a wall.' : 'Clement Tubb’s gone home to Scarrow. Effie’s got two nephews left, and a letter.',
    } as Record<string, string>)[s ?? ''] ?? '',
    objectives: (g, s) => (s === 'three' ? [
      { text: 'Find out about Dod', done: !!f(g, 'dbN:dod'), marker: 'ln_dod' }, { text: 'Find out about Wat', done: !!f(g, 'dbN:wat'), marker: 'ln_wat' }, { text: 'Find out about Sim', done: !!f(g, 'dbN:sim'), marker: 'ln_sim' },
    ] : s === 'serjeant' ? [{ text: 'See what the serjeant wants', marker: 'ln_serj' }] : s === 'choose' ? [{ text: 'Tell Effie who she’s got', marker: 'ln_effie' }] : []),
    advance: (g, s) => (s === 'three' && met(g) === 3 ? 'serjeant' : null),
    marks: (g, s): Marks => (!s ? { ln_effie: '!' } : s === 'three' ? { ...(f(g, 'dbN:dod') ? {} : { ln_dod: '?' }), ...(f(g, 'dbN:wat') ? {} : { ln_wat: '?' }), ...(f(g, 'dbN:sim') ? {} : { ln_sim: '?' }) } as Marks : s === 'serjeant' ? { ln_serj: '?' } : s === 'choose' ? { ln_effie: '?' } : {}),
    walk: { cast: ['ln_effie', 'ln_dod', 'ln_wat', 'ln_sim', 'ln_serj'] },
  },
  [T]: {
    id: T, name: 'A Heavy Thumb', region: 'cane', depth: 'quest',
    notes: (g, s) => ({
      sack: 'Everything Placide Mott weighs at the Long Row comes out a tenth over what it weighs when he isn’t there. Aldert Vlam wants me to put a sealed sack of flour on the scale and keep everybody’s hands off it. It’s at the cookhouse.',
      scale: 'I’ve got the flour. Fifty pounds, with the Exchange’s seal on it.',
      weight: 'The scale says the sack is forty-five pounds. The seal says it’s fifty. I ought to look at the weight.',
      talk: 'There’s a plug of lead in the bottom of the iron weight. It’s a tenth too heavy, and it’s been cheating the cutters. So what’s Placide been doing?',
      done: tEnd(g) === 'out' ? 'Placide Mott told the whole Row what he’d done when he was nineteen. They’d known about the thumb all along.' : tEnd(g) === 'hush' ? 'The lead’s out of the weight, and nobody knows but Placide and me.' : 'There’s a true weight on the Long Row’s scale now, and Placide Mott has a pension.',
    } as Record<string, string>)[s ?? ''] ?? '',
    objectives: (_g, s) => (s === 'sack' ? [{ text: 'Get the sack of flour from the cookhouse', marker: 'lrSackThing' }] : s === 'scale' ? [{ text: 'Put the sack on the scale', marker: 'lrScaleThing' }]
      : s === 'weight' ? [{ text: 'Look at the weight', marker: 'lrWeightThing' }] : s === 'talk' ? [{ text: 'Talk to Placide Mott', marker: 'lr_placide' }] : []),
    marks: (g, s): Marks => (!s ? (open(g) ? { a14_vlam: '!' } : {}) : s === 'talk' ? { lr_placide: '?' } : {}),
    walk: { cast: ['a14_vlam', 'lr_placide', 'a14_celie'], from: { quests: { storyBrood: 'done' }, flags: { broodEnd: 'led' } } },
  },
};

const things: WorldThing[] = [
  { id: 'lrSackThing', ...SACK, label: 'Pick up the flour', radius: 2.4, look: 'none', when: (g) => at(g, T) === 'sack', use: (g) => { g.setStage(T, 'scale'); g.toast('You get the sack up on your shoulder. The seal’s whole. It says fifty pounds, and it feels like it.'); } },
  { id: 'lrScaleThing', ...ROW_SCALE, label: 'Put the sack on the scale', radius: 2.8, look: 'none', when: (g) => at(g, T) === 'scale',
    use: (g) => { g.setStage(T, 'weight'); g.toast('You put the sack on, and everybody keeps their hands off. It goes up. By the scale, there’s forty-five pounds of flour in it.'); } },
  { id: 'lrWeightThing', ...ROW_SCALE, label: 'Turn the weight over', radius: 2.8, look: 'none', when: (g) => at(g, T) === 'weight',
    use: (g) => { g.setStage(T, 'talk'); g.toast('There’s a plug in the bottom of the iron fifty, as big as a penny, and a different grey. Somebody’s drilled it out and filled it with lead. It was a long time ago.'); } },
];

// ================================================================ People

const EFFIE: Appearance = { frame: 'f', skin: '#e0b094', hair: '#b8b0a4', hairStyle: 5, eyes: '#4a6a5a', tunic: '#6a5470', trim: '#d8ccb0', apron: true, trousers: '#4a4048', boots: '#2a2018', lashes: true, hat: 'kerchief', hatColor: '#8a4a4a', age: 0.72, build: 1.1 };
const DOD: Appearance = { skin: '#e8bc9c', hair: '#c88a3c', hairStyle: 1, eyes: '#5a8a6a', tunic: '#7a7260', trim: '#3f7a45', trousers: '#4a4636', boots: '#2a2018', hat: 'cap', hatColor: '#5a5448', age: 0.12, build: 0.96 };
const CLEM: Appearance = { ...DOD, tunic: '#3f6a42', trim: '#c8b070', hat: 'none' };
const WAT: Appearance = { skin: '#c89474', hair: '#2a2220', hairStyle: 3, facial: 2, eyes: '#3a2a20', tunic: '#7a7260', trim: '#5a5a5a', trousers: '#3a3a42', boots: '#1a1614', hat: 'cap', hatColor: '#3a4450', age: 0.3, build: 0.92 };
const SIM: Appearance = { skin: '#b07a58', hair: '#1e1814', hairStyle: 6, facial: 4, eyes: '#2e2018', tunic: '#7a7260', trim: '#3f6a9a', trousers: '#4a3e34', boots: '#2a1e16', hat: 'straw', hatColor: '#c8b070', age: 0.35, build: 1.2 };
const SERJ: Appearance = { frame: 'f', skin: '#7a5038', hair: '#2a201a', hairStyle: 2, eyes: '#2e2018', tunic: '#3f6a42', trim: '#c8b070', trousers: '#3a3a30', boots: '#1e1814', lashes: true, age: 0.5, build: 1.12 };
const PLAC: Appearance = { skin: '#4e3426', hair: '#e0dcd4', hairStyle: 1, facial: 1, eyes: '#2a1e16', tunic: '#c8b894', trim: '#7a5a3a', trousers: '#5a4c3a', boots: '#3a2e22', hat: 'straw', hatColor: '#d0b878', age: 0.9, build: 0.9 };
type P = { x: number; y?: number; z: number };
const who = (id: string, name: string, title: string, look: Appearance, p: P, face: P, when: ((g: GameApi) => boolean) | undefined, barks: string[]): NpcDef =>
  ({ land: 'serra', id, name, title, look, schedule: [{ from: 0, to: 24, at: [p.x, p.z], face: [face.x, face.z], anim: 'idle', y: p.y }], when, barks }) as NpcDef;
const told = (g: GameApi) => nEnd(g) === 'told', apart = (g: GameApi) => !told(g), dodHere = (g: GameApi) => apart(g) && nEnd(g) !== 'home';
const npcs: NpcDef[] = [
  who('ln_effie', 'Effie Routledge', 'Hasn’t got any nephews', EFFIE, LAN.effie, LAN.street, apart, ['Wipe your feet.', 'Are you stopping or passing?']),
  who('ln_dod', 'Dod Routledge', 'From here', DOD, LAN.dod, LAN.wall, dodHere, ['Hoots.', 'Grand day.']),
  who('ln_wat', 'Wat Routledge', 'A simple fisherman', WAT, LAN.wat, LAN.wall, apart, ['Good evening.', 'I am from here also.']),
  who('ln_sim', 'Sim Routledge', 'Aye', SIM, LAN.sim, LAN.garden, apart, ['Aye.']),
  who('ln_effie_t', 'Effie Routledge', 'Has three nephews', EFFIE, LAN.effieT, LAN.supper, told, ['Elbows.', 'Who’s not wiped his feet?']),
  who('ln_dod_t', 'Clement Tubb', 'Effie’s nephew', { ...DOD, hat: 'none' }, LAN.dodT, LAN.supper, told, ['Pass the turnips.']),
  who('ln_wat_t', 'Lucien Marchand', 'Effie’s nephew', { ...WAT, hat: 'none' }, LAN.watT, LAN.supper, told, ['I vote for pudding.']),
  who('ln_sim_t', 'Beppe Tosi', 'Effie’s nephew', { ...SIM, hat: 'none' }, LAN.simT, LAN.supper, told, ['And another thing!']),
  who('ln_serj', 'Serjeant Ketteridge', 'Not looking at anything', SERJ, LAN.serjeant, LAN.wall, (g) => ['serjeant', 'choose', 'done'].includes(at(g, N) ?? ''), ['I’m only standing here.']),
  ({ ...who('ln_clement', 'Clement Tubb', 'Home', CLEM, CLEMENT_HOME, { ...CLEMENT_HOME, z: CLEMENT_HOME.z + 5 }, (g) => nEnd(g) === 'home', ['Morning! Just morning. I don’t say anything else.']), land: undefined }) as unknown as NpcDef,
  who('lr_placide', 'Placide Mott', 'Does the weighing', PLAC, PLACIDE, ROW_SCALE, (g) => g.stage('storyBrood') === 'done', ['Mind the beam.', 'There’s a chair.']),
];

const items: ItemDef[] = [
  { id: 'ln_sock', name: 'One of Effie Routledge’s socks', kind: 'collectible', rarity: 'uncommon', stack: false, value: 0, icon: { shape: 'shoe', a: '#6a5470', b: '#e8e0d0' }, desc: 'Grey, with a purple heel. She’s knitted four pairs, all the same, so that nobody would feel left out. There’s always one over.' },
  { id: 'lr_lead', name: 'The lead out of the weight', kind: 'collectible', rarity: 'rare', stack: false, value: 0, icon: { shape: 'coin', a: '#7a7e86', b: '#4a4e56' }, desc: 'Five pounds and two ounces. Placide Mott held it up with his thumb for fifty-five years.' },
  { id: 'lr_duck', name: 'A whittled duck', kind: 'collectible', rarity: 'rare', stack: false, value: 0, icon: { shape: 'log', a: '#c89a5a', b: '#7a5630' }, desc: 'It’s meant to be a duck. Placide Mott made it, with a hand he’d nothing else for.' },
];

const wrap = (D: Record<string, DialogueTree>, id: string, more: Record<string, DNode>, pick: (g: GameApi) => string | null) => {
  const t = D[id]; if (!t) return;
  const was = t.start; Object.assign(t.nodes, more); t.start = (g) => pick(g) ?? was(g);
};
export const SERRA_OUTER: RegionContent = {
  id: 'serraOuter', items, npcs, quests, things,
  dialogue: { ln_effie: effie, ln_effie_t: effie, ln_dod: dod, ln_dod_t: dod, ln_wat: wat, ln_wat_t: wat, ln_sim: sim, ln_sim_t: sim, ln_serj: serj, ln_clement: clement, lr_placide: placide },
  hooks: (D) => wrap(D, 'a14_vlam', vlamNodes, (g) => { const s = at(g, T); return !s ? (open(g) ? 'tw1' : null) : s === 'sack' || s === 'scale' ? 'twW' : null; }),
};
