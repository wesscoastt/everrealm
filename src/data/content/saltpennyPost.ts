import type { DialogueTree, DNode, GameApi } from '../../game/api';
import type { Appearance } from '../../entities/humanoid';
import { at, hook, type Marks } from './kit';
import type { RegionContent } from './types';
import type { QuestDef } from '../quests';
import type { NpcDef } from '../npcs';
import type { ItemDef } from '../items';
import type { WorldThing } from '../places_regional';
import { LOST, PIER } from '../morrowPeople';

// Two more on Saltpenny Key (OWED 6). Where everything stands is data/morrowPeople.ts; what shows is data/storyProps.ts.
//
// spPrice, THE PRICE HAS GONE UP (the north pier). A hostage is writing his own ransom note. Captain Merrin can't write, and she wanted two hundred,
//   once, four years ago. Narcís Fabregat told her they'd refused. They hadn't: his wife's paid forty-three times, and he's got it all in a tub.
//   They'd been married twenty-two years and all he could ever think of to say was "Is it raining?" Then he had to write something frightening, and
//   he put that he missed her soup, and she wrote back four pages. She knew his sevens from the first one. She's come because of the last one. He'd
//   forgotten to ask for any money.
//       post -> bess -> tub -> him -> wife -> choose (`spPriceEnd` = 'post' | 'both' | 'home') -> done
//
// spLost, HAS ANYBODY HANDED IT IN? (the Long Walk). There's a lost property office in Saltpenny. An old man comes every morning with his hat off and
//   can't say what he's lost: it's blue, it's got nine in it, it sings. It was his ship, the Dunnock, and the nine were her crew, thirty-one years
//   ago. Jemima Stace has always known. She's told him eleven times, and every time it's just happened. Her mother was the cook. But that isn't what
//   he's lost. He went to nine doors and knelt down in the road at every one, and he can't remember if he's been.
//       denny -> oar -> breda -> jem -> choose (`spLostEnd` = 'told' | 'ship' | 'counter') -> done

const PR = 'spPrice', LO = 'spLost';
const prEnd = (g: GameApi) => String(g.flag('spPriceEnd') ?? ''), loEnd = (g: GameApi) => String(g.flag('spLostEnd') ?? '');
const finishP = (g: GameApi, e: 'post' | 'both' | 'home') => { g.take('sp_ransom', 1); g.setFlag('spPriceEnd', e); g.setStage(PR, 'done'); g.addMarks(260); g.addXp('melee', 5600); g.give('sp_heron', 1); };
const finishL = (g: GameApi, e: 'told' | 'ship' | 'counter') => { g.setFlag('spLostEnd', e); g.setStage(LO, 'done'); g.addMarks(180); g.addXp('melee', 5600); g.give('sp_ticket', 1); };

// ================================================================ The Price Has Gone Up

