import type { Appearance } from '../../entities/humanoid';
import type { DialogueTree, GameApi } from '../../game/api';
import { ARENA, VERRUM_Y } from '../../world/verrum';
import { FIGHT_SCHOOL as S } from '../guildHouses';
import type { NpcDef } from '../npcs';
import type { WorldThing } from '../places_regional';
import type { QuestDef } from '../quests';
import { at, type Marks } from './kit';
import type { RegionContent } from './types';

// VERRUM: "The Hare" (the Fighters' Guild's school, outside the south wall on the road to the Arena; world/sites.ts
// buildFightSchool).
//
// Tulla Brask was First Sword of the Guild for thirty years. Now she keeps its school, and she comes in on a Wednesday with a
// black eye, and says it was a door. Her pupils think somebody's hitting her.
//
//   gfHare (Sexta Moll, senior pupil, at the gate, with a list):
//   'tulla'   It was a door. Which door? A large one.
//   'look'    Yellow sand in her boots, and the school's yard is red. A long grey ear in the wash. The rent, paid since spring.
//   'arena'   Moss Arrin rakes the sand. Between the bouts there's a clown on, a Hare, and nobody knows who he is.
//   'hare'    It's her. People go quiet when she comes into a room. They always have. Then she fell over a bucket in a mask,
//             and four thousand people were pleased to see her.
//   'show'    The Fox has put his back out. You're about the right size. (Three turns; gfLaughs counts the ones that land.)
//   'choose'  The last fall's a bad one. gfEnd = 'keep' (it was a door) | 'front' (the pupils, in the front row) | 'stop'.
//   'tell'    Sexta, and the list.

const Q = 'gfHare', Y = VERRUM_Y;
type End = 'keep' | 'front' | 'stop';
const how = (g: GameApi) => String(g.flag('gfHow') ?? '') as End | '';
const gfEnd = (g: GameApi): End | '' => (at(g, Q) === 'done' ? how(g) : '');
const LOOKS = ['gfBoots', 'gfWash', 'gfRent'];
const seen = (g: GameApi) => LOOKS.filter((f) => g.flag(f)).length;
const laugh = (g: GameApi) => g.setFlag('gfLaughs', Number(g.flag('gfLaughs') ?? 0) + 1);
const good = (g: GameApi) => Number(g.flag('gfLaughs') ?? 0) >= 2;
const captain = (g: GameApi) => Number(g.flag('fac:fighters') ?? -1) >= 4;
const member = (g: GameApi) => typeof g.flag('fac:fighters') === 'number';
const finish = (g: GameApi) => { g.setStage(Q, 'done'); g.addMarks(280); g.addXp('melee', 4200); };
const atArena = (g: GameApi) => ['hare', 'show', 'choose'].includes(String(at(g, Q)));

// ================================================================ Sexta Moll, who's written it all down

