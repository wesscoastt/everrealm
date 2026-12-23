import type { Appearance } from '../../entities/humanoid';
import type { DialogueTree, GameApi } from '../../game/api';
import type { NpcDef } from '../npcs';
import type { QuestDef } from '../quests';
import { BONE_DOOR } from '../../world/boneGallery';
import { ABBEY_DOOR } from '../../world/drownedAbbey';
import { ROOT_DOOR } from '../../world/kingsRoot';
import { BELL2, DECK, pitchAt } from '../../world/pitchLanding';
import { addOption, at, hook, type Marks } from './kit';
import type { RegionContent } from './types';

// SERRA'S FOUR DEEP PLACES, and who asks you to go down them (the dungeons: data/serraDungeons.ts). Each is a story that
// starts before the door and ends after it, with something to decide about what you found:
//
//   dpBell, "The Second Bell" (gd-abbey). Father Tjerk rings one stroke at dawn, and for nineteen mornings he's been getting two.
//     `dpBellEnd` = 'hang' | 'leave' | 'sell'
//   dpLamps, "All Those in Favour" (gd-pitch). Griet Stroop's grandfather was Reeve of the Landing that sank. Her mother was on the
//     last cart out, in the dark, and nobody ever told him. `dpLampsEnd` = 'truth' | 'sorry' | 'lie'
//   dpBones, "Something Crying" (gd-bones). Hanne Vos has handed her saw in. `dpBonesEnd` = 'answer' | 'cullet' | 'wall'
//   dpKing, "We Don't Have a King" (gd-root). Bryony lays the Long Table, and there's a thing you get told with the job.
//     `dpKingEnd` = 'table' | 'place' | 'keep'

const BE = 'dpBell', LA = 'dpLamps', BO = 'dpBones', KI = 'dpKing';
const f = (g: GameApi, k: string) => g.flag(k);
const over = (g: GameApi, q: string) => at(g, q) === 'done';
const been = (g: GameApi, dungeon: string) => Number(f(g, 'gdClears:' + dungeon) ?? 0) > 0;
/** Down there and back: the quest's at 'down', and the dungeon's been cleared. */
const back = (g: GameApi, q: string, dungeon: string) => at(g, q) === 'down' && been(g, dungeon);

const look = (o: Partial<Appearance>): Appearance => ({ skin: '#d0a080', hair: '#5a4432', eyes: '#4a5a6a', trousers: '#4a4640', boots: '#2e2620', trim: '#c8b89a', ...o }) as Appearance;
const LOOK = {
  griet: look({ frame: 'f', skin: '#b8805e', hair: '#c8c4bc', hairStyle: 6, tunic: '#5a3a4a', trim: '#c89a3a', cape: '#3a2e34', hat: 'kerchief', hatColor: '#c89a3a', lashes: true, build: 0.92, height: 0.93, age: 0.9 }),
  hanne: look({ frame: 'f', skin: '#c89478', hair: '#7a4a2a', hairStyle: 5, tunic: '#5a4a3a', trim: '#e0d4b8', apron: true, gloves: '#d8ccb0', freckles: true, lashes: true, build: 1.15, age: 0.35 }),
  bryony: look({ frame: 'f', skin: '#a87050', hair: '#2e2620', hairStyle: 4, tunic: '#6a7a4a', trim: '#e0d8a8', trousers: '#4a5434', apron: true, lashes: true, build: 1.0, age: 0.55 }),
};
type P3 = { x: number; y: number; z: number };
const who = (id: string, name: string, title: string, lk: Appearance, p: P3, to: [number, number], barks: string[]): NpcDef =>
  ({ land: 'serra', id, name, title, look: lk, schedule: [{ from: 0, to: 24, at: [p.x, p.z], face: to, anim: 'idle', y: p.y }], barks }) as NpcDef;
const BELL = pitchAt(BELL2.a, 0);
const GRIET: P3 = { ...pitchAt(60, 2), y: DECK }, HANNE: P3 = { x: BONE_DOOR.x + 4.6, y: BONE_DOOR.y, z: BONE_DOOR.z + 3.4 }, BRYONY: P3 = { x: ROOT_DOOR.x + 0.8, y: ROOT_DOOR.y, z: ROOT_DOOR.z + 4.6 };
const spot = (p: { x: number; z: number }) => `at:${p.x},${p.z}`;

