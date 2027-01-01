import type { DialogueTree, DNode, GameApi } from '../../game/api';
import type { Appearance } from '../../entities/humanoid';
import { at, hook, type Marks } from './kit';
import type { RegionContent } from './types';
import type { QuestDef } from '../quests';
import type { NpcDef } from '../npcs';
import type { ItemDef } from '../items';
import type { WorldThing } from '../places_regional';
import { SCALE, YARD } from '../worksTime';

// One for the Raddle Barrens and one for the Sunder (OWED 6). Where everything stands is data/worksTime.ts; what shows is data/storyProps.ts.
//
// rdTen, TEN TO SIX (Harrowgate Works). The coach is on time at every stop in the Counties but one. It's been ten minutes late at Harrowgate for eleven
//   years, and the Charter's timekeeper has sacked four drivers. Every clock in the Works is ten minutes fast. Enos Dando blows the hooter. Eleven years
//   ago the roof came down in No. 2 at five to six, with six men under it putting their coats on, and he'd had the cord in his hand, and it wasn't six
//   yet. Now he pulls it when he first thinks of it. He thinks nobody's noticed. The whole town set its clocks on so that he'd never find out.
//       clocks -> corrie -> enos -> choose (`rdTenEnd` = 'six' | 'local' | 'watch') -> done
//
// snStones, SIXTEEN UP, FIFTEEN DOWN (Liftwick). The lift charges by weight. Feliu Comas goes up at sixteen stone and comes down at fifteen, every day.
//   He's got stones in his coat. He was there when the Solers' house went up, and he got hold of the gatepost; now his son's bought it, and he's holding
//   it down. His daughter-in-law takes them back again on Sundays. It's the same eleven stones. The slab stopped rising at midsummer on its own.
//       ask -> up -> merce -> choose (`snStonesEnd` = 'told' | 'keep' | 'stay') -> done

const TE = 'rdTen', ST = 'snStones';
const teEnd = (g: GameApi) => String(g.flag('rdTenEnd') ?? ''), stEnd = (g: GameApi) => String(g.flag('snStonesEnd') ?? '');
const finishT = (g: GameApi, e: 'six' | 'local' | 'watch') => { g.take('rd_watch', 1); g.setFlag('rdTenEnd', e); g.setStage(TE, 'done'); g.addMarks(220); g.addXp('melee', 4200); g.give('rd_timetable', 1); };
const finishS = (g: GameApi, e: 'told' | 'keep' | 'stay') => { g.setFlag('snStonesEnd', e); g.setStage(ST, 'done'); g.addMarks(210); g.addXp('melee', 5600); g.give('sn_stone', 1); };
const CLOCKS = ['rdClk0', 'rdClk1', 'rdClk2'];
const looked = (g: GameApi) => CLOCKS.filter((c) => g.flag(c)).length;

// ================================================================ Ten to Six