const sexta: DialogueTree = {
  start: (g) => { const s = at(g, Q); return !s ? 's1' : s === 'tell' ? (how(g) === 'keep' ? 'e1' : how(g) === 'front' ? 'f1' : 'x1') : s === 'done' ? 'z1' : 'sw'; },
  nodes: {
    s1: { text: (g) => (captain(g) ? 'You’re the Captain. I’ve got something to tell you, and it isn’t Guild business. Well. It might be.' : 'You’ve got a sword, and you’re not from round here. Can you keep something to yourself?'), options: [
      { text: 'Go on.', next: 's2' }, { text: 'Not today.' },
    ] },
    s2: { text: 'Somebody’s hitting our Mistress.', next: 's3' },
    s3: { text: 'I’ve written it down. Left wrist, that was a Wednesday. Her eye, the Wednesday after. Then she’d got a limp, and she said it was a step. We haven’t got a step.', next: 's4' },
    s4: { text: 'She’s sixty-three. She was First Sword of the Guild for thirty years. There’s nobody in Verrum could lay a hand on her, if she didn’t let them.', options: [{ text: 'So why’s she letting them?', next: 's5' }] },
    s5: { text: 'That’s what I want to know! There’s four of us ready to go round there. One of us is eleven. We only need to be told where.', options: [
      { text: 'I’ll ask her.', effect: (g) => g.setStage(Q, 'tulla') }, { text: 'Leave it alone.' },
    ] },
    sw: { text: 'Is it the landlord? I bet it’s the landlord. I’ve been looking at him.' },

    e1: { text: 'Well? Who is it?', options: [{ text: 'It was a door.', next: 'e2' }] },
    e2: { text: 'A door.', options: [{ text: 'A large one.', next: 'e3' }] },
    e3: { speaker: 'narrator', text: 'She looks at you for some time. Then she gets out her list, and she writes DOOR at the bottom, and underlines it.', next: 'e4' },
    e4: { text: 'All right. I’m not stupid. But you’ve got the same face on as she has, so I’ll leave it.', next: 'e5' },
    e5: { text: 'We’re off to the Arena on Tuesday anyway, the four of us. It’s Nico’s birthday. There’s a hare.', effect: finish },

    f1: { text: 'She took us! She said it was for our education. She put us in the front row, and she said she’d just got to go and see a man.', next: 'f2' },
    f2: { text: 'So on comes this hare. It went into the bucket. Nico laughed so much that he was sick. And then it came over to us, and it took its head off.', next: 'f3' },
    f3: { speaker: 'narrator', text: 'She has to stop for a bit, and look at a wall.', next: 'f4' },
    f4: { text: 'Nobody knew what you’re supposed to do. So Nico stood up, and he saluted.', next: 'f5' },
    f5: { text: 'Then they all did. The whole row. And then it was the row behind.', options: [{ text: 'What did she do?', next: 'f6' }] },
    f6: { text: 'She fell over the bucket. What else could she do?', next: 'f7' },
    f7: { text: 'She can’t do that last one on her own any more, not with her ribs. She wants somebody there who’ll catch her, and make it look like they’ve missed. So I’m the Fox!', effect: finish },

    x1: { text: 'She’s stopped. Nobody’s been near her. There’s not been a mark on her for a fortnight.', options: [{ text: 'That’s good.', next: 'x2' }, { text: 'You don’t sound pleased.', next: 'x2' }] },
    x2: { text: 'I thought I would be.', next: 'x3' },
    x3: { text: 'She’s ever so good, you know. She sees everything. She put my thumb right from across the yard. Only she used to hum. It was always a Wednesday.', next: 'x4' },
    x4: { speaker: 'narrator', text: 'She’s got the list out. She looks all the way down it.', next: 'x5' },
    x5: { text: 'I never wrote that down.', effect: finish },

    z1: { text: (g) => (gfEnd(g) === 'keep' ? 'You should have seen it! It went right over the wall! I said to her, you ought to go, Mistress, it’d do you good. She said she’d think about it.'
      : gfEnd(g) === 'front' ? 'I’m on the straw every morning, falling over. I’m terrible. She says I fall like somebody who’s got a reason. It’s brilliant.'
      : 'The Guild’s paid up to midsummer. It’s all quite all right.'), options: [
      { text: 'What does the Guild keep for its own?', cond: member, effect: (g) => g.openShop('gh_fighters') }, { text: 'Carry on.' },
    ] },
  },
};

// ================================================================ Tulla Brask