// ================================================================ The Second Bell

const tjerkNodes: DialogueTree['nodes'] = {
  dp1: { text: 'You can hear it from there? Oh, thank God. I thought it was me.', next: 'dp2' },
  dp2: { text: 'I ring one stroke, at dawn. I\'ve done it for sixteen years. And for the last nineteen mornings I\'ve had two. Mine, and then another one, a bit lower, from under the floor.', options: [
    { text: 'What\'s under the floor?', next: 'dp3' },
    { text: 'It\'ll be an echo.', next: 'dp4' },
  ] },
  dp4: { text: 'I thought of that. I rang it at noon, to catch her out. Nothing. She waited till dawn.', next: 'dp3' },
  dp3: { text: 'There was an abbey, on the low end of the island. The sea had it in one night, four hundred years back, with the brothers at their prayers. The bell went with it. Agnes. Eleven tons. It\'s her voice. It\'s written down what note she was.', next: 'dp5' },
  dp5: { text: 'There\'s a stair. There\'s a crew gone down it. A Mrs Vroom, very pleasant, asked me for the loan of a rope. I didn\'t ask what for, and I\'ve been a priest long enough to know what that means.', options: [
    { text: 'I\'ll go and see who\'s ringing.', next: 'dp6' },
    { text: 'I\'d leave it alone.' },
  ] },
  dp6: { text: 'If it\'s the brothers, tell them somebody\'s been keeping the time for them. And if it\'s Mrs Vroom, I\'d like my rope.', effect: (g) => g.setStage(BE, 'down') },
  dq1: { text: 'One. This morning. One stroke. I stood there with the rope in my hand, like a man who\'s gone for a stair that isn\'t there.', next: 'dq2' },
  dq2: { text: 'Was it the brothers?', options: [
    { text: 'It was a crab, Father. She was wearing the bell.', next: 'dq3' },
  ] },
  dq3: { speaker: 'narrator', text: 'He looks at you for a good while. Then his shoulders start to go. He has to sit down on the altar step. Every time he gets his breath he says "a crab", and it sets him off again.', next: 'dq4' },
  dq4: { text: 'Every morning, though. She answered every morning. What did she think I was?', options: [
    { text: 'Another crab.', next: 'dq5' },
    { text: 'Company.', next: 'dq5' },
  ] },
  dq5: { text: 'Yes. Well. That\'s about what I thought she was.', next: 'dq6' },
  dq6: { text: 'So there\'s Agnes, lying on her side down there, with nobody in her. And Mrs Vroom\'s hoist is still on the shore, and it\'s paid for till the end of the month. What do we do with eleven tons of bell?', options: [
    { text: 'Bring her up and hang her. She\'s your bell.', next: 'dqh', moral: { id: 'dpBell:hang', a: 1, tr: { courage: 1 }, npc: { lz_tjerk: 15, lz_sybren: -5 } } },
    { text: 'Sell the bronze. There are people here who need roofs.', next: 'dqs', moral: { id: 'dpBell:sell', a: 2, tr: { compassion: 2 }, npc: { lz_tjerk: 5, lz_lieve: 15, lz_gillis: 10 } } },
    { text: 'Leave her where the brothers are.', next: 'dql', moral: { id: 'dpBell:leave', a: 1, tr: { honesty: 1 }, npc: { lz_tjerk: 10 } } },
  ] },
  dqh: { speaker: 'narrator', text: 'It takes three days, and everybody on the island who can hold a rope, both doctors on the same one. They hang her from a frame in the court, because there isn\'t a tower in the world he could afford to put her in. At dawn he rings her once. They hear it in Ambry Mouth.', effect: (g) => { g.setFlag('dpBellEnd', 'hang'); g.addMarks(80); g.setStage(BE, 'done'); } },
  dqs: { speaker: 'narrator', text: 'The founder pays by weight, and he pays in the court, where people can see it. Father Tjerk writes a list of roofs, with the cells first and the chapel last. He asks for one thing back: a piece out of the lip, about as big as your hand. It has an A on it.', effect: (g) => { g.setFlag('dpBellEnd', 'sell'); g.addMarks(80); g.setStage(BE, 'done'); } },
  dql: { speaker: 'narrator', text: 'He goes down the stair with you at low water, as far as it\'s dry, and says the whole of the service for forty-one men by name. It takes him until the tide\'s round his ankles. The next dawn he rings the bell twice. The second one\'s for them.', effect: (g) => { g.setFlag('dpBellEnd', 'leave'); g.addMarks(80); g.setStage(BE, 'done'); } },
  dqz: { text: (g) => (f(g, 'dpBellEnd') === 'hang' ? 'I\'ve got her in the court, and every gull on the island\'s left. I ring her with cotton in my ears, and I cry like a baby. Sybren says it\'s put a crack in his teapot.' : f(g, 'dpBellEnd') === 'sell' ? 'Nine roofs, so far. It rained on Tuesday, and I walked round and listened to it not coming in. I keep my bit of her on the altar. I knock on it with a spoon.' : 'Twice, every morning. Sybren asked who the other one\'s for, and I told him, and he took his hat off. Then he cheated me out of four marks.') },
};

