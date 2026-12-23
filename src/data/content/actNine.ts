import type { DialogueTree, GameApi } from '../../game/api';
import type { Appearance } from '../../entities/humanoid';
import type { QuestDef } from '../quests';
import { COMPANIONS } from '../companions';
import { at, compSays, type Marks } from './kit';
import type { RegionContent } from './types';
import { DROP, dropAt, lipAt } from '../../world/cellarRow';
import { SOUP } from './actEightF';
import { AMMET } from './actSevenB';
import { ROOK } from './actSevenE';
import { NERINA } from './actEight';
import { CORNELIS, FILIP } from './actEightC';

// THE HILL, the main story's ninth act (docs/STORY_PLAN.md, "Act IX. The Hill, as built"), first part:
//
//   LXXV   Four Ways (storyFourWays). Morning. The Old Mother is asleep on Cellar Row with her chin on Founders' Lane, and
//          Ottilie has a glass on a stick in the rock by her elbow. She isn't making heat, she's using it: there are nine
//          days of it left under her, and then she'll get up and look for some more, and in Ambry in the winter what's warm
//          is fires, and people. The pipe's shut and the hill will warm again, in eighty years. Truda Haverkamp, who sells
//          rope and is the Council this winter because it was her turn, has put four people round the soup table who aren't
//          shouting. Each has an answer, and each has left something out. You find out what.
//            the Corvo:  kill her while she's slow, lay the pipes round her, a hundred years of heat
//            the Sallows: put the green back; she sleeps where she always did, and Ambry's a cold town for good
//            the Bassa:  draw the green south, and she'll follow it to the Burnt Reach, which the Bassa bought in March
//            the Far Folk: put the Long Quiet's heart in the Hill to keep her warm; the ship never rises again
//          `wayLean` = 'corvo' | 'sallow' | 'bassa' | 'heart' | 'open': what you'd do, if it were today.
//   LXXVI  Wend Speaks (storyWendSpeaks). The Council will hear you, if somebody'll say you can be believed. Filip, the
//          Corvo's junior, has a list of everything that's gone wrong since spring with you standing next to it. Wend answers it
//          line by line, and then he asks her whether you've ever lied to her. `wendSpoke` = 'clean' (you never have),
//          'honest' (you have, and you told her to say so) or 'asked' (you have, and you asked her to leave it out).
//
// Cast: Ottilie; Truda Haverkamp; Cornelis Corvo; Rook; Nerina Bassa; Ammet; Wend; Filip.
//
// Next: LXXVII, What Hilda Wanted (storyHildaWanted, content/actNineB.ts).

const FW = 'storyFourWays', WS = 'storyWendSpeaks';
export const ACT_IX = 'The Hill';
export type Way = 'corvo' | 'sallow' | 'bassa' | 'heart';

const fw = (g: GameApi) => at(g, FW), ws = (g: GameApi) => at(g, WS);
const heard = (k: Way) => (g: GameApi) => !!g.flag('a25_' + k);
const WAYS: Way[] = ['corvo', 'sallow', 'bassa', 'heart'];
const allHeard = (g: GameApi) => WAYS.every((k) => heard(k)(g));
const hear = (k: Way) => (g: GameApi) => { if (fw(g) !== 'hear') return; g.setFlag('a25_' + k, 1); if (allHeard(g)) g.setStage(FW, 'truda'); };
const lied = (g: GameApi) => !!g.flag('wendLied');
const elf = (g: GameApi) => g.race?.() === 'elf';

export type Pt = { x: number; z: number; y?: number };
export const S = (dx: number, dz: number): Pt => ({ x: SOUP.x + dx, z: SOUP.z + dz });
/** On the lane by her elbow, where Ottilie's glass is. */
const ELBOW = dropAt(2.5, lipAt(2.5) + 4.4), GLASS = dropAt(2.5, lipAt(2.5) + 2.4);
const TABLE = S(0, 0);

export const TRUDA = { skin: '#dcb094', hair: '#8a5a3a', hairStyle: 5, eyes: '#4a5a4a', tunic: '#3a5048', trim: '#c8b088', shirt: '#e8e0d0', trousers: '#2e2c2a', boots: '#1e1a16', gloves: '#6a5a44', frame: 'f', build: 1.12, age: 0.6 } as Appearance;
const OTT = COMPANIONS.ottilie.look as Appearance;
const WEND = COMPANIONS.wend.look as Appearance;

export const npc = (id: string, name: string, title: string, look: Appearance, p: Pt, face: Pt, when: (g: GameApi) => boolean, anim: 'idle' | 'talk' | 'sit' = 'idle') =>
  ({ land: 'serra' as const, id, name, title, look, schedule: [{ from: 0, to: 24, at: [p.x, p.z] as [number, number], face: [face.x, face.z] as [number, number], anim, ...(p.y === undefined ? {} : { y: p.y }) }], barks: [] as string[], when });

// ================================================================ LXXV. Four ways

