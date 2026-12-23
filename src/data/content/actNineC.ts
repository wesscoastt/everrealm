import type { DialogueTree, GameApi } from '../../game/api';
import type { Appearance } from '../../entities/humanoid';
import type { QuestDef } from '../quests';
import { COMPANIONS } from '../companions';
import { at, compSays, type Marks } from './kit';
import type { RegionContent } from './types';
import { DROP, dropAt, lipAt } from '../../world/cellarRow';
import { hollowAt, hollowFloor, MOUTHPIECE, SEAM } from '../../world/greenSeam';
import { lqAt, LQ_FLOOR } from '../../world/longQuiet';
import { AMMET, TAVET } from './actSevenB';
import { ROOK, TAMSEL } from './actSevenE';
import { GRIET } from './actSevenG';
import { CELIE } from './actSevenH';
import { NERINA } from './actEight';
import { CORNELIS } from './actEightC';
import { ACT_IX, DONE_IX, FROM_IX, npc, S, TRUDA, type Pt, type Way } from './actNine';

// THE HILL, the main story's ninth act, third part (docs/STORY_PLAN.md, "Act IX. The Hill, as built"):
//
//   LXXIX  The Way Down (storyWayDown). Getting ready, and what's got ready depends on what the city chose (`hillWay`):
//            corvo:  three windlasses made fast round the lip, for the chains off the river gates; old Cornelis goes to look her
//                    in the eye before he has it done
//            sallow: two hundred Sallows come in by the west gate with cuttings, and Ambry stands on the pavement and
//                    watches; you plant three of them round the lip with Rook
//            bassa:  three sluices opened at the south end; Nerina Bassa gives away the Burnt Reach (`reachDeed`)
//            heart:  the Long Quiet. Three thousand and eleven people watch the light go out of the walls
//   LXXX   Under the Hill (storyUnderHill). Ottilie's glass drops three degrees in an hour. Joan's valve is shut, so somebody's
//          drawing heat from further down. You go back along the hollow, past the bank's guards, and the speaking tube whistles.
//          It's Benno Renzi, who keeps the deep engine for the Corvo, on Joan's side of the door. His shift found her. They put
//          a coat on her. `renziWord` = 'coat' (you thank him first) or 'stop' (you tell him to stop). He won't stop. He goes
//          back down to his engine, and that's where the raid (gd-underhill) finds him.
//
// Next: LXXXI, Hilda's Last Cut (storyLastCut, content/actNineD.ts).

const WD = 'storyWayDown', UH = 'storyUnderHill';
const wd = (g: GameApi) => at(g, WD), uh = (g: GameApi) => at(g, UH);
const way = (g: GameApi): Way => (g.flag('hillWay') as Way) ?? 'sallow';
const is = (...w: Way[]) => (g: GameApi) => w.includes(way(g));
const by = <T,>(g: GameApi, o: Record<Way, T>): T => o[way(g)] ?? o.sallow;
const OTT = COMPANIONS.ottilie.look as Appearance;

// ---- Three things to do, round the lip or in the ship
const round = (a: number, r: number): Pt => dropAt(a, lipAt(a) + r);
const LIP: Pt[] = [round(2.02, 3.4), round(3.72, 3), round(4.3, 3)];
/** The ship's heart, in the stern of the keel hall, and the three cradle-bars round it. */
const hall = (s: number, t: number): Pt => ({ ...lqAt(s, t), y: LQ_FLOOR });
export const HEART = hall(-46, 0);
const BARS: Pt[] = [hall(-42, 2.6), hall(-42, -2.6), hall(-40.5, 0)];
const spots = (g: GameApi) => (way(g) === 'heart' ? BARS : LIP);
const did = (k: number) => (g: GameApi) => !!g.flag('a29T' + k);
const allDone = (g: GameApi) => [1, 2, 3].every((k) => did(k)(g));

// ================================================================ LXXIX. The way down