// ================================================================ All Those in Favour

const griet: DialogueTree = {
  start: (g) => { const s = at(g, LA); return !s ? 'hi' : s === 'done' ? 'z1' : back(g, LA, 'gd-pitch') ? 'b1' : 'w1'; },
  nodes: {
    hi: { text: 'I\'ve paid for nine goes in that bell, and they won\'t let me get in it. They say I\'m seventy-one. I know I\'m seventy-one. I was there for all of it.', options: [
      { text: 'Why do you want to go down?', next: 'g1' },
      { text: 'They\'ve got a point.' },
    ] },
    g1: { text: 'There was a Landing before this one. A proper street. The crust gave under it, the winter my mother was six, and it went down a hand\'s breadth a day. You could sit on your step and watch the road come up.', next: 'g2' },
    g2: { text: 'Her father was the Reeve. Hendrik Stroop. He had everybody into the Meeting Hall, and he told them it was slowing down. And they voted. I\'ve got his name. I\'m Griet Stroop. People here are very nice about it.', next: 'g3' },
    g3: { text: 'The divers say there\'s lamps on down there. They say somebody\'s ringing a handbell.', options: [
      { text: 'How did your mother get out?', next: 'g4' },
    ] },
    g4: { text: 'My gran put her on the last cart, in the middle of the night, with a label on her coat. She never told him. She was going to tell him in the morning, when he\'d calmed down. So he\'ll have thought she was in the hall with the rest of them. He\'ll have thought so the whole time.', next: 'g5' },
    g5: { text: 'She kept a coat by the door till she died, my mother. In case they sent word. Somebody ought to tell him she got off.', options: [
      { text: 'I\'ll tell him.', next: 'g6' },
      { text: 'Let me think about it.' },
    ] },
    g6: { text: 'Neeltje. Her name was Neeltje. She had four children and a shop. She sold hats.', effect: (g) => g.setStage(LA, 'down') },
    w1: { text: 'Mind the edge when you get in. It tips. And it\'s Neeltje. Six years old. Tell him she had a shop.' },
    b1: { text: 'You\'ve got it up to your knees. Don\'t scrape it off, it only goes on your hands. Was he there?', next: 'b2' },
    b2: { speaker: 'narrator', text: 'You tell her what there was. The washing out on Front Street, and a lamp in every window, and the whole town sitting in the Meeting Hall with their hands up. You tell her he let them go home. She nods at each thing, as if she was checking it off.', next: 'b3' },
    b3: { text: 'And did you tell him? About my mother?', options: [
      { text: 'No. There wasn\'t a moment when he\'d have heard me.', next: 't1', moral: { id: 'dpLamps:truth', a: 1, tr: { honesty: 3 }, npc: { dp_griet: 10 } } },
      { text: 'He said he was sorry. He wanted it written down.', next: 's1', moral: { id: 'dpLamps:sorry', a: 2, tr: { honesty: 1, compassion: 2 }, npc: { dp_griet: 20 } } },
      { text: 'I told him. He was glad.', next: 'l1', moral: { id: 'dpLamps:lie', a: 0, tr: { compassion: 2, deception: 2 }, npc: { dp_griet: 5 } } },
    ] },
    t1: { text: 'No. I don\'t suppose there was.', next: 't2' },
    t2: { speaker: 'narrator', text: 'She walks to the edge of the stage, and gets down on her knees, which takes some doing. She puts her hands round her mouth. "NEELTJE GOT OFF," she shouts at the tar. "SHE SOLD HATS." The whole Plank stops work and looks. After a moment, a very long way down, somebody rings a handbell, once.', effect: (g) => { g.setFlag('dpLampsEnd', 'truth'); g.addMarks(80); g.setStage(LA, 'done'); } },
    s1: { text: 'Did he. Who to?', next: 's2' },
    s2: { text: 'Never mind. I\'ll do it. I\'ve got a pencil.', next: 's3' },
    s3: { speaker: 'narrator', text: 'She writes it on the back of the bell\'s price list, because that\'s what there is. Hendrik Stroop, Reeve of the first Landing, is sorry. She puts the date. Then she thinks about it, and adds: So he should be. Then: Neeltje got off. She nails it to the frame, where everyone who goes down will see it.', effect: (g) => { g.setFlag('dpLampsEnd', 'sorry'); g.addMarks(80); g.setStage(LA, 'done'); } },
    l1: { text: 'Was he? What did he do?', options: [
      { text: 'He took his hat off.', next: 'l2' },
    ] },
    l2: { speaker: 'narrator', text: 'She laughs. It\'s quite a kind laugh. "He never took that hat off in his life," she says. "He was bald as an egg, and he thought nobody knew. My mother told that story every Christmas." She pats your arm. "It was nice of you, though. It was just what I\'d have said."', effect: (g) => { g.setFlag('dpLampsEnd', 'lie'); g.addMarks(80); g.setStage(LA, 'done'); } },
    z1: { text: (g) => (f(g, 'dpLampsEnd') === 'truth' ? 'I shout down once a week. I give him the news. The price of tar, who\'s had a baby. He rings if it\'s a girl. I might be making that up.' : f(g, 'dpLampsEnd') === 'sorry' ? 'People have been writing on it. Under mine. There\'s forty-odd names now, and all of them say who got off. I had to nail up another sheet.' : 'I\'ve taken her coat in from the door. I thought I\'d mind. It wants a new collar, and then I\'ll wear it.') },
  },
};

