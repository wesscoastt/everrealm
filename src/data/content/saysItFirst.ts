import type { Appearance } from '../../entities/humanoid';
import type { DialogueTree, GameApi } from '../../game/api';
import { CRAKES as H } from '../farSteads';
import type { NpcDef } from '../npcs';
import type { WorldThing } from '../places_regional';
import type { QuestDef } from '../quests';
import type { ShopDef } from '../shops';
import { at, type Marks } from './kit';
import type { RegionContent } from './types';

// TOLMEN MOOR: "It Says It First" (Crake's Drop, world/farSteads.ts).
//
// There's white star crystal in the cliff, all the way down. It lifts whatever's put on it, and it seems to do it with what you say: the
// echo at Crake's Drop comes back the day before. Jessamy Crake sells shouts at half a mark. This morning it said, in her own voice,
// "Help! It's gone! Get the rope!"
//
//   ecEcho (Jessamy, at the tea hut):
//   'shout'   Half a mark. It isn't what you said. It's what you will.
//   'listen'  Three places along the rim: an order for tea, a long creak and a kettle lid, and your own voice. "Don't let go."
//   'legs'    Under the hut. It isn't a person that's going. It's the hut.
//   'dan'     Her father. The day before her mother died it said "Mind the step", in her mother's voice. He's never told anybody.
//   'choose'  ecEnd = 'clear' (everything out, and let it go) | 'rope' (wait for it, with a rope) | 'dan' (tell him, and he shuts the Drop).
//   'day'     The next day, at the rail.

const Q = 'ecEcho';
type End = 'clear' | 'rope' | 'dan';
const how = (g: GameApi) => String(g.flag('ecHow') ?? '') as End | '';
const ecEnd = (g: GameApi): End | '' => (at(g, Q) === 'done' ? how(g) : '');
const SPOTS = ['ecNorth', 'ecSouth', 'ecRail'];
const heard = (g: GameApi) => SPOTS.filter((f) => g.flag(f)).length;
const finish = (g: GameApi) => { g.setStage(Q, 'done'); g.addMarks(190); g.addXp('woodcutting', 3000); };

