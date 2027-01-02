import type { Appearance } from '../../entities/humanoid';
import type { DialogueTree, GameApi } from '../../game/api';
import { MB, MB_PAD } from '../../world/betterLand';
import { headY, HEAD, mb, MOXON } from '../../world/muchBetter';
import type { ItemDef } from '../items';
import type { NpcDef } from '../npcs';
import type { WorldThing } from '../places_regional';
import type { QuestDef } from '../quests';
import type { ShopDef } from '../shops';
import { at, type Marks } from './kit';
import type { RegionContent } from './types';

// MUCH BETTER (docs/MUCH_BETTER.md; the town's world/muchBetter.ts): the shops, the people who keep everybody moving, and the island's
// own story. The other five are in betterTales.ts.
//
// "Terms and Conditions" (mbTerms). Everybody signs them at Arrivals. Nobody's read them but Dot Pell, who's nine, and was waiting for her mum.
//   'form'    Clause 812: ask the Founder to his face whether it's better, and he's got to tell you the truth. He's in a meeting. To get into it
//             you want three people who'll say in writing that it's better. (mbSaid1..3: what they write isn't quite that.)
//   'top'     Seven floors, and a waiting room on six.
//   'choose'  He's been eleven years over a jigsaw of the beach at Worse. "It's quicker," he says.
//             mbEnd = 'shut' (WORSE goes back up on the Hill) | 'slow' (one day a week, nothing works) | 'keep'
//   'dot'     She's waiting to hear. There's room for a clause 813.

const Q = 'mbTerms';
export const X = (u: number, v: number, y = MB.y): [number, number, number] => [MB.x + u, y, MB.z + v];
export const face = (u: number, v: number): [number, number] => [MB.x + u, MB.z + v];
export const look = (o: Partial<Appearance>): Appearance => ({ skin: '#d2a07a', hair: '#5a4030', eyes: '#4a5a4a', tunic: '#8a8e94', trousers: '#3a3a40', boots: '#2a2320', trim: '#e8dcc0', hairStyle: 0, ...o }) as Appearance;
export const who = (id: string, name: string, title: string, lk: Appearance, p: [number, number, number], to: [number, number], barks: string[], when?: (g: GameApi) => boolean, more: Partial<NpcDef['schedule'][number]> = {}): NpcDef =>
  ({ land: 'serra', id, name, title, look: lk, schedule: [{ from: 0, to: 24, at: [p[0], p[2]], face: to, anim: 'idle', y: p[1], ...more }], barks, ...(when ? { when } : {}) }) as NpcDef;
const end = (g: GameApi) => String(g.flag('mbEnd') ?? '');
/** Amber's three (the quest "Red", betterTales.ts): one more person who did something with it. */
export const ambered = (n: number) => (g: GameApi): void => { g.setFlag('mbAmb' + n, 1); const k = [1, 2, 3].filter((i) => g.flag('mbAmb' + i)).length; if (k === 3) { g.setStage('mbRed', 'tell'); g.toast('That’s three people. Amber ought to hear this.'); } else g.toast(`${k} of 3.`); };
/** How often you've done a thing that only matters as a joke. It's forgotten when you log out, which is for the best. */
const jokes: Record<string, number> = {}; const bump = (k: string): number => { const n = jokes[k] ?? 0; jokes[k] = n + 1; return n; };
const SAID = ['mbSaid1', 'mbSaid2', 'mbSaid3'], got = (g: GameApi) => SAID.filter((f) => g.flag(f)).length;
const say = (k: number) => (g: GameApi) => { g.setFlag(SAID[k], 1); if (got(g) === 3) { g.setStage(Q, 'top'); g.toast('That’s three. None of them says it’s better. It’s three, though.'); } else g.toast(`${got(g)} of 3 on the form.`); };
const wants = (k: number) => (g: GameApi) => at(g, Q) === 'form' && !g.flag(SAID[k]);

// ================================================================ Arrivals

const stubbs: DialogueTree = {
  start: (g) => (!g.flag('mbSigned') ? 'a1' : end(g) === 'shut' ? 'w1' : 'z1'),
  nodes: {
    a1: { text: 'Next!', options: [{ text: 'There’s only me.', next: 'a2' }] },
    a2: { text: 'Then you’ll be next. Anything to declare?', options: [{ text: 'Like what?', next: 'a3' }, { text: 'No.', next: 'a4' }] },
    a3: { text: 'Fruit, livestock, opinions. And are you in a hurry?', options: [{ text: 'Not really.', next: 'a5' }, { text: 'Very.', next: 'a4' }] },
    a5: { text: 'That’s all right. We can usually do something about that.', next: 'a4' },
    a4: { text: 'Lovely. Sign there, to say you’ve read the Terms and Conditions.', options: [
      { text: 'They go out of the door.', next: 'a6' }, { text: '[Sign it]', next: 'a7' },
    ] },
    a6: { text: 'Forty feet, when it’s flat. Nobody’s ever read it. I stamp it, and I’ve never read it. Just sign, love, there’s a queue.', options: [{ text: '[Look behind you. There isn’t. Sign it.]', next: 'a7' }] },
    a7: { text: 'Welcome to Much Better! You’ve agreed to everything. Keep to the right, don’t stop, and have a nice day. That’s clause nine.', effect: (g) => { g.setFlag('mbSigned', 1); } },
    z1: { text: 'You’ve signed. You only sign the once. It doesn’t wear off.', options: [{ text: 'What did I agree to?', next: 'z2' }, { text: 'Just passing.' }] },
    z2: { text: 'I wouldn’t know. Ask Dot, there, on the floor. She’s on her second time through.' },
    w1: { text: 'Next. Oh, it’s you. Take your time. I’ve had to start saying that, and I don’t like it.' },
  },
};