const truda: DialogueTree = {
  start: (g) => (wd(g) === 'truda' ? 't1' : wd(g) === 'back' ? 'b1' : 'z'),
  nodes: {
    t1: { text: 'I\'ve slept on it. I slept very badly on it. It\'s five days now, by the stick.', next: 't2' },
    t2: { text: (g) => by(g, {
      corvo: 'They\'re bringing the chains up off the river gates. Griet\'s people are making the irons, and they\'re not singing. And the old man\'s gone to look at her. He wanted to go by himself, and I said nobody goes by himself.',
      sallow: 'There are two hundred Sallows at the west gate with their arms full of twigs. Half of Ambry\'s gone to look. I\'d like you standing next to that Rook when he comes down the hill. I don\'t know what our lot will do. I don\'t think they know.',
      bassa: 'There are three sluices at the south end that have never been opened. And Miss Bassa wants to see you before you open them. She\'s got a paper with her, and she\'s got no hat on.',
      heart: 'The Elder\'s gone back up to the ship. She told her people at supper, and today she\'s got to do it in front of them. She asked if you\'d be there. She didn\'t ask as if it was a small thing.',
    }), next: 't3' },
    t3: { text: (g) => by(g, { corvo: 'He\'s just along the lane, by her face.', sallow: 'They\'ll be round the far side of the Drop by the time you\'ve walked it.', bassa: 'She\'s round the far side of the Drop. She\'s been there since it got light.', heart: 'It\'s a long way. Take a coach to Stair, and go up over the down. Do you want a coat? I\'ve got nine.' }), effect: (g) => { if (wd(g) === 'truda') g.setStage(WD, 'meet'); } },
    b1: { text: (g) => by(g, {
      corvo: 'That\'s them tight? I sold them that rope. The backing rope, for the chains. I gave them a good price, and I\'ve been trying to give it back since.',
      sallow: 'My neighbour carried one of those twigs down for an old Sallow with a bad hip. He\'s hated Sallows since I\'ve known him. He came home and said, "It was only a twig."',
      bassa: 'They tell me the cobbles are going cold from the north end. A street at a time. You can hear people coming out to feel it with their hands.',
      heart: 'They came down through the town with it at four this morning, on two hay wagons, with a cloth over. Nobody was told to stand up. Everybody did.',
    }), next: 'b2' },
    b2: { text: 'That\'s our end done, then. We wait for the stick to say when. I\'m told it\'s all in the stick.', effect: (g) => { if (wd(g) === 'back') g.setStage(WD, 'done'); } },
    z: { text: (g) => (uh(g) && uh(g) !== 'done' ? 'She\'s run past me twice with that stick, going down. It isn\'t good news, is it?' : 'Go on. I\'m only counting blankets.') },
  },
};

const toWork = (g: GameApi) => { if (wd(g) === 'meet') g.setStage(WD, 'work'); };

const cornelis: DialogueTree = {
  start: (g) => (wd(g) === 'meet' ? 'c1' : 'z'),
  nodes: {
    c1: { speaker: 'narrator', text: 'He has had a kitchen chair put down on the cobbles, about four feet from her eye. It\'s shut. He\'s sitting in front of it with his stick between his knees, as people sit by a bed.', next: 'c2' },
    c2: { text: 'I\'ve signed for a good many things in my time. I never went to look. My father told me that. He said, "If you go and look, you\'ll start wanting to know its name."', next: 'c3' },
    c3: { text: 'It opened, a quarter of an hour ago. I could see myself in it, with my hat on. She had a look at me, and then she shut it again. I\'ve not been so thoroughly dismissed since I was a boy.', next: 'c4' },
    c4: {
      text: 'Does she know, do you think?',
      options: [
        { text: 'No.', next: 'c5' },
        { text: 'She came back here to be near people. I don\'t think she\'s thought past that.', next: 'c6' },
        { text: 'You could still say no.', next: 'c7' },
      ],
    },
    c5: { text: 'No. I thought not. I\'d rather hoped you\'d lie to me.', next: 'c8' },
    c6: { text: 'So did I. I\'ve a house with thirty chimneys.', next: 'c8' },
    c7: { text: 'I could. It isn\'t mine to say no to, any more. They all put their hands up. That\'s the trouble with asking people.', next: 'c8' },
    c8: { text: 'There are three windlasses round the lip. They want making fast. I\'d be obliged if you did it, because I\'ve seen you tie a knot. I shall stop here. Somebody she\'s met ought to.', effect: toWork },
    z: { text: (g) => (wd(g) === 'work' ? 'The one by the cooper\'s sticks. You have to lean on it.' : 'They\'ve brought me a cushion. I asked if she could have one.') },
  },
};

const rook: DialogueTree = {
  start: (g) => (wd(g) === 'meet' ? 'r1' : 'z'),
  nodes: {
    r1: { text: 'They clapped. Up by the gate. Why did they do that?', next: 'r2' },
    r2: {
      text: 'We came in with our heads down, all two hundred, in a line. And there was a great crowd either side, and it was very quiet. And somebody started clapping, and then they all did it. Tamsel nearly went for her knife.',
      options: [
        { text: 'They meant it kindly.', next: 'r3' },
        { text: 'It means thank you.', next: 'r4' },
      ],
    },
    r3: { text: 'Did they? It\'s a lot of noise to make at somebody.', next: 'r5' },
    r4: { text: 'Then why not say it?', next: 'r5' },
    r5: { as: 'a29_tamsel', text: 'A woman gave me a bun. I told her I\'d nothing for her. She said, "It\'s a bun, love." I\'ve eaten it. I hope that wasn\'t a contract.', next: 'r6' },
    r6: { text: 'I told you some of us would sing. When the chimneys went out. I told them that at the ring as well, that I\'d told you. There was a bit of a silence.', next: 'r7' },
    r7: { text: 'Nobody\'s singing. I looked. There\'s a boy up there crying because his father\'s a baker, and my niece gave him her gloves. It\'s all a good deal harder when you can see them.', next: 'r8' },
    r8: { text: 'Take three of these. They\'re off the Moot Oak, so mind them. Push them in at the lip where there\'s any earth. You don\'t have to say anything. My grandmother used to say sorry, in case.', effect: toWork },
    z: { text: (g) => (wd(g) === 'work' ? 'Thumb-deep. If it stands up, it\'s right.' : 'That one\'s taken. Look. There\'s a leaf on it, and it\'s December.') },
  },
};