const jess: DialogueTree = {
  start: (g) => { const s = at(g, Q); return !s ? 'a1' : s === 'shout' ? 'aw' : s === 'listen' ? 'bw' : s === 'legs' ? 'bl' : s === 'dan' ? 'cw' : s === 'choose' ? 'd1' : s === 'day' ? 'dw' : 'z1'; },
  nodes: {
    a1: { text: 'Half a mark a shout. Tea’s two, and it’s cake if there’s any. There isn’t any.', options: [{ text: 'What do I get for half a mark?', next: 'a2' }, { text: 'I can shout for nothing.', next: 'a1b' }] },
    a1b: { text: 'You can. But here you get an answer.', next: 'a2' },
    a2: { text: 'You stand at the rail, and you shout. And it comes back. Everybody likes it. Most of them don’t notice.', options: [{ text: 'Notice what?', next: 'a3' }] },
    a3: { text: 'Go and do one. I’ll not charge you. You’ve got a face like somebody who’d notice.', effect: (g) => g.setStage(Q, 'shout') },
    aw: { text: 'At the rail, where it’s worn. Anything you like. Not that, there was a vicar here on Tuesday who did that.' },
    bw: { text: 'It’s different all along the rim. Try up by the north end, and down by the south, and then the middle. I don’t like to do it by myself.' },
    bl: { text: 'Under here? I don’t go under here. I’m the one who’s on it.' },
    cw: { text: 'Don’t tell my dad. He’s in the yard. He never comes up this end, he won’t say why.' },
    d1: { text: 'You’ve talked to my dad. You’ve got his look on.', options: [{ text: 'It’s the hut, Jess. It’s going over. That’s what you’re shouting about.', next: 'd2' }] },
    d2: { speaker: 'narrator', text: 'She looks at the hut. She’s painted it herself. She lifts the one foot off its step, and then the other.', next: 'd3' },
    d3: { text: 'Mum built that. She’d do teas, and he’d do the donkey. So is it tomorrow? It’s always the next day.', next: 'd4' },
    d4: { text: 'I’ve got to say it, though, haven’t I? I’ve heard me. So whatever we do, I’ll say it.', options: [
      { text: 'Then get everything out tonight, and let it go. You can say it to a hole.', next: 'e1', moral: { id: 'ecEcho:clear', a: 1, tr: { compassion: 1, honesty: 1 }, npc: { ec_jess: 15, ec_dan: 10 }, note: 'Emptied the tea hut at Crake’s Drop the night before it fell in the sea.' } },
      { text: 'We’ll be here with a rope. Somebody’s on the other end of it.', next: 'f1', moral: { id: 'ecEcho:rope', a: 1, tr: { courage: 3 }, npc: { ec_jess: 10, ec_dan: 15 }, note: 'Stood on the edge of Crake’s Drop with a rope, and waited.' } },
      { text: 'Your dad’s got to be told. All of it. And you’ve got to hear what he heard.', next: 'g1', moral: { id: 'ecEcho:dan', tr: { honesty: 3 }, npc: { ec_jess: -5, ec_dan: 5 }, note: 'Told Dan Crake what the Drop had said, and made him tell his daughter what it said to him.' } },
      { text: 'Let me think about it.' },
    ] },
    e1: { text: 'All of it? There’s the urn. There’s all Mum’s cups.', next: 'e2' },
    e2: { text: 'Come on, then. You take the heavy end.', effect: (g) => { g.setFlag('ecHow', 'clear'); g.setStage(Q, 'day'); } },
    f1: { text: 'Who?', options: [{ text: 'I don’t know. I only know what I say.', next: 'f2' }] },
    f2: { text: 'What do you say?', options: [{ text: '“Don’t let go.”', next: 'f3' }] },
    f3: { speaker: 'narrator', text: 'She goes and gets the rope. It’s the donkey’s. She ties the one end round the post by the gate, and she pulls on it, and then she does it again with another knot.', effect: (g) => { g.setFlag('ecHow', 'rope'); g.setStage(Q, 'day'); } },
    g1: { text: 'He’ll shut it. He’s always wanted to shut it.', options: [{ text: 'He’s got a reason.', next: 'g2' }] },
    g2: { speaker: 'narrator', text: 'They talk in the yard, by the donkey. You see it from a long way off. He holds up a hand, as if to show how high a step was. She sits down on the wall.', next: 'g3' },
    g3: { speaker: 'narrator', text: 'By the evening there are boards across the hut. She’s packed a trunk. She’s going to an aunt in Ansbury, with a room over a hat shop. It was time, she says, and nobody tells her that it wasn’t.', effect: (g) => { g.setFlag('ecHow', 'dan'); g.setStage(Q, 'day'); } },
    dw: { text: (g) => (how(g) === 'dan' ? 'The cart’s first thing. I’m all right. I’m just having a last look at it.' : 'I’ve not slept. Have you? Go and stand at the rail. I keep thinking I’ll say it by accident.') },
    z1: { text: (g) => (ecEnd(g) === 'clear' ? 'Two marks a tea! It’s gone up. It’s the same hut, only it’s further back, and it’s got a hole to look at.' : ecEnd(g) === 'rope' ? 'He’s let me have the front room for the teas. He carries the cups. He’s dreadful at it. He does it every day.' : 'It’s only till Monday. I’ve got the room over the hat shop, and I’ve got a hat.'), next: 'z2' },
    z2: { text: (g) => (ecEnd(g) === 'clear' ? 'A man asked me this morning if it’s ever wrong. I said, no, but you can be. He had two cakes.' : ecEnd(g) === 'rope' ? 'I asked him what Mum was like. He said, “Loud.” And then he told me for about three hours.'
      : 'I said “Morning, Dad”, and he didn’t even look round. He’d got the kettle on. He’d got two cups out. I said, how did you know?'), options: [
      { text: 'What have you got?', effect: (g) => g.openShop('ec_teas') }, { text: 'Good luck with it.' },
    ] },
  },
};
/** At the rail: the shout, then tomorrow. */
const shout: DialogueTree = { start: () => 's1', nodes: {
  s1: { speaker: 'narrator', text: 'The rail’s worn thin in the middle. Below it there’s a great horseshoe of cliff, with a white line running through it, and the sea going in and out.', options: [
    { text: 'Shout, “Hello!”', next: 's2' }, { text: 'Shout your own name.', next: 's2' }, { text: 'Shout for a cup of tea.', next: 's2' },
  ] },
  s2: { speaker: 'narrator', text: 'It goes out. You hear it knock about down there. Then it comes back up, very clear, and it’s you.', next: 's3' },
  s3: { speaker: 'narrator', text: '“—sixty-one, sixty-two,” it says. “Is that the lot?” Or it might be, “Is that the knot?”', options: [{ text: 'I didn’t say that.', next: 's4' }] },
  s4: { as: 'ec_jess', text: 'No. But you will. It’ll be tomorrow, about. It’s always about a day.', next: 's5' },
  s5: { as: 'ec_jess', text: 'Dad says it’s the white in the cliff. It lifts things. He says that if it can lift an island it can lift what you say. I don’t know. I do the teas.', options: [{ text: 'Does it frighten you?', next: 's6' }] },
  s6: { as: 'ec_jess', text: 'It never has. It’s mostly people asking is there cake. But I was by myself this morning. I hadn’t said anything. And it was me.', next: 's7' },
  s7: { as: 'ec_jess', text: 'It said, “Help! It’s gone! Get the rope!”', next: 's8' },
  s8: { speaker: 'narrator', text: 'She says it in a small, flat voice. She’s looking at the cups.', next: 's9' },
  s9: { as: 'ec_jess', text: 'It’s different all along the rim. You’d hear other bits. Would you go and listen? I can’t. I keep thinking that it’ll be me again.', effect: (g) => g.setStage(Q, 'listen') },
} };
const day: DialogueTree = { start: (g) => (how(g) === 'clear' ? 'c1' : how(g) === 'rope' ? 'r1' : 'n1'), nodes: {
  c1: { speaker: 'narrator', text: 'It took you till two in the morning. You went back and forth in the dark with a tray. “Sixty-one, sixty-two,” you said. “Is that the lot?” And then you heard yourself.', next: 'c2' },
  c2: { speaker: 'narrator', text: 'The urn came last, with Jess at the one end of it. It slipped on the step. “Don’t let go,” you said, and she didn’t.', next: 'c3' },
  c3: { speaker: 'narrator', text: 'Now it’s ten o’clock, and the three of you are sitting on a wall. It’s quite a nice morning. There’s a creak. It’s a very long one.', next: 'c4' },
  c4: { speaker: 'narrator', text: 'The hut leans back, as though somebody had told it a joke. And it isn’t there. There’s a while when nothing happens. Then there’s a noise, a good way down, and a kettle lid goes round and round. You’d missed one.', effect: (g) => { g.quake(0.6); g.setFlag('ecFell', 1); }, next: 'c5' },
  c5: { as: 'ec_jess', text: 'Oh. I’ve got to, haven’t I?', next: 'c6' },
  c6: { speaker: 'narrator', text: 'She goes up to the rail, and wipes her hands on her apron. “Help,” she says to the hole. “It’s gone. Get the rope.”', next: 'c7' },
  c7: { speaker: 'narrator', text: 'The Drop says, in a man’s voice, “Two teas, please. Is that seed cake?” Dan laughs so hard that he’s got to hold on to the donkey.', effect: finish },
  r1: { speaker: 'narrator', text: 'You’re at the post with the rope by nine. You let it out through your hands, an arm’s length at a time. “Sixty-one, sixty-two,” you say. “Is that the knot?” And then you hear yourself.', next: 'r2' },
  r2: { speaker: 'narrator', text: 'It’s ten o’clock when it creaks. There’s nobody in it. You’ve both looked. And then Dan Crake comes past you with his head down, and he goes straight up the step.', next: 'r3' },
  r3: { as: 'ec_jess', text: 'Dad? Dad! What are you doing?', next: 'r4' },
  r4: { speaker: 'narrator', text: '“Her kettle,” says Dan, from inside. “I’m only getting her kettle.”', next: 'r5' },
  r5: { speaker: 'narrator', text: 'The hut leans back. You see him in the door of it, with a kettle in his arms, going up.', effect: (g) => { g.quake(0.6); g.setFlag('ecFell', 1); }, next: 'r6' },
  r6: { as: 'ec_jess', text: 'Help! It’s gone! Get the rope!', next: 'r7' },
  r7: { speaker: 'narrator', text: 'You’ve got the rope. It’s the quickest anybody ever did as they were told. He’s on what’s left of the front beam with one arm over it, and it’s bending.', options: [{ text: '“Don’t let go.”', next: 'r8' }] },
  r8: { speaker: 'narrator', text: 'He lets go of the kettle. He looks at it all the way down. You hear the lid ring, on a rock. Then he takes the rope in both his hands.', next: 'r9' },
  r9: { speaker: 'narrator', text: 'It takes the two of you and the donkey. When he’s up he can’t stand. He sits on the grass with his arms round her, and he’s talking, and talking. You go and look at the sea.', effect: finish },
  n1: { speaker: 'narrator', text: 'The carter’s early. Dan carries the trunk out on his back, and he won’t be helped. She’s taking her mother’s cups, and you’re packing them in round her stockings. “Sixty-one, sixty-two,” you say. “Is that the lot?”', next: 'n2' },
  n2: { speaker: 'narrator', text: 'And then you hear yourself.', next: 'n3' },
  n3: { speaker: 'narrator', text: 'The carter clicks his tongue. The cart gives a creak, a very long one, and it goes up the hill. The trunk doesn’t. It gets its one end down on the road, in no hurry. It starts for the sea.', next: 'n4' },
  n4: { as: 'ec_jess', text: 'Help! It’s gone! Get the rope!', next: 'n5' },
  n5: { speaker: 'narrator', text: 'You and Dan get a hand to it each, about six feet short of the rail.', options: [{ text: '“Don’t let go.”', next: 'n6' }] },
  n6: { speaker: 'narrator', text: 'He doesn’t. He’s lying on his face in the road with both his arms round a trunk, and he’s started to laugh. All that’s got away is a kettle lid. You hear it ring on a rock, a good way down, and go round and round.', next: 'n7' },
  n7: { as: 'ec_jess', text: 'It was my stockings! I’ve not slept for two days. It was my stockings.', next: 'n8' },
  n8: { speaker: 'narrator', text: 'Nobody says that she needn’t go, now. She gets up by the carter. They both wave till she’s past the stone. Then Dan goes and sees to the donkey for a long time.', effect: finish },
} };