const mum = 'She’ll be out in a minute. She’s just complaining about something.';
const dot: DialogueTree = {
  start: (g) => { const s = at(g, Q); return !s ? 'd1' : s === 'form' ? 'f1' : s === 'top' || s === 'choose' ? 't1' : s === 'dot' ? (end(g) === 'shut' ? 's1' : end(g) === 'slow' ? 'o1' : 'k1') : 'z1'; },
  nodes: {
    d1: { text: (g) => (g.flag('mbSigned') ? 'Did you read it?' : 'Are you going to sign it? Are you going to READ it?'), options: [{ text: 'No. Did you?', next: 'd2' }, { text: 'Of course.', next: 'd3' }] },
    d3: { text: 'What’s clause forty, then?', options: [{ text: 'I didn’t read it.', next: 'd2' }, { text: 'Hats?', next: 'd4' }] },
    d4: { text: 'That’s forty-ONE.', next: 'd2' },
    d2: { text: 'I’ve read all of it. My mum’s in the Hall of Listening. She said she’d be five minutes.', options: [{ text: 'How long’s it been?', next: 'd5' }] },
    d5: { text: 'I’m on clause 1,106. Clause forty says they can have your shoes. Two hundred’s about ducks. Clause six says you’re not allowed to be sad on the pavement.', options: [{ text: 'Is there anything good in it?', next: 'd6' }] },
    d6: { speaker: 'narrator', text: 'She walks on her hands and knees, back along the paper, until she’s about halfway to the desk. She puts her finger on it.', next: 'd7' },
    d7: { text: '“812. Should any person ask the Founder to his face whether it’s better, the Founder shall tell the truth.”', next: 'd8' },
    d8: { text: 'I think he put it in himself. It’s in different ink. And I think nobody’s ever asked, because nobody’s ever read it.', options: [{ text: 'Why don’t you ask him?', next: 'd9' }] },
    d9: { text: 'I did! They said I’ve got to have a grown-up, and he’s in a meeting. He’s at the top of Head Office. Will you ask him? I want to know.', options: [
      { text: 'I’ll ask him.', next: 'd10' }, { text: 'I’m sure it’s fine, Dot.' },
    ] },
    d10: { text: 'You’ll want to see Ivy, at the bottom. She’ll say you need a form. You do need a form. That’s clause 300.', effect: (g) => { g.setStage(Q, 'form'); } },
    f1: { text: (g) => (g.flag('mbForm') ? 'Three people? Ask the ones who’ve been here a long time. They’ve had longer to find out.' : 'Ivy’s on the ground floor. Bring something to read.') },
    t1: { text: 'Seven floors! I’d go, but I’ve got to be here when my mum comes out. ' + mum },
    s1: { text: 'They took the letters down! I saw them go past on a cart. There was an M on it, upside down, so it was a W. What did he say?', options: [{ text: 'He said it was quicker.', next: 's2' }] },
    s2: { speaker: 'narrator', text: 'Dot thinks about it. Behind her the door of the Hall opens, up the road, and a great many people come out, blinking.', next: 's3' },
    s3: { text: 'That’s my mum! That one! She said five minutes. I’m going to tell her exactly how long it was.', next: 'done' },
    o1: { text: 'There’s a new bit on the end! It’s clause 1,107. “On Thursdays, no.” That’s all it says. Did you do that?', options: [{ text: 'He did. He asked what you’d want.', next: 'o2' }] },
    o2: { speaker: 'narrator', text: 'She looks at it for a long time. She’s read eleven hundred clauses, and this is the first one with her in it.', next: 'o3' },
    o3: { text: 'Everything shuts on a Thursday. They have to let my mum out. We’re going to go and look at the sea, and she’s not allowed to bring the letter.', next: 'done' },
    k1: { text: 'Was it better?', options: [{ text: 'He says it’s quicker.', next: 'k2' }] },
    k2: { text: 'That’s not what I asked.', options: [{ text: 'No. It isn’t what I asked, either.', next: 'k3' }] },
    k3: { speaker: 'narrator', text: 'She gets a pencil out. Under the very last line, in small neat letters, she writes 1,107. Then she stops to think what it ought to say.', next: 'k4' },
    k4: { text: '“Somebody should go and get Dot’s mum.” There. They’ve all signed it. They’ll have to, now.', next: 'done' },
    done: { speaker: 'narrator', text: (g) => (end(g) === 'keep' ? 'It takes them until ten past four to find out that it’s legal. Then a man from Head Office comes running.' : 'She rolls up the end of the Terms and Conditions, and she puts it under her arm. Nobody stops her. It’s probably in there that they can’t.'), effect: (g) => { g.setStage(Q, 'done'); g.addMarks(320); g.addXp('melee', 4600); } },
    z1: { text: (g) => (end(g) === 'shut' ? 'It’s called Worse again. I like it. You know where you are.' : end(g) === 'slow' ? 'It’s not Thursday. I checked. I check every day.' : 'I’m doing the ones on the backs of things now. Did you know pies have got conditions?') },
  },
};

// ================================================================ Head Office

const ivy: DialogueTree = {
  start: (g) => { const s = at(g, Q); return s === 'form' ? (g.flag('mbForm') ? 'f3' : 'f1') : s === 'top' ? 't1' : s === 'choose' ? 't2' : s ? 'z2' : 'z1'; },
  nodes: {
    z1: { text: 'Head Office. He’s in a meeting.', options: [{ text: 'Who’s he meeting?', next: 'z3' }, { text: 'I’ll come back.' }] },
    z3: { text: 'I don’t ask. I take his dinner up, and I leave it by the door. Some days there’s two forks. I think he’s just being careful.' },
    f1: { text: 'Head Office. He’s in a meeting.', options: [{ text: 'I need to ask him something, to his face.', next: 'f2' }] },
    f2: { text: 'Do you? Nobody’s ever needed that. There’s a form. It’s never been used, so mind, it’ll be stiff.', next: 'f2b' },
    f2b: { text: 'You want three people who work here to write down that it’s better. In their own words. Then you can go up. It’s only so that he doesn’t get a shock.', options: [{ text: 'Who should I ask?', next: 'f2c' }, { text: 'Three people. All right.', effect: (g) => { g.setFlag('mbForm', 1); } }] },
    f2c: { text: 'Joss at Kettle’s, that’s easy, there’s always a Kettle’s. Brick Hallam, at Toil. And old Mr Flatt, if you can find your way out again.', effect: (g) => { g.setFlag('mbForm', 1); } },
    f3: { text: (g) => `That’s ${['none', 'one', 'two'][got(g)]} so far. Joss at any Kettle’s, Brick Hallam at Toil, and Mr Flatt in the furniture. In their own words, mind.` },
    t1: { text: 'Let’s see. “It’s certainly hot.” “You can get a lot of it.” And what’s this one? “I expect it is.”', options: [{ text: 'They all meant well.', next: 't1b' }] },
    t1b: { text: 'They’ll do. Top floor. You’ll pass six waiting rooms. Don’t sit down in any of them, or you’ll be waiting.' },
    t2: { text: 'You’ve been IN? What’s he like? I’ve worked for him eleven years, and I’ve only seen his hand.' },
    z2: { text: (g) => (end(g) === 'shut' ? 'He came down. He walked past my desk, and he said good morning, and then he didn’t know what to do next. So I got him a chair.' : end(g) === 'slow' ? 'It’s Thursdays off now. I went home the first one, and I’d got a garden. I’d forgotten I had it.' : 'He had me write to the bank about his shoes. He’s coming down, he says. He hasn’t said when.') },
  },
};
const waiting: DialogueTree = {
  start: (g) => (end(g) ? 'z1' : 'a1'),
  nodes: {
    a1: { text: 'Are you before me or after me?', options: [{ text: 'I’m going to the top.', next: 'a2' }] },
    a2: { text: 'I was on three, last winter. They move you up. It’s very encouraging.', options: [{ text: 'What are you waiting for?', next: 'a3' }] },
    a3: { speaker: 'narrator', text: 'Mr Cattell opens his mouth. You can see him go back for it, floor by floor, and not find it on any of them.', next: 'a4' },
    a4: { text: 'It was very important. I had a clean shirt on.' },
    z1: { text: 'They’ve told me I can go home. I’ve asked if I can wait.' },
  },
};