const ottilie: DialogueTree = {
  start: (g) => (fw(g) === 'ottilie' ? 'o1' : 'z'),
  nodes: {
    o1: { text: 'Keep to this side. She\'s asleep, but she moves her feet.', next: 'o2' },
    o2: { text: 'That\'s my glass, on the stick. I\'ve got it down in the rock by her elbow, and I read it every hour. It was sixty at midnight. It\'s fifty-four now.', next: 'o3' },
    o3: {
      text: 'Everybody thinks she\'s hot. She\'s hot the way a cat\'s hot, when it\'s been on the oven. She isn\'t making it. She\'s using it.',
      options: [
        { text: 'How long has she got?', next: 'o5' },
        { text: 'The pipe\'s shut. Won\'t the hill warm up again?', next: 'o4' },
      ],
    },
    o4: { text: 'It will! Joan did that sum. It\'s in the blue book. Eighty years.', next: 'o5' },
    o5: { text: 'There\'s a bit left in the rock under Cellar Row, and she\'s lying on it. She\'ll have had all of it in nine days. I\'ve done it four ways and it\'s nine every time.', next: 'o6' },
    o6: {
      text: 'So then she\'ll be cold. And she\'ll get up, and go and look for something warm.',
      options: [
        { text: 'What\'s warm in Ambry, in the winter?', next: 'o7' },
        { text: 'She could go south again.', next: 'o8' },
      ],
    },
    o7: { text: 'Fires. The hospitals. Us.', next: 'o9' },
    o8: { text: 'There isn\'t a south. It was only warm down there because of the pipe. It\'s got frost on it. Celie Roy sent a boy up to ask us if it was meant to.', next: 'o9' },
    o9: { text: 'She won\'t mean it. She was so careful last night. But she\'s as big as the cathedral, and she\'ll want to be near people, and I don\'t think people come out of that very well.', next: 'o10' },
    o10: { text: 'There\'s a lady at the soup table from the Council. I told her nine days, and she wrote it on her hand. She wants somebody who\'s been down there. I keep telling her numbers and she keeps nodding.', effect: (g) => { if (fw(g) === 'ottilie') g.setStage(FW, 'table'); } },
    z: { text: (g) => (fw(g) === 'done' ? 'Fifty-one. I\'ve stopped rounding it up.' : 'Fifty-three and a half. I\'m calling it fifty-four, and I know I shouldn\'t.') },
  },
};

const truda: DialogueTree = {
  start: (g) => (fw(g) === 'table' ? 'm1' : fw(g) === 'hear' ? 'm8' : fw(g) === 'truda' ? 'p1' : fw(g) === 'done' ? 'z1' : 'm0'),
  nodes: {
    m0: { text: 'Are you the one the girl keeps talking about? Hear her out first. I don\'t follow it, but I like that she checks.' },
    m1: { text: 'Truda Haverkamp. I sell rope, at the Water Gate. I\'m also the Council, this winter. We take it in turns. I drew it in October, when it was drains.', next: 'm2' },
    m2: { text: 'I had a woman at my door at five this morning who wants to stab it with a church railing. I had a man who wants to charge people to look.', next: 'm2b' },
    m2b: { text: 'By eight I\'d had sixty, and four of them weren\'t shouting. So I\'ve put the four round this table.', next: 'm3' },
    m3: {
      text: 'They\'ve each got an answer, and they\'re all good. That worries me. I\'ve sold rope for thirty years, and when somebody tells you what a thing does and stops there, you ask what it doesn\'t.',
      options: [
        { text: 'What do you want from me?', next: 'm4' },
        { text: 'Why here? In front of her?', next: 'm3b' },
      ],
    },
    m3b: { text: 'Because the last lot decided about her in a warm room with the door shut. If we\'re going to vote on somebody, they can be there.', next: 'm4' },
    m4: { text: 'You\'ve met all four, and you\'ve been where they\'re talking about. Go round. They\'ll tell you what it\'s for. Ask them what it costs, and ask them what they\'ve left out. Then come and tell me.', effect: (g) => { if (fw(g) === 'table') g.setStage(FW, 'hear'); } },
    m8: { text: (g) => { const n = WAYS.filter((k) => !heard(k)(g)).length; return n === 4 ? 'The old man\'s got the only cushion. Start wherever you like.' : `${['', 'One', 'Two', 'Three'][n]} to go. Take your time. Don't take nine days.`; } },
    p1: { text: 'Well? What have they left out?', next: 'p2' },
    p2: { speaker: 'narrator', text: 'You tell her. She holds up her left hand, with NINE on it in ink, and folds down a finger for each.', next: 'p3' },
    p3: { text: 'He\'s cold. They\'d enjoy it. She\'s bought it already. And hers don\'t know. Is that it? That\'s a better morning\'s work than the drains.', next: 'p3b' },
    p3b: { speaker: 'narrator', text: (g) => compSays(g, {
      wenna: 'Wenna is looking along the lane to where the big black chin lies on the cobbles. “Nobody’s asked if we’ve got the right,” she says. “I’m not saying we haven’t.”',
      tam: '“I’ve sold things for people like all four of them,” says Tam. “Not one of them’s lying. It’s very worrying.”',
      ottilie: 'Ottilie has written down all four, with a line under each for the sum. The sums are all different, and every one of them comes out.',
      wend: 'Wend hasn’t taken her eyes off Rook. “He told you that? That we’d sing?” she says. “He’s never told us that.”',
    }), next: 'p4' },
    p4: {
      text: 'If it was today, and it was only you. What would you do? I won\'t hold you to it.',
      options: [
        { text: 'What the old man says. End it, and keep people warm.', effect: (g) => lean(g, 'corvo'), next: 'p5' },
        { text: 'What the Sallows say. Give it back to her.', effect: (g) => lean(g, 'sallow'), next: 'p5' },
        { text: 'What the Bassa say. Let her go south, and let her live.', effect: (g) => lean(g, 'bassa'), next: 'p5' },
        { text: 'What Ammet says. Keep her warm some other way.', effect: (g) => lean(g, 'heart'), next: 'p5' },
        { text: 'I don\'t know yet.', effect: (g) => lean(g, 'open'), next: 'p6' },
      ],
    },
    p5: { text: 'Hm. You said that quicker than I could. You\'ll have three days to go off it.', next: 'p7' },
    p6: { text: 'Good. That makes one of us who\'ll admit to it.', next: 'p7' },
    p7: { text: 'We\'ll have it out properly, here, with everybody. You\'ll want to speak, and I\'ll want you to. But he\'s got a boy with a list.', next: 'p8' },
    p8: { text: 'It\'s everything that\'s gone wrong in Serra since the spring, and you\'re standing next to all of it. I\'ve seen it. It\'s quite a good list. So I\'d find somebody who\'ll say you can be believed, and I\'d find them before he sits down.', effect: (g) => { if (fw(g) === 'truda') g.setStage(FW, 'done'); } },
    z1: { text: 'I went and looked at her teeth. I don\'t know why. I thought the Council should.' },
  },
};
const lean = (g: GameApi, w: Way | 'open') => { if (fw(g) === 'truda') g.setFlag('wayLean', w); };