const narcis: DialogueTree = {
  start: (g) => { const s = at(g, PR); return !s ? 'n1' : s === 'him' ? 'h1' : s === 'wife' ? 'u' : s === 'choose' ? 'q1' : s === 'done' ? 'z' : 'w'; },
  nodes: {
    n1: { speaker: 'narrator', text: 'A man’s writing at a desk on the pier. He’s got a good coat on, and one of his feet is tied to the desk. It’s tied in a bow.', next: 'n2' },
    n2: { text: 'How would you spell “horribly”?', options: [{ text: 'Two Rs.', next: 'n3' }, { text: 'What are you writing?', next: 'n4' }] },
    n3: { text: 'I’d put three. I thought it looked worse.', next: 'n4' },
    n4: { text: 'It’s my ransom note. I’m a hostage.', options: [{ text: 'Whose?', next: 'n5' }, { text: 'Are you all right?', next: 'n6' }] },
    n5: { text: 'Captain Merrin’s. She’s just there. Don’t stare, she goes red.', next: 'n6' },
    n6: { text: 'It’s been dreadful. It’s four years now. I’ve only the one window, and it sticks.', next: 'n7' },
    n7: { text: 'Would you take this to Mara Coyle, for the Callis packet? It’s to my wife. I’m not allowed off the pier.', options: [
      { text: 'I’ll take it.', effect: (g) => { g.give('sp_ransom', 1); g.setStage(PR, 'post'); } },
      { text: 'You could undo that.', next: 'n8' },
    ] },
    n8: { speaker: 'narrator', text: 'He looks at the bow. He looks at Captain Merrin, who’s looking at the sea.', next: 'n9' },
    n9: { text: 'I’d never thought of that.', next: 'n10' },
    n10: { speaker: 'narrator', text: 'He says it a bit fast.', options: [{ text: 'I’ll take your letter.', effect: (g) => { g.give('sp_ransom', 1); g.setStage(PR, 'post'); } }, { text: 'I’ll leave you to it.' }] },
    w: { text: (g) => (at(g, PR) === 'post' ? 'Mara’s on the middle pier. Tell her it’s urgent. It’s not, but she likes to be told.' : 'Have you been talking to people? I’d rather you didn’t. I’m very closely guarded.') },

    h1: { speaker: 'narrator', text: 'He’s stopped writing. He’s seen which way you came round the desk.', next: 'h2' },
    h2: { text: 'You’ve been in my tub.', options: [{ text: 'She’s paid you forty-three times.', next: 'h3' }] },
    h3: { text: 'I know. I haven’t touched it. It’s all there, it’s hers.', options: [{ text: 'Then why haven’t you gone home?', next: 'h4' }] },
    h4: { text: 'We were married twenty-two years. She’s a very nice woman. I’d sit there of an evening, and I’d think, say something.', next: 'h5' },
    h5: { text: 'And I’d say, “Is it raining?”', next: 'h6' },
    h6: { text: 'Then the captain wanted a note. It had to be frightening. I didn’t know what frightening people put. So I said I was cold, and I missed her soup.', next: 'h7' },
    h7: { text: 'And she wrote back. Four pages. She’s funny. I’d no idea. Did you know she’s frightened of geese?', options: [{ text: 'So you put the price up.', next: 'h8' }] },
    h8: { text: 'Only so she’d have to answer.', next: 'h9' },
    h9: { speaker: 'narrator', text: 'He straightens the ink. It was straight.', next: 'h10' },
    h10: { text: 'If I go home, we’ll be in the same room.', next: 'h11' },
    h11: { speaker: 'narrator', text: 'There’s a woman coming up the pier, with a travelling bag. He sees her over your shoulder, and all the colour goes out of him.', next: 'h12' },
    h12: { text: 'That’s Dolors. Tell her they’ve moved me.', next: 'h13' },
    h13: { speaker: 'narrator', text: 'He gets under the desk. It isn’t a big desk.', effect: (g) => g.setStage(PR, 'wife') },

    u: { speaker: 'narrator', text: '“I’m not here,” says the desk.' },

    q1: { speaker: 'narrator', text: '“Has she gone?” says the desk.', options: [
      { text: 'She knows, Narcís. She’s always known. It’s your sevens.', next: 'q2' },
      { text: 'Not yet.' },
    ] },
    q2: { speaker: 'narrator', text: 'He comes up as far as his eyes. He finds a seven, and he looks at it.', next: 'q3' },
    q3: { text: 'From which one?', options: [{ text: 'The first one.', next: 'q4' }] },
    q4: { text: 'Then she needn’t have paid.', options: [{ text: 'No. She needn’t.', next: 'q5' }] },
    q5: { speaker: 'narrator', text: 'You can see that going in. It takes its time.', next: 'q6' },
    q6: { text: 'I won’t know what to say to her.', options: [
      { text: 'Then write it down, and go and hand it to her.', next: 'q7', moral: { id: 'spPrice:home', a: 2, tr: { courage: 2, honesty: 2 }, npc: { sp_narcis: 20, sp_dolors: 15, sp_bess: 5 }, note: 'Got a hostage in Saltpenny to let himself go. He handed his wife the last letter himself.' }, effect: (g) => finishP(g, 'home') },
      { text: 'I’ll talk to her first.' },
    ] },
    q7: { speaker: 'narrator', text: 'He writes for a long while, and then he crosses most of it out. He undoes the bow. He walks up the pier and gives it to her.', next: 'q8' },
    q8: { speaker: 'narrator', text: 'It says, “I like the soup.”', next: 'q9' },
    q9: { speaker: 'narrator', text: 'She reads it for longer than it takes. “It’s raining,” she says. It isn’t. They go and wait for the boat.' },

    z: { text: (g) => (prEnd(g) === 'post' ? 'She says three hundred and ten’s daylight robbery. She’s underlined it. She’s ever so good when she’s cross.'
      : prEnd(g) === 'both' ? 'You could give her this. It’s only there. But I’ve put “by hand” on it, and it ought to be somebody’s.'
      : 'We’ve missed three boats. We keep getting to a good bit.') },
  },
};