const moxon: DialogueTree = {
  start: (g) => { const s = at(g, Q); return s === 'top' ? 'a1' : s === 'choose' ? 'c0' : end(g) === 'shut' ? 'zs' : end(g) === 'slow' ? 'zo' : end(g) ? 'zk' : 'x1'; },
  nodes: {
    x1: { text: 'I’m in a meeting.', options: [{ text: 'You’re on your own.', next: 'x2' }, { text: 'Sorry.' }] },
    x2: { text: 'It hasn’t started yet. Have you got a form?' },
    a1: { text: 'I’m in a meeting.', options: [{ text: 'You’re doing a jigsaw.', next: 'a2' }] },
    a2: { text: 'I’m in a meeting with a jigsaw. Who let you up? You’ve got a form. Nobody’s ever got a form.', options: [{ text: 'I’ve come to ask you something. It’s clause 812.', next: 'a3' }] },
    a3: { speaker: 'narrator', text: 'He puts down the piece he’s holding. He’s older than the statue. He’s got odd socks on, and both of them have been darned by somebody who wasn’t good at it.', next: 'a4' },
    a4: { text: 'I wrote that the first night. I’d had a drink. I thought, somebody’ll be round in the morning. I got up early for it.', next: 'a5' },
    a5: { text: 'Forty years. Go on, then.', options: [{ text: 'Is it better?', next: 'a6' }] },
    a6: { speaker: 'narrator', text: 'You can hear it from up here, if you listen. Hooves, and shouting, and a horn on every corner. He listens to it for some time.', next: 'a7' },
    a7: { text: 'It’s quicker.', options: [{ text: 'That isn’t what I asked.', next: 'a8' }, { text: '[Wait]', next: 'a8' }] },
    a8: { text: 'No. You’re all right, I know it isn’t.', next: 'a9' },
    a9: { text: 'I used to walk. Pots and needles, all up this coast. I was three days off when they sent to say the baby was coming. I ran most of it. She was a day old when I got in.', next: 'a10' },
    a10: { text: 'I missed it by a day. So I thought, if everything went faster. If nobody ever had to walk, or wait, or cook. There’d be all this time saved, and people could have it. I thought you’d see it. Piled up.', options: [{ text: 'And where did it go?', next: 'a11' }] },
    a11: { text: 'I don’t know! I’ve looked! They save an hour, and they’re an hour busier. I came up here to work it out. I said I was in a meeting so they’d leave me be, and they did. They’re very good.', options: [{ text: 'What’s the jigsaw?', next: 'a12' }, { text: 'What about your daughter?', next: 'a13' }] },
    a13: { text: 'Nell. She’s forty-one. She writes. She says I must be very busy.', next: 'a12' },
    a12: { text: 'That’s the beach at Worse, before I bought it. There was a bench. You could sit on it all day, and nothing happened at all. It’s eleven hundred pieces. There’s one gone.', options: [{ text: '[Look in his hand]', next: 'a14' }] },
    a14: { speaker: 'narrator', text: 'It’s the bench. The corner of it’s worn round, and the picture’s rubbed nearly off. He’s had it in his hand a long time. If he puts it in, he’ll have finished.', next: 'c0', effect: (g) => { g.setStage(Q, 'choose'); } },
    c0: { text: 'So that’s your answer, and it’s forty years late, and I’m sorry. I don’t know what to do about it. What would you do?', options: [
      { text: 'Shut it all up. Take the letters down, and give them Worse back.', next: 's1', moral: { id: 'mbTerms:shut', a: 1, tr: { honesty: 3, courage: 2 }, npc: { mb_moxon: 10, mb_dot: 15, mb_ivy: 5 }, note: 'Asked the Founder of Much Better whether it was, and had the old name put back on the Hill.' } },
      { text: 'One day a week, have nothing work. See what they do with it.', next: 'o1', moral: { id: 'mbTerms:slow', a: 2, tr: { compassion: 2, honesty: 1 }, npc: { mb_moxon: 15, mb_dot: 15, mb_ivy: 10 }, note: 'Talked the Founder of Much Better into one day a week when nothing works.' } },
      { text: 'Leave it. They like it. Go and see your daughter.', next: 'k1', moral: { id: 'mbTerms:keep', tr: { compassion: 2, loyalty: 1 }, npc: { mb_moxon: 15 }, note: 'Left Much Better as it was, and sent its Founder home.' } },
      { text: 'I’ll have to think.' },
    ] },
    s1: { text: 'All of it?', options: [{ text: 'They can still sell pies. They just can’t say it’s better.', next: 's2' }] },
    s2: { text: 'Worse. Three hundred years it was called that, and nobody minded. You came here, and you thought, well, it’s not so bad. That’s a good feeling, you know. I did away with that.', next: 's3' },
    s3: { speaker: 'narrator', text: 'He rings a bell, and somebody shouts up all six flights to ask what it’s for. He says, “The letters.” Then he puts the bench in.', effect: (g) => { g.setFlag('mbEnd', 'shut'); g.setStage(Q, 'dot'); } },
    o1: { text: 'What, nothing? No carts? No pies?', options: [{ text: 'There’s a girl downstairs who’s waited six weeks for her mum. Ask what she’d want.', next: 'o2' }] },
    o2: { text: 'What day’s best, do you think? It oughtn’t to be a Sunday. They’d only think it was Sunday.', options: [{ text: 'Thursday.', next: 'o3' }] },
    o3: { speaker: 'narrator', text: 'He writes it down himself. It’s the shortest clause in the whole of the Terms and Conditions. Then he rings for somebody to go up the Hill and take down the MUCH.', effect: (g) => { g.setFlag('mbEnd', 'slow'); g.setStage(Q, 'dot'); } },
    k1: { text: 'She’s on Stair. It’s four days, with the wind right.', options: [{ text: 'Then you’d better walk slowly.', next: 'k2' }] },
    k2: { speaker: 'narrator', text: 'He laughs. It surprises both of you. He looks at the bit of bench in his hand, and he puts it in his top pocket instead of in the picture.', next: 'k3' },
    k3: { text: 'I’ll take it to show her. I’ll say, that’s where I’d have liked to be. She’ll say, why weren’t you, then? She gets that from her mother.', effect: (g) => { g.setFlag('mbEnd', 'keep'); g.setStage(Q, 'dot'); } },
    zs: { text: 'I’ve started another. It’s a picture of a wall. I’m in no hurry.' },
    zo: { text: 'I went and sat on a kerb, on Thursday. A man came and sat next to me. He didn’t say anything. It was the best meeting I’ve ever been in.' },
    zk: { text: 'I’m packed. I’ve been packed since you left. I just like looking at it, by the door.' },
  },
};

// ================================================================ The shops

