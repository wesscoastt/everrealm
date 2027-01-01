import type { DialogueTree, GameApi } from '../../game/api';
import type { Appearance } from '../../entities/humanoid';
import type { QuestDef } from '../quests';
import { COMPANIONS, type CompanionId } from '../companions';
import { at, type Marks } from './kit';
import type { RegionContent } from './types';
import { doorstep, DROP, dropAt, lipAt } from '../../world/cellarRow';
import { DELIA_LOOK } from './actSixB';
import { SENNET } from './actSeven';
import { AMMET } from './actSevenB';
import { LIVIA_LOOK } from './actSevenD';
import { ROOK } from './actSevenE';
import { GRIET, HILDA } from './actSevenG';
import { CELIE } from './actSevenH';
import { NERINA } from './actEight';
import { CORNELIS, FILIP } from './actEightC';
import { ACT_IX, DONE_IX, FROM_IX, npc, S, TRUDA, type Pt, type Way } from './actNine';
import { EACH_WAY } from './actNineC';

// THE HILL, the main story's ninth act, last part (docs/STORY_PLAN.md, "Act IX. The Hill, as built"):
//
//   LXXXIII The Ambry Accord (storyAccord). Everybody who's got a stake in the Hill puts it on one sheet of paper, and Delia
//           writes it out, because she's the only person all of them will talk to. Filip has left the Corvo, and brings the note
//           for the Harrowgate loan that started it (chapter 45). Sennet has a question about which line to sign on. One clause is
//           yours: who keeps the key of the Hill. `accordKey` = 'council', 'turns' (all five peoples, a year each) or 'drop'
//           (nobody: it goes down the Drop). You can read the Accord on the soup table ever after; it says what you did.
//   LXXXIV  Ninth Camp (storyCamp9). A fire on the lip of the Drop, with whoever's come this far. The end of the southern story.
//           In the morning there's a rider from the north coast: two kings have both remembered that they own the
//           Debatable Land.
//
// Next: LXXXV, The Packet Home (storyPacketHome, content/actTen.ts), which is the start of the last act.

const AC = 'storyAccord', N9 = 'storyCamp9';
const ac = (g: GameApi) => at(g, AC), n9 = (g: GameApi) => at(g, N9);
const way = (g: GameApi): Way => (g.flag('hillWay') as Way) ?? 'sallow';
const by = <T,>(g: GameApi, o: Record<Way, T>): T => o[way(g)] ?? o.sallow;
const key = (g: GameApi) => g.flag('accordKey') as 'council' | 'turns' | 'drop' | undefined;
const alive = (g: GameApi, id: string) => !!g.flag(`comp:${id}:joined`) && !g.flag(`comp:${id}:gone`) && !g.flag(`comp:${id}:dead`);
const DELIA = DELIA_LOOK as Appearance;
const gone = (g: GameApi) => g.flag('cornelisEnd') === 'chair';
const hand = (g: GameApi) => g.flag('hildaCut') === 'alone';

const round = (a: number, r: number): Pt => dropAt(a, lipAt(a) + r);
const WARD = doorstep('lodging');

// ================================================================ LXXXIII. The Ambry Accord

const did = (k: string) => (g: GameApi) => !!g.flag('a33' + k);
const both = (g: GameApi) => did('Filip')(g) && did('Sennet')(g);
const mark = (k: string) => (g: GameApi) => { if (ac(g) !== 'two') return; g.setFlag('a33' + k, 1); if (both(g)) g.setStage(AC, 'key'); };