const tulla: DialogueTree = {
  start: (g) => { const s = at(g, Q); return s === 'tulla' ? 't1' : s === 'look' || s === 'arena' ? 'tw' : s === 'tell' ? 'tt' : s === 'done' ? 'z1' : 't0'; },
  nodes: {
    t0: { text: 'Feet. No, don’t look at them. They know where they are.' },
    t1: { speaker: 'narrator', text: 'The Sword-mistress is watching a small boy hit a post. She stands very straight. The yard goes quiet round her, as it would round a judge. She’s got a black eye, and it’s a good one.', next: 't2' },
    t2: { text: 'It was a door.', options: [{ text: 'Which door?', next: 't3' }, { text: 'Your pupils think somebody’s hitting you.', next: 't4' }] },
    t3: { text: 'A large one.', options: [{ text: 'Your pupils think somebody’s hitting you.', next: 't4' }] },
    t4: { text: 'Do they? That’s kind. Tell them to keep their elbows in.', next: 't5' },
    t5: { text: 'I’m well. I sleep, and I eat what Sexta cooks. Nobody’s laid a hand on me that I didn’t see coming.', next: 't6' },
    t6: { text: 'You’re standing on my straw. That’s the falling corner. Falling’s most of it, and nobody wants to learn that. They all want to learn the other thing.', effect: (g) => g.setStage(Q, 'look') },
    tw: { text: 'If you’re stopping, pick up a stick. If you’re not, mind the boy.' },
    tt: { text: 'Sexta’s at the gate. She’s been at the gate since breakfast. Elbows in, tell her.' },
    z1: { text: (g) => (gfEnd(g) === 'keep' ? 'It was a step.' : gfEnd(g) === 'front' ? 'Nico does me. In the yard, when he thinks I can’t see. He does the ears.' : 'Feet.'), next: 'z2' },
    z2: { speaker: 'narrator', text: (g) => (gfEnd(g) === 'keep' ? 'It’s both eyes now. She goes back to the boy and his post. She’s humming.'
      : gfEnd(g) === 'front' ? 'She’s got a boy’s drawing pinned up, over the rack with the swords in. It’s her. It’s got a carrot.'
      : 'The boy looks at his feet. Nobody in the yard says anything. It’s very good order she keeps.'), next: 'z3' },
    z3: { text: (g) => (gfEnd(g) === 'keep' ? 'You were a good fox. Your bow was a disgrace.' : gfEnd(g) === 'front' ? 'I can’t get them to be frightened of me. I’ve tried all week. It’s dreadful. I told him that his elbows were out.'
      : 'They’ve a new hare. I went and had a look. He falls like a man getting into a bath.') },
  },
};