const dan: DialogueTree = {
  start: (g) => { const s = at(g, Q); return s === 'dan' ? 'a1' : s === 'day' || s === 'choose' ? 'w1' : ecEnd(g) ? 'z1' : 'w0'; },
  nodes: {
    w0: { text: 'If you’ve come for the shouting, it’s Jess you want. I do the donkey.' },
    w1: { text: 'I’ve told you. I don’t go up that end.' },
    a1: { text: 'She sent you? What’s it said?', options: [{ text: 'She doesn’t know I’m here.', next: 'a2' }, { text: 'Why would it have said anything?', next: 'a2' }] },
    a2: { speaker: 'narrator', text: 'He’s got a brush in his hand, and he’s been brushing the same bit of donkey since you came in.', next: 'a3' },
    a3: { text: 'I fixed those legs myself. Twelve years ago. I was quick about it. I don’t like to be up there.', options: [{ text: 'They’re going, Dan. They’ve nearly gone.', next: 'a4' }] },
    a4: { text: 'I’ve never been able to tell her. I say, don’t lean on the rail. I say, mind the wind.', next: 'a5' },
    a5: { text: 'Her mum used to say, “Mind the step.” All day long, to everybody. There’s a step up to the hut. It was the last thing anybody ever heard as they went in.', next: 'a6' },
    a6: { text: 'And I was at the rail one night, by myself, putting the chairs in. And it said it. “Mind the step.” Clear as anything. I thought nothing of it. She says it forty times a day.', next: 'a7' },
    a7: { text: 'It was raining, in the morning. She’d a tray.', next: 'a8' },
    a8: { speaker: 'narrator', text: 'He does stop brushing, then.', next: 'a9' },
    a9: { text: 'So it told me. It told me the day before, and I went to bed. I’ve never said that to anybody. Jess thinks I don’t like the noise.', options: [
      { text: 'It didn’t tell you anything. It only says what gets said.', next: 'a10' }, { text: 'You couldn’t have known.', next: 'a10' },
    ] },
    a10: { text: 'No. I know that. I’ve told myself that.', next: 'a11' },
    a11: { text: 'Go and talk to her. She’ll not hear it from me. I’ll only shout.', effect: (g) => g.setStage(Q, 'choose') },
    z1: { text: (g) => (ecEnd(g) === 'clear' ? 'I’ve put this one back twenty feet, on stone. There’s no step to it. I made sure of that.' : ecEnd(g) === 'rope' ? 'I’ve told her about the rain, and the tray. She said, “Dad, I know about the tray. I was there.” She was seven.'
      : 'I go up to the rail, of an evening. I don’t say anything. I only listen out.'), next: 'z2' },
    z2: { text: (g) => (ecEnd(g) === 'clear' ? 'I stood at the rail last night. I hadn’t done that in twelve years. It said, “Is there any cake?”' : ecEnd(g) === 'rope' ? 'I want that kettle back. I’ve had a look, with a glass. There’s a crab in it.'
      : 'Thursday it said, “Morning, Dad.” So on Friday I got up at five, and I swept the yard. I put the kettle on. I’d have looked a fool if I’d got it wrong.') },
  },
};
const penn: DialogueTree = { start: (g) => (ecEnd(g) ? 'z' : 'p1'), nodes: {
  p1: { text: 'Lionel Pennifold. You’ll have seen my Old King, at Ansbury? No? It was some time ago. I come here for the encores.', next: 'p2' },
  p2: { text: 'You see, one shouts “Bravo!” at the rail. And it’s waiting for one, when one gets up in the morning. I can’t tell you what it does for the breakfast.' },
  z: { text: (g) => (ecEnd(g) === 'dan' ? 'I came up for my two teas, and was it seed cake, and it’s shut! Everybody laughed. I’m reduced to applauding myself on the day.' : 'I asked the girl for two teas this morning, and was it seed cake. Everybody on the wall fell about. I don’t know what I did, but I’m going to do it again tomorrow.') },
} };