const dolors: DialogueTree = {
  start: (g) => { const s = at(g, PR); return s === 'wife' ? 'd1' : s === 'choose' ? 'c0' : 'z'; },
  nodes: {
    d1: { text: 'Good morning. I’m looking for the kidnappers.', options: [{ text: 'They’ve moved him.', next: 'd2' }, { text: 'He’s under the desk.', next: 'd3' }] },
    d2: { text: 'Have they? Then who’s that under the desk?', next: 'd4' },
    d3: { text: 'Yes. I saw him get in.', next: 'd4' },
    d4: { text: 'He writes his own notes, you know.', options: [{ text: 'You knew?', next: 'd5' }] },
    d5: { text: 'He puts a little bar across his sevens. I knew it straight away. They were going to cut his ears off on the seventeenth.', options: [{ text: 'Then why did you pay?', next: 'd6' }] },
    d6: { text: 'He said he missed my soup.', next: 'd7' },
    d7: { text: 'He’d had that soup twenty-two years. I thought he didn’t like it. I thought he was being polite.', next: 'd8' },
    d8: { text: 'And the next one said he’d seen a seal, and he wished I’d been there. Well, I wasn’t going to stop at that, was I? I sold the piano.', options: [{ text: 'What made you come?', next: 'd9' }] },
    d9: { text: 'The last one. Here.', next: 'd10' },
    d10: { speaker: 'narrator', text: 'It’s gone soft with folding. It’s two pages, and there’s a heron in it. You read it twice, and then you see what she means.', next: 'd11' },
    d11: { text: 'He’s forgotten to ask for any money.', next: 'd12', effect: (g) => g.setStage(PR, 'choose') },
    d12: { text: 'So I thought, either he’s ill, or he means it.', next: 'c1' },

    c0: { text: 'His foot’s sticking out. I don’t like to say.', next: 'c1' },
    c1: { text: 'If I go over there, he’ll ask me if it’s raining. What would you do?', options: [
      { text: 'Go home, and write back.', next: 'e1', moral: { id: 'spPrice:post', tr: { compassion: 2, deception: 1 }, npc: { sp_narcis: 15, sp_dolors: 10 }, note: 'Told a hostage’s wife to go home and go on writing. He’s put the price up since.' }, effect: (g) => finishP(g, 'post') },
      { text: 'There’s room on the pier for another desk.', next: 'f1', moral: { id: 'spPrice:both', a: 1, tr: { compassion: 2 }, npc: { sp_narcis: 15, sp_dolors: 20, sp_bess: 10 }, note: 'Got a woman taken hostage in Saltpenny. She asked what she was worth.', fame: 'got Captain Merrin a second hostage', spread: 'local' }, effect: (g) => finishP(g, 'both') },
      { text: 'Let me talk to him first.' },
    ] },
    e1: { text: 'I haven’t seen him, then.', next: 'e2' },
    e2: { speaker: 'narrator', text: 'She says it so that the desk can hear.', next: 'e3' },
    e3: { text: 'And you can tell those kidnappers it’s a disgrace, and I want it in writing.', next: 'e4' },
    e4: { speaker: 'narrator', text: 'She goes back down the pier. After a while a hand comes up over the edge of the desk, and feels about for the pen.' },
    f1: { speaker: 'narrator', text: 'Captain Merrin carries it up herself. It’s two barrels and a hatch cover. She’s never had two before, she says, and what should she be asking?', next: 'f2' },
    f2: { text: 'Oh, a great deal. He’ll have to write to somebody about it.', next: 'f3' },
    f3: { speaker: 'narrator', text: 'She sits down with her back to him. It’s quiet. Then something comes over her shoulder on the end of a boathook, folded in four.', next: 'f4' },
    f4: { speaker: 'narrator', text: '“He wants to know if it’s raining,” she says. And she laughs till she has to hold on to the hatch cover.' },

    z: { text: (g) => (prEnd(g) === 'both' ? 'They’re treating me horribly. I’ve put that in. He’ll be beside himself.' : 'He told me about the seal again. I knew it already. I let him go right through to the end.') },
  },
};

const maraPrice: Record<string, DNode> = {
  pr1: { text: 'Is that from Narcís? That’ll be forty-four.', options: [{ text: 'Forty-four what?', next: 'pr2' }] },
  pr2: { text: 'Letters. I take one over every month, and I bring one back. And a purse.', options: [{ text: 'She’s been paying?', next: 'pr3' }] },
  pr3: { text: 'To the penny. I put it in his hand myself.', next: 'pr4' },
  pr4: { text: 'I don’t ask. But you’d think Bess would’ve let him go by now. I never took her for greedy.', effect: (g) => g.setStage(PR, 'bess') },
};

const bessPrice: Record<string, DNode> = {
  pb1: { text: 'Narcís? What’s he want? Has he run out of ink again?', options: [{ text: 'His wife’s paid. Forty-three times.', next: 'pb2' }] },
  pb2: { speaker: 'narrator', text: 'She doesn’t say anything. Then she does go red.', next: 'pb3' },
  pb3: { text: 'I’ve never had a penny. He told me they’d refused.', next: 'pb4' },
  pb4: { text: 'I wanted two hundred. Once. I can’t write, so he wrote it down for me. I thought that was good of him.', options: [{ text: 'Why haven’t you let him go?', next: 'pb5' }] },
  pb5: { text: 'I have. I’ve put him ashore twice. He came back. He said it was the tide.', next: 'pb6' },
  pb6: { text: 'He does my books. He’s got the whole crew on a rota. I didn’t like to keep asking.', next: 'pb7' },
  pb7: { text: 'But where’s it all gone? He never spends anything. I’ve been buying his socks.', effect: (g) => g.setStage(PR, 'tub') },
};