/** In the Fighters' tunnel, with the head on and then with it off; and on the sand. */
const hare: DialogueTree = {
  start: (g) => (at(g, Q) === 'hare' ? 'h1' : 'hw'),
  nodes: {
    hw: { speaker: 'narrator', text: 'The Hare puts a finger up to where its mouth would be.' },
    h1: { speaker: 'narrator', text: 'There’s a hare in the Fighters’ tunnel. It’s seven feet to the tips of the ears, and one of those is bent. It stands very straight.', next: 'h2' },
    h2: { text: 'We’re not on till after the third bout.', options: [{ text: 'It was quite a large door, then.', next: 'h3' }] },
    h3: { speaker: 'narrator', text: 'Nothing moves but the ears. Then two hands come up, and the head comes off.', effect: (g) => g.setFlag('gfMask', 1), next: 'h4' },
    h4: { text: 'Who knows?', options: [{ text: 'Only me.', next: 'h6' }, { text: 'Sexta’s got a list. She thinks it’s your landlord.', next: 'h5' }] },
    h5: { text: 'That poor man. He brings us plums.', next: 'h6' },
    h6: { text: 'I was First Sword for thirty years. I was very good. Do you know what happens when I come into a room?', options: [{ text: 'It goes quiet.', next: 'h7' }] },
    h7: { text: 'It goes quiet. It always has. They’re perfectly polite.', next: 'h8' },
    h8: { text: 'Then we were short on the rent. It’s thirty marks, this, in a bag, and nobody sees your face. So I put it on. And on the first night I fell over the bucket. I didn’t mean to.', next: 'h9' },
    h9: { text: 'Four thousand people laughed. I lay there on my back. I thought, nobody’s ever been pleased to see me before.', next: 'h10' },
    h10: { text: 'So I got up, and I fell over it again.', options: [{ text: 'You could tell them. At the school.', next: 'h11' }, { text: 'Moss says you’re short of a fox.', next: 'h12' }] },
    h11: { text: 'What would they learn from a hare? No. I’m the one who stands up straight. Somebody’s got to be.', next: 'h12' },
    h12: { text: 'The Fox has put his back out. I can’t do it by myself. That’s only an old woman falling over. You’d chase me, and I’d do the rest.', options: [
      { text: 'Give me the head.', effect: (g) => { g.setFlag('gfLaughs', 0); g.setStage(Q, 'show'); } }, { text: 'I’ll need to think about that.' },
    ] },
  },
};
const sand: DialogueTree = {
  start: (g) => (at(g, Q) === 'show' ? 'p1' : 'hw'),
  nodes: {
    hw: { speaker: 'narrator', text: 'The Hare puts a finger up to where its mouth would be.' },
    p1: { speaker: 'narrator', text: 'They carry off the third bout. Moss Arrin comes on with his rake. Four thousand people sit down again, and start on their dinners. You can’t see much out of a fox.', next: 'p2' },
    p2: { speaker: 'narrator', text: 'The Hare’s at the water bucket with her back to you, eating a carrot. They’ve seen you. She hasn’t. Somebody small shouts, “Behind you!”', options: [
      { text: 'Creep up on her, on your toes.', next: 'p3a', effect: laugh }, { text: 'Stop, and wave to the small one.', next: 'p3c', effect: laugh }, { text: 'Run at her.', next: 'p3b' },
    ] },
    p3a: { speaker: 'narrator', text: 'You creep. She eats. You creep. She holds the carrot out behind her without looking, and you take it. Now you’re a fox with a carrot. It starts up at the top somewhere, and comes down.', next: 'p4' },
    p3b: { speaker: 'narrator', text: 'You run. She steps to one side. It’s over very quickly, and it’s what anybody would have done. Somebody coughs.', next: 'p4' },
    p3c: { speaker: 'narrator', text: 'You wave. So they all shout, and you’ve got to wave to them as well. It takes a while. When you turn round she’s right behind you, and she’s waving.', next: 'p4' },
    p4: { speaker: 'narrator', text: 'And she’s off, twice round Moss, and he goes on raking. You’re after her. She’s left the bucket in the middle.', options: [
      { text: 'Jump over it, and take a bow.', next: 'p5a', effect: laugh }, { text: 'Go round it, very carefully.', next: 'p5b', effect: laugh }, { text: 'Kick it out of the way.', next: 'p5c' },
    ] },
    p5a: { speaker: 'narrator', text: 'You land very well. You bow to the left, and you bow to the right, and she puts the bucket on your head.', next: 'p6' },
    p5b: { speaker: 'narrator', text: 'You go all the way round it with enormous care. She’s moved it. You go round it again. She’s moved it again. There’s a man in the third row who’s having to be held up.', next: 'p6' },
    p5c: { speaker: 'narrator', text: 'It goes a long way. It turns out it isn’t funny, when a bucket does what it’s told.', next: 'p6' },
    p6: { speaker: 'narrator', text: 'You’ve got her. She’s up against the wall. Both her hands go up, and both the ears go flat, and it’s suddenly very quiet.', options: [
      { text: 'Get down on one knee, and give her the carrot.', next: 'p7a', effect: laugh }, { text: 'Catch hold of an ear.', next: 'p7b', effect: laugh }, { text: 'Swing at her.', next: 'p7c' },
    ] },
    p7a: { speaker: 'narrator', text: 'She looks at it. She looks at them. She breaks it in two, and gives you the smaller half, and it sounds like the sea.', next: 'p8' },
    p7b: { speaker: 'narrator', text: 'It comes off in your hand. You both look at it. You try to put it back. You try to put it back the other way up.', next: 'p8' },
    p7c: { speaker: 'narrator', text: 'She isn’t there. She’s gone over it, or under it. You hit the wall, and for a moment there are bells. They’re quite pleased with that.', next: 'p8' },
    p8: { speaker: 'narrator', text: 'Then she’s up on top of the wall, and she does the last fall. It’s backwards, with her arms going round. You’ve never seen anything so silly. You feel it through your boots.', next: 'p9' },
    p9: { speaker: 'narrator', text: 'They’re on their feet. She’s on her back, and one leg’s kicking. That’s part of it. You’re the only one near enough to hear her breathing. That isn’t.', options: [
      { text: 'Pick her up, and make it a dance.', next: 'p10a' }, { text: 'Get Moss.', next: 'p10b' },
    ] },
    p10a: { speaker: 'narrator', text: 'You get an arm under her, and you go round, and round. From the top row it must look very fine. She takes her bow on your shoulder, and they throw things at you all the way to the tunnel. It’s mostly carrots.', effect: (g) => g.setStage(Q, 'choose') },
    p10b: { speaker: 'narrator', text: 'Moss rakes his way across. He rakes right up to her. “Take the other side,” he says, without moving his mouth. You walk her off between you, and they think that’s part of it too.', effect: (g) => g.setStage(Q, 'choose') },
  },
};
const unmasked: DialogueTree = {
  start: (g) => (at(g, Q) === 'choose' ? 'q1' : at(g, Q) === 'hare' ? 'h4' : 'hw'),
  nodes: {
    ...hare.nodes,
    hw: { text: 'Go on, out. I’ll be along. I’ve got to get my ears on.' },
    q1: { text: 'That was the wrong door.', next: 'q2' },
    q2: { speaker: 'narrator', text: 'She’s got one hand flat on her side. She’s grinning so hard she can’t get her breath. It makes her about nine.', next: 'q3' },
    q3: { text: (g) => (good(g) ? 'Did you hear them? Who taught you that? You can’t teach that. I’ve had Firsts of the Guild who couldn’t have done that.' : 'You rushed it. You never rush a bucket. We’ll work on that. But did you hear them, at the end?'), next: 'q4' },
    q4: { text: 'It’s the same two ribs. Don’t look at me like that. I know I’m sixty-three. I’ll go in that bucket till I’m seventy.', options: [
      { text: 'It was a door. I’ll tell Sexta so.', next: 'k1', moral: { id: 'gfHare:keep', tr: { loyalty: 2, deception: 1 }, npc: { gf_tulla: 15, gf_sexta: -5 }, note: 'Told the pupils of the Guild’s school in Verrum that it was a door.' } },
      { text: 'Bring them on Tuesday. Put them in the front row.', next: 'f1', moral: { id: 'gfHare:front', a: 2, tr: { honesty: 2, compassion: 2 }, npc: { gf_tulla: 10, gf_sexta: 15 }, note: 'Talked Tulla Brask into letting her pupils see the Hare.' } },
      { text: 'That’s enough now, Tulla. I’ll find the rent. [120 marks]', cond: (g) => g.marks >= 120, next: 'x1', moral: { id: 'gfHare:stop', tr: { compassion: 1, generosity: 2 }, npc: { gf_tulla: -10, gf_moss: -5 }, note: 'Paid the rent of the Guild’s school in Verrum, so that the Hare could stop.' } },
      { text: 'Get your breath back first.' },
    ] },
    k1: { text: 'A large one.', next: 'k2' },
    k2: { speaker: 'narrator', text: 'She puts out a hand, and you shake it. She’s put a bit of carrot in it.', effect: (g) => { g.setFlag('gfHow', 'keep'); g.setStage(Q, 'tell'); } },
    f1: { text: 'They’d see me fall over.', options: [{ text: 'They think somebody’s hitting you.', next: 'f2' }] },
    f2: { speaker: 'narrator', text: 'She turns the head round in her hands. She straightens the bent ear. It bends again.', next: 'f3' },
    f3: { text: 'Nico’s eleven. He salutes me. Sexta says he does it in his sleep.', next: 'f4' },
    f4: { text: 'The front row, then. Not the end by the bucket. They’d get wet.', effect: (g) => { g.setFlag('gfHow', 'front'); g.setStage(Q, 'tell'); } },
    x1: { text: 'Is that an order?', options: [{ text: 'Yes.', next: 'x2' }, { text: 'I’m only asking.', next: 'x2' }] },
    x2: { text: 'There. Did you hear that? It went quiet.', next: 'x3' },
    x3: { speaker: 'narrator', text: 'She hangs the head up on the hook, next to the Fox’s. She sees to both the ears. Then she stands up straight, and you find that you’ve stepped back.', effect: (g) => { g.addMarks(-120); g.setFlag('gfHow', 'stop'); g.setStage(Q, 'tell'); } },
  },
};

