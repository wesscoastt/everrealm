import type { DialogueTree, DNode, GameApi } from '../../game/api';
import { at, hook, type Marks } from './kit';
import type { RegionContent } from './types';
import type { QuestDef } from '../quests';
import type { NpcDef } from '../npcs';
import type { ItemDef } from '../items';
import type { WorldThing } from '../places_regional';
import { CHRONICLE_STAND as STAND } from '../chronicleStand';

// The Chronicle's clerk, on the Charter Green in Ansbury (data/chronicle.ts has the book), and the page she can't copy.
//
// apGoat, ALSO PRESENT. Winifred Askew's copying the old book out fair. The opening of Hollin Ford's bridge, forty-one years ago, has eleven names, twelve
//   people in the picture, and “Also present: a goat.” The twelfth is looking the wrong way. He's Ned Marsh, Ivy's father, who'd pulled people over that
//   ford on a rope for thirty years, and nobody'd asked him to the opening. He stood at his rope all morning in case. One fare came: Agnes Pole's father's
//   goat, by itself. When the clerk came round for the names, he told her to put the goat. She was Winifred's mother, and she did as he said.
//       look -> ask (apPell, apAgnes) -> ivy -> fare -> back -> choose (`apEnd` = 'name' | 'goat' | 'ivy') -> done

const Q = 'apGoat';
export const apEnd = (g: GameApi): string => String(g.flag('apEnd') ?? '');
const finish = (g: GameApi, e: 'name' | 'goat' | 'ivy') => { g.setFlag('apEnd', e); g.setStage(Q, 'done'); g.addMarks(160); g.addXp('melee', 1500); g.give('ap_print', 1); };
const heard = (g: GameApi) => { if (g.flag('apPell') && g.flag('apAgnes')) g.setStage(Q, 'ivy'); };