const nerina: DialogueTree = {
  start: (g) => (wd(g) === 'meet' ? 'n1' : 'z'),
  nodes: {
    n1: { text: 'My aunt\'s written. A real letter this time, both sides. She says I\'ve done beautifully, and she\'s giving me the Reach to manage, and there\'s a house.', next: 'n2' },
    n2: { speaker: 'narrator', text: 'She\'s got a long stiff paper in her hand with three seals on it. She\'s holding it a little away from herself, like somebody carrying a full pan.', next: 'n3' },
    n3: { text: 'That\'s it. That\'s the whole coast. It came with the letter, because I have to sign for it. It\'s mine till Monday, when I send it back.', next: 'n4' },
    n4: {
      text: 'There\'s a man called Osk who speaks for the glassblowers. He came up with the salt cart. He\'s over there, he\'s the one with no eyebrows. If I put his name where mine goes, they\'d own it. I\'d never work again. What would you do?',
      options: [
        { text: 'Put his name on it.', effect: (g) => { g.setFlag('reachDeed', 'given'); toWork(g); }, next: 'n5' },
        { text: 'Keep it, and look after them. You\'d be better than whoever comes next.', effect: (g) => { g.setFlag('reachDeed', 'kept'); toWork(g); }, next: 'n6' },
        { text: 'Go and ask him what he wants.', effect: (g) => { g.setFlag('reachDeed', 'asked'); toWork(g); }, next: 'n7' },
      ],
    },
    n5: { speaker: 'narrator', text: 'She does it leaning on your back, because there\'s nothing else to lean on. It takes four strokes. "Oh," she says. "It\'s such a short name."', next: 'n8' },
    n6: { text: 'I would be, wouldn\'t I? For a bit. And then one day there\'d be a very good reason. I know what I\'m like when there\'s a very good reason. But I\'ll try. I\'ll put you down as the person who has to come and shout at me.', next: 'n8' },
    n7: { speaker: 'narrator', text: 'She goes. You watch them talk. He looks at the paper for some time, and gives it back, and says something short. She comes back rather pink.', next: 'n7b' },
    n7b: { text: 'He says he doesn\'t want to own it. He wants nobody to. He says can I write that? I don\'t know if you can write that. I\'m going to find out.', next: 'n8' },
    n8: { text: 'The sluices are round the lip. Three of them. They go south under the wall, and nobody\'s ever turned them. I brought some oil. I\'ve got it on my gloves.', effect: toWork },
    z: { text: (g) => (wd(g) === 'work' ? 'It goes the wrong way first. Then it goes the right way.' : g.flag('reachDeed') === 'given' ? 'I\'ve written to my aunt. It says, "Dear Aunt, you\'re going to need to sit down."' : 'I went and put my hand on her nose. It\'s like a horse\'s, only it\'s the size of a horse.') },
  },
};

const ammet: DialogueTree = {
  start: (g) => (wd(g) === 'meet' ? 'a1' : 'z'),
  nodes: {
    a1: { speaker: 'narrator', text: 'The whole length of the keel hall is full of people, and none of them is speaking. They\'re sitting on the floor in rows, by hall and by family, as they must have sat to be counted. At the end of it the heart hums and goes on humming.', next: 'a2' },
    a2: { text: 'We used to put the new babies down next to it. The first night. So that they\'d know the sound. There isn\'t anyone here who hasn\'t slept against it.', next: 'a3' },
    a3: { as: 'a29_tavet', text: 'I said I\'d do it. I\'m her shipwright. It ought to be the shipwright. And I got as far as the first bar, and my hands wouldn\'t.', next: 'a4' },
    a4: { text: 'I thought that I should make a speech. I\'ve been the one who makes the speeches for a very long time. I got up this morning, and there wasn\'t one.', next: 'a5' },
    a5: {
      text: 'What would you say to them?',
      options: [
        { text: 'That it isn\'t the end of the crossing. It\'s where it was going.', next: 'a6' },
        { text: 'That it\'s all right to hate it.', next: 'a7' },
        { text: 'Nothing. Ask them to help.', next: 'a8' },
      ],
    },
    a6: { speaker: 'narrator', text: 'She says it, in her own tongue. It takes longer. Somewhere in the middle of the hall a very old man says one word back, and there\'s a sound that goes along the rows, not quite a laugh. "He says," says Ammet, "that he\'d have liked more trees."', next: 'a9' },
    a7: { speaker: 'narrator', text: 'She says it, in her own tongue. A woman near the front puts her face in her hands. Then a child says something very loudly, and all along the row people reach over and touch the child\'s hair.', next: 'a9' },
    a8: { speaker: 'narrator', text: 'She looks at you. Then she turns round, and holds out both her hands to three thousand people. For a moment nobody moves. Then they all get up at once.', next: 'a9' },
    a9: { text: 'There are three bars to the cradle. They lift out. Will you take the first end? You aren\'t one of us. I think it has to be started by somebody who doesn\'t know what it is.', effect: toWork },
    z: { text: (g) => (wd(g) === 'work' ? 'Lift, and turn a quarter. Tavet will tell you if you do it wrong. I think he\'d like to have something to tell you.' : 'You can hear the wind in here now. I never knew that she had a sound of her own.') },
  },
};
const tavet: DialogueTree = { start: (g) => (wd(g) === 'work' ? 'a' : 'b'), nodes: { a: { text: 'A quarter. The other way. There. No, that\'s right. You\'ve done it right.' }, b: { text: 'I\'ve been thinking you could get six families in the green hall, if you put a stair in. She\'d make a good street.' } } };
const osk: DialogueTree = { start: () => 'a', nodes: { a: { text: 'It\'s black sand, the Reach. You put a spade in it and it\'s glass by the time you\'ve finished leaning on it. She\'ll like it. I don\'t know that anybody else ever has.' } } };
const tamsel: DialogueTree = { start: () => 'a', nodes: { a: { text: 'That\'s the third person who\'s asked me if I\'m cold. I said, "Are you?" and she thought about it, and she said, "Do you know, I am."' } } };