const moss: DialogueTree = {
  start: (g) => { const s = at(g, Q); return s === 'arena' ? 'm1' : s === 'hare' ? 'mh' : s === 'show' ? 'ms' : gfEnd(g) ? 'z' : 'm0'; },
  nodes: {
    m0: { text: 'They do the fighting, and I do the sand. I’ve been on this card longer than any of them.' },
    m1: { text: 'Who gets hit here on a Tuesday? All of them. It’s an arena.', options: [{ text: 'A woman of sixty-three. She stands very straight.', next: 'm2' }] },
    m2: { text: 'There’s nobody like that on a Tuesday. There’s only the bouts. And then there’s the Hare, while I’m raking.', options: [{ text: 'What hare?', next: 'm3' }] },
    m3: { text: 'Somebody in a hare’s head. Nobody knows who he is. The Fox chases him, and he goes in the bucket, and then he goes in the wall. Then he goes into me.', next: 'm4' },
    m4: { text: 'I’ve raked up after champions. I’ve seen them with their names cut in the stone. I’ve never seen four thousand people stop eating for one.', next: 'm5' },
    m5: { text: 'He broke two ribs in the spring. He got up, and he bowed. I had to go and lean on my rake.', next: 'm6' },
    m6: { text: 'He’s in the tunnel now, having a think. The Fox has done his back in, so there’s nobody to do the chasing. You’re about the right size for a fox.', effect: (g) => g.setStage(Q, 'hare') },
    mh: { text: 'In the tunnel there. Long ears. You’ll know him.' },
    ms: { text: 'Go on, you’re on! Straight down the tunnel. I’ll rake round you.' },
    z: { text: (g) => (gfEnd(g) === 'keep' ? 'The Hare’s on again Tuesday. Bring a carrot. Everybody does.' : gfEnd(g) === 'front' ? 'There’s a girl doing the Fox now. She’s dreadful. They love her.'
      : 'There’s a new hare. He’s very fit. I get all my raking done.') },
  },
};
const nico: DialogueTree = { start: (g) => (gfEnd(g) ? 'n1' : 'n0'), nodes: {
  n0: { text: 'I’m not supposed to talk. I’m supposed to hit this. I’m on my ninetieth.' },
  n1: { text: (g) => (gfEnd(g) === 'keep' ? 'Did you see the Hare? I was sick! I’m going again when I’m twelve.' : gfEnd(g) === 'front' ? 'I’m supposed to hit this. Look, though. Are you looking?' : 'I’m on my three-hundredth.'), next: 'n2' },
  n2: { speaker: 'narrator', text: (g) => (gfEnd(g) === 'keep' ? 'He does the bit with the bucket for you. Behind him the Sword-mistress is looking hard at the sky.' : gfEnd(g) === 'front' ? 'He salutes you. Then he walks into the post on purpose, and looks round to see if she saw.'
    : 'He hits the post. He’s getting very good. He doesn’t look as if he’s noticed.') },
} };