const winnie: DialogueTree = {
  start: (g) => { const s = at(g, Q); return !s ? (g.flag('apMet') ? 'm' : 'a1') : s === 'look' ? 'wl' : s === 'choose' ? 'c1' : s === 'done' ? 'z' : 'w'; },
  nodes: {
    a1: { speaker: 'narrator', text: 'There’s a woman by the big book, with a pen behind each ear. She’s counting something on the page, with her finger.', next: 'a2' },
    a2: { text: 'Twelve. You count them. Go on. I’ve gone wrong somewhere, and it’s been since breakfast.', effect: (g) => g.setFlag('apMet', 1), options: [{ text: 'What is it?', next: 'a3' }, { text: 'What’s the book?', next: 'b1' }] },
    b1: { text: 'It’s the Chronicle. It’s what’s happened. People come and tell me, and I ask somebody else, and then I write it down.', next: 'b2' },
    b2: { text: 'There’s what’s known, and that’s in the front. There’s what people are saying, and that’s in pencil. And there’s the old pages, and that’s where I’ve gone wrong.', options: [{ text: 'Show me.', next: 'a3' }, { text: 'I’ll leave you to it.' }] },
    a3: { text: 'I’m copying the old book out. It’s the day they opened the bridge at Hollin Ford. There’s a picture, and there’s the names of who was there.', next: 'a4' },
    a4: { text: 'There’s eleven names. And there’s twelve people.', options: [{ text: 'So somebody got left out.', next: 'a5' }, { text: 'Does it matter?', next: 'a6' }] },
    a5: { text: 'Nobody got left out. They’ve put the goat in.', next: 'a7' },
    a6: { text: 'They’ve put the goat in.', next: 'a7' },
    a7: { speaker: 'narrator', text: 'They have. It says it at the bottom, in the same neat hand as the rest. “Also present: a goat.”', options: [
      { text: 'I’ll have a look at him.', effect: (g) => g.setStage(Q, 'look') },
      { text: 'Good luck with your goat.' },
    ] },
    m: { text: 'It’s still twelve.', options: [{ text: 'Show me the picture.', next: 'a3' }, { text: 'What’s the book?', next: 'b1' }, { text: 'Bye.' }] },
    wl: { text: 'He’s at the back, on the left. Mind the ink.' },
    w: { text: (g) => (at(g, Q) === 'ask' ? 'Hollin Ford’s a day there and a day back for me, and I can’t leave the book. There was a wasp in it, last time.' : 'Have you got him? No. Tell me when you’ve got all of him.') },

    c1: { text: 'You’ve got him. I can tell. You’ve got your hand shut.', options: [{ text: 'He’s called Ned Marsh. He ran the rope, before the bridge.', next: 'c2' }] },
    c2: { speaker: 'narrator', text: 'You tell her about the rope, and the card that didn’t come. You tell her about the goat. She writes it all down till you get to who he told, and then she stops.', next: 'c3' },
    c3: { text: 'A young woman with a pencil.', options: [{ text: 'She did what he asked her.', next: 'c4' }] },
    c4: { text: 'That was my mother. That was her first page.', next: 'c5' },
    c5: { text: 'I’ve been cross with her about that goat since I was nine.', next: 'c6' },
    c6: { speaker: 'narrator', text: 'You put the penny down on the page. It’s the right size for the gap under the names. You both look at it.', next: 'c7' },
    c7: { text: 'So what do I put? I can’t leave it, and I can’t ask her.', options: [
      { text: 'Put his name. He was there, and he was working.', next: 'n1', moral: { id: 'apGoat:name', a: 2, tr: { honesty: 2, compassion: 1 }, npc: { ivy: 10, ans_winnie: 5 }, note: 'Had Ned Marsh’s name written in the Chronicle, forty-one years late.' }, effect: (g) => finish(g, 'name') },
      { text: 'Leave the goat. It’s what he asked for.', next: 'g1', moral: { id: 'apGoat:goat', a: 1, tr: { loyalty: 2 }, npc: { ans_winnie: 10, ivy: -5 }, note: 'Left the Chronicle saying what Ned Marsh had asked it to say.' }, effect: (g) => finish(g, 'goat') },
      { text: 'Ask Ivy to write it. Nobody’s asked her, either.', next: 'i1', moral: { id: 'apGoat:ivy', a: 2, tr: { compassion: 2, generosity: 1 }, npc: { ivy: 15, ans_winnie: 5 }, note: 'Had the Chronicle taken to Hollin Ford, for Ivy Marsh to write in.' }, effect: (g) => finish(g, 'ivy') },
    ] },
    n1: { speaker: 'narrator', text: 'She writes it under the eleven. “Edward Marsh, who kept the rope. He was working.” She blots it. She has a good long look at the goat, and she leaves that in as well.', next: 'n2' },
    n2: { text: 'Twelve. And a goat. Oh, that’s lovely, that is. That adds up.' },
    g1: { speaker: 'narrator', text: 'She copies it out just as it was, with the eleven names, and then the goat. Her hand’s the same as her mother’s. You hadn’t noticed that.', next: 'g2' },
    g2: { text: 'I shan’t put a note. If anybody asks me who the twelfth one is, I’ll say, “Count them again.” And if they come back, I’ll tell them.' },
    i1: { text: 'I can’t take the book to Hollin Ford. It doesn’t go anywhere. It’s on a chain.', next: 'i2' },
    i2: { speaker: 'narrator', text: 'She looks at the chain. She’s got the key to it round her neck.', next: 'i3' },
    i3: { speaker: 'narrator', text: 'It goes on the carrier’s cart, in a blanket, with Winifred sat next to it. It’s back in the morning. There’s a new line at the bottom, in big, slow letters, and it’s gone right off the edge.', next: 'i4' },
    i4: { speaker: 'narrator', text: '“My father Ned Marsh was there. He took a goat over. Nobody ever fell in. Ivy.”' },

    z: { text: (g) => (apEnd(g) === 'name' ? 'A man came in and counted them. He got twelve, and he went home happy. I don’t know who he was. I should’ve asked him.'
      : apEnd(g) === 'goat' ? 'Somebody asked. I said, “Count them again.” She’s been stood there for twenty minutes. I’m going to have to tell her.'
      : 'She said, was there a rule about how big you could write? I said there was. She said, “Well, then.”'), options: [{ text: 'What’s new in the book?', next: 'z1' }, { text: 'What do you write down?', next: 'z2' }, { text: 'Bye.' }] },
    z1: { text: 'Have a look. It’s open. Just don’t lick your finger.' },
    z2: { text: 'The first three people to do anything that’s worth the ink. What a town’s built, and who carried the wood. Whatever there’s only a few of.', next: 'z3' },
    z3: { text: 'If you’ve done a thing you’d sooner I didn’t know about, I’ll only hear it from the baker. So it’ll be in pencil, and there’ll be forty of you.' },
  },
};