// ================================================================ Something Crying

const hanne: DialogueTree = {
  start: (g) => { const s = at(g, BO); return !s ? 'hi' : s === 'done' ? 'z1' : back(g, BO, 'gd-bones') ? 'b1' : 'w1'; },
  nodes: {
    hi: { text: 'If you\'re after work, there\'s a place going. It\'s mine. I\'ve handed my saw in.', options: [
      { text: 'What do they cut in there?', next: 'h1' },
      { text: 'I\'m not after work.', next: 'h1' },
      { text: 'Good luck to you.' },
    ] },
    h1: { text: 'Bone. I\'ve cut it since I was fourteen. Combs, mostly, off whales. Then Mr Thole comes round, and he says there\'s a dragon under the Reach, and she\'s so old nobody owns her. Nineteen marks a week. I\'d have cut up my uncle.', next: 'h2' },
    h2: { text: 'She\'s lying in there with her chin on the floor. You go in at her hand, and you work along. It was all right. It was like quarrying. And then we got as far as the skull.', options: [
      { text: 'What\'s past the skull?', next: 'h3' },
    ] },
    h3: { text: 'I don\'t know. It\'s alive. It cries. It goes up at the end, and then it stops, and then it does it again. The lads have started singing while they work, so as not to have to listen.', next: 'h4' },
    h4: { text: 'I\'ve got a little boy. He\'s three. I know what that noise is. He does it if he wakes up and it\'s dark. That\'s "where are you".', options: [
      { text: 'I\'ll go in and see.', next: 'h5' },
      { text: 'I\'ll have to think.' },
    ] },
    h5: { text: 'Mr Thole won\'t like it. And if it goes for you, well, then it goes for you. But if you can stop short, stop short. Would you?', effect: (g) => g.setStage(BO, 'down') },
    w1: { text: 'I can hear it from here, when the wind drops. I don\'t know why I\'m still stood here. I\'ve got my coat on.' },
    b1: { text: 'You\'re white all over. It\'s stopped. Did you stop it? What was it?', next: 'b2' },
    b2: { speaker: 'narrator', text: 'You tell her. A dragon, white as the bones and stone blind, and older than Ambry, who was the size of a dog when the roof came down and shut her in. She\'d been talking to her mother. You tell her you left her asleep. Hanne puts her hand over her mouth and keeps it there.', next: 'b3' },
    b3: { text: 'I had a rib out of there. I had it on my bench. I was going to do a set of spoons.', next: 'b4' },
    b4: { text: 'So Thole\'s finished, and the lads have gone, and there\'s her, all by herself with the lizards. What do we do about her? We can\'t just go home.', options: [
      { text: 'She\'s asking where somebody is. Somebody could answer.', next: 'ea', moral: { id: 'dpBones:answer', a: 3, tr: { compassion: 3, courage: 1 }, npc: { dp_hanne: 20 } } },
      { text: 'Tell Osk, at Cullet. They know how to keep a thing warm.', next: 'ec', moral: { id: 'dpBones:cullet', a: 2, tr: { compassion: 1, honesty: 2 }, npc: { dp_hanne: 10, cu_osk: 10 } } },
      { text: 'Wall it up and say nothing. The next Thole will have a bigger saw.', next: 'ew', moral: { id: 'dpBones:wall', a: 1, tr: { deception: 1, compassion: 1 }, npc: { dp_hanne: 5 } } },
    ] },
    ea: { speaker: 'narrator', text: 'She goes in with a lantern and no saw. You wait at the skull. The crying starts, and goes up at the end, and stops. And Hanne Vos, who can\'t carry a tune, sings the same three notes back at it, going down. There\'s no sound at all in there for a very long time. Then there is, and it goes on until morning.', effect: (g) => { g.setFlag('dpBonesEnd', 'answer'); g.addMarks(80); g.setStage(BO, 'done'); } },
    ec: { speaker: 'narrator', text: 'Osk walks over from Cullet and stands in the ribs for an hour with his hands behind him. "She\'s cold," he says. "No wonder." By the end of the week there\'s a pipe laid from the Lehr, and a rota chalked on the furnace door, and an argument about whose turn it is that hasn\'t stopped since.', effect: (g) => { g.setFlag('dpBonesEnd', 'cullet'); g.addMarks(80); g.setStage(BO, 'done'); } },
    ew: { speaker: 'narrator', text: 'You do it together, at the cutting room, in Thole\'s own blocks. She leaves a gap at the bottom that a lizard could get through. When it\'s done she writes on it, in chalk, BAD AIR, 4 DEAD, and signs it with Mr Thole\'s name.', effect: (g) => { g.setFlag('dpBonesEnd', 'wall'); g.addMarks(80); g.setStage(BO, 'done'); } },
    z1: { text: (g) => (f(g, 'dpBonesEnd') === 'answer' ? 'I bring my little lad now. He\'s not frightened of her. He tells her what colour things are. She puts her chin on the floor next to him and breathes in.' : f(g, 'dpBonesEnd') === 'cullet' ? 'I\'m Thursdays. Osk\'s written a rule on the wall, NO SHOUTING, and he\'s got it up in letters a foot high, and she can\'t see it and we can all hear him reading it out.' : 'I come and check on the wall. That\'s what I tell people. I put my ear on it. She\'s still asking, but I think she\'s asking the lizards.') },
  },
};