const delia: DialogueTree = {
  start: (g) => (ac(g) === 'delia' ? 'd1' : ac(g) === 'two' ? 'w' : ac(g) === 'key' ? 'k1' : ac(g) === 'sign' ? 's' : 'z'),
  nodes: {
    d1: { text: (g) => (hand(g) ? 'Mind the ink. I\'m doing it out in fair. Hilda used to do these, and now I\'m her hand, so I\'m in charge of it.' : 'Mind the ink. I\'m doing it out in fair. Hilda says my writing\'s dreadful. But I\'m the only one that none of them has ever had a row with.'), next: 'd2' },
    d2: { text: 'It\'s for everybody who\'s got anything to do with the Hill. What we did, and what we said we\'d do, and what we\'re not to do again. Truda says it\'s an accord. I\'ve been calling it the list.', next: 'd3' },
    d3: { text: 'You should have heard them. The forges want it saying they never knew. Celie Roy wants it saying they never asked. I\'ve put both. They\'re both true, and it only came to one line.', next: 'd4' },
    d4: { text: 'I\'ve got Celie\'s forty in it, by name. I\'ve got everybody that was on Cellar Row. And I\'ve put, "Joan Harrowgate shut it." I didn\'t ask anyone if I could.', next: 'd5' },
    d5: { text: 'There are two people waiting that I don\'t know what to do about. There\'s a boy from the bank who won\'t sit down. And there\'s that nice old man with the knee, who wants to know which line he goes on. Would you see to them? Then there\'s one bit left blank, and it\'s for you.', effect: (g) => { if (ac(g) === 'delia') g.setStage(AC, 'two'); } },
    w: { text: 'I\'ve done a capital A. It\'s got a bird in it. Hilda looked at it for ages, and then she said, "Is that a wren?" It is!' },
    k1: { text: 'Right. This is yours. Clause nine. I\'ve left you a whole line.', next: 'k2' },
    k2: { text: 'There\'s one way down there that shuts, and that\'s the iron door. There\'s one key to it. That Mr Renzi gave it to Truda in a sock. Everybody\'s been looking at that sock for two days.', next: 'k3' },
    k3: {
      text: 'So who has it?',
      options: [
        { text: 'The Council. They\'re drawn by lot, and they\'ve got to live here.', effect: set('council'), next: 'k4' },
        { text: 'All of them. A year each. The city, the coast, the Sallows, the ship, the Reach.', effect: set('turns'), next: 'k5' },
        { text: 'Nobody. Drop it down the hole.', effect: set('drop'), next: 'k6' },
      ],
    },
    k4: { text: 'Truda will be furious. She only wanted to do drains. All right. "To be kept by whoever\'s turn it is, on a nail, where anyone can see it\'s there."', next: 'k7' },
    k5: { text: 'Oh, that\'s nice. They\'ll have to keep going round to one another\'s houses. "And to be handed on in person, with a cake." I\'m putting the cake.', next: 'k7' },
    k6: { speaker: 'narrator', text: 'She looks at you. Then she reaches over, takes the sock from beside the soup pot, walks to the edge with it, and holds it out. You count four before you hear it. She comes back dusting her hands. "I\'ve always wanted to do something like that," says Delia.', next: 'k7' },
    k7: { text: 'There. That\'s it done. It wants a name on it from everybody, and I\'ve left the top line for you. Don\'t press hard. It\'s Hilda\'s best nib.', effect: (g) => { if (ac(g) === 'key') g.setStage(AC, 'sign'); } },
    s: { text: 'It\'s there on the table. Top line. You can read it first, Hilda says you must always read it first.' },
    z: { text: (g) => (g.flag('deliaWith') === 'joan' ? 'I moved my chair back to the table. I thought, she\'d want me to be where the food is.' : 'We\'re going to stop on here for a bit, me and Hilda. There\'s a house with no front to it, on the end. She says you could do something with that.') },
  },
};
function set(k: 'council' | 'turns' | 'drop') { return (g: GameApi) => { if (ac(g) === 'key') g.setFlag('accordKey', k); }; }

const filip: DialogueTree = {
  start: (g) => (ac(g) === 'two' && !did('Filip')(g) ? 'f1' : 'z'),
  nodes: {
    f1: { text: (g) => (gone(g) ? 'I went to the funeral. There were eleven of us, and nine were staff. He\'d left me his pen. I don\'t know why, I was the one who\'d spilt the ink.' : 'I\'ve left the bank. I handed it in this morning. He said, "What will you do?" I said I didn\'t know, and he looked quite envious.'), next: 'f2' },
    f2: { text: 'I was clearing my desk. And there was this. It\'s the note on the Harrowgate loan. The first one. The one we called in early.', next: 'f3' },
    f3: { speaker: 'narrator', text: 'It\'s a very ordinary bit of paper. It brought Hilda south, and Joan after her, and in the end it brought you.', next: 'f4' },
    f4: { text: 'It should have been burned when she bought the Hill. It never was. It\'s still good. Strictly speaking, I could walk over there and ask those two ladies for sixty thousand marks.', next: 'f5' },
    f5: {
      text: 'I\'d like somebody to tell me what to do with it. I\'ve only ever been told what to do.',
      options: [
        { text: 'Give it to Hilda. Let her be the one to do it.', effect: (g) => { g.setFlag('loanNote', 'hilda'); mark('Filip')(g); }, next: 'f6' },
        { text: 'Put it in the soup fire.', effect: (g) => { g.setFlag('loanNote', 'fire'); mark('Filip')(g); }, next: 'f7' },
        { text: 'You know what to do with it.', effect: (g) => { g.setFlag('loanNote', 'filip'); mark('Filip')(g); }, next: 'f8' },
      ],
    },
    f6: { speaker: 'narrator', text: 'He takes it across to the lodging house, holding it in front of him with both hands. You see her read it. You see her read the date. She says something to him, and he goes scarlet. When he comes back he hasn\'t got the note, and he has got a job.' },
    f7: { speaker: 'narrator', text: 'It goes up quite slowly, for a thing worth sixty thousand marks. "It\'s only paper," says Filip. He sounds as if somebody\'s taken a boot off his chest. "It was only ever paper."' },
    f8: { speaker: 'narrator', text: 'He thinks about it for a good while. Then he turns it over, finds a pencil, and writes "PAID" on the back, and the date. And then, after some more thought, "J.H." "She did, though," he says. "Didn\'t she?"' },
    z: { text: (g) => (g.flag('loanNote') === 'hilda' ? 'I\'m to do the books for a firm that hasn\'t got any money. She says it\'ll be good for me.' : 'I\'ve sat down. It\'s a very good bench. I\'ve walked past it every day for a month.') },
  },
};