const pellNodes: Record<string, DNode> = {
  ap1: { text: 'Let’s see it. Oh, I know who that is. That’s me.', options: [{ text: 'He’s got a beard.', next: 'ap2' }, { text: 'You’re facing the wrong way.', next: 'ap3' }] },
  ap2: { text: 'I’d a beard.', options: [{ text: 'It’s down to here.', next: 'ap3' }] },
  ap3: { text: 'I was there. I was at the front. No, I wasn’t. I was fishing. I heard the band.', next: 'ap4' },
  ap4: { text: 'It was a shocking day for it. Every fish in the river had gone to see the bridge.', next: 'ap5' },
  ap5: { text: 'I’ll tell you what, though. He’s not looking at the bridge, is he? There’s a whole new bridge behind him, and he’s looking at the water. I’d have got on with him.', effect: (g) => { g.setFlag('apPell', 1); heard(g); } },
};
const agnesNodes: Record<string, DNode> = {
  ag1: { text: 'That’s our Bishop!', options: [{ text: 'The man at the back?', next: 'ag2' }] },
  ag2: { text: 'The goat! That’s the Bishop. My father took him, to be in the picture. He’d a ribbon on. I tied it.', next: 'ag3' },
  ag3: { text: 'He was a devil, that goat. We lost him, straight off. We were all on this side, waiting for the Speaker to cut the string. And there’s the Bishop, over on the other bank, eating the flags.', options: [{ text: 'How did he get over, if the bridge wasn’t open?', next: 'ag4' }] },
  ag4: { speaker: 'narrator', text: 'She opens her mouth, and then she shuts it. It’s been forty-one years, and you don’t think anybody’s asked.', next: 'ag5' },
  ag5: { text: 'Well, he didn’t swim. He was dry. He’d still got his ribbon on.', effect: (g) => { g.setFlag('apAgnes', 1); heard(g); } },
  af1: { text: 'He never paid? My father? For the Bishop?', options: [{ text: 'It’s a penny for a goat.', next: 'af2' }] },
  af2: { speaker: 'narrator', text: 'She’s gone red. She goes to the till, and she comes back, and she goes to the till again.', next: 'af3' },
  af3: { text: 'What’s that come to, with forty-one years on it?', options: [{ text: 'I think it’s a penny.', next: 'af4' }] },
  af4: { text: 'You tell her there’s a plate here for her on fourthday. You tell her I’d have paid it, if anybody’d said. He’d have paid it. He’d just have been looking for the goat.', effect: (g) => { g.give('ap_penny', 1); g.setStage(Q, 'back'); } },
};
const ivyNodes: Record<string, DNode> = {
  ai1: { speaker: 'narrator', text: 'She holds the picture a long way off, and then up close.', next: 'ai2' },
  ai2: { text: 'Where did you get this?', options: [{ text: 'It’s in the Chronicle, in Ansbury. Do you know him?', next: 'ai3' }] },
  ai3: { text: 'That’s Father.', next: 'ai4' },
  ai4: { text: 'He’s got hold of the rope, look. They’ve not drawn it. They’ve just given him funny hands.', options: [{ text: 'He isn’t in the list.', next: 'ai5' }] },
  ai5: { text: 'No. Well, they sent cards out. They sent one to the Speaker, and the miller had one. They said they’d thought he’d be busy.', next: 'ai6' },
  ai6: { text: 'So he was busy. He went down there at six, and he put his good coat on, and he stood at the rope. In case anybody wanted to go over.', options: [{ text: 'Did anybody?', next: 'ai7' }] },
  ai7: { text: 'It was a free bridge.', next: 'ai8' },
  ai8: { speaker: 'narrator', text: 'Then she laughs. It takes her by surprise.', next: 'ai9' },
  ai9: { text: 'The goat did! It came down the bank by itself and got on, like it did every market day. So he took it over. He took it over, and he said, “Mind how you go.”', options: [{ text: 'And it got its name in the book.', next: 'ai10' }] },
  ai10: { text: 'That was him. There was a young woman going round with a pencil. She said, “And you are?” And he said, “Put the goat. The goat was asked.”', next: 'ai11' },
  ai11: { text: 'He told us that every Christmas. And then he’d go quiet.', next: 'ai12' },
  ai12: { text: 'They never paid him for it, either. It was a penny for a goat. That was Agnes’s father’s goat. You can tell her I said so.', effect: (g) => g.setStage(Q, 'fare') },
  aw: { text: 'Has she paid?' },
  ak1: { speaker: 'narrator', text: 'You give her the penny. She turns it over, to see if it’s a good one.', next: 'ak2' },
  ak2: { text: 'That’s him paid up, then. That’s the last fare on the rope.', options: [{ text: 'What would you like the book to say?', next: 'ak3' }] },
  ak3: { text: 'Me?', next: 'ak4' },
  ak4: { speaker: 'narrator', text: 'She looks at the river for so long that you think she’s forgotten you.', next: 'ak5' },
  ak5: { text: 'I’d like it to say he was there. I know what he told her. But he only said that because he’d got his good coat on, and nobody’d noticed it.', next: 'ak6' },
  ak6: { text: 'You take that penny, and put it on the page. And then it’s up to them. It always was.', effect: (g) => g.setStage(Q, 'choose') },
  az: { text: (g) => (apEnd(g) === 'name' ? 'Maud read it out to me. “He was working.” I had her read it again. I’ve got nothing else to say about it, so you can go.'
    : apEnd(g) === 'goat' ? 'They’ve left it the goat, then. He’d have liked that. I don’t know that I do. I expect I’ll come round to it. I’ve come round to the bridge.'
    : 'She brought it all the way here, in a blanket. And she gave me the pen, and she said, “What would you like to put?” I’m eighty-three. I made a blot.'), effect: (g) => g.setFlag('apIvy', 1) },
};