const lockyer: DialogueTree = {
  start: (g) => { const s = at(g, TE); return !s ? 'l1' : s === 'choose' ? 'b1' : s === 'done' ? 'z' : 'w'; },
  nodes: {
    l1: { speaker: 'narrator', text: 'A man in a Charter coat’s standing in the gateway with a watch in each hand. He looks at one, and then he looks at the other.', next: 'l2' },
    l2: { text: 'What time would you say it was?', options: [{ text: 'Which one’s right?', next: 'l3' }, { text: 'I don’t carry a watch.', next: 'l4' }] },
    l3: { text: 'They both are. That’s what’s so upsetting.', next: 'l5' },
    l4: { text: 'No. I don’t think I shall, after this.', next: 'l5' },
    l5: { text: 'The coach leaves Ansbury to the minute. It’s on time at every stop in the Counties. Then it gets here, and it’s ten minutes late.', options: [{ text: 'Then it’s a slow bit of road.', next: 'l6' }] },
    l6: { text: 'It leaves here ten minutes late, and it’s on time at the next one. I’ve ridden on it. I had my eyes open the whole way.', next: 'l7' },
    l7: { text: 'It’s eleven years now. I’ve had to sack four drivers.', next: 'l8' },
    l8: { text: 'Would you have a look round for me? I’m from head office. They all stop talking.', options: [{ text: 'What am I looking for?', next: 'l9' }, { text: 'Not today.' }] },
    l9: { text: 'Ten minutes.', next: 'l10' },
    l10: { speaker: 'narrator', text: 'He gives you one of the watches. He doesn’t like doing it.', effect: (g) => { g.give('rd_watch', 1); g.setStage(TE, 'clocks'); } },
    w: { text: 'That’s Ansbury time, on there. Don’t wind it. It’s just been wound.' },

    b1: { text: 'Well? Have you found them?', options: [
      { text: 'The coach isn’t late. The whole town’s early.', next: 'b2' },
      { text: 'It’s your watches. They’re ten minutes slow.', next: 'v1', moral: { id: 'rdTen:watch', tr: { deception: 3, loyalty: 1 }, npc: { corrie: 10, rd_enos: 5 }, note: 'Told the Charter’s timekeeper that it was Ansbury that was wrong.', fame: 'put every clock in Ansbury wrong', spread: 'local' }, effect: (g) => finishT(g, 'watch') },
      { text: 'I’m still looking.' },
    ] },
    b2: { text: 'Early?', options: [{ text: 'Every clock in it. They’ve done it on purpose.', next: 'b3', moral: { id: 'rdTen:local', a: 1, tr: { honesty: 3 }, npc: { rd_lockyer: 15, corrie: -5 }, note: 'Told the Charter’s timekeeper about No. 2. He’s put it in the timetable.' }, effect: (g) => finishT(g, 'local') }] },
    b3: { speaker: 'narrator', text: 'You tell him about No. 2, and the cord, and the clocks. He winds his watch while you do it. It doesn’t want winding.', next: 'b4' },
    b4: { text: 'They told me they were on time. All four of them. One of them cried.', next: 'b5' },
    b5: { speaker: 'narrator', text: 'He gets out the timetable, and leans it on the gatepost. He crosses something out. He’s got very small writing.', next: 'b6' },
    b6: { speaker: 'narrator', text: '“HARROWGATE WORKS. Arr. 6.00,” it says. And under that, “5.50 elsewhere.”', next: 'b7' },
    b7: { text: 'There. Now it’s allowed.' },
    v1: { text: 'Both of them?', options: [{ text: 'You set them by the same clock.', next: 'v2' }] },
    v2: { speaker: 'narrator', text: 'It comes up him slowly, like a bath.', next: 'v3' },
    v3: { text: 'The Minster clock. It’s the Minster that’s wrong! Do you know, it never once crossed my mind.', next: 'v4' },
    v4: { speaker: 'narrator', text: 'He goes off to put it right. By the end of the week the coach is on time at Harrowgate Works, and ten minutes late everywhere else.' },

    z: { text: (g) => (teEnd(g) === 'six' ? 'It came in on the stroke. Nobody can tell me why. I’ve written to all four of the drivers, and I’ve decided I don’t want to know.'
      : teEnd(g) === 'local' ? 'I’ve written to the four of them. Three are coming back. The other one’s written me a letter, and I shan’t be reading it out.'
      : 'It’s very much better here. It’s the other thirty-one stops that are late now. I’ve had to let two more go.') },
  },
};

const corrieTen: Record<string, DNode> = {
  tt1: { text: 'That’s a Charter watch. Who’s given you that?', options: [{ text: 'It’s ten minutes behind your clocks. All of them.', next: 'tt2' }] },
  tt2: { text: 'Then it’s slow. They go slow, here. It’s the dust.', options: [{ text: 'There’s a card in the sick bay clock. It’s got your initials on.', next: 'tt3' }] },
  tt3: { speaker: 'narrator', text: 'She doesn’t look round. But she doesn’t look round very carefully, and it’s the hooter that she’s not looking at.', next: 'tt4' },
  tt4: { text: 'Are they going to make us pay it back?', options: [{ text: 'They only want to know why the coach is late.', next: 'tt5' }] },
  tt5: { text: 'We come in ten minutes early as well, you know. Of a morning. Nobody asked us to. We thought it was fair.', next: 'tt6' },
  tt6: { text: 'You’d better ask Enos. You’ll have to shout. But you don’t say anything about the clocks. He doesn’t know.', options: [{ text: 'What doesn’t he know?', next: 'tt7' }] },
  tt7: { text: 'That we do.', effect: (g) => g.setStage(TE, 'enos') },
};