// ================================================================ Quest

const quests: Record<string, QuestDef> = {
  [Q]: {
    id: Q, name: 'The Hare', region: 'hill', depth: 'quest',
    notes: (g, s) => ({
      tulla: 'Tulla Brask was First Sword of the Guild for thirty years. Every Wednesday she’s got a new mark on her, and she says it was a door. Her pupils want to know who’s hitting her, and where he lives. I said I’d ask.',
      look: 'It was a door. It was a large one. I might have a look round the school while she’s busy with the boy.',
      arena: 'Yellow sand, and something’s ear, and thirty marks a week in a bag. There’s only one place in Verrum with yellow sand. It’s just down the road.',
      hare: 'There’s a clown on between the bouts at the Arena. It’s a Hare, and nobody knows who he is. He’s in the Fighters’ tunnel, on the east side, short of a Fox.',
      show: 'It’s her. I’ve got a fox’s head on. The Hare’s out on the sand, by the bucket.',
      choose: 'They were on their feet. The last fall was a bad one, and it’s the same two ribs. She’s sixty-three, and she’s never been so happy.',
      tell: how(g) === 'keep' ? 'I’m to tell Sexta Moll it was a door.' : how(g) === 'front' ? 'She’s taking the pupils on Tuesday, in the front row. I’ll hear about it from Sexta.' : 'I’ve paid the school’s rent, and the Hare’s on a hook. I’ll see how Sexta’s taken it.',
      done: how(g) === 'keep' ? 'It was a door. Sexta’s written it down. They’re all going to the Arena on Tuesday, to see the Hare.'
        : how(g) === 'front' ? 'The Hare took her head off in front of the front row, and Nico saluted. Sexta’s the Fox now.' : 'Nobody’s been near Tulla Brask for a fortnight. It’s very quiet at the school.',
    } as Record<string, string>)[s ?? ''] ?? '',
    objectives: (g, s) => (s === 'tulla' ? [{ text: 'Ask Tulla Brask about the door', marker: 'gf_tulla' }]
      : s === 'look' ? [{ text: 'Look at her boots', marker: 'gfBoots', done: !!g.flag('gfBoots') }, { text: 'Look in the wash', marker: 'gfWash', done: !!g.flag('gfWash') }, { text: 'Look at the rent book', marker: 'gfRent', done: !!g.flag('gfRent') }]
      : s === 'arena' ? [{ text: 'Ask at the Arena, by the Fighters’ Gate', marker: 'gf_moss' }]
      : s === 'hare' ? [{ text: 'Find the Hare, in the Fighters’ tunnel', marker: g.flag('gfMask') ? 'gf_tulla_h' : 'gf_hare' }]
      : s === 'show' ? [{ text: 'Go out on the sand', marker: 'gf_hare_s' }]
      : s === 'choose' ? [{ text: 'See to Tulla, in the tunnel', marker: 'gf_tulla_h' }]
      : s === 'tell' ? [{ text: 'Talk to Sexta Moll, at the school gate', marker: 'gf_sexta' }] : []),
    marks: (g, s): Marks => (!s ? { gf_sexta: '!' } : s === 'tulla' ? { gf_tulla: '?' } : s === 'arena' ? { gf_moss: '?' } : s === 'hare' ? { gf_hare: '?', gf_tulla_h: '?' } : s === 'show' ? { gf_hare_s: '?' } : s === 'choose' ? { gf_tulla_h: '?' } : s === 'tell' ? { gf_sexta: '?' } : {}),
    walk: { cast: ['gf_sexta', 'gf_tulla', 'gf_moss', 'gf_hare', 'gf_hare_s', 'gf_tulla_h'] },
  },
};