// ================================================================ Has Anybody Handed It In?

const jemima: DialogueTree = {
  start: (g) => { const s = at(g, LO); return !s ? 'j1' : s === 'jem' ? 'k1' : s === 'choose' ? 'c1' : s === 'done' ? 'z' : 'w'; },
  nodes: {
    j1: { speaker: 'narrator', text: 'There’s a wooden leg on the shelf, and a birdcage, and nine umbrellas, and they’ve all got tickets on. A woman’s writing out another one.', next: 'j2' },
    j2: { text: 'Lost Property. What have you lost?', options: [{ text: 'You’ve a lost property office in Saltpenny?', next: 'j3' }, { text: 'Nothing. Whose is the leg?', next: 'j4' }] },
    j3: { text: 'I know. Gil Fenner comes in on Fridays, just to look at it. He says it makes him feel ill.', next: 'j5' },
    j4: { text: 'We don’t know. He must have hopped.', next: 'j5' },
    j5: { text: 'You could do something for me, if you’re not busy. Him, there. With the hat.', next: 'j6' },
    j6: { text: 'That’s Denny. He’s here before I’ve got the shutter up, every morning. He’s lost something, and he can’t think what it is.', next: 'j7' },
    j7: { text: 'He tells me bits of it. I write them down. I’ve got a page and a half. Would you have a go?', options: [
      { text: 'I’ll talk to him.', effect: (g) => g.setStage(LO, 'denny') },
      { text: 'Not now.' },
    ] },
    w: { text: (g) => (at(g, LO) === 'denny' ? 'He won’t mind. He likes being asked.' : 'I thought it was eggs. Blue, and nine of them. I was up a hedge half of Tuesday.') },

    k1: { speaker: 'narrator', text: 'She’s ruling a line under something. She rules it again.', next: 'k2' },
    k2: { text: 'You’ve been to see Breda. You’ve got the face.', options: [{ text: 'You knew what he’d lost.', next: 'k3' }] },
    k3: { text: 'I’ve always known. I was hoping you’d come back with something else.', options: [{ text: 'Why haven’t you told him?', next: 'k4' }] },
    k4: { text: 'I have. Eleven times.', next: 'k5' },
    k5: { text: 'He sits down on that step, and it’s just happened. It’s that morning. He’s lost all nine of them. And then he goes home and has a sleep.', next: 'k6' },
    k6: { text: 'And then he brushes his hat, and he comes back here. I can’t do it again. I’ve tried. I get as far as “Denny”.', options: [{ text: 'Who told you about your mother?', next: 'k7' }] },
    k7: { text: 'He did. I was eight.', next: 'k8' },
    k8: { text: 'He got down on his knees in the road, so that he’d be the right height. He did that at every door. There were nine. His trousers had gone through by ours.', next: 'k9' },
    k9: { speaker: 'narrator', text: 'Across the counter, the old man’s turning his hat round and round by the brim. He’s looking up the Walk, at the doors.', next: 'k10' },
    k10: { text: 'He used to come in with it on. It’s only this year he’s carried it. I don’t know who he thinks he’s calling on.', effect: (g) => g.setStage(LO, 'choose'), next: 'c1' },

    c1: { text: 'I don’t know what to do with him. I don’t. What would you do?', options: [
      { text: 'Have him in. Put him on this side of the counter.', next: 'u1', moral: { id: 'spLost:counter', a: 1, tr: { compassion: 2, generosity: 1 }, npc: { sp_jemima: 20, sp_denny: 15 }, note: 'Put Denny Hannaford behind the counter at Lost Property. He’s stopped asking.' }, effect: (g) => finishL(g, 'counter') },
      { text: 'Let me talk to him.' },
    ] },
    u1: { text: 'What for?', options: [{ text: 'He knows what it’s like.', next: 'u2' }] },
    u2: { speaker: 'narrator', text: 'She lifts the flap. He comes through as if he’d been waiting for somebody to do it, and he hangs his hat on the hook.', next: 'u3' },
    u3: { speaker: 'narrator', text: 'A boy comes up who’s lost a shoe. Denny leans down over the counter, and keeps leaning, till he’s the right height.', next: 'u4' },
    u4: { speaker: 'narrator', text: '“Now, then,” he says. “What was it like?”' },

    z: { text: (g) => (loEnd(g) === 'told' ? 'I open up, and he shows me his ticket, and he has his cry. It’s about ten minutes. Then he puts his hat on and goes for his breakfast.'
      : loEnd(g) === 'ship' ? 'He stopped me on the pier. He says I’m to come down on Thursday and meet my mother off the boat. I said I would.'
      : 'He’s not asked for it since. Not once. I can’t tell if he’s stopped looking, or if there’s just a bit less of him.') },
  },
};