const cornelis: DialogueTree = {
  start: (g) => (fw(g) !== 'hear' ? 'z' : heard('corvo')(g) ? 'z' : 'c1'),
  nodes: {
    c1: { text: 'Forgive me if I don\'t get up. I walked here. It was a mistake.', next: 'c2' },
    c2: { text: 'She took the top off my chimney in the summer. This morning a child put a hat on her. She\'s slow. She\'ll never be this slow again.', next: 'c3' },
    c3: { text: 'I can have sixty men here by Thursday, and the chains off the river gates. She wouldn\'t wake. And a beast that size holds its heat. Leave her where she lies, lay the pipes round her, and it\'s a hundred years before she\'s cold.', next: 'c4' },
    c4: { text: 'Forty forges. Nine bakehouses. Two hospitals. Nobody\'s grandchildren in this city would ever have to learn how to light a fire.', next: 'c5' },
    c5: {
      text: 'Go on. She\'s sent you to ask me something.',
      options: [
        { text: 'What does it cost?', cond: (g) => !g.flag('a25c1'), next: 'c6' },
        { text: 'Who\'d own the heat?', cond: (g) => !g.flag('a25c2'), next: 'c8' },
        { text: 'What have you left out?', cond: (g) => !!g.flag('a25c1'), next: 'c9' },
      ],
    },
    c6: { text: 'Men. Nine, if it goes well. I\'ll pay the widows. I always have, you can look it up.', effect: (g) => g.setFlag('a25c1', 1), next: 'c7' },
    c7: { text: (g) => (g.flag('broodEnd') === 'killed' ? 'And her young would come. They\'d have to be met as they came. You\'ve done that. I\'m told you did it properly, and didn\'t make a song of it.' : 'And her young would come, when they felt it. They\'d have to be met. You\'d know more than I do about what that\'s like.'), next: 'c5' },
    c8: { text: 'I would. Somebody has to send the bills. If you know a way to run a thing for a hundred years without sending a bill, I\'d be very glad to hear it before I die.', effect: (g) => g.setFlag('a25c2', 1), next: 'c5' },
    c9: { speaker: 'narrator', text: 'He takes his time. There\'s a rug over his knees, and another under it, and he\'s got both hands inside.', next: 'c10' },
    c10: { text: 'I\'m cold. I\'ve been cold since I was sixty. People think it\'s the money. I\'ve a house with thirty chimneys, and I sit in the kitchen with the cook, because it\'s the only room that does any good.', next: 'c11' },
    c11: { text: 'I should like to be warm. That\'s all that\'s under it. It isn\'t an argument, and I wouldn\'t put it to a Council. But the lady\'s quite right, I\'d left it out.', effect: hear('corvo') },
    z: { text: (g) => (fw(g) === 'done' || fw(g) === 'truda' ? 'I had a look at her on the way in. I\'d thought she\'d be uglier.' : 'I\'m in no hurry. I\'m seventy-nine. That isn\'t the same thing.') },
  },
};