const sennet: DialogueTree = {
  start: (g) => (ac(g) === 'two' && !did('Sennet')(g) ? 's1' : 'z'),
  nodes: {
    s1: { text: (g) => (g.flag('sennetGoes') === 'ship' ? 'I had the bed in the fourth hall. It\'s short. They kept it for a boy of six, and nobody had thought to look at me.' : g.flag('sennetGoes') === 'ground' ? 'I got as far as Scarth. Ilse had let the clock stop. She said, "Oh, it\'s you," and wound it. I came back for the paper. She\'s let me have four days.' : 'I haven\'t gone anywhere yet. I\'ve been to the ship for dinner, and I\'ve written to Ilse. She sent it back, corrected.'), next: 's2' },
    s2: { text: 'They\'re all to sign it. Three thousand and eleven. There\'s a page for the ship\'s people, and there\'s a page for the people from up north who had a hand in it.', next: 's3' },
    s3: { text: (g) => (g.flag('sennetRoll') === 'off' ? 'I\'m not on the wall any more. So I\'m not on the count, either. Ammet says I\'d make it three thousand and twelve.' : 'I\'m still on the wall, among the dead ones. So I\'m not on the count. Ammet says I\'d make it three thousand and twelve.'), next: 's4' },
    s4: {
      text: 'Which page do I go on?',
      options: [
        { text: 'The ship\'s. You\'re three thousand and twelve.', effect: (g) => { g.setFlag('sennetSigns', 'ship'); mark('Sennet')(g); }, next: 's5' },
        { text: 'The north. Under Ilse\'s nose.', effect: (g) => { g.setFlag('sennetSigns', 'north'); mark('Sennet')(g); }, next: 's6' },
        { text: 'Both. Who\'s going to stop you?', effect: (g) => { g.setFlag('sennetSigns', 'both'); mark('Sennet')(g); }, next: 's7' },
      ],
    },
    s5: { speaker: 'narrator', text: 'He writes it very small, at the bottom. The girl next to him in the queue is about nine. She looks at it, and tells him that he\'s spelled it the old way. "Yes," he says. "I would have."' },
    s6: { text: 'Under the Watch, then. "Sennet, star-counter." Sixty years, and I\'ve never had to write it down. It looks like somebody.' },
    s7: { text: 'I asked if there was a word for that, once. For being missed in two places, and having to be in neither.', next: 's8' },
    s8: { speaker: 'narrator', text: 'He signs on the one page, and turns over, and signs on the other. Then he looks at the ink on his thumb. "I think it\'s just my name," says Sennet.' },
    z: { text: 'I had a look up last night, out of habit. Everything\'s where it should be. I counted it anyway.' },
  },
};

const hilda: DialogueTree = { start: () => 'a', nodes: { a: { text: (g) => (key(g) ? 'I\'ve read it four times. There\'s nothing in it I\'d change. There\'s a wren in it.' : 'I offered to look it over. She said, "You can look at it when it\'s finished." I\'ve never been spoken to like that in my life. It\'s wonderful.') } } };
const truda: DialogueTree = { start: () => 'a', nodes: { a: { text: 'It\'s someone else\'s turn on Monday. A man who does eels. I\'ve told him it\'s mostly drains.' } } };