const quests: Record<string, QuestDef> = {
  [Q]: {
    id: Q, name: 'Also Present', region: 'crownroad', depth: 'quest',
    notes: (g, s) => ({
      look: 'Winifred Askew’s copying out the old Chronicle. There’s a picture of the day they opened the bridge at Hollin Ford, with twelve people in it. There’s only eleven names, and a goat.',
      ask: 'The twelfth one’s at the back. He’s got his back to the bridge, and he’s holding his hands funny. I’ve got a copy of the picture. Somebody in Hollin Ford’ll be old enough to know him.',
      ivy: 'Pell says it’s him, and it isn’t. Agnes says the goat’s called the Bishop, and it got over the river before the bridge was open, and it was dry. Ivy Marsh is the oldest there is. I ought to ask her.',
      fare: 'It’s Ned Marsh, Ivy’s father. He’d pulled people over the ford for thirty years, and they didn’t send him a card. The last thing he ever took over was the goat, and nobody paid him. It’s a penny for a goat. Ivy says to tell Agnes.',
      back: 'Agnes has paid her father’s fare, forty-one years late. I’m to give it to Ivy.',
      choose: 'Ned told the clerk to put the goat down, and not him. Ivy would like it to say he was there. I’ve got the penny, to put on the page.',
      done: apEnd(g) === 'name' ? 'It’s in the Chronicle. “Edward Marsh, who kept the rope. He was working.” They’ve kept the goat.' : apEnd(g) === 'goat' ? 'The Chronicle says what Ned Marsh told it to say. There were eleven people there, and a goat.' : 'Winifred took the Chronicle to Hollin Ford in a blanket, and Ivy wrote in it herself. It’s gone off the edge of the page.',
    } as Record<string, string>)[s ?? ''] ?? '',
    objectives: (g, s) => (s === 'look' ? [{ text: 'Look at the picture in the Chronicle', marker: 'apPage' }] : s === 'ask' ? [{ text: 'Show the picture to Pell Garrow', marker: 'pell', done: !!g.flag('apPell') }, { text: 'Show it to Agnes Pole, at the Low Water', marker: 'agnes', done: !!g.flag('apAgnes') }]
      : s === 'ivy' ? [{ text: 'Show it to Ivy Marsh', marker: 'ivy' }] : s === 'fare' ? [{ text: 'Tell Agnes she owes a penny', marker: 'agnes' }] : s === 'back' ? [{ text: 'Give Ivy the penny', marker: 'ivy' }] : s === 'choose' ? [{ text: 'Tell Winifred who he was', marker: 'ans_winnie' }] : []),
    marks: (g, s): Marks => (!s ? { ans_winnie: '!' } : s === 'ask' ? { ...(g.flag('apPell') ? {} : { pell: '?' as const }), ...(g.flag('apAgnes') ? {} : { agnes: '?' as const }) } : s === 'ivy' || s === 'back' ? { ivy: '?' } : s === 'fare' ? { agnes: '?' } : s === 'choose' ? { ans_winnie: '?' } : {}),
    walk: { cast: ['ans_winnie', 'pell', 'agnes', 'ivy'] },
  },
};