const rook: DialogueTree = {
  start: (g) => (fw(g) !== 'hear' ? 'z' : heard('sallow')(g) ? 'z' : 'r1'),
  nodes: {
    r1: { text: 'We don\'t come in here. My grandmother came once, and somebody sold her a map.', next: 'r2' },
    r2: { text: 'You\'ve read the oak. So you know what I\'m going to say. She lay down on the green, and the green came up under her, and she slept three hundred years. Nobody did anything clever. That\'s why it worked.', next: 'r3' },
    r3: { text: 'So stop being clever. Take the pipe out, and the valves, and that glass. Down to the rock. Then walk away and leave her be.', next: 'r4' },
    r4: {
      text: 'You\'ve a look on you like Tamsel. Ask it.',
      options: [
        { text: 'She\'s got nine days. Will the green come up that fast?', cond: (g) => !g.flag('a25r1'), next: 'r5' },
        { text: 'What does it cost?', cond: (g) => !g.flag('a25r2'), next: 'r6' },
        { text: 'What have you left out?', cond: (g) => !!g.flag('a25r2'), next: 'r8' },
      ],
    },
    r5: { text: 'If it\'s asked. We\'d bring down cuttings. It\'s in every root in the wood. Two hundred of us could do it, if somebody opened the gate and didn\'t charge us toll.', effect: (g) => g.setFlag('a25r1', 1), next: 'r4' },
    r6: { text: 'You\'d be a cold town. No heat out of that hill for a forge or a bath, this winter or any other. We\'ve always been a cold town. You wear more.', effect: (g) => g.setFlag('a25r2', 1), next: 'r7' },
    r7: { text: 'The young woman there says it\'s nine thousand who work by those fires. I said that seemed a lot. She said yes.', next: 'r4' },
    r8: { speaker: 'narrator', text: 'He looks down the lane at her for some time.', next: 'r9' },
    r9: { text: 'I\'ve people at home who\'d sit up on the ridge and watch your chimneys go out, one after another. And sing.', next: 'r10' },
    r10: { text: 'It\'d be the right thing to do. It\'d still be right. But some of us would like it, and I thought you\'d better know that before you did it. I\'d know the words.', effect: hear('sallow') },
    z: { text: (g) => (fw(g) === 'done' || fw(g) === 'truda' ? 'A lady gave me soup. I said what do I owe you, and she laughed. I\'ve been thinking about it since.' : 'There\'s too many corners in this place. You can\'t see what\'s coming.') },
  },
};

const nerina: DialogueTree = {
  start: (g) => (fw(g) !== 'hear' ? 'z' : heard('bassa')(g) ? 'z' : 'n1'),
  nodes: {
    n1: { text: 'No buttons today. I\'m here as myself. I\'ve got a hat and everything.', next: 'n2' },
    n2: { text: 'She doesn\'t want Ambry. She doesn\'t want anything, poor love, she wants to be warm. So don\'t bring the warm to her. Take it somewhere else, and let her go after it.', next: 'n3' },
    n3: { text: 'The green runs down the whole of Serra, all the way to the Burnt Reach. Open the south end, and it draws.', next: 'n3b' },
    n3b: { text: 'It\'d go down there like a blanket coming off a bed, and she\'d get up and go with it. Nobody hurt. She\'d sleep on black sand, by the sea.', next: 'n4' },
    n4: {
      text: 'I think it\'s lovely. I thought it was lovely before I saw the figures.',
      options: [
        { text: 'What does it cost?', cond: (g) => !g.flag('a25n1'), next: 'n5' },
        { text: 'Who lives on the Burnt Reach?', cond: (g) => !g.flag('a25n2'), next: 'n6' },
        { text: 'What have you left out?', cond: (g) => !!g.flag('a25n1'), next: 'n8' },
      ],
    },
    n5: { text: 'You\'d be on cold ground. All of Ambry, for good. The green wouldn\'t come back, there\'d be no cutting it in again. And the cane would come up once a year, like anybody\'s cane. We\'ve allowed for that.', effect: (g) => g.setFlag('a25n1', 1), next: 'n4' },
    n6: { text: 'Nobody.', next: 'n7' },
    n7: { text: 'Some people who blow glass. About three hundred. They\'ve been there since for ever, but they\'ve never had it written down.', effect: (g) => g.setFlag('a25n2', 1), next: 'n4' },
    n8: {
      speaker: 'narrator',
      text: 'She takes the hat off. It has a small gold bee on it. She turns it round by the brim, twice.',
      next: 'n9',
    },
    n9: { text: (g) => (g.flag('bassaDeal') === 'told' ? 'You stood me up in front of a whole room once, for not saying. I didn\'t sleep for a week. So I\'m going to say.' : 'You let me off once, in the Bell. You said "nothing, for now". I\'ve been waiting for now ever since. I think this is it.'), next: 'n10' },
    n10: { text: 'We bought it. The Reach. In March, before any of this. It was very cheap. My aunt saw how it might go, and she thought somebody ought to own the place it was going to.', next: 'n11' },
    n11: { text: 'So it\'s a good plan, and it\'s kind, and we\'d be the richest family in the world. I keep trying to find which of those I believed first.', effect: hear('bassa') },
    z: { text: (g) => (fw(g) === 'done' || fw(g) === 'truda' ? 'I\'m going to have to write to my aunt again. I\'ve run out of "ashamed".' : 'It\'s a real bee. Well, it was. They dip them.') },
  },
};