const ACCORD = (g: GameApi): string => `It's on one sheet, with a bird in the first letter.

THE AMBRY ACCORD. Made on Cellar Row, out of doors, in the hearing of anyone who liked to stop.

One. The Hill was somebody's bed. We took the heat out of it for forty years and we didn't ask her. The forges say they never knew. The Long Row says they never asked. Both of these are true.

Two. ${by(g, {
  corvo: `We killed her for what was left. ${g.flag('hillRoad') === 'deep' ? 'It was done in her own bed, by one who had met her.' : 'Four men died of it, and they are Joost Maes, Pim Taal, Rafe Lindt and Old Dirk. And Cornelis Corvo, who had asked for a chair.'} The heat belongs to nobody. There are no bills for it. The hospitals have it first.`,
  sallow: 'The green is hers. There\'ll be no pipe in it again, nor anything that needs one. Ambry will be a cold town, and wear more. The Sallows will come in the spring and see to the trees, and they\'ll be asked in.',
  bassa: `She's gone to the Reach, and the warm ground with her. ${g.flag('reachDeed') === 'given' ? 'The Reach belongs to the people who live on it. It says so on the deed, and the name is Osk.' : g.flag('reachDeed') === 'asked' ? 'The Reach belongs to nobody. We took advice, and it turns out you can write that.' : 'The Reach is in the keeping of Nerina Bassa, who can be shouted at on the first of any month.'} Nobody's to go and dig.`,
  heart: 'The heart of the Long Quiet is down there with her, and it isn\'t a loan. Its people live here now. They aren\'t guests, and nobody\'s to call them that. A stair will be put in the green hall.',
})}

Three. ${g.flag('strikeEnd') === 'alone' ? 'The Long Row keeps its day off, and gets another, with pay.' : 'What the Long Row was promised, it gets.'} The names of the forty who walked here are on the back.

Four. Those who had a door on Cellar Row will have a door. ${g.flag('emptyWarn') === 'bells' ? 'Nineteen hundred came out in time, because somebody rang.' : 'Not everybody came out in time. Somebody knew that it might go, and that\'s in here because they said it should be.'}

Five. Nobody owes anybody for the Hill. Hilda Harrowgate struck it out${hand(g) ? ', and it cost her the use of her hand' : ''}.

Six. The deep engine is put out. It was done ${g.flag('hillRoad') === 'lip' ? 'properly, with a chit' : 'the hard way, and nobody had thought to send the man a chit'}.

Seven. If you find a letter in a drawer, you read it out.

Eight. Joan Harrowgate shut it.

Nine. As to the key of the Hill, ${key(g) === 'council' ? 'it hangs on a nail in the Council house, where anyone can see that it\'s there' : key(g) === 'turns' ? 'it goes round, a year in each house, and is handed on in person, with a cake' : 'there isn\'t one'}.

Under that there are names, and names, and names. Some are in letters you can't read. One is a thumb. ${g.flag('sennetSigns') === 'both' ? 'One of them is there twice.' : ''} The top line's empty.

You sign it. You don't press hard.`;

// ================================================================ LXXXIV. Ninth Camp