const denny: DialogueTree = {
  start: (g) => { const s = at(g, LO); return s === 'denny' ? 'd1' : s === 'choose' ? 'c1' : s === 'done' ? 'z' : 'hi'; },
  nodes: {
    hi: { text: 'Good morning. Has anybody handed it in?' },
    d1: { speaker: 'narrator', text: 'He’s very old. He’s holding his hat in front of him with both hands, and it’s just been brushed.', next: 'd2' },
    d2: { text: 'Good morning. Has anybody handed it in?', options: [{ text: 'What was it like?', next: 'd3' }] },
    d3: { text: 'Well, it’s blue. It’s about so big.', next: 'd4' },
    d4: { speaker: 'narrator', text: 'He shows you with his hands. Then he holds them further apart. He goes on till he runs out of arm.', next: 'd5' },
    d5: { text: 'There’s nine in it.', options: [{ text: 'Nine what?', next: 'd6' }] },
    d6: { text: 'I had it a minute ago.', next: 'd7' },
    d7: { text: 'It sings. First thing in the morning. She got me some birds’ eggs, the young lady. They were very nice. They weren’t it.', next: 'd8' },
    d8: { text: 'I’m late, you see. They’re waiting on me. There’s more than one of them.', next: 'd9' },
    d9: { speaker: 'narrator', text: 'There’s tar down in the cracks of his hands. It’s been there fifty years, and it’s not coming out. He’s hauled on a lot of rope.', effect: (g) => g.setStage(LO, 'oar') },

    c1: { text: 'Good morning. Has anybody handed it in?', options: [
      { text: 'It’s out, Denny. She’s due back on Thursday.', next: 's1', moral: { id: 'spLost:ship', tr: { compassion: 2, deception: 2 }, npc: { sp_denny: 20, sp_jemima: -5 }, note: 'Told Denny Hannaford the Dunnock was due back on Thursday. He’s on the pier with a lamp.' }, effect: (g) => finishL(g, 'ship') },
      { text: 'You’ve been, Denny. You went to all nine of them.', next: 't1', moral: { id: 'spLost:told', a: 3, tr: { honesty: 2, compassion: 2 }, rep: { brethren: 3 }, npc: { sp_denny: 20, sp_jemima: 20 }, note: 'Told Denny Hannaford that he’d been. It was what he’d come in for.' }, effect: (g) => finishL(g, 'told') },
      { text: 'Not yet.', next: 'c2' },
    ] },
    c2: { text: 'I’ll wait, if it’s all the same to you. I’ve got to be off in a minute.' },

    s1: { text: 'She.', next: 's2' },
    s2: { speaker: 'narrator', text: 'It’s like watching somebody open a shutter.', next: 's3' },
    s3: { text: 'She! Yes! It’s a she. Thursday. I’ll want a lamp.', next: 's4' },
    s4: { speaker: 'narrator', text: 'He puts his hat on. By dinner time he’s at the end of the pier with it lit, in broad daylight.', next: 's5' },
    s5: { speaker: 'narrator', text: 'Jemima has to go by him to get her fish. “I’ll tell your mother you were asking,” he says.' },

    t1: { speaker: 'narrator', text: 'The hat stops going round.', next: 't2' },
    t2: { text: 'Did I?', options: [{ text: 'You knelt down.', next: 't3' }] },
    t3: { text: 'In the road.', options: [{ text: 'At every door.', next: 't4' }] },
    t4: { text: 'I thought I hadn’t been. I thought they were all still sat there, with the table laid.', next: 't5' },
    t5: { speaker: 'narrator', text: 'He sits down on the step. It’s just happened. You wait with him while it does.', next: 't6' },
    t6: { speaker: 'narrator', text: 'Jemima comes round the counter. She gets down on her knees on the boards, so that she’s the right height.', next: 't7' },
    t7: { speaker: 'narrator', text: '“You came to ours fourth,” she says. “You wouldn’t have any tea. You said you’d got five more to do.”', next: 't8' },
    t8: { speaker: 'narrator', text: 'He nods for a good while. Then he puts his hat on.', next: 't9' },
    t9: { text: 'That’s it. That’s what I came in for.' },

    z: { text: (g) => (loEnd(g) === 'told' ? 'It says here I’ve been. “All nine. You knelt.” That’s her writing. She’s a good girl. Her mother was our cook.'
      : loEnd(g) === 'ship' ? 'Blue, she is. You’ll hear her before you see her. Is it Thursday?'
      : 'Good morning. What have you lost? Take your time. What was it like?') },
  },
};