/** Where the three things are: her boots by the hall door, the basket in the wash-house, the book on her desk. */
const GF_THINGS = { boots: { x: S.x0 + 10.6, z: S.z0 + 8.4 }, wash: { x: S.x0 + 4.5, z: S.z0 + 18.6 }, rent: { x: S.x0 + 3.5, z: S.z0 + 9.5 } };
const look = (f: string, text: string) => (g: GameApi): void => {
  g.setFlag(f, 1);
  g.toast(seen(g) === 3 ? text + ' Yellow sand. There’s only one place in Verrum with yellow sand.' : text);
  if (seen(g) === 3) g.setStage(Q, 'arena');
};
const thing = (id: string, p: { x: number; z: number }, label: string, text: string): WorldThing =>
  ({ land: 'serra', id, x: p.x, y: Y, z: p.z, label, radius: 2.2, look: 'none', when: (g) => at(g, Q) === 'look' && !g.flag(id), use: look(id, text) });
const things: WorldThing[] = [
  thing('gfBoots', GF_THINGS.boots, 'Look at the Mistress’s boots', 'They’ve been cleaned, all but the welts. There’s yellow sand in those. The yard here’s red.'),
  thing('gfWash', GF_THINGS.wash, 'Look in the wash', 'Two shirts. Under those there’s something long and grey. It’s fur, with a wire up the middle of it so that it’ll bend, and it’s been bent a good deal. You put the shirts back on top.'),
  thing('gfRent', GF_THINGS.rent, 'Look at the rent book', 'Forty marks a month. Up to the spring it mostly says SORRY. Since then it’s been paid on the day. In the margin, every Wednesday: 30, in a bag.'),
];

// ================================================================ People