const quests: Record<string, QuestDef> = {
  [Q]: {
    id: Q, name: 'It Says It First', region: 'tolmen', depth: 'quest',
    notes: (g, s) => (({
      shout: 'Jessamy Crake sells shouts at half a mark, over the cliff at Crake’s Drop. I’ve been given one for nothing. She wants to see whether I’ll notice.',
      listen: 'The echo at the Drop comes back a day early. This morning it said, in Jess’s own voice, “Help! It’s gone! Get the rope!” It’s different all along the rim, so I’m to listen at the north end, the south end, and the middle.',
      legs: 'A man asking for two teas. A long creak, and a kettle lid ringing on a rock. And me, saying “Don’t let go.” That’s a hut and a kettle. I’ll look at what’s holding the hut up.',
      dan: 'The back legs of the tea hut are nearly through. It’s the hut that’s going. Jess’s father put those legs in, and he won’t come up this end. I’ll find out why.',
      choose: 'Twelve years ago it said “Mind the step”, in his wife’s voice, and he thought nothing of it. He’s never told Jess. She’s got till tomorrow.',
      day: how(g) === 'clear' ? 'Everything’s to come out of the hut tonight. In the morning there’s nothing to do but watch. I’ll be at the rail.' : how(g) === 'rope' ? 'There’s a rope tied to the gatepost, and I’m going to stand by it. I’ll be at the rail.' : 'Dan’s shut the Drop, and Jess is off to Ansbury in the morning, with a trunk. I’ll see her off. I’ll be at the rail.',
      done: how(g) === 'clear' ? 'The tea hut went in the sea with nobody in it and nothing on the shelves. Jess said what she had to.' : how(g) === 'rope' ? 'Dan Crake went back in for his wife’s kettle. I had the rope.' : 'It was only ever a trunk. Jess has gone to Ansbury, and her father listens at the rail for when she’s coming home.',
    } as Record<string, string>)[s ?? ''] ?? ''),
    objectives: (g, s) => (s === 'shout' ? [{ text: 'Shout over the rail', marker: 'ecShout' }]
      : s === 'listen' ? [{ text: 'Listen at the north end', marker: 'ecNorth', done: !!g.flag('ecNorth') }, { text: 'Listen at the south end', marker: 'ecSouth', done: !!g.flag('ecSouth') }, { text: 'Listen in the middle', marker: 'ecRail', done: !!g.flag('ecRail') }]
      : s === 'legs' ? [{ text: 'Look at what’s holding up the tea hut', marker: 'ecLegs' }]
      : s === 'dan' ? [{ text: 'Talk to Dan Crake, by the donkey’s yard', marker: 'ec_dan' }]
      : s === 'choose' ? [{ text: 'Tell Jess what you’ve found', marker: 'ec_jess' }]
      : s === 'day' ? [{ text: 'Wait at the rail for the morning', marker: 'ecDay' }] : []),
    marks: (_g, s): Marks => (!s ? { ec_jess: '!' } : s === 'dan' ? { ec_dan: '?' } : s === 'choose' ? { ec_jess: '?' } : {}),
    walk: { cast: ['ec_jess', 'ec_dan', 'ec_s_shout', 'ec_s_day'] },
  },
};