const bredaLost: Record<string, DNode> = {
  lo1: { text: 'Denny Hannaford? He comes by at ten. He puts a mark in the cup, and he asks me who it’s for.', options: [{ text: 'Who is it for?', next: 'lo2' }] },
  lo2: { text: 'The Dunnock. She was blue, like the eggs. There were nine of them in her, and they sang. You’d hear her before you could see her.', next: 'lo3' },
  lo3: { text: 'She went down off the Teeth, thirty-one years ago, of a morning. He came up. I don’t think he’s ever forgiven it.', options: [{ text: 'There’s no ring on his oar.', next: 'lo4' }] },
  lo4: { text: 'He took it off himself. Nobody’d asked him to.', options: [{ text: 'Does Jemima Stace know all this?', next: 'lo5' }] },
  lo5: { speaker: 'narrator', text: 'She looks at you for a bit, to see if you mean it.', next: 'lo6' },
  lo6: { text: 'Her mother was the cook.', effect: (g) => g.setStage(LO, 'jem') },
};

// ================================================================ Quests

const quests: Record<string, QuestDef> = {
  [PR]: {
    id: PR, name: 'The Price Has Gone Up', region: 'saltpenny', depth: 'quest',
    notes: (g, s) => ({
      post: 'There’s a hostage on the north pier at Saltpenny, writing his own ransom note. He’s called Narcís Fabregat. He isn’t allowed off the pier, so I’m taking it to Mara Coyle for the Callis packet.',
      bess: 'Mara’s carried forty-three of these. Narcís’s wife has paid every one, to the penny. Captain Merrin ought to have let him go four years ago.',
      tub: 'Bess Merrin’s never had any of it. She wanted two hundred, once, and she can’t write, so he wrote it down for her. He told her they’d refused. So where’s the money? He keeps a tub under his desk.',
      him: 'It’s all there, in the tub. He’s never opened a purse. He’s opened the letters a good many times.',
      wife: 'He never knew what to say to his wife, and then he had to write to her. He kept putting the price up so that she’d answer. Now she’s here, and he’s under the desk.',
      choose: 'Dolors has known since the first one. She’s paid forty-three times because he said he missed her soup. She’s come because in the last one he forgot to ask for any money.',
      done: prEnd(g) === 'post' ? 'Dolors Fabregat went home to write back. He’s put it up to three hundred and ten.' : prEnd(g) === 'both' ? 'Captain Merrin’s got two hostages. They sit back to back, and they write to each other.' : 'Narcís wrote “I like the soup”, and handed it to her himself. They’re waiting for the boat.',
    } as Record<string, string>)[s ?? ''] ?? '',
    objectives: (_g, s) => (s === 'post' ? [{ text: 'Take the letter to Mara Coyle, on the middle pier', marker: 'mara_coyle' }] : s === 'bess' ? [{ text: 'Ask Bess Merrin about the ransom', marker: 'sp_bess' }] : s === 'tub' ? [{ text: 'Look in the tub under the desk', marker: 'spTub' }]
      : s === 'him' ? [{ text: 'Talk to Narcís', marker: 'sp_narcis' }] : s === 'wife' ? [{ text: 'Talk to the woman with the bag', marker: 'sp_dolors' }] : s === 'choose' ? [{ text: 'Tell Dolors what you’d do', marker: 'sp_dolors' }, { text: 'Or talk to the desk', marker: 'sp_narcis' }] : []),
    marks: (_g, s): Marks => (!s ? { sp_narcis: '!' } : s === 'post' ? { mara_coyle: '?' } : s === 'bess' ? { sp_bess: '?' } : s === 'him' ? { sp_narcis: '?' } : s === 'wife' ? { sp_dolors: '?' } : s === 'choose' ? { sp_dolors: '?', sp_narcis: '?' } : {}),
    walk: { cast: ['sp_narcis', 'sp_dolors', 'mara_coyle', 'sp_bess'] },
  },
  [LO]: {
    id: LO, name: 'Has Anybody Handed It In?', region: 'saltpenny', depth: 'quest',
    notes: (g, s) => ({
      denny: 'There’s a lost property office in Saltpenny. An old man called Denny comes in every morning. He’s lost something, and he can’t think what it is.',
      oar: 'It’s blue. It’s very big. There’s nine in it, and it sings. Denny’s got a sailor’s hands. Every captain on the Key stands an oar in the rack at the far end of the Walk, and his might be there.',
      breda: 'D. HANNAFORD, THE DUNNOCK. The paint on the blade’s blue. There was a ring burnt under the name, and somebody’s filed it off. Breda Hennessy minds the cup for lost crews, just along from there.',
      jem: 'The Dunnock went down off the Teeth thirty-one years ago. She had nine in her, and Denny was the only one who came up. Jemima’s mother was the cook.',
      choose: 'Jemima’s told him eleven times, and every time it’s just happened. He went to nine doors, that day, and he knelt down at all of them. Now he’s started carrying his hat. He told me they were waiting on him.',
      done: loEnd(g) === 'told' ? 'Denny hadn’t lost the Dunnock. He’d lost whether he’d told them. He’s got a ticket in his hat now that says he has.' : loEnd(g) === 'ship' ? 'I told Denny his ship was due on Thursday. He’s at the end of the pier with a lamp.' : 'Denny works at Lost Property. He’s very good at asking people what it was like.',
    } as Record<string, string>)[s ?? ''] ?? '',
    objectives: (_g, s) => (s === 'denny' ? [{ text: 'Ask Denny what he’s lost', marker: 'sp_denny' }] : s === 'oar' ? [{ text: 'Look for Denny’s oar in the captains’ rack', marker: 'spDunnock' }] : s === 'breda' ? [{ text: 'Ask Breda Hennessy about the Dunnock', marker: 'sp_breda' }]
      : s === 'jem' ? [{ text: 'Go back to Jemima Stace', marker: 'sp_jemima' }] : s === 'choose' ? [{ text: 'Talk to Denny', marker: 'sp_denny' }, { text: 'Or tell Jemima what you’d do', marker: 'sp_jemima' }] : []),
    marks: (_g, s): Marks => (!s ? { sp_jemima: '!' } : s === 'denny' ? { sp_denny: '?' } : s === 'breda' ? { sp_breda: '?' } : s === 'jem' ? { sp_jemima: '?' } : s === 'choose' ? { sp_denny: '?', sp_jemima: '?' } : {}),
    walk: { cast: ['sp_jemima', 'sp_denny', 'sp_breda'] },
  },
};