const enos: DialogueTree = {
  start: (g) => { const s = at(g, TE); return s === 'enos' ? 'e1' : s === 'choose' ? 'q1' : s === 'done' ? 'z' : 'hi'; },
  nodes: {
    hi: { text: 'You’ll have to speak up. I’ve stood next to this for forty years.' },
    e1: { speaker: 'narrator', text: 'He’s polishing a brass hooter the size of a coal bucket. You say good morning. You say it again.', next: 'e2' },
    e2: { text: 'You’ll have to speak up!', options: [{ text: 'WHAT TIME DO YOU BLOW IT?', next: 'e3' }] },
    e3: { text: 'Six. Six and six.', options: [{ text: 'THE CHARTER MAKES IT TEN TO.', next: 'e4' }] },
    e4: { speaker: 'narrator', text: 'He stops polishing. He has a look round the yard, to see if anybody heard. They’re all very busy.', next: 'e5' },
    e5: { text: 'You’ll not say anything.', next: 'e6' },
    e6: { text: 'It was No. 2. It’s eleven years, in March. I’d got the cord in my hand, and it said five to. And I thought, they’ll be getting their coats on.', next: 'e7' },
    e7: { text: 'I thought, I could pull it now. Nobody’d mind. And I thought, no, Enos. It’s not six.', next: 'e8' },
    e8: { speaker: 'narrator', text: 'He goes over the same bit of brass again.', next: 'e9' },
    e9: { text: 'There were six of them. They’d have been up in the yard.', next: 'e10' },
    e10: { text: 'So now I pull it when I first think of it.', options: [{ text: 'AND NOBODY’S NOTICED?', next: 'e11' }] },
    e11: { text: 'I thought I’d have my cards by the Friday. But no. It’s a funny thing. There’s not a clock in this place that’s right. I keep telling Lewin.', effect: (g) => g.setStage(TE, 'choose') },

    q1: { text: 'You’re not going to tell them, are you?', options: [
      { text: 'THEY KNOW, ENOS. THEY’VE ALWAYS KNOWN.', next: 'w1', moral: { id: 'rdTen:six', a: 3, tr: { honesty: 2, compassion: 2 }, rep: { harrowgate: 3 }, npc: { rd_enos: 20, corrie: 10 }, note: 'Told Enos Dando that they’d always known. He blew it at six.', fame: 'got the hooter at Harrowgate Works blown at six', spread: 'local' }, effect: (g) => finishT(g, 'six') },
      { text: 'NO.', next: 'q2' },
    ] },
    q2: { text: 'You what?' },
    w1: { text: 'Who does?', options: [{ text: 'LOOK AT THE CLOCK.', next: 'w2' }] },
    w2: { speaker: 'narrator', text: 'He looks at the clock in the yard. He looks at it for a long time. You can see him getting there.', next: 'w3' },
    w3: { text: 'They come in early, of a morning. I thought they were just keen.', next: 'w4' },
    w4: { speaker: 'narrator', text: 'That night it gets to ten to six, and he’s got the cord in his hand, and he doesn’t pull it.', next: 'w5' },
    w5: { speaker: 'narrator', text: 'Nobody’s told them. But they’ve come up anyway. There’s three hundred of them stood in the yard with their coats on, looking up at him.', next: 'w6' },
    w6: { speaker: 'narrator', text: 'They wait with him. It’s a very long ten minutes. And at six o’clock, he pulls it.' },

    z: { text: (g) => (teEnd(g) === 'six' ? 'I get the cord in my hand, and I think, now. And then I think, no, they’re up. I can see them. They’re all stood there.'
      : teEnd(g) === 'local' ? 'There’s a man from the Charter says it is six. He’s got it in writing. So I was right, all along. I’ve told Lewin.'
      : 'You’ve not said anything? No. I’d have heard.') },
  },
};

// ================================================================ Sixteen Up, Fifteen Down