const listen = (f: string, text: string) => (g: GameApi): void => { g.setFlag(f, 1); g.toast(text); if (heard(g) === 3) g.setStage(Q, 'legs'); };
const ear = (id: string, p: { x: number; z: number }, text: string): WorldThing => ({ id, x: p.x, z: p.z, label: 'Listen', radius: 2.6, look: 'none', when: (g) => at(g, Q) === 'listen' && !g.flag(id), use: listen(id, text) });
const JESS: Appearance = { frame: 'f', skin: '#d8a482', hair: '#5a3422', hairStyle: 4, eyes: '#5a7a5a', tunic: '#b8483a', trim: '#eadfc4', shirt: '#efe6d4', trousers: '#4a5a64', boots: '#3a2a20', apron: true, freckles: true, lashes: true, build: 0.94, height: 0.98, age: 0.1 } as Appearance;
const DAN: Appearance = { skin: '#c08a64', hair: '#6a4a34', hairStyle: 0, facial: 2, eyes: '#5a7a5a', tunic: '#5a6a5a', trim: '#8a8a6a', shirt: '#d8ccb0', trousers: '#5a5044', boots: '#2e241c', hat: 'straw', hatColor: '#c8a868', build: 1.16, height: 1.05, age: 0.52 } as Appearance;
const PENN: Appearance = { skin: '#e8c4a4', hair: '#e8e0d4', hairStyle: 1, facial: 1, eyes: '#4a4a6a', tunic: '#5a2e4a', trim: '#d8b060', shirt: '#f4eee0', trousers: '#3a3440', boots: '#241e24', cape: '#2e2a3e', build: 1.2, height: 1.04, age: 0.74 } as Appearance;
const scene = (tree: string) => (g: GameApi): void => g.playScene(tree, { name: 'Crake’s Drop', title: 'Shouts, half a mark', look: JESS });
const things: WorldThing[] = [
  { id: 'ecShout', x: H.rail.x, z: H.rail.z, label: 'Shout', radius: 2.4, look: 'none', when: (g) => at(g, Q) === 'shout', use: scene('ec_s_shout') },
  ear('ecNorth', H.north, 'It’s a man’s voice, a rich one. “Two teas, please,” it says. “Is that seed cake?” And everybody laughs.'),
  ear('ecSouth', H.south, 'There’s no voice here. There’s a creak. It’s a very long one. Then, a good way down, a kettle lid rings on a rock, and goes round and round, and stops.'),
  ear('ecRail', H.rail, 'It’s you. You sound out of breath. “Don’t let go,” you say.'),
  { id: 'ecLegs', x: H.legs.x, z: H.legs.z, label: 'Look under the tea hut', radius: 2.4, look: 'none', when: (g) => at(g, Q) === 'legs', use: (g) => { g.toast('The back half of the hut stands on three timbers. You can put your thumb in two of them. There’s a crack in the cliff, and it’s new.'); g.setStage(Q, 'dan'); } },
  { id: 'ecDay', x: H.rail.x, z: H.rail.z, label: 'Wait for the morning', radius: 2.4, look: 'none', when: (g) => at(g, Q) === 'day', use: scene('ec_s_day') },
];
type At = { x: number; z: number };
const who = (id: string, name: string, title: string, look: Appearance, p: At, face: At, barks: string[], when?: (g: GameApi) => boolean): NpcDef =>
  ({ id, name, title, look, schedule: [{ from: 0, to: 24, at: [p.x, p.z], face: [face.x, face.z], anim: 'idle' }], barks, when }) as NpcDef;