const joss: DialogueTree = {
  start: (g) => (wants(0)(g) ? 'f1' : 'a1'),
  nodes: {
    a1: { text: 'Welcome to Kettle’s! What’s the name?', options: [{ text: '[Tell him your name]', next: 'a2' }, { text: 'Weren’t you in the other one?', next: 'a5' }, { text: 'What do you sell?', effect: (g) => g.openShop('mb_kettles') }, { text: 'Nothing, thanks.' }] },
    a2: { text: 'Lovely. I’ll just write that down.', next: 'a3' },
    a3: { speaker: 'narrator', text: (g) => `He writes on the cup for some time, with his tongue out. He turns it round to show you. It says ${['BREAD', 'GARETH?', 'MRS. POTTS', 'STEVE (HORSE)', 'NO'][(jokes.cups ?? 0) % 5]}.`, options: [{ text: 'That’s not it.', next: 'a4' }, { text: 'Close enough.', next: 'a4' }] },
    a4: { text: 'They never are. What can I get you?', effect: () => { bump('cups'); }, options: [{ text: 'Show me.', effect: (g) => g.openShop('mb_kettles') }, { text: 'I’ll leave it.' }] },
    a5: { text: 'There’s three Kettle’s, and there’s one of me. You finish your cup here, and you see the next one over the road, and I’ve to get there first. I know all the back ways.' },
    f1: { text: 'Welcome to Kettle’s! What’s the name?', options: [{ text: 'I need you to write down that it’s better here.', next: 'f2' }, { text: 'Later.', next: 'a1' }] },
    f2: { text: 'Course it is! Everybody knows that. I’ll put, “It’s better than”.', next: 'f3' },
    f3: { speaker: 'narrator', text: 'He stands there with the pencil. A kettle comes to the boil behind him, and goes off it again.', next: 'f4' },
    f4: { text: 'Than what, though? I had a stall, before. I knew everybody’s name. I didn’t have to write them down.', next: 'f5' },
    f5: { speaker: 'narrator', text: 'He puts: IT’S CERTAINLY HOT. He signs it. He spells his own name wrong, and he doesn’t notice.', effect: say(0) },
  },
};
const brick: DialogueTree = {
  start: (g) => (wants(1)(g) ? 'f1' : at(g, 'mbMill') === 'done' ? 'z1' : 'a1'),
  nodes: {
    a1: { text: 'Welcome to Toil! Pick up a sack. Carry it over there. How do you feel?', options: [{ text: 'The same, but over there.', next: 'a2' }, { text: 'What’s in the sacks?', next: 'a3' }, { text: 'I’ll just watch.' }] },
    a2: { text: 'That’s the burn! Now carry it back. Nine marks a month. Bring your own towel.' },
    a3: { text: 'Weight.', options: [{ text: 'What sort?', next: 'a4' }] },
    a4: { text: 'Heavy. Look, people used to do this for nothing, all day, and they were miserable. Now they pay me, and they’re still miserable, but they’ve got goals.' },
    f1: { text: 'Welcome to Toil! Pick up a sack. Carry it over there.', options: [{ text: 'Would you write down that it’s better here?', next: 'f2' }, { text: 'In a minute.', next: 'a1' }] },
    f2: { text: 'Better? It’s the BEST. I was a porter on Ambry docks. I carried sacks twelve hours a day, and nobody looked at me once. Now look! They clap!', options: [{ text: 'So it’s better.', next: 'f3' }] },
    f3: { text: 'They clap. But there was always a ship, before. You’d get to the end, and you’d turn round, and there’d be a whole ship, full. And you’d done it.', next: 'f4' },
    f4: { speaker: 'narrator', text: 'He looks at the sacks. There are six. They’ve been up and down this room four thousand times. He writes, very hard: YOU CAN GET A LOT OF IT.', effect: say(1) },
    z1: { text: (g) => (g.flag('mbMill') === 'secret' ? 'Membership’s up! They say it feels heavier lately. I’ve told them that’s progress.' : 'That’s FLOUR they’re making! Look at them! They’re stopping behind to watch it come out!') },
  },
};
const flatt: DialogueTree = {
  start: (g) => (wants(2)(g) ? 'f1' : at(g, 'mbShelf') === 'flatt' ? 'p1' : g.flag('mbShelfEnd') ? 'z1' : 'a1'),
  nodes: {
    a1: { text: 'Flatt and Sons. I’m the Sons. Follow the arrows, please. There’s one way in, and there’s one way out, and everything’s in between.', options: [{ text: 'I only want a lamp.', next: 'a2' }, { text: 'Can I see what you’ve got?', effect: (g) => g.openShop('mb_flatts') }, { text: 'I’ll follow the arrows.' }] },
    a2: { text: 'Lamps are at the end. You’ll pass a few things. People come in for a lamp, and they go home with a lamp, and a table, and a different idea of who they are.' },
    f1: { text: 'Flatt and Sons. Follow the arrows, please.', options: [{ text: 'I need you to write down that it’s better here.', next: 'f2' }, { text: 'Which arrows?', next: 'a1' }] },
    f2: { text: 'Is it? I’ve not been outside since the spring. I got as far as Kitchens.', next: 'f3' },
    f3: { text: 'My father made a chair in a week. It was a good chair, and he sold it, and he never saw it again. I can make four hundred, if other people do the last bit. So that’s four hundred, against one.', options: [{ text: 'And is it better?', next: 'f4' }] },
    f4: { speaker: 'narrator', text: 'He sits down to think. You notice what he’s sitting on. It’s old, and it’s got a cushion, and there isn’t a label on it anywhere. He writes: I EXPECT IT IS.', effect: say(2) },
    p1: { text: 'Can I help you? Kitchens are behind you. Everything’s behind you, by now.', options: [{ text: 'There’s a peg missing from every box.', next: 'p2' }] },
    p2: { text: 'Is there? That’ll be the packing.', options: [{ text: 'Every box, Mr Flatt.', next: 'p3' }] },
    p3: { speaker: 'narrator', text: 'He opens the drawer of the desk, and he takes out a jar. It’s the kind you’d keep plums in. It’s full to the top with little wooden pegs.', next: 'p4' },
    p4: { text: 'When my father sold a chair, he never saw them again. Not one. I thought, if there was something missing, they’d have to come back. And we could have a talk.', options: [{ text: 'Do they?', next: 'p5' }] },
    p5: { text: 'They come and shout. But they do come. You’d better have that. He’s been very patient, that man in Bedroom Twelve. I sometimes leave him a biscuit.', effect: (g) => { g.give('mb_pegs', 1); g.setStage('mbShelf', 'choose'); } },
    z1: { text: 'They’ve all got every peg in, now. It’s ever so quiet. One lady came back to show me her table. She’d brought it with her!' },
  },
};
const pinch: DialogueTree = {
  start: () => 'a1',
  nodes: {
    a1: { text: 'GRABBIT AND GO, WHAT DO YOU WANT?', options: [
      { text: 'I’m right here.', next: 'a2' }, { text: 'Have you got any work?', next: 'w1' }, { text: 'What’s on the menu?', effect: (g) => g.openShop('mb_grabbit') }, { text: 'Nothing.' },
    ] },
    a2: { text: 'So you are. They don’t usually get down. You want to shout in the tube, go round the back, and then I hand it you. It saves you forty steps.', options: [{ text: 'It’s ninety, to go round.', next: 'a3' }] },
    a3: { text: 'Your HORSE does those.' },
    w1: { text: (g) => (g.flag('mbPies') ? 'Another round? Same again. Three doors in Meadow View, and it’s hot, or it’s free.' : 'I’ve three pies for Meadow View, and nobody to run them. It’s hot, or it’s free. That’s painted on the sign, so we’ve got to.'), options: [
      { text: 'I’ll take them.', effect: (g) => { g.betterRound?.(); } }, { text: 'Which house?', next: 'w2' }, { text: 'Not me.' },
    ] },
    w2: { text: 'They’re numbered. Look at the number. They’re all the same house, so don’t go by the door, or the roof, or the plant. Ask anybody who lives there. No, don’t. They don’t know either.', options: [{ text: 'Give me the pies.', effect: (g) => { g.betterRound?.(); } }, { text: 'I’d rather not.' }] },
  },
};
const lucius: DialogueTree = {
  start: () => 'a1',
  nodes: {
    a1: { text: 'You’re looking for a house. I can always tell.', options: [{ text: 'I’m looking at the model.', next: 'a2' }, { text: 'I’ve got one.', next: 'a4' }, { text: 'I’m not.' }] },
    a2: { text: 'Meadow View. Ten individual homes. They’re individual, because there’s ten of them.', options: [{ text: 'Is there a meadow?', next: 'a3' }] },
    a3: { text: 'There was. That’s where we put the houses. And you could see it from there, so that’s your view.' },
    a4: { text: 'How many rooms? No, don’t tell me. It’s too many. Or it isn’t enough. I can help with either.' },
  },
};
const otho: DialogueTree = {
  start: () => 'a1',
  nodes: {
    a1: { text: 'Good day. Cover your mouth, and whisper me your secret word.', options: [{ text: '[Whisper] Money.', next: 'a2' }, { text: '[Whisper] Are you all right in there?', next: 'a5' }, { text: 'I haven’t got one.', next: 'a3' }] },
    a2: { text: 'That’s everybody’s. I’ll ask you again, and we’ll say you got it right. How much?', options: [{ text: 'How much have you got?', next: 'a4' }, { text: 'I’d like to see my balance.', next: 'a6' }, { text: 'Never mind.' }] },
    a3: { text: 'Then I can’t know that it’s you. I’m sorry. I can see that it’s you. But I can’t KNOW.' },
    a4: { text: 'It’s thirty-one marks, till Friday. They’ll be pleased you asked. It’s mostly people with their elbow on the shelf, eating a pie.' },
    a5: { speaker: 'narrator', text: 'Nothing happens for a moment. Then the wall breathes out.', next: 'a7' },
    a7: { text: 'That’s very nice of you. I’ve a chair, and there’s a door round the back. I’m home by six. People think I live in here. They say goodnight to the wall. I like it, though. I always say it back.' },
    a6: { speaker: 'narrator', text: (g) => `There’s a rustling, and a small piece of paper comes out of the hole. It says: ${g.marks > 2000 ? 'MORE THAN ME.' : g.marks > 200 ? 'YOU’LL BE ALL RIGHT.' : 'OH DEAR.'}` },
  },
};