const ammet: DialogueTree = {
  start: (g) => (fw(g) !== 'hear' ? 'z' : heard('heart')(g) ? 'z' : 'a1'),
  nodes: {
    a1: { text: (g) => (g.flag('offerWord') === 'wait' ? 'You told me to wait, that day under the arches. I\'ve thought about it every day. I\'d like you to hear this one before I sign it.' : g.flag('offerWord') === 'lend' ? 'You changed one word for me, that day under the arches. He says he\'ll give it back when he\'s finished with it. I\'ve learned what "finished" means here. So I\'d like you to hear this first.' : 'You told me it was fair, that day under the arches. It was. I\'ve learned that a thing can be fair and still be a mistake. So I\'d like you to hear this first.'), next: 'a2' },
    a2: { text: 'The Long Quiet has a heart. It\'s about as big as a cottage. It kept three thousand people warm in the dark, for longer than your city has had a wall. I don\'t think it would notice one more.', next: 'a3' },
    a3: { text: 'We\'d set it down where she used to sleep. She\'d smell it. She\'d go to it as she came here. And she\'d lie down, and your hill would keep the warm it has, and mend.', next: 'a4' },
    a4: {
      text: (g) => (elf(g) ? 'You\'ve felt her heart. You put your hand on the wall, the first day, I saw you. Ask me what they all ask me.' : 'Ask me what you were sent to ask me.'),
      options: [
        { text: 'What does it cost?', cond: (g) => !g.flag('a25a1'), next: 'a5' },
        { text: 'Where would your people live?', cond: (g) => !!g.flag('a25a1') && !g.flag('a25a2'), next: 'a7' },
        { text: 'What have you left out?', cond: (g) => !!g.flag('a25a2'), next: 'a9' },
      ],
    },
    a5: { text: 'She\'d never rise again. She was never going to. The break goes all the way through. I\'ve known that since the first night.', next: 'a6' },
    a6: { text: 'But a ship with a heart is a ship that\'s being mended. Without one, she\'s a very large shell on a hill.', effect: (g) => g.setFlag('a25a1', 1), next: 'a4' },
    a7: { text: 'Here. In Ambry. Three thousand and eleven of us. I\'m not asking for a valley this time. I\'m asking for doors.', next: 'a8' },
    a8: { text: 'You\'d have us as neighbours, whether you like us or not, and we\'d have you. I\'ve told Mistress Haverkamp. She said, "What do you eat?" I thought that was a very good question.', effect: (g) => g.setFlag('a25a2', 1), next: 'a4' },
    a9: { speaker: 'narrator', text: 'She looks north, over the roofs, as if you could see the down from here.', next: 'a10' },
    a10: { text: 'They don\'t know. My own people. I walked out this morning and said I was going to ask about bread.', next: 'a11' },
    a11: { text: 'There are children up there drawing pictures of where we\'ll go next. If I say this out loud, there isn\'t a next. There\'s here.', next: 'a12' },
    a12: { text: 'I kept a wall of names for the ones who fell out of the ship. I never thought what I\'d do if it was all of us.', effect: hear('heart') },
    z: { text: (g) => (fw(g) === 'done' || fw(g) === 'truda' ? 'She does look like something that\'s come a long way and can\'t find the door. I didn\'t expect to like her.' : 'The bread is good. I did ask.') },
  },
};

// ================================================================ LXXVI. Wend speaks

const wend: DialogueTree = {
  start: (g) => (ws(g) === 'wend' ? 'w1' : ws(g) === 'hearing' ? 'w9' : 'z'),
  nodes: {
    w1: { text: 'I know what you\'ve come to ask. Everybody\'s looked at me this morning as if I\'d a plate of something.', next: 'w2' },
    w2: { text: 'I\'ve done it once. At the ring, sitting down, with people I\'d known since I was born. That\'s a street. There are people on the roofs.', next: 'w3' },
    w3: {
      text: 'And he\'ll ask me. That boy. He\'ll ask if you\'ve ever told me a thing that wasn\'t so.',
      options: [
        { text: 'I haven\'t.', cond: (g) => !lied(g), next: 'w4' },
        { text: 'I have. Say so.', cond: lied, effect: (g) => g.setFlag('wendSpoke', 'honest'), next: 'w5' },
        { text: 'I have. Could you leave it out?', cond: lied, effect: (g) => g.setFlag('wendSpoke', 'asked'), next: 'w6' },
      ],
    },
    w4: { text: 'No. I went back over all of it last night to be sure. It took a while. You\'ve said a lot of things.', effect: (g) => { g.setFlag('wendSpoke', 'clean'); goHearing(g); }, next: 'w7' },
    w5: { text: 'You know what he\'ll do with it?', next: 'w5b' },
    w5b: { text: 'All right. I\'ll say it, and I\'ll say you told me to. That\'ll be a new one for him.', effect: (g) => { g.compRapport('wend', 5); goHearing(g); }, next: 'w7' },
    w6: { speaker: 'narrator', text: 'She doesn\'t answer straight away. You can hear the Old Mother breathing, in and out, like a tide in a cave.', next: 'w6b' },
    w6b: { text: 'No. And I wish you hadn\'t said that.', effect: (g) => { g.compRapport('wend', -6); goHearing(g); }, next: 'w7' },
    w7: { text: 'Come on, then. If I stand here any longer I\'ll start liking it.' },
    w9: { text: 'I\'ll come when you sit down. Not before. I\'m not standing up there by myself.' },
    z: { text: (g) => (g.flag('wendSpoke') === 'asked' ? 'I said what was so. I\'d do it again. I\'m still walking with you, if that\'s what you\'re asking.' : 'My legs have gone. It\'s fine. I\'ll just lean on this till Friday.') },
  },
};
const goHearing = (g: GameApi) => { if (ws(g) === 'wend') g.setStage(WS, 'hearing'); };