const LABEL: Record<Way, string> = { corvo: 'Make the windlass fast', sallow: 'Plant a cutting', bassa: 'Open the sluice', heart: 'Lift out the bar' };
const SAID: Record<Way, string[]> = {
  corvo: ['Four turns and a pin. The chain goes across her shoulder as light as you can lay it. She sighs.', 'This one sticks. You lean on it. Down on the lane Cornelis Corvo moves his chair in a little.', 'The last one goes home. There are nine men standing by it. One of them asks you if you\'d hold his wedding ring.'],
  sallow: ['It goes in thumb-deep, and stands up by itself.', 'There\'s an old man next to you with a trowel. He sells clocks. "Is this right?" he says.', 'You push it in. A bit of the lip crumbles, and there\'s a white root in the crack already, no thicker than a hair, feeling about.'],
  bassa: ['It goes the wrong way first. Then something a long way down says "tock", and you feel the ground draw breath.', 'Rust, and then oil, and then it runs. The frost comes up between the cobbles behind you.', 'The last one spins by itself. On the lane, the Old Mother turns her head in her sleep, to the south.'],
  heart: ['It\'s warm, and it weighs nothing until it\'s out. The hum drops by about one note.', 'Someone\'s taken the other end. She can\'t be more than ten. She doesn\'t look at you. She\'s doing it properly.', 'The last bar comes out, and the light goes from the walls, all the way up the hall to the bow, one rib at a time. Nobody makes a sound. Then the heart settles onto a hundred pairs of hands.'],
};

// ================================================================ LXXX. Under the Hill

const TUBE: Pt = { x: MOUTHPIECE.x, z: MOUTHPIECE.z, y: SEAM.y }, BY_TUBE: Pt = { x: MOUTHPIECE.x - 1.4, z: MOUTHPIECE.z + 1.2, y: SEAM.y };
const POST = hollowAt(0.7), GUARDS = [-1.5, 1.5].map((d) => ({ x: POST.x + d * 0.78, z: POST.z - d * 0.62 })), POST_Y = hollowFloor(POST.x, POST.z), VAN: Pt[] = [{ x: SEAM.x + 6, z: SEAM.z + 3 }, { x: SEAM.x + 3, z: SEAM.z + 7 }, { x: SEAM.x - 3, z: SEAM.z + 7 }];
const dead = (tag: string, n: number) => (g: GameApi) => Number(g.flag('kills:' + tag) ?? 0) >= n;
const ELBOW = dropAt(2.5, lipAt(2.5) + 4.4), GLASS = dropAt(2.5, lipAt(2.5) + 2.4);