// ================================================================ The streets

const constance: DialogueTree = {
  start: (g) => (at(g, 'mbRed') === 'three' && !g.flag('mbAmb3') ? 'r1' : 'a1'),
  nodes: {
    a1: { text: 'You can’t stand there.', options: [{ text: 'I’m only standing.', next: 'a2' }, { text: 'Where can I stand?', next: 'a3' }, { text: 'I’m moving.' }] },
    a2: { text: 'That’s what it’s called, yes. I’ll let you off. I’ve written it out now, though, so you’d better have it.', options: [{ text: '[Take the ticket]', next: 'a4' }] },
    a3: { text: 'There’s a place. It’s over by the quay. It’s taken.' },
    a4: { speaker: 'narrator', text: (g) => (jokes.ticket ? 'It says: STANDING. AGAIN.' : 'It says: STANDING. Under “Any other remarks” she’s put: Nice boots.'), effect: (g) => { bump('ticket'); } },
    r1: { text: 'You can’t stand there.', options: [{ text: 'What did you do, when it was amber?', next: 'r2' }, { text: 'I’m moving.' }] },
    r2: { text: 'I don’t see what that’s got to do with parking.', next: 'r3' },
    r3: { speaker: 'narrator', text: 'She puts her pencil away. It takes her two goes to find the pocket.', next: 'r4' },
    r4: { text: 'They’ve just stopped shouting because it’s red, or they haven’t started yet because it’s green. And there’s three seconds, and it goes quiet. You could hear the sea. I used to breathe in.', options: [{ text: 'And now?', next: 'r5' }] },
    r5: { text: 'Now I do it at home.', effect: ambered(3) },
  },
};
const hal: DialogueTree = {
  start: (g) => (end(g) === 'shut' ? 'z1' : 'a1'),
  nodes: {
    a1: { text: 'We’ve got somebody IN! Listeners, there’s a person in! What are you wearing? No, they can’t see. Say what you’re wearing.', options: [{ text: 'Is this going out?', next: 'a2' }, { text: '[Back away]' }] },
    a2: { text: 'It’s all going out. It’s a pipe. It doesn’t stop. We’ve tried putting a cork in, and we got letters. Is soup a drink?', options: [{ text: 'Yes.', next: 'a3' }, { text: 'No.', next: 'a3' }] },
    a3: { text: 'There you have it! That’s a hundred and six to a hundred and six. We’ll never settle this. We’ve jobs for life, Bett.' },
    z1: { text: 'They’ve asked us to stop. So we sit here. It turns out we’ve been married nine years. I thought that was a bit we did.' },
  },
};
const bett: DialogueTree = { start: (g) => (end(g) === 'shut' ? 'z1' : 'a1'), nodes: {
  a1: { text: 'Don’t mind Hal. He talks like that at home. We’ve got a little pipe in the kitchen.' },
  z1: { text: 'He told me about his day. It was in here, with me. But I let him tell it.' },
} };
const tib: DialogueTree = {
  start: () => 'a1',
  nodes: {
    a1: { text: 'At the next corner, turn left.', options: [{ text: 'Who are you?', next: 'a2' }, { text: 'Where’s Head Office?', next: 'h1' }, { text: 'Where’s the Hall of Listening?', next: 'h2' }, { text: 'Where’s Meadow View?', next: 'h3' }, { text: 'I know where I’m going.', next: 'a3' }] },
    a2: { text: 'I’m the way-boy. You hire me, and I sit behind you, and I say where to go. It’s a mark an hour. I’ve never been wrong. I’ve been to the bottom of the harbour, and I wasn’t wrong.' },
    a3: { text: 'Turn round when you can. Turn round when you can. Turn round when you can.' },
    h1: { text: 'Up Better Street. At the Lights, turn right. You’ll be in a queue. Get out and walk. It’s the tall one with the M.', effect: (g) => g.markOnMap(MB.x + 61, MB.z + 9, 'Head Office') },
    h2: { text: 'Up Better Street. Past the Lights. It’s on the right, behind everybody.', effect: (g) => g.markOnMap(MB.x + 24, MB.z + 12, 'The Hall of Listening') },
    h3: { text: 'Left before the stripes, and straight on. Your house is on the right. It’s also on the left.', effect: (g) => g.markOnMap(MB.x - 64, MB.z + 60, 'Meadow View') },
  },
};
const peony: DialogueTree = {
  start: () => 'a1',
  nodes: {
    a1: { text: 'You didn’t come in through the hedge.', options: [{ text: 'I used the door.', next: 'a2' }, { text: 'Who’s in the hedge?', next: 'a3' }] },
    a2: { text: 'People don’t. Would you like to sit down? I’ve got eleven chairs. I don’t know why I’ve got eleven chairs.', options: [{ text: 'What do you do?', next: 'a4' }, { text: 'I can’t stop.' }] },
    a3: { text: 'That’s Pip. He sketches me, and they put it in the paper. “Peony Grace buys a leek.” I didn’t even want a leek. I’d gone out for a walk, and I panicked.' },
    a4: { text: 'I was in a play. I came on, and I said, “My lord, the carriage,” and I went off. They clapped for some reason, so they gave me a house. I’ve been waiting for somebody to ask for it back.', options: [{ text: 'Were you good?', next: 'a5' }] },
    a5: { text: 'I think I was. There wasn’t very much of it. Would you hear me do it?', options: [{ text: 'Go on.', next: 'a6' }] },
    a6: { speaker: 'narrator', text: 'She goes out, and she shuts the door. Then she comes in. “My lord,” she says, “the carriage.” You find you’re halfway to the door, to see to the horses.' },
  },
};
const pip: DialogueTree = { start: () => 'a1', nodes: {
  a1: { text: 'Shh. I’m a hedge.', options: [{ text: 'You’re drawing in her windows.', next: 'a2' }, { text: 'Carry on, hedge.' }] },
  a2: { text: 'I do landscapes! I do! Nobody buys those. I did one of the sea, and the paper said, “Who’s this?”', options: [{ text: 'Draw the sea again.', next: 'a3' }, { text: 'Find somebody else’s hedge.', next: 'a3' }] },
  a3: { speaker: 'narrator', text: 'The hedge thinks about it. “She waved at me once,” it says. “I didn’t draw that one. It seemed rude.”' },
} };
const arr: Record<string, DialogueTree> = { mb_stubbs: stubbs, mb_dot: dot, mb_ivy: ivy, mb_cattell: waiting, mb_moxon: moxon, mb_joss: joss, mb_brick: brick, mb_flatt: flatt, mb_pinch: pinch, mb_lucius: lucius, mb_otho: otho, mb_constance: constance, mb_hal: hal, mb_bett: bett, mb_tib: tib, mb_peony: peony, mb_pip: pip };