const once = (flag: string, id: CompanionId, n: number) => (g: GameApi) => { if (!g.flag(flag)) { g.setFlag(flag, 1); g.compRapport(id, n); } };
type T = DialogueTree;
/** A short talk by the fire: something said, two things you might say back, and what comes after. */
const seat = (id: CompanionId, a: string | ((g: GameApi) => string), b: string, o1: string, r1: string, o2: string, r2: string, z: string): T => ({
  start: (g) => (g.flag('a34' + id) ? 'z' : 'a'),
  nodes: { a: { text: a, next: 'b' }, b: { text: b, options: [{ text: o1, next: 'c' }, { text: o2, next: 'd' }] }, c: { text: r1, effect: once('a34' + id, id, 4) }, d: { text: r2, effect: once('a34' + id, id, 4) }, z: { text: z } },
});
const TREES: Partial<Record<CompanionId, T>> = {
  wenna: seat('wenna', (g) => by(g, { corvo: 'I keep getting up to look at the place where she was. I don\'t know what I think\'s going to be there.', sallow: 'It\'s moss, right up to the step. I\'ve taken my boots off. If you tell anyone, I\'ll say you\'re lying.', bassa: 'You could see her for miles. I sat on the roof and watched till I couldn\'t. I wasn\'t on watch. I was only watching.', heart: 'Can you hear it? I keep thinking someone\'s left something on.' }),
    'I came south to keep you from getting killed. I\'ve been trying to work out when I stopped doing that, and just started coming.', 'When did you?', 'It was a Tuesday. We\'d had that terrible fish. Never mind. Move over.', 'You did keep me from getting killed.', 'I did, didn\'t I? Eleven times. I haven\'t been counting.', 'You\'re nodding off with your mouth open again. Go on. I\'ve got it.'),
  ottilie: seat('ottilie', 'They\'ve asked me to be Surveyor. The Council. It\'s got a hat. I said there must be somebody older, and Truda said there had been, and I\'d got her book.',
    'I\'m on page six. She was wrong about something, on page six. It took me two days, and it\'s only by a quarter-inch, and I cried all over it.', 'What did you do?', 'I put a ring round it, in pencil. And I wrote "Hm."', 'Will you take it?', 'I said yes. And then I said I\'d still want to come with you, some of the time, and Truda said, well, somebody had better measure wherever you\'re going.', 'It hangs straight. I\'m going to stop checking. After this one.'),
  tam: seat('tam', 'I put my name on that paper. My own one. I\'ve never done that before. I had a good look at it, and I thought, well, now they know where to send things.',
    'I was offered eight hundred marks for the spare key to that door. By a very nice gentleman. I hadn\'t got a spare key. I nearly sold it to him anyway.', 'What stopped you?', 'I thought about what your face would do. It\'s been terrible for business, your face.', 'You should have sold him one.', 'Do you know, I did think that. I could have cut him one for the privy. I still could. He\'s here till Friday.', 'The goose has been made an honorary member of something. I\'m not jealous.'),
  wend: seat('wend', 'My mother\'s down there with Rook, teaching that song to a man who sells clocks. He\'s got it nearly right. He\'s putting in a bit at the end that isn\'t there.',
    'I used to think that if you always said what was so, then it would all be simple. It\'s not been simple once.', 'Would you rather not know?', 'No. I\'d sooner be sad about the right thing.', 'You stood up for me.', 'I stood up and said what was so. You\'d done the rest of it already. That\'s all that ever is.', 'I put the oak in for her. By the west gate. It\'s about as tall as my thumb. I\'ve got a stick ready.'),
  ned: seat('ned', 'I\'ve filled the book. I got to the last page this morning, and I had to do the Accord going round the edge.',
    'I read it from the beginning. Hollin Ford, and everything. I\'ve drawn you about nine feet tall. And I thought, that\'s not right. It\'s better if they\'re the ordinary size.', 'Will you start another one?', 'I\'ve bought it! It\'s got a ribbon. I\'m going to try and only put in what happened.', 'Leave me nine feet tall, Ned.', 'I\'ll leave you eight. I\'ve got to be able to look people in the eye.', 'I asked the Old Mother to sign it. Before. I held it up. She breathed on it, and it\'s gone all wavy. It\'s my favourite page.'),
  dave: seat('dave', 'Good fire. Whoever laid that knew what they were at.',
    'They\'ve put a lamp on the edge of that hole. So nobody walks into it in the dark. I went and trimmed it.', 'That was good of you.', 'It wants doing right, a lamp. Somebody might be looking for it.', 'Becky would have liked this lot.', 'She would. She\'d have had that Haverkamp woman singing by now.', 'I\'ll see to the lamp again at two. You sleep.'),
  fdave: seat('fdave', 'Nobody\'s fished that hole. I\'ve asked. I asked everyone. I asked a duck.',
    'I\'m not saying there\'s anything in it. I\'m saying that nobody\'s looked.', 'Did you try?', 'I got a boot! It\'s a good boot. It wasn\'t mine this morning, and now it is. That\'s fishing.', 'Leave it alone, Dave.', 'That\'s what they said about the last one. All right. All right! I\'ll do the harbour. The harbour knows what it did.', 'I\'ve only got the one line in. It\'s hardly in. It\'s more of a string.'),
  daejon: seat('daejon', 'You can see the harbour lights from the end of the lane. I counted them. Old habit.',
    'I lit a lamp once to turn a ship away, and I was too slow about it. That woman wasn\'t too slow. I\'ve been sat here thinking about her most of the night.', 'You lit it, Daejon.', 'I did. It\'s taken me about eleven years to hear anybody say that.', 'She\'d have asked what oil you used.', 'She would, wouldn\'t she? Whale. It smokes. She\'d have told me it smokes.', 'I\'ve written to Kezia. I said I\'d met a dragon, and I was home by supper. She\'ll want to know what was for supper.'),
  disa: seat('disa', 'I went and had a look at that iron door, when they\'d got it shut. From the outside. I like doors a lot better from the outside.',
    'They\'re making a woodcut of you for the paper here. I\'ve seen it. You\'ve got no neck. I told him that you had, and he said there wasn\'t room.', 'Did they do one of you?', 'They did, and he\'s given me a moustache. It\'s a different paper! It\'s a different country! How do they know?', 'You were in the hollow with me. You should be in it.', 'No. Put me down as "and others". I\'ve been in the paper. I like it here in the others.', 'This is good. It doesn\'t move under you, though. I\'ll give it a week.'),
};
const RING: Pt[] = [S(2.6, 7.4), S(-2.6, 7.4), S(2.2, 4.4), S(0, 9), S(-3.4, 5), S(-4.6, 4.6), S(4.4, 6), S(-4.8, 7), S(4.2, 8.4)];
const SEATS = (['wenna', 'ottilie', 'tam', 'wend', 'ned', 'dave', 'fdave', 'daejon', 'disa'] as CompanionId[]).map((id, i) => ({ id, flag: 'a34' + id, at: RING[i] }));
const FIRE = S(0, 6);
const sat = (g: GameApi) => SEATS.every((s) => !alive(g, s.id) || !!g.flag(s.flag));
const inCamp = (g: GameApi) => n9(g) === 'camp' || n9(g) === 'done';