const SEXTA: Appearance = { frame: 'f', skin: '#c08a62', hair: '#4a2e1e', hairStyle: 2, eyes: '#4a5a3a', tunic: '#8a8e94', trim: '#5a3a2e', shirt: '#e8e0d0', trousers: '#4a4448', boots: '#3a2c22', freckles: true, lashes: true, build: 1.02, height: 1.0, age: 0.1 };
const TULLA: Appearance = { frame: 'f', skin: '#d2a684', hair: '#c8c4be', hairStyle: 2, eyes: '#5a7288', tunic: '#5c6268', trim: '#b8a070', shirt: '#ece6da', trousers: '#3a3a40', boots: '#2a2320', lashes: true, build: 1.0, height: 1.06, age: 0.66 };
/** Under the head: a tumbler's grey, patched. */
const TUMBLER: Appearance = { ...TULLA, tunic: '#9a928a', trim: '#e8dcc8', shirt: '#9a928a', trousers: '#9a928a', boots: '#e8dcc8', bruise: 1 };
const HARE: Appearance = { ...TUMBLER, hat: 'harehead', hatColor: '#9a928a' };
const MOSS: Appearance = { skin: '#9a6a48', hair: '#3a2c24', hairStyle: 0, facial: 1, eyes: '#4a3a2a', tunic: '#b8965a', trim: '#7a5a34', shirt: '#e4d8be', trousers: '#6a5a44', boots: '#3a2e22', hat: 'straw', hatColor: '#d8be84', build: 1.12, height: 0.96, age: 0.55 };
const NICO: Appearance = { skin: '#d8a47c', hair: '#2e2018', hairStyle: 0, eyes: '#3a2e22', tunic: '#8a8e94', trim: '#5a3a2e', shirt: '#e8e0d0', trousers: '#5a4a3e', boots: '#3a2c22', build: 0.78, height: 0.74, age: 0.0 };
const who = (id: string, name: string, title: string, l: Appearance, p: [number, number, number], face: [number, number], when: ((g: GameApi) => boolean) | undefined, barks: string[]): NpcDef =>
  ({ land: 'serra', id, name, title, look: l, schedule: [{ from: 0, to: 24, at: [p[0], p[2]], face, anim: 'idle', y: p[1] }], when, barks }) as NpcDef;
const X = S.x0, Z = S.z0, E = ARENA.x + ARENA.a, SAND = ARENA.floorY;
const npcs: NpcDef[] = [
  who('gf_sexta', 'Sexta Moll', 'Senior pupil, the Guild’s school', SEXTA, [X + S.w + 1.5, Y, Z + 13], [X + S.w + 8, Z + 11], undefined, ['Wednesday. It’s always a Wednesday.', 'We haven’t got a step.']),
  ...([['', 1, (g: GameApi) => !atArena(g) && gfEnd(g) !== 'keep' && gfEnd(g) !== 'stop'], ['_two', 2, (g: GameApi) => gfEnd(g) === 'keep'], ['_none', 0, (g: GameApi) => gfEnd(g) === 'stop']] as const).map(([k, n, when]) =>
    who('gf_tulla' + k, 'Tulla Brask', 'Sword-mistress of the Guild’s school', n ? { ...TULLA, bruise: n } : TULLA, [X + 17.5, Y, Z + 9.5], [X + 15.5, Z + 7.5], when, ['Elbows.', 'Feet. They know where they are.'])),
  who('gf_nico', 'Nico Fenn', 'Junior pupil', NICO, [X + 16.4, Y, Z + 7.5], [X + 15.5, Z + 7.5], undefined, ['Eighty-eight. Eighty-nine.', 'I’m not supposed to talk.']),
  who('gf_moss', 'Moss Arrin', 'Rakes the sand', MOSS, [E + 4.5, Y, ARENA.z + 4.5], [E + 9, ARENA.z + 1], undefined, ['Mind my sand.', 'They do the fighting. I do the raking.']),
  who('gf_hare', 'The Hare', 'Between the bouts', HARE, [E - 7.5, Y, ARENA.z + 1.5], [E, ARENA.z + 0.5], (g) => at(g, Q) === 'hare' && !g.flag('gfMask'), []),
  who('gf_tulla_h', 'Tulla Brask', 'The Hare', TUMBLER, [E - 7.5, Y, ARENA.z + 1.5], [E, ARENA.z + 0.5], (g) => (at(g, Q) === 'hare' && !!g.flag('gfMask')) || at(g, Q) === 'choose', []),
  who('gf_hare_s', 'The Hare', 'Eating a carrot', HARE, [ARENA.x + 12.5, SAND, ARENA.z + 2.5], [ARENA.x, ARENA.z + 2.5], (g) => at(g, Q) === 'show', []),
];

export const THE_HARE: RegionContent = {
  id: 'theHare', npcs, quests, things,
  dialogue: { gf_sexta: sexta, gf_tulla: tulla, gf_tulla_two: tulla, gf_tulla_none: tulla, gf_tulla_h: unmasked, gf_hare: hare, gf_hare_s: sand, gf_moss: moss, gf_nico: nico },
};