const things: WorldThing[] = [
  { land: 'counties', id: 'apPage', x: STAND.x, y: STAND.y, z: STAND.z + 0.9, label: 'Look at the picture', radius: 2.4, look: 'none', when: (g) => at(g, Q) === 'look',
    use: (g) => { g.setStage(Q, 'ask'); g.toast('There’s a bridge, and a band, and a man with a big pair of scissors. They’re all looking at the scissors. The one at the back’s got his good coat on, and he’s looking at the river. Winifred gives you a copy to take with you.'); } },
];
things.push({ land: 'counties', id: 'chronicle', x: STAND.x, y: STAND.y, z: STAND.z + 0.9, label: 'Read the Chronicle', radius: 2.2, look: 'none', when: (g) => at(g, Q) !== 'look', use: (g) => g.readChronicle?.() });
const npcs: NpcDef[] = [
  { land: 'counties', id: 'ans_winnie', name: 'Winifred Askew', title: 'Clerk of the Chronicle',
    look: { skin: '#d8a47c', hair: '#8a5a34', hairStyle: 2, eyes: '#4a5a3a', tunic: '#3f5a52', trim: '#d8c48a', trousers: '#3a3430', boots: '#2a1e18', lashes: true, age: 0.5, build: 0.96 },
    schedule: [{ from: 0, to: 24, at: [STAND.x + 1.75, STAND.z + 0.35], face: [STAND.x + 0.4, STAND.z + 1.6], anim: 'idle', y: STAND.y }], barks: ['Mind the ink.', 'Is that with one L?', 'Who else saw it?'] } as NpcDef,
];
const items: ItemDef[] = [
  { id: 'ap_penny', name: 'The last fare on the rope', kind: 'quest', rarity: 'common', stack: false, value: 0, icon: { shape: 'coin', a: '#b8763a', b: '#7a4a22' }, desc: 'It’s a penny. It was owing for forty-one years, on a goat.' },
  { id: 'ap_print', name: 'The Opening of the Bridge', kind: 'collectible', rarity: 'rare', stack: false, value: 0, icon: { shape: 'scroll', a: '#e8dcc0', b: '#5a4a3a' }, desc: 'A copy of the picture. There are twelve people and a goat. The one at the back’s got his good coat on.' },
];

export const ALSO_PRESENT: RegionContent = {
  id: 'alsoPresent', items, npcs, quests, things,
  dialogue: { ans_winnie: winnie },
  hooks: (D) => {
    hook(D, 'pell', (g) => (at(g, Q) === 'ask' && !g.flag('apPell') ? 'ap1' : undefined), pellNodes);
    hook(D, 'agnes', (g) => (at(g, Q) === 'ask' && !g.flag('apAgnes') ? 'ag1' : at(g, Q) === 'fare' ? 'af1' : undefined), agnesNodes);
    hook(D, 'ivy', (g) => (at(g, Q) === 'ivy' ? 'ai1' : at(g, Q) === 'fare' ? 'aw' : at(g, Q) === 'back' ? 'ak1' : apEnd(g) && !g.flag('apIvy') ? 'az' : undefined), ivyNodes);
  },
};