const fell = (g: GameApi) => !!g.flag('ecFell');
const npcs: NpcDef[] = [
  who('ec_jess', 'Jessamy Crake', 'Shouts, and teas', JESS, H.jess, { x: H.jess.x - 6, z: H.jess.z + 2 }, ['Half a mark a shout!', 'There isn’t any cake.'], (g) => !fell(g)),
  who('ec_jess_n', 'Jessamy Crake', 'Teas', JESS, H.jessNew, { x: H.jessNew.x, z: H.jessNew.z + 6 }, ['Two marks a tea!', 'It’s usually right.'], fell),
  who('ec_dan', 'Dan Crake', 'Does the donkey', DAN, H.dan, { x: H.dan.x - 5, z: H.dan.z + 4 }, ['Don’t lean on the rail.', 'Mind the wind.']),
  who('ec_penn', 'Lionel Pennifold', 'Formerly of the stage', PENN, H.penn, { x: H.penn.x + 8, z: H.penn.z }, ['Bravo!', 'One projects from here. From the boots.']),
];

export const SAYS_IT_FIRST: RegionContent = {
  id: 'saysItFirst', npcs, quests, things, dialogue: { ec_jess: jess, ec_jess_n: jess, ec_dan: dan, ec_penn: penn, ec_s_shout: shout, ec_s_day: day },
  shops: { ec_teas: { id: 'ec_teas', name: 'Crake’s teas', owner: 'ec_jess', stock: [{ item: 'bread_cheese', price: 4 }, { item: 'leek_pie', price: 9 }, { item: 'mutton_pie', price: 11 }, { item: 'mulled_cider', price: 5 }], buyRate: () => 0.2, footer: () => 'A shout’s still half a mark' } as ShopDef },
};