const lastWord = (g: GameApi) => `You're the first awake. ${by(g, {
  corvo: 'The step you\'ve been sleeping on is warm. There\'s steam going up out of the Drop, very white, with the sun just getting into it. Someone has put a bunch of winter jasmine on the lip. There isn\'t a card.',
  sallow: 'There\'s frost on everybody\'s blankets, and under the blankets there\'s moss, and it\'s as deep as a bed. One of your cuttings has got a wren in it.',
  bassa: 'It\'s bitterly cold, and very clear, and you can see right down the coast. Away at the end, where the land stops, there\'s a small light on a beach.',
  heart: 'You lie there with your ear to the cobbles for longer than you need to. It hums. A child in a tunic that isn\'t from anywhere is standing on the step of the cooper\'s in bare feet, looking at a pigeon.',
})}

Truda Haverkamp comes down the lane with a tray. "Bread," she says. "And there's a lad at the Water Gate off the north road. He's killed a horse getting here. I said you were asleep, and he said to tell you when you weren't."

The letter's been wet. It's from a captain you've never met, at a ford you've never heard of, on the moors above the north coast. It says that a King's officer has come up the one side of the river to put up a flag, and found a man from the Crown of Morrow on the other side with a hammer, putting up his. It says they were both quite polite. It says that Ambry has now sent someone as well.

It says, "The people here have always called it the Debatable Land. They'd like it known that nobody's ever asked them."

You read it twice. Then you fold it up and put it inside your coat, and you have some of the bread. It can keep until after breakfast. There's nothing to run for, and the whole street's waking up, a door at a time.`;

// ================================================================ The quests

const base = { ...DONE_IX, storyFourWays: 'done', storyWendSpeaks: 'done', storyHildaWanted: 'done', storyCityVotes: 'done', storyWayDown: 'done', storyUnderHill: 'done', storyLastCut: 'done', storyOldMother: 'done' };
const flagsE = { ...FROM_IX, wayLean: 'open', wendSpoke: 'clean', hildaJoan: 'check', voteBy: 2, renziWord: 'coat', reachDeed: 'given', hildaCut: 'both' };
const ENDS = EACH_WAY.map((w, i) => ({ ...w, hillEnd: w.hillWay, hillRoad: i % 2 ? 'deep' : 'lip', ...(w.hillWay === 'corvo' ? { cornelisEnd: 'chair' } : {}) }));

const QUESTS: Record<string, QuestDef> = {
  [AC]: {
    id: AC, name: 'The Ambry Accord', story: { chapter: 83, title: 'The Ambry Accord', act: ACT_IX }, next: [N9, 'road'],
    notes: (g, s) => {
      if (s === 'delia') return 'It\'s three days since. Delia Harrowgate is at the soup table with a very large sheet of paper.';
      if (s === 'two') return 'Everybody with a stake in the Hill is putting their name to the same sheet of paper. There are two people that Delia doesn\'t know what to do about: Filip, from the Corvo bank, and Sennet.';
      if (s === 'key') return 'There\'s one clause left blank, and Delia says it\'s mine.';
      if (s === 'sign') return 'It\'s finished. The top line has been left for me.';
      return `The Ambry Accord is signed. It's on the soup table on Cellar Row, for anyone to read. ${key(g) === 'council' ? 'The key of the Hill hangs on a nail in the Council house.' : key(g) === 'turns' ? 'The key of the Hill goes round, a year in each house, with a cake.' : 'The key of the Hill is at the bottom of the Drop, in a sock.'}`;
    },
    objectives: (g, s) => {
      if (s === 'delia') return [{ text: 'Talk to Delia, at the soup table', marker: 'a33_delia' }];
      if (s === 'two') return [{ text: 'See to Filip', done: did('Filip')(g), marker: 'a33_filip' }, { text: 'See to Sennet', done: did('Sennet')(g), marker: 'a33_sennet' }];
      if (s === 'key') return [{ text: 'Go back to Delia', marker: 'a33_delia' }];
      if (s === 'sign') return [{ text: 'Read the Accord, and sign it', marker: 'a33Paper' }];
      return [];
    },
    marks: (g, s): Marks => (s === 'delia' || s === 'key' ? { a33_delia: '?' } : s === 'two' ? { ...(did('Filip')(g) ? {} : { a33_filip: '?' as const }), ...(did('Sennet')(g) ? {} : { a33_sennet: '?' as const }) } : {}),
    walk: { cast: ['a33_delia', 'a33_filip', 'a33_sennet', 'a33_hilda', 'a33_truda'], from: { quests: { ...base, [AC]: 'delia' }, flags: flagsE, each: ENDS } },
  },
  [N9]: {
    id: N9, name: 'Ninth Camp', story: { chapter: 84, title: 'Ninth Camp', act: ACT_IX }, next: ['storyPacketHome', 'anna'],
    notes: (g, s) => (s === 'road' ? 'There\'s a fire tonight on Cellar Row, by the soup table, and nobody has to be anywhere in the morning.'
      : s === 'camp' ? 'A fire by the soup table, and everyone who\'s come this far.'
        : `The south is quiet. ${by(g, { corvo: 'Ambry\'s warm, and it knows what that cost.', sallow: 'The Old Mother\'s asleep under the green, and Ambry wears more.', bassa: 'The Old Mother\'s asleep on the Burnt Reach, with a lamp to tell her which bit\'s hers.', heart: 'The Old Mother\'s asleep, and she isn\'t by herself.' })} There's a letter in my coat from the north coast, where three flags have gone up on one river. It can wait till I'm ready.`),
    objectives: (g, s) => {
      if (s === 'road') return [{ text: 'Go to the fire by the soup table, on Cellar Row', marker: 'a34Fire' }];
      if (s !== 'camp') return [];
      return [...SEATS.filter((c) => alive(g, c.id)).map((c) => ({ text: `Sit with ${COMPANIONS[c.id].name.split(' ')[0]}`, done: !!g.flag(c.flag), marker: 'a34_' + c.id })), ...(sat(g) ? [{ text: 'Sleep by the fire', marker: 'a34Fire' }] : [])];
    },
    marks: (g, s): Marks => (s === 'camp' ? Object.fromEntries(SEATS.filter((c) => alive(g, c.id) && !g.flag(c.flag)).map((c) => ['a34_' + c.id, '?' as const])) : {}),
    advance: (g, s) => {
      if (s !== 'road' || !g.compNear(FIRE.x, FIRE.z, 11)) return null;
      if (g.compActive()) g.compDismiss();
      return 'camp';
    },
    walk: { cast: SEATS.map((c) => 'a34_' + c.id), auto: { road: 'camp' }, from: { quests: { ...base, [AC]: 'done', [N9]: 'road' }, flags: { ...flagsE, accordKey: 'turns', sennetSigns: 'both', loanNote: 'fire', 'comp:ottilie:joined': 1, 'comp:disa:joined': 1 }, each: ENDS } },
  },
};