const ottilie: DialogueTree = {
  start: (g) => (uh(g) === 'glass' ? 'o1' : uh(g) === 'guards' ? 'o9' : uh(g) === 'tube' ? 'p0' : uh(g) === 'after' ? 'q1' : 'z'),
  nodes: {
    o1: { text: 'Thirty-one. It was thirty-four at nine o\'clock. It doesn\'t do that. It goes down one in a day, and it\'s gone down three in an hour.', next: 'o2' },
    o2: {
      text: 'I went and read the crypt dial, and it says nothing. It says "nothing" very clearly. Joan\'s valve\'s shut.',
      options: [
        { text: 'So the heat isn\'t coming up.', next: 'o3' },
        { text: 'Could the glass be wrong?', next: 'o3b' },
      ],
    },
    o3b: { text: 'I hoped so. I got another one, and put it in next to it. Thirty-one.', next: 'o3' },
    o3: { text: 'No. But it\'s still going. So there\'s somebody down there, lower than the valve, and they\'re taking it out by some other way. There\'s only ever been one lot who\'d have dug one.', next: 'o4' },
    o4: { text: (g) => (way(g) === 'heart' ? 'The heart\'s holding some of it. It isn\'t holding three degrees an hour. It\'s two days, not five.' : 'It\'s not five days any more. It\'s two.'), next: 'o5' },
    o5: { text: 'I\'m going back down the hollow. I\'d like it if you came. I don\'t like going past the door.', effect: (g) => { if (uh(g) === 'glass') g.setStage(UH, 'guards'); } },
    o9: { text: 'I\'ll come behind you, when it\'s quiet. I can\'t hit anybody. I tried once, and I apologised first, so they moved.' },
    p0: { speaker: 'narrator', text: 'Ottilie is standing quite still in front of the speaking tube, with her hand half out to it. The stopper\'s shaking in its socket. Somebody\'s blowing down the other end.', next: 'p1' },
    p1: { text: 'It\'s whistling. It\'s been whistling since I came in. There\'s nobody there. There can\'t be anybody there.', next: 'p2' },
    p2: { speaker: 'narrator', text: (g) => compSays(g, {
      wenna: 'Wenna has got an arrow on the string, and is pointing it at a brass pipe the width of a teacup. “Tell me what to shoot,” she says.',
      tam: '“I don’t believe in ghosts,” says Tam, from quite a long way behind you. “I’m just mentioning it.”',
      wend: '“That’s somebody breathing,” says Wend. “That’s a person. That’s all it is, Ottilie. It’s a person.”',
    }), options: [{ text: 'Pull the stopper out.', next: 'p3' }] },
    p3: { as: 'a30_tube', text: 'Hullo up there. Is that the bank?', next: 'p4' },
    p4: { speaker: 'narrator', text: 'It\'s a man\'s voice, and there\'s an engine going behind it. Ottilie shuts her eyes, and opens them again.', next: 'p5' },
    p5: { as: 'a30_tube', text: 'Renzi. Benno Renzi. I keep the deep engine. We came in by the counting house stair. I\'ve got eleven on the shift, and I\'ve been told to stop by the city and told to go on by the bank. I\'ve had both of them in writing, on the same day.', next: 'p6' },
    p6: { text: 'You\'re by the valve. You\'re on her side of the door.', next: 'p7' },
    p7: { speaker: 'narrator', text: 'The engine goes on thumping. When he speaks again he\'s got closer to the tube, and he\'s got quieter.', next: 'p8' },
    p8: { as: 'a30_tube', text: 'There\'s a lady here, miss. Did you know her? We didn\'t know who to tell. She was sat with her back against the wheel. We\'ve put her straight, and one of the lads put his coat on her. It was his good one.', next: 'p8b' },
    p8b: { as: 'a30_tube', text: 'And there was a bar across this door. We\'ve had it down. It didn\'t seem right, her being shut in.', next: 'p9' },
    p9: {
      speaker: 'narrator', text: 'Ottilie doesn\'t say anything. She\'s got hold of the edge of your sleeve.',
      options: [
        { text: 'Her name\'s Joan Harrowgate. Thank him for the coat.', effect: (g) => g.setFlag('renziWord', 'coat'), next: 'p10' },
        { text: 'She died shutting that valve. And you\'re going round it. Stop your engine.', effect: (g) => g.setFlag('renziWord', 'stop'), next: 'p12' },
      ],
    },
    p10: { as: 'a30_tube', text: 'Harrowgate. I\'ll chalk it up over her. How are you spelling it?', next: 'p11' },
    p11: { speaker: 'narrator', text: 'Ottilie spells it for him, down the tube, one letter at a time, and he says each one back.', next: 'p13' },
    p12: { as: 'a30_tube', text: 'I know what she did. I can see what she did. There\'s red paint all over her hands. I\'ve had my lads walk past her with their caps off, and then they\'ve gone and picked up a shovel. I\'m not proud of it.', next: 'p13' },
    p13: {
      text: 'Mr Renzi, there are two days left in the rock, and there were five this morning. It\'s you. You\'re using it up. When it\'s gone she\'ll wake.',
      next: 'p14',
    },
    p14: { as: 'a30_tube', text: 'I\'ve four hundred houses on this line, miss. They\'ve got warm floors tonight. There\'s no other street in Ambry that has. If I stop, it\'s me that\'s put them out.', next: 'p14b' },
    p14b: { as: 'a30_tube', text: 'I\'m sixty-three. I\'ve had forty-one years on engines, and I\'ve never once shut one down without a chit.', next: 'p15' },
    p15: { as: 'a30_tube', text: 'I\'m sorry. I am. I\'ll leave the lady\'s lamp lit. But I\'m going back down to it. If you want it out, you\'ll have to come and put it out.', next: 'p16' },
    p16: { speaker: 'narrator', text: 'The stopper goes in, at his end, quite gently. The thumping goes on in the floor.', effect: (g) => { if (uh(g) === 'tube') { g.setStage(UH, 'line'); g.storyTheme('lament', 50); } } },
    q1: { text: 'That\'s his line shut on our side. It\'ll slow him. He\'ll have to find another way round, and he will, he sounded as if he was good at it.', next: 'q2' },
    q2: { text: 'He\'ll leave her lamp on. He said that. I didn\'t know there was a lamp.', next: 'q3' },
    q3: {
      text: 'I\'ve been thinking of her in the dark. All this time. I never said.',
      options: [
        { text: 'You can say it to me.', next: 'q4' },
        { text: 'She had the wheel. She\'d have liked to be holding something.', next: 'q5' },
      ],
    },
    q4: { text: 'I know. I just did.', next: 'q6' },
    q5: { text: 'She\'d have been counting. Even after. I bet she was.', next: 'q6' },
    q6: { text: 'Somebody\'s got to tell Hilda. She\'s the one who owns the pipe. She\'ll want to do something about it, and I don\'t think it\'ll be a letter.', effect: (g) => { if (uh(g) === 'after') { g.compRapport('ottilie', 5); g.setStage(UH, 'done'); } } },
    z: { text: 'Thirty, and it\'s staying at thirty. I\'m watching it. It knows I\'m watching it.' },
  },
};