const things: WorldThing[] = [
  { land: 'morrow', id: 'spTub', ...PIER.tub, label: 'Look in the tub', radius: 2.6, look: 'none', when: (g) => at(g, PR) === 'tub',
    use: (g) => { g.setStage(PR, 'him'); g.toast('Forty-three purses, and not one of them’s been opened. Under those there’s forty-three letters, tied up with a sock. “Dear Narcís, I enclose the 240. I’m sorry to hear about the rats.” They’ve been opened a great deal.'); } },
  { land: 'morrow', id: 'spDunnock', ...LOST.oar, label: 'Look along the oars', radius: 2.8, look: 'none', when: (g) => at(g, LO) === 'oar',
    use: (g) => { g.setStage(LO, 'breda'); g.toast('There’s one with blue paint on the blade. “D. HANNAFORD. THE DUNNOCK.” There’s been a ring burnt under it, for bringing every crew home. Somebody’s taken a file to it. They’ve made a careful job of it.'); } },
];

// ================================================================ People

const NARCIS: Appearance = { skin: '#e0b898', hair: '#4a3a2e', hairStyle: 0, facial: 1, eyes: '#5a4a3a', tunic: '#5a2a3a', trim: '#d8c088', shirt: '#f0ece0', trousers: '#3a3640', boots: '#1e1a1a', age: 0.55, build: 0.95 };
const DOLORS: Appearance = { frame: 'f', skin: '#d8ac88', hair: '#5a4a44', hairStyle: 2, eyes: '#3a4a3a', tunic: '#3a5a4a', trim: '#e0c890', shirt: '#f0e8d8', trousers: '#2e3a34', boots: '#241c18', cape: '#4a3a34', hat: 'wide', hatColor: '#2e3a34', lashes: true, age: 0.55, build: 1.05 };
// A cape doesn’t sit down
const SEATED: Appearance = { ...DOLORS, cape: undefined };
const JEMIMA: Appearance = { frame: 'f', skin: '#c8966e', hair: '#2e221c', hairStyle: 4, eyes: '#4a5a6a', tunic: '#4a5a72', trim: '#d8b060', shirt: '#ece4d0', trousers: '#33303a', boots: '#241c18', apron: true, lashes: true, age: 0.42, build: 1.0 };
const DENNY: Appearance = { skin: '#c89878', hair: '#f0ece4', hairStyle: 0, facial: 3, eyes: '#6a8aa0', tunic: '#2e4666', trim: '#8a8a7a', shirt: '#d8d0bc', trousers: '#3a3a3e', boots: '#1e1a18', hat: 'none', age: 1, build: 0.86 };
const DENNY_HAT: Appearance = { ...DENNY, hat: 'wide', hatColor: '#26304a' };
type Spot = { x: number; y: number; z: number };
const who = (id: string, name: string, title: string, look: Appearance, p: Spot, face: { x: number; z: number }, when: ((g: GameApi) => boolean) | undefined, barks: string[], anim: NpcDef['schedule'][number]['anim'] = 'idle', held?: NpcDef['schedule'][number]['held'], sit = 0.51): NpcDef =>
  ({ land: 'morrow', id, name, title, look, schedule: [{ from: 0, to: 24, at: [p.x, p.z], face: [face.x, face.z], anim, held, sitOn: anim === 'seated' ? sit : undefined, y: p.y }], when, barks }) as NpcDef;