const seventh = (g: GameApi) => !!ac(g) && n9(g) !== 'camp';

export const ACT_NINE_E: RegionContent = {
  id: 'actNineE',
  npcs: [
    npc('a33_delia', 'Delia Harrowgate', 'Harrowgate & Daughters', DELIA, S(0, -1.3), S(0, 6), (g) => !!ac(g)),
    npc('a33_hilda', 'Hilda Harrowgate', 'Partner, Harrowgate & Daughters', HILDA, WARD, DROP, (g) => !!ac(g)),
    npc('a33_truda', 'Truda Haverkamp', 'Rope seller', TRUDA, S(5, -0.6), S(0, 0), seventh),
    npc('a33_filip', 'Filip', 'Late of the Corvo bank', FILIP, S(3, 1.6), S(0, 0), seventh),
    npc('a33_sennet', 'Sennet', 'Star-counter, Scarth Watch', SENNET as Appearance, S(-3, 1.6), S(0, 0), seventh),
    npc('a33_ottilie', 'Ottilie Fenn', 'Surveyor to the city of Ambry', COMPANIONS.ottilie.look as Appearance, round(2.5, 4.4), DROP, (g) => seventh(g) && !alive(g, 'ottilie')),
    npc('a33_griet', 'Griet Maes', 'Speaks for the forgemasters', GRIET, round(2.02, 6), DROP, (g) => ac(g) !== undefined && ac(g) !== 'done'),
    npc('a33_celie', 'Celie Roy', 'Head cutter, the Long Row', CELIE, S(-5.6, 4.2), S(0, 0), (g) => ac(g) !== undefined && ac(g) !== 'done'),
    npc('a33_ammet', 'Elder Ammet', 'Keeper of the Crossing Roll', AMMET, round(4.9, 4.6), DROP, (g) => !!ac(g) && way(g) === 'heart'),
    npc('a33_rook', 'Rook', 'Head of the ring', ROOK, round(4.9, 4.6), DROP, (g) => !!ac(g) && way(g) === 'sallow'),
    npc('a33_nerina', 'Nerina Bassa', 'Of the Bassa bank', NERINA, round(4.9, 4.6), DROP, (g) => !!ac(g) && way(g) === 'bassa'),
    npc('a33_livia', 'Livia Kroes', 'Warden of Saint Ilse', LIVIA_LOOK, round(3.72, 4.4), DROP, (g) => !!ac(g) && way(g) !== 'bassa'),
    npc('a33_cornelis', 'Cornelis Corvo', 'Late of the Corvo bank', CORNELIS, S(-3.4, -1.3), S(0, 6), (g) => !!ac(g) && !gone(g)),
    ...SEATS.map((c) => npc('a34_' + c.id, COMPANIONS[c.id].name, c.id === 'ottilie' ? 'Surveyor to the city of Ambry' : COMPANIONS[c.id].title, COMPANIONS[c.id].look as Appearance, c.at, FIRE, (g) => n9(g) === 'camp' && alive(g, c.id))),
  ],
  dialogue: {
    a33_delia: delia, a33_filip: filip, a33_sennet: sennet, a33_hilda: hilda, a33_truda: truda,
    a33_ottilie: { start: () => 'a', nodes: { a: { text: 'It\'s got a hat. I\'m Surveyor, and there\'s a hat. I\'ve put it on a post, so I can look at it.' } } },
    a33_griet: { start: () => 'a', nodes: { a: { text: (g) => (way(g) === 'corvo' ? 'It\'s hot enough to work. I\'ve not lit up yet. I go in and I stand there.' : 'Eleven of us, and we\'re making stoves. Every house in Ambry wants a stove. I should have thought of that before I started shouting.') } } },
    a33_celie: { start: () => 'a', nodes: { a: { text: 'It\'s got Jem\'s name in it. He\'s ten. He wants to know if that makes him the government.' } } },
    a33_ammet: { start: () => 'a', nodes: { a: { text: 'I started a new wall, over the cheese shop. It\'s for people who\'ve been born. There\'s one name on it, and there\'s a great deal of room.' } } },
    a33_rook: { start: () => 'a', nodes: { a: { text: 'I signed it. I read it out loud first, to see if any of it wasn\'t so. There was one word. She changed it.' } } },
    a33_nerina: { start: () => 'a', nodes: { a: { text: (g) => (g.flag('reachDeed') === 'kept' ? 'I\'m going down on Thursday. I\'ve bought some sensible shoes. I\'ve put you in the diary, for the shouting.' : 'I\'ve been let go. My aunt did it by letter, with a full stop. I\'ve never had a full stop from her before. I\'m going to go and learn to blow glass.') } } },
    a33_livia: { start: () => 'a', nodes: { a: { text: (g) => by(g, { corvo: 'I still say the office. There\'s nobody breathing on the responses. I leave the gap for her.', sallow: 'I told a man no this morning. He wanted to dig up a bit, for a rockery. I said no. I had to go and sit down.', bassa: '', heart: 'I sit with both. She snores, and it hums. I\'ve told them both about Hugo\'s cooking.' }) } } },
    a33_cornelis: { start: () => 'a', nodes: { a: { text: (g) => (way(g) === 'corvo' ? 'I\'ve had them brick up the grate in the kitchen. I find I don\'t want it.' : 'I\'ve learned how to light a fire. The cook showed me. You start with the small bits. Seventy-nine, and nobody had ever told me that you start with the small bits.') } } },
    ...Object.fromEntries(SEATS.map((c) => ['a34_' + c.id, TREES[c.id]!])),
  },
  quests: QUESTS,
  readables: {
    a33Accord: { title: 'The Ambry Accord', body: ACCORD, effect: (g) => { if (ac(g) === 'sign') { g.storyTheme('wonder', 60); g.setStage(AC, 'done'); } } },
    a34Sleep: { title: 'A letter from the north coast', body: lastWord, effect: (g) => { if (n9(g) === 'camp' && sat(g)) { g.storyTheme('wonder', 80); g.setStage(N9, 'done'); } } },
  },
  things: [
    { land: 'serra', id: 'a33Paper', x: S(1.3, 1.7).x, z: S(1.3, 1.7).z, label: 'Read the Ambry Accord', radius: 1.9, read: 'a33Accord', when: (g) => ac(g) === 'sign' || ac(g) === 'done' },
    { land: 'serra', id: 'a34Fire', x: FIRE.x, z: FIRE.z, label: 'Sleep by the fire', radius: 2.4, read: 'a34Sleep', when: (g) => n9(g) === 'camp' && sat(g) },
  ],
  pieces: [
    { id: 'a34FireP', kind: 'campfire', x: FIRE.x, z: FIRE.z, when: (g) => n9(g) === 'road' || inCamp(g) },
    { id: 'a34RollA', kind: 'bedroll', x: S(4.6, 8.6).x, z: S(4.6, 8.6).z, ry: 0.8, tint: '#6a3a34', when: (g) => n9(g) === 'road' || n9(g) === 'camp' },
    { id: 'a34RollB', kind: 'bedroll', x: S(-4.8, 8.8).x, z: S(-4.8, 8.8).z, ry: -0.9, tint: '#3a4a6a', when: (g) => n9(g) === 'road' || n9(g) === 'camp' },
  ],
};