const hearing: DialogueTree = {
  start: (g) => (ws(g) === 'hearing' ? 'h1' : ws(g) === 'done' ? 'z' : 'y'),
  nodes: {
    y: { text: 'The boy\'s ready. He\'s sharpened his pencil twice. Have you found somebody?' },
    h1: { speaker: 'narrator', text: 'Truda Haverkamp bangs a soup ladle on the table until the roofs go quiet. Filip stands up. He has a list, and it\'s longer than he is.', next: 'h2' },
    h2: { as: 'a26_filip', text: 'I\'d like it understood that I\'ve nothing against this person personally. They held my ink.', next: 'h3' },
    h3: { as: 'a26_filip', text: 'Item. Did they, or did they not, put the pins in the four rings on the Top, and boil every spring from here to the wood?', next: 'h4' },
    h4: { as: 'a26_wend', text: 'They did. The wardens asked them to. When it came out what it had done, they didn\'t say it was the wardens.', next: 'h5' },
    h5: { as: 'a26_filip', text: (g) => (g.flag('offerWord') === 'sign' ? 'Item. Did they sit under the loggia and tell an old lady to sell your lot the glass that brought down Cellar Row?' : 'Item. Did they sit under the loggia, with me, while an old lady sold the glass that brought down Cellar Row?'), next: 'h6' },
    h6: { as: 'a26_wend', text: (g) => (g.flag('offerWord') === 'wait' ? 'They told her to wait. You were there. You blotted it.' : g.flag('offerWord') === 'lend' ? 'They got you to change a word. You were there. You crossed it out yourself. And who was it bought the glass?' : 'They thought it was fair. So did she. So did I, and I was listening. Who was it bought the glass?'), next: 'h7' },
    h7: { speaker: 'narrator', text: 'There\'s some noise from the roofs. Somebody throws a crust. Old Cornelis, in his two rugs, doesn\'t look round.', next: 'h8' },
    h8: { as: 'a26_filip', text: (g) => (g.flag('emptyWarn') === 'bells' ? 'Item. Did they have the bells rung in the middle of the night and turn nineteen hundred people out into the road?' : 'Item. Did they know that street was going, the night before it went, and tell nobody?'), next: 'h9' },
    h9: { as: 'a26_wend', text: (g) => (g.flag('emptyWarn') === 'bells' ? 'Yes. Ask the nineteen hundred.' : 'They knew it might. They thought the stairs would kill more. They went and stood on the edge of it with a rope, after. I\'m not going to tell you they were right.'), next: 'h10' },
    h10: { as: 'a26_filip', text: 'Then I\'ve only the one more. You\'re a Sallow. I\'m told that you people can tell.', next: 'h11' },
    h11: { as: 'a26_filip', text: 'Has this person ever told you anything that wasn\'t so?', next: 'h12' },
    h12: { speaker: 'narrator', text: 'It\'s quiet enough to hear the breathing. Wend looks at her boots, and then at you, and then up at all the people on the roofs.', next: 'h13' },
    h13: { as: 'a26_wend', text: (g) => (g.flag('wendSpoke') === 'clean' ? 'No.' : 'Yes. Outside your west gate, in the autumn. I asked them a thing, and they told me it was otherwise.'), next: 'h14' },
    h14: { as: 'a26_filip', text: (g) => (g.flag('wendSpoke') === 'clean' ? 'What, never? Not about anything? Nobody never—' : 'There! Thank you. And did they ask you to keep that from this Council?'), next: 'h15' },
    h15: { as: 'a26_wend', text: (g) => (g.flag('wendSpoke') === 'clean' ? 'I asked them who they went to, at Stair, when there were two and only time for one. I\'d have lied. You would. They told me, and then they told me the other one\'s name.' : g.flag('wendSpoke') === 'asked' ? 'Yes. This morning. I said no.' : 'No. They told me to say it. I\'d have thought twice about it myself.'), next: 'h16' },
    h16: { speaker: 'narrator', text: (g) => (g.flag('wendSpoke') === 'clean' ? 'Filip looks at his list. He turns it over, in case there\'s something on the back. Then he sits down.' : g.flag('wendSpoke') === 'asked' ? 'You feel it go round the roofs, a sort of breath. Filip writes it down. He doesn\'t look as pleased as you\'d think.' : 'Somebody up on the cooper\'s roof laughs, and it isn\'t an unkind laugh. Filip has his pencil on the paper, and can\'t think what to write.'), next: 'h17' },
    h17: { text: (g) => (g.flag('wendSpoke') === 'clean' ? 'Then we\'ll hear them. I\'d hear them on the price of eggs, after that.' : g.flag('wendSpoke') === 'asked' ? 'We\'ll hear them. They\'ll go last, and I\'ll expect some of you to have your arms folded. But that young woman told us the truth twice, and one of them hurt, so I know what we\'re getting.' : 'We\'ll hear them. I\'ve bought rope off worse. The only liar I ever trusted was one who told me first.'), next: 'h18' },
    h18: { text: 'Three days. Then it\'s hands up. And will somebody please get that hat off her.', effect: (g) => { if (ws(g) === 'hearing') { g.compRapport('wend', 5); g.setStage(WS, 'done'); } } },
    z: { text: 'Two days. The girl says forty-eight, on the stick. I\'ve got a new number on my hand, and I didn\'t need to wash the old one off. It wore.' },
  },
};