// ================================================================ We Don't Have a King

const bryony: DialogueTree = {
  start: (g) => { const s = at(g, KI); return !s ? 'hi' : s === 'done' ? 'z1' : back(g, KI, 'gd-root') ? 'b1' : 'w1'; },
  nodes: {
    hi: { text: 'You\'re standing on a root. It\'s all right, everybody is. I\'m Bryony. I lay the table.', options: [
      { text: 'What does the sign mean?', next: 'k1' },
      { text: 'I\'ll mind my step.' },
    ] },
    k1: { text: 'It means we don\'t have a king. Don\'t read it out so loud.', options: [
      { text: 'Did you ever have one?', next: 'k2' },
      { text: 'Sorry.' },
    ] },
    k2: { speaker: 'narrator', text: 'She looks up at the floor of the Long Table, forty feet over your heads. There are people walking about on it. She comes a step nearer.', next: 'k3' },
    k3: { text: 'My aunt laid the table before me, and there\'s a thing you get told with the job. Eleven of us have had it. There was one. He\'s under it. They\'d all been shut up together somewhere, when they first came, and some of them wanted to go out, and he had the key. That\'s all of it. That, and lay the forks quietly.', next: 'k4' },
    k4: { text: 'Well, he\'s up. I was down here with a brush, the week the leaves turned, and he was calling names. A man\'s voice, a long way in. You could tell he was reading them off something. He got to Bryony.', next: 'k5' },
    k5: { text: 'There was a Bryony then as well. I know that. I know that. I still said "here".', options: [
      { text: 'I\'ll go down and see what he wants.', next: 'k6' },
      { text: 'Have you told anyone?', next: 'k7' },
    ] },
    k7: { text: 'You don\'t tell anyone. That\'s the job. I\'ve told you because you won\'t be here at the weekend.', options: [
      { text: 'I\'ll go down and see what he wants.', next: 'k6' },
      { text: 'I\'d rather not.' },
    ] },
    k6: { text: 'It\'s through there. Mind your head on us. I mean on the roots.', effect: (g) => g.setStage(KI, 'down') },
    w1: { text: 'He\'s got as far as the Ls. I\'ve dropped two plates.' },
    b1: { text: 'He\'s stopped. It went quiet in the middle of dinner, and everybody looked up, and none of them knew what at. What did he want?', options: [
      { text: 'He was the master of a ship. It\'s still down there.', next: 'b2' },
    ] },
    b2: { text: (g) => (over(g, 'storyWoodRemembers') ? 'The Wide Water. Tamsel\'s talked about nothing else since the oak. So that\'s where we put it. We\'ve been eating our dinner on it.' : 'A what? We came here in a ship? Nobody\'s ever said a ship. My aunt never said a ship.'), next: 'b3' },
    b3: { speaker: 'narrator', text: 'You tell her the rest. Three hundred and six beds, all made. He was afraid of what was outside, so he locked the doors and put the key where they could see it. The lock on the water. How there\'s a verse cut in a bunk end, low down, by somebody who couldn\'t reach any higher.', next: 'b4' },
    b4: { text: 'How much water was there?', options: [
      { text: 'Six hundred and eleven casks. They\'re still full.', next: 'b5' },
    ] },
    b5: { speaker: 'narrator', text: 'She sits down on the root. After a bit she starts rubbing at a mark on it with her apron, the way you would a table.', next: 'b6' },
    b6: { text: 'We tell the little ones that the landing was hard. It\'s the first thing you\'re ever told. The landing was hard, and ninety of us lived, and we looked after each other. And we planted him, and we ate our dinner on top of him, and we got one woman at a time to know about it. What am I supposed to do with that?', options: [
      { text: 'Tell them. All of it, tonight, at the table.', next: 'et', moral: { id: 'dpKing:table', a: 2, tr: { honesty: 3, courage: 1 }, npc: { dp_bryony: 10 } } },
      { text: 'You sit across from whoever you\'ve wronged. Lay him a place.', next: 'ep', moral: { id: 'dpKing:place', a: 3, tr: { compassion: 3, honesty: 1 }, npc: { dp_bryony: 20 } } },
      { text: 'It\'s been carried this far. You don\'t have to be the one who drops it.', next: 'ek', moral: { id: 'dpKing:keep', a: 0, tr: { deception: 2, compassion: 1 }, npc: { dp_bryony: 5 } } },
    ] },
    et: { speaker: 'narrator', text: 'She bangs a ladle on the table until they stop. She says it badly, and in the wrong order, and she has to go back for the casks. When it\'s finished nobody speaks. Then a boy of about seven asks what the M was for, on the bunk. Nobody knows. They\'re still guessing names when the lamps go out.', effect: (g) => { g.setFlag('dpKingEnd', 'table'); g.addMarks(80); g.setStage(KI, 'done'); } },
    ep: { speaker: 'narrator', text: 'She lays it at the end, where the draught is. A plate, a fork, and a cup of water, full to the top. People ask who it\'s for, and she tells them: somebody who did us wrong, and he\'s sorry. They look at the empty chair. Then an old man gets up with his bowl, without being asked, and goes and sits across from it.', effect: (g) => { g.setFlag('dpKingEnd', 'place'); g.addMarks(80); g.setStage(KI, 'done'); } },
    ek: { speaker: 'narrator', text: 'She thinks about it, and then she gets up and shakes her apron out. "I\'ve a niece," she says. "Sorrel. She\'s careful with plates." She walks as far as the stair, and stops there. "She\'s only nineteen," she says, and goes up to do the forks.', effect: (g) => { g.setFlag('dpKingEnd', 'keep'); g.addMarks(80); g.setStage(KI, 'done'); } },
    z1: { text: (g) => (f(g, 'dpKingEnd') === 'table' ? 'We\'ve got it down to four. Mallow, Moss, Marram, or Mina. There\'s been shouting. My sister won\'t talk to me. And everybody\'s been down to have a look at the water.' : f(g, 'dpKingEnd') === 'place' ? 'There\'s somebody sat across from him every night. I don\'t ask them to. Some of them talk. One of them only wanted to be out of the draught, and he said he stopped an hour.' : 'The forks want doing. Don\'t they? The forks always want doing.') },
  },
};