// ================================================================ The quest

const quests: Record<string, QuestDef> = {
  [Q]: {
    id: Q, name: 'Terms and Conditions', region: 'serra', depth: 'quest',
    notes: (g, s) => ({
      form: g.flag('mbForm') ? 'Clause 812 says that if I ask the Founder to his face whether it’s better, he’s got to tell me the truth. To get in to him, I want three people to write down that it is.' : 'Dot Pell’s nine, and she’s the only person who’s ever read the Terms and Conditions. Clause 812 says that the Founder has to tell the truth, if anybody asks him. He’s in a meeting, at the top of Head Office.',
      top: '“It’s certainly hot.” “You can get a lot of it.” “I expect it is.” Nobody’s said that it’s better. I’ve got the form, though. He’s on the top floor.',
      choose: 'He’s been in a meeting with a jigsaw for eleven years. He says it’s quicker. He’s asked me what I’d do.',
      dot: 'Dot’s waiting to hear what he said.',
      done: end(g) === 'shut' ? 'It says WORSE on the Hill again. Dot’s mum is out of the Hall, and she’s being told exactly how long it was.' : end(g) === 'slow' ? 'Nothing works in Much Better on a Thursday. They’ve taken down the MUCH.' : 'The Founder’s gone to see his daughter. He’s taking the slow way. Dot’s written a clause of her own.',
    } as Record<string, string>)[s ?? ''] ?? '',
    objectives: (g, s) => (s === 'form' ? (!g.flag('mbForm') ? [{ text: 'See Ivy Tranter, at the bottom of Head Office', marker: 'mb_ivy' }]
      : [{ text: 'Ask Joss, at Kettle’s', marker: 'mb_joss', done: !!g.flag('mbSaid1') }, { text: 'Ask Brick Hallam, at Toil', marker: 'mb_brick', done: !!g.flag('mbSaid2') }, { text: 'Ask Mr Flatt, in the furniture', marker: 'mb_flatt', done: !!g.flag('mbSaid3') }])
      : s === 'top' ? [{ text: 'Climb Head Office, and ask the Founder whether it’s better', marker: 'mb_moxon' }]
      : s === 'choose' ? [{ text: 'Tell the Founder what you’d do', marker: 'mb_moxon' }]
      : s === 'dot' ? [{ text: 'Tell Dot, at Arrivals', marker: 'mb_dot' }] : []),
    marks: (g, s): Marks => (!s ? { mb_dot: '!' } : s === 'form' ? (!g.flag('mbForm') ? { mb_ivy: '?' } : { ...(g.flag('mbSaid1') ? {} : { mb_joss: '?' as const }), ...(g.flag('mbSaid2') ? {} : { mb_brick: '?' as const }), ...(g.flag('mbSaid3') ? {} : { mb_flatt: '?' as const }) }) : s === 'top' || s === 'choose' ? { mb_moxon: '?' } : s === 'dot' ? { mb_dot: '?' } : {}),
    walk: { cast: ['mb_dot', 'mb_ivy', 'mb_joss', 'mb_brick', 'mb_flatt', 'mb_moxon'] },
  },
};

// ================================================================ People, things and what's for sale