const filip: DialogueTree = {
  start: (g) => (ws(g) === 'done' ? 'z' : 'y'),
  nodes: {
    y: { text: 'I\'m not allowed to talk to you until after I\'ve been horrible to you. I\'m sorry. It\'s procedure.' },
    z: { text: (g) => (g.flag('wendSpoke') === 'clean' ? 'I asked everyone I know that question on the way home. Has anybody never lied to you. I\'d have been better not to.' : 'My mother was on the roof of the cooper\'s. She says I was very clear.') },
  },
};

// ================================================================ The quests

/** The state a save is in by now, for the walker. */
export const FROM_IX = { stairCarried: 'piet', broodEnd: 'led', hildaAmbry: 'stood', hildaWord: 'told', bassaDeal: 'told', strikeEnd: 'day', offerWord: 'lend', corvoFee: 'left', emptyWarn: 'bells', emptyLast: 'school', doorWord: 'told', lastWord: 'true', deliaWith: 'hilda', joanName: 'said', sennetGoes: 'his', sennetRoll: 'his', a23Bob: 1, a24Mother: 1, 'comp:wend:joined': 1 };
export const DONE_IX = { storyCamp7: 'done', storyBrood: 'done', storyCanePitch: 'done', storyStrike: 'done', storyCorvoOffer: 'done', storyWarmGlass: 'done', storyEmptyHill: 'done', storySisters: 'done', storyGreenSeam: 'done', storySpeakingTube: 'done', storyJoanLeft: 'done', storyCamp8: 'done' };