const gual: DialogueTree = {
  start: (g) => { const s = at(g, ST); return !s ? 'g1' : s === 'done' ? 'z' : 'w'; },
  nodes: {
    g1: { speaker: 'narrator', text: 'There’s a scale by the lift that would do for a cow. The young man next to it puts his pen down as soon as he sees you.', next: 'g2' },
    g2: { text: 'Would you get on that for me?', options: [{ text: 'All right.', next: 'g4' }, { text: 'Why?', next: 'g3' }] },
    g3: { text: 'I want to see if it’s broken.', next: 'g4' },
    g4: { speaker: 'narrator', text: 'You get on. He slides a weight along. He looks at the weight, and he looks at you, and he looks disappointed.', next: 'g5' },
    g5: { text: 'No. That’s what you are. It’s not broken, then.', options: [{ text: 'What’s the matter?', next: 'g6' }] },
    g6: { text: 'It’s so much a stone, on the lift. I weigh them going up, and I weigh them coming down. And there’s a man called Feliu Comas.', next: 'g7' },
    g7: { text: 'He goes up at sixteen stone. He comes down at fifteen.', options: [{ text: 'So he’s lost a bit of weight.', next: 'g8' }] },
    g8: { text: 'Every day. Since March. I’ve added it up. He ought to have been gone by Easter.', next: 'g9' },
    g9: { text: 'That’s him there. Would you ask him? I’m not allowed to. It’s personal.', options: [
      { text: 'I’ll ask him.', effect: (g) => g.setStage(ST, 'ask') },
      { text: 'I’d leave it.' },
    ] },
    w: { text: 'I’ve told Callis. They wrote back and asked if I was getting enough sleep.' },
    z: { text: (g) => (stEnd(g) === 'told' ? 'Fifteen up, and fifteen down. I’ve closed the page. I miss it, a bit.'
      : stEnd(g) === 'keep' ? 'I’ve found her, now! She goes up at nine stone of a Sunday, and she comes down at fifteen. I’ve put them on the same page, and it comes out even.'
      : 'He went up on Tuesday, and he’s not come down. I can’t close the page. Is he all right? I’ve got him down as still going up.') },
  },
};

const feliu: DialogueTree = {
  start: (g) => { const s = at(g, ST); return s === 'ask' ? 'f1' : s === 'choose' ? 'q1' : s === 'done' ? 'z' : s === 'up' || s === 'merce' ? 'u' : 'hi'; },
  nodes: {
    hi: { text: 'Morning. I’m just off up to see the goat.' },
    f1: { speaker: 'narrator', text: 'He’s a big man in a big coat, and he’s standing very still. When he breathes in, he clinks.', next: 'f2' },
    f2: { text: 'Morning. I’m just off up to my son’s. To see the goat.', options: [{ text: 'What’s in your coat?', next: 'f3' }] },
    f3: { text: 'Breakfast.', options: [{ text: 'It’s clinking.', next: 'f4' }] },
    f4: { text: 'It was a big breakfast.', next: 'f5' },
    f5: { speaker: 'narrator', text: 'The lift’s ready. He goes over to it like a man with a wardrobe on his back.', next: 'f6' },
    f6: { text: 'I can’t stop. The goat’s poorly.', effect: (g) => g.setStage(ST, 'up') },
    u: { text: 'I’m only getting my breath. Have you seen the goat? No. It’ll be round the back.' },

    q1: { text: 'The goat’s much better.', options: [{ text: 'There isn’t a goat, Feliu.', next: 'q2' }, { text: 'I’m glad to hear it.' }] },
    q2: { speaker: 'narrator', text: 'He looks at where it would have been.', next: 'q3' },
    q3: { text: 'You’ll think I’m soft.', options: [{ text: 'What are the stones for?', next: 'q4' }] },
    q4: { text: 'I was there when this went up. The Solers’ house. I was stood as close as you are. I got hold of the gatepost.', next: 'q5' },
    q5: { text: 'I thought, I’m a big man. I’ll hold it.', next: 'q6' },
    q6: { speaker: 'narrator', text: 'He shows you his hands. There’s an old white scar across the both of them, where the post went through.', next: 'q7' },
    q7: { text: 'I was up past the trees before I let go. And then my lad goes and buys it. “It’s got a view, Dad.”', options: [
      { text: 'If it’s weight you want, you’re fifteen stone. Stay to dinner.', next: 's1', moral: { id: 'snStones:stay', a: 2, tr: { compassion: 3 }, npc: { sn_feliu: 20, sn_merce: 20 }, note: 'Told Feliu Comas that if it was weight he wanted, he’d better stay to dinner.' }, effect: (g) => finishS(g, 'stay') },
      { text: 'Get your breath back.' },
    ] },
    s1: { text: 'Stay?', options: [{ text: 'Sit down. Hold it down.', next: 's2' }] },
    s2: { speaker: 'narrator', text: 'It hasn’t come up before. He’s been here every day since March, and he’s always had to get back down for the next one.', next: 's3' },
    s3: { speaker: 'narrator', text: 'He leans back on the wall, all fifteen stone of him. Mercè comes over, and she puts the baby in his lap.', next: 's4' },
    s4: { speaker: 'narrator', text: '“There,” he says to it. “You’re not going anywhere.”' },

    z: { text: (g) => (stEnd(g) === 'told' ? 'I read the mark for Pol Vidal now, morning and night. It’s not moved. It’s not moved today, anyway.'
      : stEnd(g) === 'keep' ? 'I can’t stop. The goat’s had a turn.'
      : 'I’d get up, only I’m not supposed to. It’s important.') },
  },
};