// ================================================================ The quests

const go = (dungeon: string, text: string, door: { x: number; z: number }, giver: string, tell: string) => (g: GameApi, s: string) =>
  (s !== 'down' ? [] : [{ text, marker: spot(door), done: been(g, dungeon) }, ...(been(g, dungeon) ? [{ text: tell, marker: giver }] : [])]);
const quests: Record<string, QuestDef> = {
  [BE]: {
    id: BE, name: 'The Second Bell', region: 'hill', depth: 'quest',
    notes: (g, s) => (s === 'down' ? 'Father Tjerk rings one stroke at dawn on the Lazaret, and for nineteen mornings something under the island has answered him. There\'s a drowned abbey down there, and a bell called Agnes. There\'s a salvage crew too, under a Mrs Vroom, and they\'ve got his rope. It\'s a place for four; the Group Finder will fill the gaps.'
      : f(g, 'dpBellEnd') === 'hang' ? 'It was a hermit crab wearing the bell. Agnes hangs in the Lazaret\'s court now, and they can hear her in Ambry Mouth.' : f(g, 'dpBellEnd') === 'sell' ? 'It was a hermit crab wearing the bell. Father Tjerk sold Agnes for her bronze and spent it on roofs.' : 'It was a hermit crab wearing the bell. Agnes is still down there with the brothers, and Father Tjerk rings twice at dawn, once for them.'),
    objectives: go('gd-abbey', 'Clear the Drowned Abbey, under the Lazaret', ABBEY_DOOR, 'lz_tjerk', 'Tell Father Tjerk who was ringing'),
    marks: (g, s): Marks => (!s ? { lz_tjerk: '!' } : back(g, BE, 'gd-abbey') ? { lz_tjerk: '?' } : {}),
    walk: { cast: ['lz_tjerk'], from: { flags: { 'gdClears:gd-abbey': 1 } } },
  },
  [LA]: {
    id: LA, name: 'All Those in Favour', region: 'pitch', depth: 'quest',
    notes: (g, s) => (s === 'down' ? 'Ninety years ago the first Pitch Landing sank through the crust, and its Reeve talked the town into staying. Griet Stroop is his granddaughter. Her mother Neeltje got out on the last cart, aged six, and nobody ever told him. The divers say there are lamps on down there. It\'s a place for four; the Group Finder will fill the gaps.'
      : f(g, 'dpLampsEnd') === 'truth' ? 'I told Griet I\'d never had the chance to tell him. She shouted it down the hole herself, and somebody rang a bell.' : f(g, 'dpLampsEnd') === 'sorry' ? 'I told Griet that her grandfather was sorry and wanted it written down. She wrote it down and nailed it to the bell\'s frame, and now other people are adding to it.' : 'I told Griet that her grandfather was glad to hear it. She didn\'t believe a word, and she thanked me.'),
    objectives: go('gd-pitch', 'Clear the Pitch\'s Bottom, down the second bell', pitchAt(BELL2.a - 2.8, 0), 'dp_griet', 'Tell Griet Stroop what you found'),
    marks: (g, s): Marks => (!s ? { dp_griet: '!' } : back(g, LA, 'gd-pitch') ? { dp_griet: '?' } : {}),
    walk: { cast: ['dp_griet'], from: { flags: { 'gdClears:gd-pitch': 1 } } },
  },
  [BO]: {
    id: BO, name: 'Something Crying', region: 'burnt', depth: 'quest',
    notes: (g, s) => (s === 'down' ? 'Casper Thole is sawing up the oldest dragon in Serra, under the Burnt Reach, and selling her by the pound. Hanne Vos has walked out on him. There\'s something alive past the skull, and she says it\'s crying. She\'s asked me to stop short if I can. It\'s a place for four; the Group Finder will fill the gaps.'
      : f(g, 'dpBonesEnd') === 'answer' ? 'There\'s a blind white dragon in the Bone Gallery who\'d been calling for her mother. Hanne went in and sang back.' : f(g, 'dpBonesEnd') === 'cullet' ? 'There\'s a blind white dragon in the Bone Gallery who\'d been calling for her mother. Osk\'s people have run her a warm pipe from the glassworks, and there\'s a rota.' : 'There\'s a blind white dragon in the Bone Gallery. Hanne and I walled her in, with a gap for the lizards, so that nobody would come after her with a saw.'),
    objectives: go('gd-bones', 'Clear the Bone Gallery, under the Burnt Reach', BONE_DOOR, 'dp_hanne', 'Tell Hanne Vos what was crying'),
    marks: (g, s): Marks => (!s ? { dp_hanne: '!' } : back(g, BO, 'gd-bones') ? { dp_hanne: '?' } : {}),
    walk: { cast: ['dp_hanne'], from: { flags: { 'gdClears:gd-bones': 1 } } },
  },
  [KI]: {
    id: KI, name: 'We Don\'t Have a King', region: 'sallow', depth: 'quest',
    notes: (g, s) => (s === 'down' ? 'The Sallows don\'t have a king. Bryony, who lays the Long Table, is the eleventh woman to know that they did, and that he\'s buried under it. He\'s started calling the roll, and he called her name. It\'s a place for four; the Group Finder will fill the gaps.'
      : f(g, 'dpKingEnd') === 'table' ? 'The Sallow King kept three hundred and six people locked in their own ship because he was afraid of the green. Bryony told the whole table. They\'re trying to work out who M was.' : f(g, 'dpKingEnd') === 'place' ? 'The Sallow King kept three hundred and six people locked in their own ship because he was afraid of the green. Bryony has laid him a place at the table, and people take turns to sit across from it.' : 'The Sallow King kept three hundred and six people locked in their own ship because he was afraid of the green. Bryony is keeping it to herself, and one day she\'ll tell her niece.'),
    objectives: go('gd-root', 'Clear the Sallow King\'s Root, under the Long Table', ROOT_DOOR, 'dp_bryony', 'Tell Bryony what he wanted'),
    marks: (g, s): Marks => (!s ? { dp_bryony: '!' } : back(g, KI, 'gd-root') ? { dp_bryony: '?' } : {}),
    walk: { cast: ['dp_bryony'], from: { flags: { 'gdClears:gd-root': 1 } } },
  },
};