const LINE_AT: Pt = { x: SEAM.x + 3.5, z: SEAM.z - 1.5, y: SEAM.y };

// ================================================================ The quests

const MEET: Record<Way, [string, string]> = {
  corvo: ['Find Cornelis Corvo, by the Old Mother\'s eye', 'a29_cornelis'], sallow: ['Meet Rook on the far side of the Drop', 'a29_rook'],
  bassa: ['Find Nerina Bassa, on the far side of the Drop', 'a29_nerina'], heart: ['Go up to the Long Quiet, and find Ammet in the keel hall', 'a29_ammet'],
};
const upTo = { ...DONE_IX, storyFourWays: 'done', storyWendSpeaks: 'done', storyHildaWanted: 'done', storyCityVotes: 'done' };
/** (the walker takes these chapters four times over, once for each way the vote can go) */
export const EACH_WAY = (['corvo', 'sallow', 'bassa', 'heart'] as Way[]).map((hillWay) => ({ hillWay }));
const flagsC = { ...FROM_IX, wayLean: 'open', wendSpoke: 'clean', hildaJoan: 'check', voteBy: 2 };

const QUESTS: Record<string, QuestDef> = {
  [WD]: {
    id: WD, name: 'The Way Down', story: { chapter: 79, title: 'The Way Down', act: ACT_IX }, next: [UH, 'glass'],
    notes: (g, s) => {
      if (s === 'truda') return 'The city\'s made up its mind. Truda Haverkamp is at the soup table, starting on how.';
      if (s === 'meet') return by(g, {
        corvo: 'They\'re going to kill the Old Mother while she sleeps. Cornelis Corvo has gone to look at her first.',
        sallow: 'Two hundred Sallows have come in by the west gate with cuttings from the wood, to bring the green back up under her.',
        bassa: 'There are three sluices at the south end of the seam. Opened, they\'ll draw the warm ground away to the Burnt Reach, and the Old Mother after it. Nerina Bassa wants to see me first.',
        heart: 'The Far Folk are giving up the heart of their ship, to keep the Old Mother warm. Ammet asked me to be there when they take it out.',
      });
      if (s === 'work') return by(g, { corvo: 'Three windlasses round the lip, for the chains.', sallow: 'Three cuttings off the Moot Oak, to go in round the lip.', bassa: 'Three sluices round the lip, that have never been turned.', heart: 'Three bars hold the heart in its cradle.' });
      if (s === 'back') return 'It\'s done. I should tell Truda Haverkamp.';
      return `Ambry's ready. ${by(g, { corvo: 'The chains are across her, and nine men are standing by them.', sallow: 'The cuttings have taken. There\'s a leaf on one of them, in December.', bassa: `The green has started to draw south. ${g.flag('reachDeed') === 'given' ? 'Nerina Bassa has signed the Burnt Reach over to the people who live on it.' : g.flag('reachDeed') === 'asked' ? 'Nerina Bassa is trying to find out if you can write a paper that says nobody owns a place.' : 'Nerina Bassa has kept the Burnt Reach, and told me to come and shout at her.'}`, heart: 'The ship\'s heart came down to Ambry on two hay wagons, and the whole town stood up.' })}`;
    },
    objectives: (g, s) => {
      if (s === 'truda') return [{ text: 'Talk to Truda Haverkamp, at the soup table', marker: 'a29_truda' }];
      if (s === 'meet') return [{ text: MEET[way(g)][0], marker: MEET[way(g)][1] }];
      if (s === 'work') return [1, 2, 3].map((k) => ({ text: LABEL[way(g)], done: did(k)(g), marker: `a29${way(g) === 'heart' ? 'Bar' : 'Lip'}${k}` }));
      if (s === 'back') return [{ text: 'Tell Truda it\'s done', marker: 'a29_truda' }];
      return [];
    },
    marks: (g, s): Marks => (s === 'truda' || s === 'back' ? { a29_truda: '?' } : s === 'meet' ? { [MEET[way(g)][1]]: '?' } : {}),
    walk: { cast: ['a29_truda', 'a29_cornelis', 'a29_rook', 'a29_nerina', 'a29_ammet'], from: { quests: { ...upTo, [WD]: 'truda' }, flags: flagsC, each: EACH_WAY } },
  },
  [UH]: {
    id: UH, name: 'Under the Hill', story: { chapter: 80, title: 'Under the Hill', act: ACT_IX }, next: ['storyLastCut', 'hilda'],
    notes: (g, s) => {
      if (s === 'glass') return 'Ottilie Fenn is by the Old Mother\'s elbow with her glass, and something\'s wrong with the number.';
      if (s === 'guards') return 'The rock has lost three degrees in an hour. Somebody is drawing the heat off lower down than Joan\'s valve. The hollow runs down from the bottom of the Drop to the green seam, and the Corvo have put a guard on it.';
      if (s === 'tube') return 'The bank\'s men are off the seam. The speaking tube is whistling.';
      if (s === 'line') return 'Benno Renzi keeps the Corvo\'s deep engine, on the far side of Joan\'s door. He won\'t stop it. The pipe he\'s drawing through crosses the seam on this side.';
      if (s === 'after') return 'Renzi\'s line is shut on this side.';
      return `The Corvo have an engine under the Hill, below Joan's valve. It's keeping four hundred houses warm, and the man who runs it won't stop. ${g.flag('renziWord') === 'coat' ? 'His shift found Joan. They put a coat on her, and he\'s chalked her name over her.' : 'His shift found Joan, and put a coat on her, and went back to work.'} He's gone back down to it, through the halls under the Hill.`;
    },
    objectives: (g, s) => {
      if (s === 'glass') return [{ text: 'Talk to Ottilie, by the Old Mother\'s elbow', marker: 'a30_ottilie' }];
      if (s === 'guards') return [{ text: 'Go down the stair into the Drop, and along the hollow, past the night guards', done: dead('a30Hollow', 2)(g), marker: 'a30Line' }, { text: 'Clear the bank\'s men off the green seam', done: dead('a30Seam', 3)(g), marker: 'a30Line' }];
      if (s === 'tube') return [{ text: 'Talk to Ottilie, at the speaking tube', marker: 'a30_ottilie2' }];
      if (s === 'line') return [{ text: 'Shut Renzi\'s line, where it crosses the seam', marker: 'a30Line' }];
      if (s === 'after') return [{ text: 'Talk to Ottilie', marker: 'a30_ottilie2' }];
      return [];
    },
    marks: (_g, s): Marks => (s === 'glass' ? { a30_ottilie: '?' } : s === 'tube' || s === 'after' ? { a30_ottilie2: '?' } : {}),
    advance: (g, s) => {
      if (s === 'glass' && g.compActive() === 'ottilie') g.compDismiss();
      return s === 'guards' && dead('a30Hollow', 2)(g) && dead('a30Seam', 3)(g) ? 'tube' : null;
    },
    walk: { cast: ['a30_ottilie', 'a30_ottilie2', 'a30_tube'], from: { quests: { ...upTo, [WD]: 'done', [UH]: 'glass' }, flags: { ...flagsC, hillWay: 'sallow' } } },
  },
};