const merce: DialogueTree = {
  start: (g) => { const s = at(g, ST); return s === 'merce' ? 'm1' : s === 'choose' ? 'c1' : s === 'done' ? 'z' : 'hi'; },
  nodes: {
    hi: { text: 'It’s quiet up here. You get used to the creaking.' },
    m1: { speaker: 'narrator', text: 'She’s rocking a cradle with one foot. She sees you’ve been looking at the stones, and she looks to see where he is.', next: 'm2' },
    m2: { text: 'Keep your voice down. He counts them.', options: [{ text: 'They’ve got dates on.', next: 'm3' }] },
    m3: { text: 'He does that. He told me they were for a wall. He’s holding us down.', options: [{ text: 'Holding you down?', next: 'm4' }] },
    m4: { text: 'The slab went up a hand and a half last year. Then we had the baby. He came up to see her, and the next day he came up with a stone in his coat.', next: 'm5' },
    m5: { text: 'He’s never said. He says he’s come to see the goat.', options: [{ text: 'Have you got a goat?', next: 'm6' }] },
    m6: { text: 'No.', next: 'm7' },
    m7: { text: 'And Pol Vidal says the pins on that bridge won’t take any more. So I carry them down again. On Sundays, when he’s at chapel.', next: 'm8' },
    m8: { speaker: 'narrator', text: 'She opens her coat. She’s sewn in extra pockets.', next: 'm9' },
    m9: { text: 'I leave them on the bank behind the lift. And on the Monday he comes along and picks them up. It’s the same eleven. I know them all by now.', options: [{ text: 'And is the slab still going up?', next: 'm10' }] },
    m10: { text: 'It stopped at midsummer. It’s not gone up a hair. But it’s nothing to do with him! It weighs more than Callis does!', next: 'm11' },
    m11: { text: 'He takes that step like the baby does. One foot, and then the other one. Somebody’s got to say something. I’ve been saying it’ll be me since June.', next: 'c1', effect: (g) => g.setStage(ST, 'choose') },

    c1: { text: 'What would you say to him?', options: [
      { text: 'Nothing. I’d leave him to it.', next: 'k1', moral: { id: 'snStones:keep', tr: { compassion: 1, deception: 2 }, npc: { sn_merce: 10, sn_feliu: 5 }, note: 'Let Feliu Comas go on holding up Liftwick’s big slab. Or down.' }, effect: (g) => finishS(g, 'keep') },
      { text: 'The truth. I’ll come with you.', next: 't1', moral: { id: 'snStones:told', a: 1, tr: { honesty: 3, courage: 1 }, npc: { sn_merce: 10, sn_feliu: -5 }, note: 'Was there when Mercè Comas told her father-in-law it had never been him.' }, effect: (g) => finishS(g, 'told') },
      { text: 'I’ll talk to him.' },
    ] },
    k1: { text: 'What about his knees?', options: [{ text: 'He knows about his knees.', next: 'k2' }] },
    k2: { speaker: 'narrator', text: 'She thinks about that. Then she goes to the heap and has out the two biggest, and she drops them over the edge. You don’t hear them land.', next: 'k3' },
    k3: { text: 'Nine, then. He can have the little ones.' },
    t1: { speaker: 'narrator', text: 'She puts them down in front of him, all eleven, one at a time. He knows them. You can see him knowing them.', next: 't2' },
    t2: { speaker: 'narrator', text: '“I take them down on Sundays,” she says.', next: 't3' },
    t3: { speaker: 'narrator', text: '“So it was never me,” he says. And she says no. It just stopped.', next: 't4' },
    t4: { speaker: 'narrator', text: '“Then it could just start,” he says. Nobody’s got anything to say to that.', next: 't5' },
    t5: { speaker: 'narrator', text: 'He picks one up, and has a look at the dates, and puts it down. “I’d been sleeping,” he says. “I’d been sleeping ever so well.”' },

    z: { text: (g) => (stEnd(g) === 'told' ? 'He still comes up, every day. There’s nothing in his coat. He stands there and looks at the floor. But he’s stopped saying “goat”.'
      : stEnd(g) === 'keep' ? 'He pats them, before he goes. Like you would a horse. I’ve to keep my face straight till I hear the lift.'
      : 'He’s put on half a stone. He says it all helps.') },
  },
};