export const SERRA_DEEPS_CONTENT: RegionContent = {
  id: 'serraDeeps', quests,
  npcs: [
    who('dp_griet', 'Griet Stroop', 'The Reeve\'s granddaughter', LOOK.griet, GRIET, [BELL.x, BELL.z], ['Nine goes I\'ve paid for.', 'There. Did you hear a bell?']),
    who('dp_hanne', 'Hanne Vos', 'Bone cutter, till this morning', LOOK.hanne, HANNE, [BONE_DOOR.x, BONE_DOOR.z - 2], ['Listen. There.', 'I\'ve got my coat on.']),
    who('dp_bryony', 'Bryony', 'Lays the Long Table', LOOK.bryony, BRYONY, [ROOT_DOOR.x + 4, ROOT_DOOR.z + 9], ['Here! Sorry. Nothing.', 'Mind the root.']),
  ],
  dialogue: { dp_griet: griet, dp_hanne: hanne, dp_bryony: bryony },
  hooks: (D) => {
    hook(D, 'lz_tjerk', (g) => (back(g, BE, 'gd-abbey') ? 'dq1' : undefined), tjerkNodes);
    addOption(D, 'lz_tjerk', 'hi', { text: 'Did I hear two bells?', next: 'dp1', cond: (g) => !at(g, BE) });
    addOption(D, 'lz_tjerk', 'hi', { text: 'How are the mornings?', next: 'dqz', cond: (g) => over(g, BE) });
  },
};