const WHO: Record<Way, [string, string]> = { corvo: ['Ask Cornelis Corvo what it costs, and what he\'s left out', 'a25_cornelis'], sallow: ['Ask Rook, for the Sallows', 'a25_rook'], bassa: ['Ask Nerina Bassa', 'a25_nerina'], heart: ['Ask Elder Ammet, for the Far Folk', 'a25_ammet'] };
const QUESTS: Record<string, QuestDef> = {
  [FW]: {
    id: FW, name: 'Four Ways', story: { chapter: 75, title: 'Four Ways', act: ACT_IX }, next: [WS, 'wend'],
    notes: (g, s) => {
      if (s === 'ottilie') return 'The Old Mother is asleep in the Drop, with her chin on Founders\' Lane. Ottilie Fenn has been up all night by her elbow with a glass on a stick.';
      if (s === 'table') return 'The Old Mother doesn\'t make heat. She uses it. There are nine days of it left in the rock under Cellar Row, and then she\'ll go and look for some more. Truda Haverkamp, of the Council, is at the soup table.';
      if (s === 'hear') return 'Four people have an answer. The Corvo would kill her and live off the heat. The Sallows would take out the pipes and let her sleep. The Bassa would draw the warm ground south, and let her follow it. The Far Folk would give her the heart of their ship. Truda wants to know what each of them has left out.';
      if (s === 'truda') return 'I\'ve heard all four. Truda Haverkamp is waiting at the soup table.';
      return `Four answers, and all of them cost something. The Council votes in three days. ${g.flag('wayLean') === 'open' ? 'I don\'t know yet what I\'d do.' : 'I told Truda what I\'d do, if it were only me.'} The Corvo's clerk has a list of everything I've had a hand in since the spring, so I need somebody to say I can be believed.`;
    },
    objectives: (g, s) => {
      if (s === 'ottilie') return [{ text: 'Find Ottilie on the lane, by the Old Mother\'s elbow', marker: 'a25_ottilie' }];
      if (s === 'table') return [{ text: 'Talk to Truda Haverkamp, at the soup table', marker: 'a25_truda' }];
      if (s === 'hear') return WAYS.map((k) => ({ text: WHO[k][0], done: heard(k)(g), marker: WHO[k][1] }));
      if (s === 'truda') return [{ text: 'Tell Truda what they\'ve left out', marker: 'a25_truda' }];
      return [];
    },
    marks: (g, s): Marks => (s === 'ottilie' ? { a25_ottilie: '?' } : s === 'table' || s === 'truda' ? { a25_truda: '?' } : s === 'hear' ? Object.fromEntries(WAYS.filter((k) => !heard(k)(g)).map((k) => [WHO[k][1], '?' as const])) : {}),
    // (she's been up all night by the glass: she isn't walking about with you as well)
    advance: (g, s) => { if (s === 'ottilie' && g.compActive() === 'ottilie') g.compDismiss(); return null; },
    walk: { cast: ['a25_ottilie', 'a25_truda', 'a25_cornelis', 'a25_rook', 'a25_nerina', 'a25_ammet'], from: { quests: { ...DONE_IX, [FW]: 'ottilie' }, flags: FROM_IX } },
  },
  [WS]: {
    id: WS, name: 'Wend Speaks', story: { chapter: 76, title: 'Wend Speaks', act: ACT_IX }, next: ['storyHildaWanted', 'delia'],
    notes: (g, s) => {
      if (s === 'wend') return 'The Council will only hear me if somebody says I can be believed, and everybody knows a Sallow can\'t be lied to. Wend is by the tents.';
      if (s === 'hearing') return 'Wend will stand up. Truda Haverkamp is ready at the soup table, and so is Filip, with his list.';
      return g.flag('wendSpoke') === 'clean' ? 'Wend told the Council I\'d never lied to her. They\'ll hear me.' : g.flag('wendSpoke') === 'honest' ? 'Wend told the Council I\'d lied to her once, and that I\'d told her to say so. They\'ll hear me.' : 'Wend told the Council I\'d lied to her, and that I\'d asked her to keep it quiet. They\'ll hear me last.';
    },
    objectives: (_g, s) => {
      if (s === 'wend') return [{ text: 'Ask Wend to speak for you', marker: 'a26_wend' }];
      if (s === 'hearing') return [{ text: 'Sit down in front of the Council', marker: 'a26_truda' }];
      return [];
    },
    marks: (_g, s): Marks => (s === 'wend' ? { a26_wend: '?' } : s === 'hearing' ? { a26_truda: '?' } : {}),
    // (she can't stand up for you and stand behind you)
    advance: (g, s) => { if ((s === 'wend' || s === 'hearing') && g.compActive() === 'wend') g.compDismiss(); return null; },
    walk: { cast: ['a26_wend', 'a26_truda', 'a26_filip'], from: { quests: { ...DONE_IX, [FW]: 'done', [WS]: 'wend' }, flags: { ...FROM_IX, wendLied: 1, wayLean: 'open' } } },
  },
};

const first = (g: GameApi) => !!fw(g) && !ws(g);
const second = (g: GameApi) => !!ws(g) && !at(g, 'storyHildaWanted');

export const ACT_NINE: RegionContent = {
  id: 'actNine',
  npcs: [
    npc('a25_ottilie', 'Ottilie Fenn', 'Surveyor\'s apprentice', OTT, ELBOW, GLASS, (g) => first(g) || second(g)),
    npc('a25_truda', 'Truda Haverkamp', 'Rope seller, and the Council this winter', TRUDA, S(0, -1.3), S(0, 6), first),
    npc('a25_cornelis', 'Cornelis Corvo', 'Of the Corvo bank', CORNELIS, S(-3, 1.6), TABLE, first),
    npc('a25_rook', 'Rook', 'Head of the ring', ROOK, S(-5.6, 4.2), DROP, first),
    npc('a25_nerina', 'Nerina Bassa', 'Of the Bassa bank', NERINA, S(3, 1.6), TABLE, first),
    npc('a25_ammet', 'Elder Ammet', 'Keeper of the Crossing Roll', AMMET, S(5, 0), DROP, first),
    npc('a26_truda', 'Truda Haverkamp', 'Rope seller, and the Council this winter', TRUDA, S(0, -1.3), S(0, 6), second),
    npc('a26_wend', 'Wend', 'A Sallow ranger', WEND, S(-5.6, 4.2), S(0, 0), second),
    npc('a26_filip', 'Filip', 'Junior clerk, the Corvo bank', FILIP, S(3, 1.6), S(-5.6, 4.2), second),
    npc('a26_cornelis', 'Cornelis Corvo', 'Of the Corvo bank', CORNELIS, S(-3, 1.6), TABLE, second),
  ],
  dialogue: { a25_ottilie: ottilie, a25_truda: truda, a25_cornelis: cornelis, a25_rook: rook, a25_nerina: nerina, a25_ammet: ammet, a26_truda: hearing, a26_wend: wend, a26_filip: filip, a26_cornelis: cornelis },
  quests: QUESTS,
};