// ================================================================ Quests

const quests: Record<string, QuestDef> = {
  [TE]: {
    id: TE, name: 'Ten to Six', region: 'redstone', depth: 'quest',
    notes: (g, s) => ({
      clocks: 'The Ansbury coach is on time at every stop but one. It’s been ten minutes late at Harrowgate Works for eleven years, and Mr Lockyer’s sacked four drivers for it. I’ve got one of his watches. I’m looking for ten minutes.',
      corrie: 'It isn’t the coach. Every clock in the Works is ten minutes fast, and somebody’s done it on purpose. The one in the sick bay has a card in it: “LEAVE IT. C.D.”',
      enos: 'Corrie Dunmore says to ask Enos Dando, who blows the hooter. I’ll have to shout. And I’m not to say anything about the clocks. He doesn’t know that they know.',
      choose: 'Eleven years ago Enos had the cord in his hand at five to six, and he waited, and the roof came down in No. 2. Since then he’s pulled it when he first thinks of it. He thinks nobody’s noticed. They’ve all set their clocks on, so he’ll never find out.',
      done: teEnd(g) === 'six' ? 'The hooter at Harrowgate Works goes at six. They wait in the yard for it, with their coats on.' : teEnd(g) === 'local' ? 'It’s in the timetable. It’s six o’clock at Harrowgate Works, and it’s ten to six elsewhere.' : 'I told Mr Lockyer that it was Ansbury’s clock that was wrong. He’s gone to put it right.',
    } as Record<string, string>)[s ?? ''] ?? '',
    objectives: (g, s) => (s === 'clocks' ? ['Look at the clock in the yard', 'Look at the canteen’s clock', 'Look at the sick bay’s clock'].map((text, i) => ({ text, marker: CLOCKS[i], done: !!g.flag(CLOCKS[i]) })) : s === 'corrie' ? [{ text: 'Ask Corrie Dunmore about the clocks', marker: 'corrie' }] : s === 'enos' ? [{ text: 'Shout at Enos Dando', marker: 'rd_enos' }]
      : s === 'choose' ? [{ text: 'Tell Mr Lockyer something', marker: 'rd_lockyer' }, { text: 'Or tell Enos', marker: 'rd_enos' }] : []),
    marks: (_g, s): Marks => (!s ? { rd_lockyer: '!' } : s === 'corrie' ? { corrie: '?' } : s === 'enos' ? { rd_enos: '?' } : s === 'choose' ? { rd_lockyer: '?', rd_enos: '?' } : {}),
    walk: { cast: ['rd_lockyer', 'corrie', 'rd_enos'] },
  },
  [ST]: {
    id: ST, name: 'Sixteen Up, Fifteen Down', region: 'sunder', depth: 'quest',
    notes: (g, s) => ({
      ask: 'The lift at Liftwick charges by weight. A man called Feliu Comas goes up it at sixteen stone every morning, and comes down it at fifteen. By the weigh-clerk’s sums there ought to be none of him left.',
      up: 'He’s got something in his coat, and it clinks. He says he’s off to see his son’s goat. They’ve got the Solers’ old hut, out on the big slab, over the bridges.',
      merce: 'There’s a stack of stones by the hut, and they’ve all got dates chalked on them. They’ve all got more than one date on. His daughter-in-law’s by the door.',
      choose: 'Feliu’s holding the slab down. Mercè takes the stones back to the bottom every Sunday, so it’s the same eleven going round. The slab stopped rising at midsummer, on its own. He thinks it was him.',
      done: stEnd(g) === 'told' ? 'Mercè told Feliu that it was never him. He’d been sleeping very well.' : stEnd(g) === 'keep' ? 'Feliu’s still carrying stones up to the big slab, and Mercè’s still carrying them down. They’re down to nine.' : 'Feliu Comas has stayed to dinner. He’s holding the slab down himself.',
    } as Record<string, string>)[s ?? ''] ?? '',
    objectives: (_g, s) => (s === 'ask' ? [{ text: 'Ask Feliu what’s in his coat', marker: 'sn_feliu' }] : s === 'up' ? [{ text: 'Go over the bridges to the hut on the big slab', marker: 'snHeap' }] : s === 'merce' ? [{ text: 'Talk to Feliu’s daughter-in-law', marker: 'sn_merce' }]
      : s === 'choose' ? [{ text: 'Tell Mercè what you’d say', marker: 'sn_merce' }, { text: 'Or talk to Feliu', marker: 'sn_feliu_u' }] : []),
    marks: (_g, s): Marks => (!s ? { sn_gual: '!' } : s === 'ask' ? { sn_feliu: '?' } : s === 'merce' ? { sn_merce: '?' } : s === 'choose' ? { sn_merce: '?', sn_feliu_u: '?' } : {}),
    walk: { cast: ['sn_gual', 'sn_feliu', 'sn_merce'] },
  },
};