const hiding = (g: GameApi) => at(g, PR) === 'wife' || at(g, PR) === 'choose';
const npcs: NpcDef[] = [
  who('sp_narcis', 'Narcís Fabregat', 'A hostage', NARCIS, PIER.narcis, PIER.sea, (g) => !hiding(g) && prEnd(g) !== 'home', ['It’s been dreadful.', 'Is that the packet?'], 'seated', 'quill'),
  who('sp_narcis_u', 'The desk', 'Not here', NARCIS, { ...PIER.desk, x: PIER.desk.x - 0.62 }, { x: PIER.land.x, z: PIER.desk.z }, hiding, [], 'seated', undefined, -0.3),
  who('sp_narcis_b', 'Narcís Fabregat', 'Waiting for the boat', NARCIS, PIER.benchHim, { x: PIER.benchHim.x, z: PIER.boat.z }, (g) => prEnd(g) === 'home', ['There’s another one gone.'], 'seated'),
  who('sp_dolors', 'Dolors Fabregat', 'Looking for the kidnappers', DOLORS, PIER.dolors, PIER.sea, hiding, ['His foot’s sticking out.']),
  who('sp_dolors_h', 'Dolors Fabregat', 'A hostage', SEATED, PIER.seat2, PIER.land, (g) => prEnd(g) === 'both', ['I’m being treated horribly.'], 'seated', 'quill'),
  who('sp_dolors_b', 'Dolors Fabregat', 'Waiting for the boat', SEATED, PIER.benchHer, { x: PIER.benchHer.x, z: PIER.boat.z }, (g) => prEnd(g) === 'home', ['Go on. What did the seal do?'], 'seated'),
  who('sp_jemima', 'Jemima Stace', 'Lost Property', JEMIMA, LOST.jemima, LOST.walk, undefined, ['Have you lost anything?', 'It’ll want a ticket.']),
  who('sp_denny', 'Denny Hannaford', 'Has lost something', DENNY, LOST.denny, { x: LOST.denny.x, z: LOST.jemima.z }, (g) => at(g, LO) !== 'done', ['Has anybody handed it in?', 'I had it a minute ago.'], 'idle', 'hat'),
  who('sp_denny_t', 'Denny Hannaford', 'He’s been', DENNY_HAT, LOST.step, { x: LOST.step.x, z: LOST.walk.z }, (g) => loEnd(g) === 'told', ['I’ve been. It says here.'], 'seated'),
  who('sp_denny_s', 'Denny Hannaford', 'Master of the Dunnock', DENNY_HAT, LOST.pier, LOST.out, (g) => loEnd(g) === 'ship', ['Is it Thursday?', 'You’ll hear her first.']),
  who('sp_denny_c', 'Denny Hannaford', 'Lost Property', DENNY, LOST.inside, { x: LOST.inside.x, z: LOST.walk.z }, (g) => loEnd(g) === 'counter', ['What was it like?', 'Take your time.']),
];

const items: ItemDef[] = [
  { id: 'sp_ransom', name: 'A ransom note', kind: 'quest', rarity: 'common', stack: false, value: 0, icon: { shape: 'letter', a: '#efe6d0', b: '#8a2a2a' }, desc: '“The price has gone up. It is now 310. They are treating me horrribly. P.S. The window is much better if you lift it first.”' },
  { id: 'sp_heron', name: 'The one with the heron in it', kind: 'collectible', rarity: 'rare', stack: false, value: 0, icon: { shape: 'letter', a: '#efe6d0', b: '#5a7a8a' }, desc: 'Two pages, gone soft with folding. She let you copy it. “It stood on one leg for an hour. I thought, who does that remind me of? Your mother.”' },
  { id: 'sp_ticket', name: 'A lost property ticket', kind: 'collectible', rarity: 'rare', stack: false, value: 0, icon: { shape: 'letter', a: '#e0c890', b: '#3a5a8a' }, desc: '“ONE. Blue. Large. Nine in it. Sings.” Under “Claimed by”, there’s a name, in a very careful hand.' },
];

export const SALTPENNY_POST: RegionContent = {
  id: 'saltpennyPost', items, npcs, quests, things,
  dialogue: { sp_narcis: narcis, sp_narcis_u: narcis, sp_narcis_b: narcis, sp_dolors: dolors, sp_dolors_h: dolors, sp_dolors_b: dolors, sp_jemima: jemima, sp_denny: denny, sp_denny_t: denny, sp_denny_s: denny, sp_denny_c: denny },
  hooks: (D) => {
    hook(D, 'mara_coyle', (g) => (at(g, PR) === 'post' ? 'pr1' : undefined), maraPrice);
    hook(D, 'sp_bess', (g) => (at(g, PR) === 'bess' ? 'pb1' : undefined), bessPrice);
    hook(D, 'sp_breda', (g) => (at(g, LO) === 'breda' ? 'lo1' : undefined), bredaLost);
  },
};