const L = {
  stubbs: look({ frame: 'f', skin: '#c89070', hair: '#8a8480', hairStyle: 2, tunic: '#2f4a7a', trim: '#e8c24a', hat: 'cap', hatColor: '#2f4a7a', build: 1.14, age: 0.6, lashes: true }),
  dot: look({ frame: 'f', skin: '#e0b494', hair: '#a0522a', hairStyle: 6, freckles: true, tunic: '#e0702a', trim: '#f4efe2', trousers: '#4a6a5a', build: 0.78, height: 0.72, age: 0, lashes: true }),
  ivy: look({ frame: 'f', skin: '#a8704c', hair: '#2a201c', hairStyle: 2, tunic: '#f4efe2', trim: '#c89a3a', trousers: '#2c3038', build: 0.96, age: 0.34, lashes: true }),
  cattell: look({ skin: '#dcb498', hair: '#e8e4da', facial: 2, tunic: '#f4f0e4', trim: '#8a8478', trousers: '#5a5448', build: 0.9, age: 0.9 }),
  moxon: look({ skin: '#d8a888', hair: '#f0ece2', facial: 3, tunic: '#5a2a3a', trim: '#e0b040', trousers: '#3a3430', boots: '#c8a070', build: 0.94, age: 0.94 }),
  joss: look({ skin: '#b8805a', hair: '#1e1814', hairStyle: 1, tunic: '#1f5a48', trim: '#f0e2c0', apron: true, build: 0.9, age: 0.18 }),
  brick: look({ skin: '#8a5a3c', hair: '#1a1614', facial: 1, tunic: '#ff7a3a', trim: '#1c1c20', trousers: '#1c1c20', build: 1.4, height: 1.08, age: 0.3, hat: 'band', hatColor: '#f4efe2' }),
  flatt: look({ skin: '#e0b898', hair: '#c8c0b0', tunic: '#1e4f9a', trim: '#ffd23a', trousers: '#1e4f9a', build: 0.98, age: 0.72 }),
  pinch: look({ skin: '#dca888', hair: '#b8522e', hairStyle: 1, freckles: true, tunic: '#c8322a', trim: '#ffe08a', hat: 'cap', hatColor: '#ffe08a', apron: true, build: 0.84, age: 0.1 }),
  lucius: look({ skin: '#d0a080', hair: '#3a2a20', facial: 1, tunic: '#2e3a30', trim: '#d8c27a', trousers: '#2e3a30', build: 1.06, age: 0.42 }),
  otho: look({ skin: '#d8b090', hair: '#6a5a4a', tunic: '#2f4a7a', trim: '#f4ead0', build: 0.9, age: 0.5 }),
  constance: look({ frame: 'f', skin: '#e0b090', hair: '#4a3020', hairStyle: 2, tunic: '#2c3038', trim: '#e8c24a', hat: 'cap', hatColor: '#2c3038', build: 1.04, age: 0.46, lashes: true }),
  hal: look({ skin: '#c8906a', hair: '#5a3a24', facial: 1, tunic: '#4a2a6a', trim: '#ffe6a0', build: 1.16, age: 0.4 }),
  bett: look({ frame: 'f', skin: '#9a6a48', hair: '#2a1e18', hairStyle: 4, tunic: '#ffe6a0', trim: '#4a2a6a', trousers: '#4a2a6a', build: 1.02, age: 0.38, lashes: true }),
  tib: look({ skin: '#a8744e', hair: '#1e1814', tunic: '#3a86b8', trim: '#ffffff', build: 0.8, height: 0.78, age: 0.02 }),
  peony: look({ frame: 'f', skin: '#8a5a40', hair: '#1a1412', hairStyle: 4, tunic: '#f4efe2', trim: '#d8a84a', trousers: '#f4efe2', lashes: true, build: 0.94, height: 1.04, age: 0.24, hat: 'circlet', hatColor: '#d8a84a' }),
  pip: look({ skin: '#dcb498', hair: '#5a7a3a', tunic: '#4a6a34', trim: '#3a5a2a', trousers: '#4a6a34', hat: 'garland', hatColor: '#4a7a34', build: 0.86, age: 0.2 }),
};
const top = headY(6), kettle = (from: number, to: number, p: [number, number, number], f: [number, number]) => ({ from, to, at: [p[0], p[2]] as [number, number], y: p[1], face: f, anim: 'idle' as const });
const npcs: NpcDef[] = [
  who('mb_stubbs', 'Clemency Stubbs', 'Arrivals', L.stubbs, X(-6.3, 103.1), face(-6.3, 110), ['Next!', 'Keep to the ropes, please.']),
  who('mb_dot', 'Dot Pell', 'Waiting for her mum', L.dot, X(6.3, 108.6), face(4.5, 108.4), ['Clause 1,106. That’s about gravy.', 'You’re standing on ducks.']),
  who('mb_ivy', 'Ivy Tranter', 'Head Office', L.ivy, X(64.5, -6.5), face(64.5, 0), ['He’s in a meeting.']),
  who('mb_cattell', 'Mr Cattell', 'Waiting, fourth floor', L.cattell, X(63.4, 2.4, headY(3)), face(60, 1.5), ['They move you up.']),
  who('mb_moxon', 'Barnaby Moxon', 'The Founder', L.moxon, X(MOXON.u - 3.4, 2.2, top), face(MOXON.u - 1, 2.4), ['I’m in a meeting.']),
  { land: 'serra', id: 'mb_joss', name: 'Joss Tipple', title: 'Kettle’s (all of them)', look: L.joss, schedule: [kettle(5, 12, X(21.6, 75.2), face(12, 75.2)), kettle(12, 17, X(-22.9, -31), face(-14, -31)), kettle(17, 5, X(46.5, 2.2), face(46.5, 10))], barks: ['Name?', 'I’ve just got to pop over the road.'] } as NpcDef,
  who('mb_brick', 'Brick Hallam', 'Toil', L.brick, X(-19.6, 4), face(-14, 5), ['And over there. And back.', 'That’s a sack! Well done!']),
  who('mb_flatt', 'Anselm Flatt', 'Flatt & Sons', L.flatt, X(18.4, 59.4), face(14, 61.4), ['Follow the arrows, please.']),
  who('mb_pinch', 'Pinch Morley', 'The hatch, Grabbit & Go', L.pinch, X(-25.6, 75.9), face(-30, 75.9), ['HOT, OR IT’S FREE!', 'WHO ORDERED A SALAD?']),
  who('mb_lucius', 'Lucius Grander', 'Grander & Grander', L.lucius, X(-21.5, -22.9), face(-14, -22.9), ['They’re going fast. They’re identical, but they’re going fast.']),
  who('mb_constance', 'Constance Fine', 'Parking', L.constance, X(7.4, 41.4), face(4, 40.6), ['You can’t leave that there.', 'Two minutes. I’ve got a glass.']),
  who('mb_hal', 'Hal Onions', 'The Pipe', L.hal, X(-44.4, -28.4, MB.y + 15), face(-43.5, -31), ['And we’re back. We didn’t go anywhere.']),
  who('mb_bett', 'Bett Onions', 'The Pipe', L.bett, X(-41.4, -28.2, MB.y + 15), face(-43.5, -31), ['That was a song about a horse.']),
  who('mb_tib', 'Tib', 'Way-boy', L.tib, X(4.4, 117.4), face(0, 124), ['At the next corner, turn left.', 'You have arrived. No, not there.']),
  who('mb_peony', 'Peony Grace', 'You’ll know her from the play', L.peony, X(MB_PAD.u + 1.4, MB_PAD.v + 1.6, MB_PAD.y), face(MB_PAD.u, MB_PAD.v + 6), ['Is there somebody in that hedge?']),
  who('mb_pip', 'Pip Sallis', 'A hedge', L.pip, X(MB_PAD.u + 6.5, MB_PAD.v + 7.7, MB_PAD.y), face(MB_PAD.u, MB_PAD.v), ['Rustle.']),
];
/** What you can read, pull, try and be told off for. */
const thing = (id: string, u: number, v: number, label: string, use: (g: GameApi) => void, y = MB.y, radius = 2.2): WorldThing => ({ land: 'serra', id, x: MB.x + u, z: MB.z + v, y, label, radius, look: 'none', use });
const turns = (k: string, lines: string[]) => (g: GameApi) => { g.toast(lines[bump(k) % lines.length]); };
const things: WorldThing[] = [
  thing('mbWall', -12.7, -14.5, 'Ask the wall for money', (g) => g.playScene('mb_otho', { name: 'Otho Grice', title: 'The Bank in the Wall', look: L.otho })),
  thing('mbScroll', 4.5, 104, 'Read the Terms and Conditions', turns('mbReadN', ['“1. These are the terms. 2. Those are the conditions. 3. By reading clause 1, you have agreed to clause 3.”', '“6. No person shall be sad on the pavement. 7. In the event of rain, see clause 7.”', '“40. The Company may have your shoes. 41. Hats are at the hat’s own risk.”', '“200. The Company is not responsible for the ducks. 201. The ducks know what they did.”'])),
  thing('mbTill', 18.8, 33.9, 'Serve yourself', turns('mbTillN', ['You put your hand on the counter. “UNEXPECTED TURNIP,” says somebody underneath it.', '“PLEASE WAIT FOR ASSISTANCE.” A hand comes up with a bell in it, and rings it. Nobody comes. It’s their bell.', '“HAVE YOU BROUGHT YOUR OWN BAG?” You say yes. “WELL, GOOD FOR YOU.”'])),
  thing('mbMeter', 6.9, 38.5, 'Put a coin in the glass', (g) => { if (g.marks < 1) { g.toast('You haven’t got a coin. The sand runs out anyway.'); return; } g.addMarks(-1); turns('mbMeterN', ['You put a mark in, and turn the glass over. You’ve got four minutes. You haven’t got a cart.', 'The sand goes down. It’s rather nice to watch. You’ve paid for it, so you watch it.', 'Somebody’s scratched on the brass: I WAS HERE. And under it, from another hand: TOO LONG.'])(g); }),
  thing('mbSackT', -17.6, 6, 'Carry a sack to the other end', turns('mbSackN', ['You carry it to the other end. People clap. You’ve no idea what to do with your face.', 'You carry it back. You’ve now moved a sack no distance at all, and you’re out of breath.', 'You carry it there again. Somebody writes YOU? on the board, and then a 3.'])),
  thing('mbWindowT', 17.5, -6.2, 'Go up to Window One', turns('mbWinN', ['“Take a number.” You take a number. It’s 4,118. They’re on 6.', '“Have you tried Window Three?” You haven’t. “They’ll send you here.”', '“Could you hold on?” He puts a little wooden sign up. It says: SOMEBODY IS LISTENING. He goes away.'])),
  thing('mbStar', 10.5, -25, 'Look at the star in the pavement', turns('mbStarN', ['It says PEONY GRACE. Somebody’s left a leek on it.', 'The next one says A HORSE. It was very good in something.', 'This one only says MY MUM. Nobody will say who paid for it.']), MB.y, 2),
  thing('mbCoach', 8.6, 46, 'Wait for the public coach', turns('mbCoachN', ['You wait for the coach. It doesn’t come.', 'You go on waiting. A man joins you. “You just missed it,” he says. “I’ve missed it since I was a boy.”', 'Three go past at once, all empty, with the blinds down. Nobody waves.'])),
  thing('mbLift', HEAD.u0 + 12.4, 5.8, 'Take the lift', turns('mbLiftN', ['There’s a rope and a basket. A card on it says: IT’S ONLY ARTHUR. HE’S SEVENTY. PLEASE USE THE STAIRS.', 'You look up the shaft. Arthur waves.'])),
];
const food = (id: string, name: string, value: number, heal: number, a: string, b: string, desc: string, shape: ItemDef['icon']['shape'] = 'bread'): ItemDef => ({ id, name, kind: 'food', rarity: 'common', stack: true, value, icon: { shape, a, b }, heal, desc, stats: `Restores ${heal} health.` });
const items: ItemDef[] = [
  food('mb_cup', 'Cup with somebody’s name on it', 6, 24, '#f4ead0', '#b8743a', 'It’s brown, it’s hot, and it says BREAD on the side. You’re not called Bread.', 'jar'),
  food('mb_pie', 'Hot pie', 9, 44, '#e0a850', '#a8683a', 'It’s too hot to eat and too good to wait. Everybody in Much Better’s got no roof to their mouth.'),
  food('mb_bigpie', 'Pie, but larger', 15, 62, '#e0a850', '#8a4a2a', 'It’s the same pie. They’ve used a smaller box.'),
  food('mb_salad', 'Salad', 9, 12, '#6a9a4a', '#a8683a', 'There’s a leaf on top. Under the leaf there’s a pie.'),
  { id: 'mb_pegs', name: 'A jar of pegs', kind: 'quest', stack: false, value: 0, icon: { shape: 'jar', a: '#e8d8b0', b: '#a8743a' }, desc: 'One from every box that Flatt & Sons ever sold.' } as ItemDef,
];
const shops: Record<string, ShopDef> = {
  mb_kettles: { id: 'mb_kettles', name: 'Kettle’s', owner: 'mb_joss', stock: [{ item: 'mb_cup', price: 6 }], buyRate: () => 0.1, footer: () => 'There’s another one over the road, if you don’t like this one.' },
  mb_flatts: { id: 'mb_flatts', name: 'Flatt & Sons', owner: 'mb_flatt', stock: [{ item: 'furn_stool', price: 7 }, { item: 'furn_chair', price: 16 }, { item: 'furn_table', price: 26 }, { item: 'furn_bed', price: 42 }], buyRate: () => 0.3, footer: (g) => (g.flag('mbShelfEnd') ? 'All the parts. We’ve counted.' : 'All the parts. Almost.') },
  mb_grabbit: { id: 'mb_grabbit', name: 'Grabbit & Go', owner: 'mb_pinch', stock: [{ item: 'mb_pie', price: 9 }, { item: 'mb_bigpie', price: 15 }, { item: 'mb_salad', price: 9 }], buyRate: () => 0.1, footer: () => 'Hot, or it’s free. It’s always hot.' },
};

export const MUCH_BETTER_CONTENT: RegionContent = { id: 'muchBetter', npcs, quests, things, items, shops, dialogue: arr };