const TELLS = [
  'The clock in the yard’s ten minutes ahead of the watch. You wait, to see if it’ll stop and let the watch catch up. It doesn’t.',
  'The canteen’s agrees with the yard. It’s ten minutes fast. There’s years of dust on that case, and there isn’t any on the key.',
  'The sick bay’s ten minutes fast as well. There’s a bit of card stuck behind the glass, and somebody’s printed on it, “LEAVE IT. C.D.”',
];
const things: WorldThing[] = [
  ...([['clock', 'Look at the clock in the yard'], ['canteen', 'Look up at the canteen clock'], ['ward', 'Look up at the sick bay clock']] as const).map(([k, label], i): WorldThing => ({
    id: 'rdClk' + i, x: YARD[k].x + (i === 2 ? 0.8 : 0), y: 25, z: YARD[k].z - (i === 2 ? 0 : 0.8), label, radius: 2.8, look: 'none', when: (g) => at(g, TE) === 'clocks' && !g.flag('rdClk' + i),
    use: (g) => { g.setFlag('rdClk' + i, 1); g.toast(TELLS[i]); if (looked(g) >= 3) g.setStage(TE, 'corrie'); },
  })),
  { land: 'morrow', id: 'snHeap', x: SCALE.stones.x, y: 62, z: SCALE.stones.z - 0.6, label: 'Look at the stones', radius: 2.6, look: 'none', when: (g) => at(g, ST) === 'up',
    use: (g) => { g.setStage(ST, 'merce'); g.toast('There are eleven of them, stacked as neat as a shelf, and every one’s got a date on it in chalk. Then you see they’ve all got more than one. The flat one at the bottom’s been up here twenty-six times.'); } },
];

// ================================================================ People

const LOCKYER: Appearance = { skin: '#e4bfa4', hair: '#6a5a4a', hairStyle: 0, facial: 3, eyes: '#4a5a6a', tunic: '#2e4a7a', trim: '#e0d8c0', shirt: '#f2eee2', trousers: '#2a2e3a', boots: '#1a1a1e', hat: 'cap', hatColor: '#26385a', age: 0.6, build: 0.92 };
const ENOS: Appearance = { skin: '#b8866a', hair: '#dcd6ca', hairStyle: 3, facial: 2, eyes: '#5a6a6a', tunic: '#6a3a2a', trim: '#a88a5a', shirt: '#c8bca0', trousers: '#3a3430', boots: '#241c16', hat: 'cap', hatColor: '#4a3a30', age: 0.95, build: 0.95 };
const GUAL: Appearance = { skin: '#d8ac88', hair: '#2e2420', hairStyle: 0, eyes: '#3a2e24', tunic: '#e0dccc', trim: '#3a5a8a', shirt: '#f4f0e4', trousers: '#3a4456', boots: '#221e1c', age: 0.15, build: 0.85 };
const FELIU: Appearance = { skin: '#c8947a', hair: '#8a8278', hairStyle: 0, facial: 3, eyes: '#4a5a4a', tunic: '#5a4a34', trim: '#8a7448', shirt: '#d0c4a8', trousers: '#3e3a34', boots: '#241c16', cape: '#4a3e2c', age: 0.75, build: 1.45, height: 1.04 };
const FELIU_SAT: Appearance = { ...FELIU, cape: undefined };
const MERCE: Appearance = { frame: 'f', skin: '#d0a07c', hair: '#4a2e1e', hairStyle: 4, eyes: '#3a4a3a', tunic: '#7a4a4a', trim: '#d8c090', shirt: '#eee4d0', trousers: '#3a3034', boots: '#241c18', apron: true, lashes: true, age: 0.25, build: 1.0 };
type Spot = { x: number; y: number; z: number };
const who = (land: 'counties' | 'morrow', id: string, name: string, title: string, look: Appearance, p: Spot, face: { x: number; z: number }, when: ((g: GameApi) => boolean) | undefined, barks: string[], anim: NpcDef['schedule'][number]['anim'] = 'idle', held?: NpcDef['schedule'][number]['held']): NpcDef =>
  ({ land, id, name, title, look, schedule: [{ from: 0, to: 24, at: [p.x, p.z], face: [face.x, face.z], anim, held, sitOn: anim === 'seated' ? 0.51 : undefined, y: p.y }], when, barks }) as NpcDef;