const up = (g: GameApi) => !!wd(g) && !at(g, 'storyLastCut');
const there = (...w: Way[]) => (g: GameApi) => up(g) && is(...w)(g);
const FAR = round(4.9, 4.6), FAR2 = round(5.15, 4.8);
const EYE = S(-4.9, 5.6);
const down = (g: GameApi) => uh(g) === 'tube' || uh(g) === 'line' || uh(g) === 'after';

export const ACT_NINE_C: RegionContent = {
  id: 'actNineC',
  npcs: [
    npc('a29_truda', 'Truda Haverkamp', 'Rope seller, and the Council this winter', TRUDA, S(0, -1.3), S(0, 6), up),
    npc('a29_cornelis', 'Cornelis Corvo', 'Of the Corvo bank', CORNELIS, EYE, DROP, there('corvo')),
    npc('a29_griet', 'Griet Maes', 'Speaks for the forgemasters', GRIET, round(2.02, 6), DROP, there('corvo')),
    npc('a29_rook', 'Rook', 'Head of the ring', ROOK, FAR, DROP, there('sallow')),
    npc('a29_tamsel', 'Tamsel', 'Of the ring', TAMSEL, FAR2, DROP, there('sallow')),
    npc('a29_nerina', 'Nerina Bassa', 'Of the Bassa bank', NERINA, FAR, DROP, there('bassa')),
    npc('a29_osk', 'Osk', 'Speaks for the glassblowers', { skin: '#b07a58', hair: '#2a2420', hairStyle: 1, eyes: '#5a4a34', tunic: '#5a3a2e', trim: '#2a2622', shirt: '#c8b8a0', trousers: '#33302c', boots: '#1e1a18', gloves: '#3a2c22', apron: true, build: 1.1, age: 0.55 } as Appearance, FAR2, DROP, there('bassa')),
    npc('a29_celie', 'Celie Roy', 'Head cutter, the Long Row', CELIE, S(5.4, 1.8), DROP, up),
    npc('a29_ammet', 'Elder Ammet', 'Keeper of the Crossing Roll', AMMET, hall(-37, 1.6), HEART, there('heart')),
    npc('a29_tavet', 'Tavet', 'Shipwright', TAVET, hall(-38.4, -2.2), HEART, there('heart')),
    npc('a30_ottilie', 'Ottilie Fenn', 'Surveyor\'s apprentice', OTT, ELBOW, GLASS, (g) => up(g) && !down(g)),
    npc('a30_ottilie2', 'Ottilie Fenn', 'Surveyor\'s apprentice', OTT, BY_TUBE, TUBE, down),
  ],
  dialogue: {
    a29_truda: truda, a29_cornelis: cornelis, a29_rook: rook, a29_nerina: nerina, a29_ammet: ammet, a29_tavet: tavet, a29_osk: osk, a29_tamsel: tamsel,
    a29_griet: { start: () => 'a', nodes: { a: { text: 'I\'ve made nine irons. They\'re good ones. I\'d sooner you didn\'t say so.' } } },
    a29_celie: { start: () => 'a', nodes: { a: { text: 'They gave us a floor to sleep on, over the cooper\'s. It\'s the first time I\'ve looked down on Ambry.' } } },
    a30_ottilie: ottilie, a30_ottilie2: ottilie,
  },
  quests: QUESTS,
  spawns: [
    { land: 'serra', tag: 'a30Hollow', type: 'dg_cvguard', at: GUARDS.map((p) => [p.x, p.z] as [number, number]), y: POST_Y, when: (g) => uh(g) === 'guards' },
    { land: 'serra', tag: 'a30Seam', type: 'dg_cvlantern', at: VAN.map((p) => [p.x, p.z] as [number, number]), y: SEAM.y, when: (g) => uh(g) === 'guards' },
  ],
  things: [
    ...[LIP, BARS].flatMap((L, j) => L.map((p, i) => ({
      land: 'serra' as const, id: `a29${j ? 'Bar' : 'Lip'}${i + 1}`, x: p.x, z: p.z, ...(p.y === undefined ? {} : { y: p.y }), radius: 2.4, label: j ? LABEL.heart : 'Set to work on it',
      when: (g: GameApi) => wd(g) === 'work' && (way(g) === 'heart') === !!j && !did(i + 1)(g),
      use: (g: GameApi) => {
        const n = [1, 2, 3].filter((k) => did(k)(g)).length;
        g.setFlag('a29T' + (i + 1), 1); g.toast(SAID[way(g)][n]);
        if (way(g) === 'bassa') g.quake(0.3);
        if (allDone(g)) { if (way(g) === 'heart') g.storyTheme('lament', 70); g.setStage(WD, 'back'); }
      },
    }))),
    { land: 'serra', id: 'a30Line', x: LINE_AT.x, z: LINE_AT.z, y: SEAM.y, label: 'Shut Renzi\'s line', radius: 2.4, when: (g) => uh(g) === 'line', use: (g) => { g.quake(0.35); g.toast('It fights you, and then it goes over. A long way down, the thumping misses a beat, and picks itself up, and goes on slower.'); g.setStage(UH, 'after'); } },
  ],
  pieces: [
    // The heart: in its cradle in the stern of the keel hall till it's lifted out, and then on Cellar Row
    { id: 'a29HeartA', kind: 'shipheart', x: HEART.x, z: HEART.z, y: LQ_FLOOR, when: (g) => !(g.flag('hillWay') === 'heart' && allDone(g)) },
    { id: 'a29HeartB', kind: 'shipheart', x: round(4.62, 5.4).x, z: round(4.62, 5.4).z, when: (g) => g.flag('hillWay') === 'heart' && allDone(g) && !g.flag('hillEnd') },
    ...LIP.map((p, i) => ({ id: 'a29W' + i, kind: 'lipwinch' as const, x: p.x, z: p.z, ry: Math.atan2(DROP.x - p.x, DROP.z - p.z), when: (g: GameApi) => !!wd(g) && g.flag('hillWay') === 'corvo' && !g.flag('hillEnd') })),
    ...LIP.map((p, i) => ({ id: 'a29C' + i, kind: 'cutting' as const, x: p.x, z: p.z, ry: i * 2, when: (g: GameApi) => did(i + 1)(g) && g.flag('hillWay') === 'sallow' })),
    ...LIP.map((p, i) => ({ id: 'a29S' + i, kind: 'collar' as const, x: p.x, z: p.z, ry: i, when: (g: GameApi) => !!wd(g) && g.flag('hillWay') === 'bassa' })),
    { id: 'a30LineP', kind: 'collar', x: LINE_AT.x - 0.5, z: LINE_AT.z, y: SEAM.y, ry: 1.2, when: (g) => !!uh(g) },
  ],
};