const upThere = (g: GameApi) => ['up', 'merce', 'choose'].includes(at(g, ST) ?? '') || stEnd(g) === 'stay';
const npcs: NpcDef[] = [
  who('counties', 'rd_lockyer', 'Basil Lockyer', 'Timekeeper, the Charter Post', LOCKYER, YARD.gate, YARD.road, (g) => teEnd(g) !== 'watch', ['It’s only ever here.', 'To the minute.']),
  who('counties', 'rd_lockyer_w', 'Basil Lockyer', 'Timekeeper, the Charter Post', LOCKYER, YARD.gate, YARD.road, (g) => teEnd(g) === 'watch', ['Late. Late. Late.']),
  who('counties', 'rd_enos', 'Enos Dando', 'Blows the hooter', ENOS, YARD.enos, YARD.hooter, undefined, ['You’ll have to speak up.', 'Six and six.']),
  who('morrow', 'sn_gual', 'Ramon Gual', 'Weigh-clerk, the lift', GUAL, SCALE.clerk, SCALE.road, undefined, ['Would you get on that?', 'Up, or down?']),
  who('morrow', 'sn_feliu', 'Feliu Comas', 'Off to see the goat', FELIU, SCALE.man, SCALE.road, (g) => !upThere(g) && stEnd(g) !== 'told', ['I can’t stop.', 'The goat’s expecting me.']),
  who('morrow', 'sn_feliu_u', 'Feliu Comas', 'Getting his breath', FELIU_SAT, SCALE.seat, { x: SCALE.seat.x, z: SCALE.out.z }, (g) => upThere(g) && stEnd(g) !== 'stay', ['It’ll be round the back.'], 'seated'),
  who('morrow', 'sn_feliu_s', 'Feliu Comas', 'Holding it down', FELIU_SAT, SCALE.seat, { x: SCALE.seat.x, z: SCALE.out.z }, (g) => stEnd(g) === 'stay', ['I’m stopping here.', 'There. You’re not going anywhere.'], 'seated', 'baby'),
  who('morrow', 'sn_feliu_t', 'Feliu Comas', 'Reads the mark', FELIU_SAT, SCALE.mark, SCALE.line, (g) => stEnd(g) === 'told', ['It’s not moved.']),
  who('morrow', 'sn_merce', 'Mercè Comas', 'Lives on the big slab', MERCE, SCALE.merce, SCALE.out, undefined, ['You get used to the creaking.']),
];

const items: ItemDef[] = [
  { id: 'rd_watch', name: 'A Charter watch', kind: 'quest', rarity: 'common', stack: false, value: 0, icon: { shape: 'coin', a: '#e0c890', b: '#8a6a3a' }, desc: 'It’s Ansbury time. He’s asked you not to wind it.' },
  { id: 'rd_timetable', name: 'The Ansbury coach, arrivals and departures', kind: 'collectible', rarity: 'rare', stack: false, value: 0, icon: { shape: 'letter', a: '#e8e0cc', b: '#2e4a7a' }, desc: 'Eleven years of it. There’s a column for remarks, and next to Harrowgate Works it says “LATE” four thousand and sixteen times.' },
  { id: 'sn_stone', name: 'A stone that’s been up twenty-six times', kind: 'collectible', rarity: 'rare', stack: false, value: 0, icon: { shape: 'ore', a: '#a8aaa4', b: '#5a5e5a' }, desc: 'It’s flat, and it’s got twenty-six dates on it in chalk. All of them are weekdays. You’ve been asked to take this one a long way off.' },
];

export const TEN_TO_SIX: RegionContent = {
  id: 'tenToSix', items, npcs, quests, things,
  dialogue: { rd_lockyer: lockyer, rd_lockyer_w: lockyer, rd_enos: enos, sn_gual: gual, sn_feliu: feliu, sn_feliu_u: feliu, sn_feliu_t: feliu, sn_feliu_s: feliu, sn_merce: merce },
  hooks: (D) => { hook(D, 'corrie', (g) => (at(g, TE) === 'corrie' ? 'tt1' : undefined), corrieTen); },
};
