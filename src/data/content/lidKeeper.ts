import type { DialogueTree, GameApi } from '../../game/api';
import type { Appearance } from '../../entities/humanoid';
import type { ItemDef } from '../items';
import type { NpcDef } from '../npcs';
import type { QuestDef } from '../quests';
import { LID_BY_ID, LIDS } from '../lids';
import { at, type Marks } from './kit';
import type { Readable, RegionContent } from './types';

// THE LIDS' own story (the stones: data/lids.ts, world/lids.ts). Issa Reed keeps the Listeners, as her grandmother did: every
// morning she says the names of the six who set the stone. Her grandmother died when Issa was nine and had taught her five.
// She's said a sixth for fifty years regardless, and it's Pudding, who was her cat. Now the lids are coming off, and she
// thinks it's that.
//
//   ldNames, "Good Morning, Pudding":
//     lid (shut any stone) -> tag (tell her what was under it: a Corvo tap, with a number) -> door (the wall in the Low Door,
//     which shows five on the rope and one sat underneath) -> gil (the man who drilled there, and what came up on the auger)
//     -> tell (`ldEnd` = 'pudding' | 'stayed' | 'name') -> done
//   The truth of it: a lid has to be held shut from below while the stone's brought over. The oldest of them sat down under
//   it. Issa's grandmother hadn't forgotten to teach her the sixth name. She was waiting till she was old enough to be told
//   why nobody'd ever written it down.

const Q = 'ldNames';
const f = (g: GameApi, k: string) => g.flag(k);
const L = LID_BY_ID.listeners, D = LID_BY_ID.lowdoor;
const anyShut = (g: GameApi) => LIDS.some((l) => !!g.flag('lids:' + l.id));

const LOOK: Record<string, Appearance> = {
  issa: { race: 'elf', frame: 'f', skin: '#cbb4aa', hair: '#c8c8bc', hairStyle: 6, eyes: '#b8d8a0', tunic: '#6e6e68', trim: '#a8b088', trousers: '#3a3c34', boots: '#3a2e22', cape: '#7a7a74', lashes: true, build: 0.9, age: 0.7 } as Appearance,
  gil: { skin: '#c8906a', hair: '#6a4a2e', hairStyle: 2, facial: 2, eyes: '#5a6a4a', tunic: '#2a2a3a', trim: '#b8902a', trousers: '#4a443a', boots: '#2a2018', build: 1.1, age: 0.4 } as Appearance,
};
const who = (id: string, name: string, title: string, look: Appearance, x: number, z: number, face: [number, number], barks: string[], when?: (g: GameApi) => boolean): NpcDef =>
  ({ land: 'serra', id, name, title, look, schedule: [{ from: 0, to: 24, at: [x, z], face, anim: 'idle' }], barks, ...(when ? { when } : {}) }) as NpcDef;

const issa: DialogueTree = {
  start: (g) => { const s = at(g, Q); return !s ? 'hi' : s === 'lid' ? 'w1' : s === 'tag' ? 't1' : s === 'tell' ? 'e1' : s === 'done' ? 'z1' : 'w2'; },
  nodes: {
    hi: { text: (g) => (anyShut(g) ? 'You\'re the one who shut that stone. I saw you do it. I\'d come to do it myself, and I\'d got as far as the trees.' : 'Stand still a moment. You feel that? It comes up through your heels. It didn\'t use to do that.'), options: [
      { text: 'What are these stones?', next: 'h1' },
      { text: 'I\'ll leave you to it.' },
    ] },
    h1: { text: 'Lids. There\'s heat under this country, and it\'s green, and it makes things grow. That\'s fine for barley. But it doesn\'t stop at barley. So, a long time before us, some people went round and found every place it came up, and put a stone on it.', next: 'h2' },
    h2: { text: 'There\'s twenty-one. I keep this one. My grandmother kept it, and hers. It isn\'t hard. You come every morning and put your hand on it, and you say good morning to the six people who set it, by name. Three thousand years, near enough. We\'ve not missed one.', options: [
      { text: 'And now they\'re opening.', next: 'h3' },
    ] },
    h3: { text: 'Since the spring. The lid comes up, and things climb out. This one went first. It was a Tuesday, just after I\'d said good morning. It shut itself by dinner time, and it\'s been up and down since like a pan on the boil.', next: 'h4' },
    h4: { speaker: 'narrator', text: 'She looks at the stone. She\'s got her hand flat on it, the way you\'d hold a door against somebody.', next: 'h5' },
    h5: { text: 'I think it\'s me. I can\'t say why. I\'d just like somebody to go and shut one, and have a good look at what\'s under it, and come back and tell me it\'s not me.', options: [
      { text: 'I\'ll go and look.', next: 'h6' },
      { text: 'Not today.' },
    ] },
    h6: { text: 'There\'s always one open somewhere. You\'ll see the light. When it\'s quiet, look down the hole. Don\'t put your arm in.', effect: (g) => { if (anyShut(g)) { g.setStage(Q, 'tag'); } else g.setStage(Q, 'lid'); } },
    w1: { text: 'Look for the green light. There\'s one in every country, by turns, and they don\'t stay open long. When it\'s shut, come back and tell me what was in the hole.' },
    w2: { text: 'I\'ve been and said it this morning. All six. I said it twice, in case.' },
    t1: { text: 'You\'ve got mud up to your elbow. I said not to put your arm in. Well, what is it?', options: [
      { text: 'An iron tap. The Corvo drilled through the floor.', next: 't2' },
    ] },
    t2: { speaker: 'narrator', text: 'You give her the brass tag off the pipe. CORVO & CO. TAP 14. RETURN TO WORKS. She reads both sides. The other side\'s blank.', next: 't3' },
    t3: { text: 'So there\'s a man with a drill.', options: [
      { text: 'It was never you.', next: 't4' },
      { text: 'You don\'t look very relieved.', next: 't4' },
    ] },
    t4: { text: 'No. I thought I would be.', next: 't5' },
    t5: { text: 'Sit down, will you? I\'ve not told this to anybody. There\'s six names. My grandmother taught me one a year, on my birthday, from when I was four. Ossa. Bren. Little Tam. The Widow Hale. Corm. That\'s five. And I was nine, and she died in the March, and my birthday\'s in May.', next: 't6' },
    t6: { text: 'So I came up here the next morning on my own. I said five, and there was a gap. You could hear it. And I was nine, so I said the only other name I could think of.', options: [
      { text: 'What was it?', next: 't7' },
    ] },
    t7: { text: 'Pudding. He was our cat.', next: 't8' },
    t8: { text: 'Fifty-one years. Every morning. "Good morning, Ossa, good morning, Bren," and right the way down to "Good morning, Pudding." And I thought, when the lids started going, well, somebody\'s noticed.', options: [
      { text: 'It\'s an iron pipe. The names had nothing to do with it.', next: 't9' },
      { text: 'Is there anywhere the real name might be written?', next: 't10' },
    ] },
    t9: { text: 'I know. That\'s worse, isn\'t it? If I\'d got it wrong, then it matters if you get it right.', next: 't10' },
    t10: { text: 'There\'s one more thing you could do. The Low Door, in the wood. It\'s the only one you can get inside of. There\'s pictures on the wall. My grandmother took me the once, and she stood in front of one bit of it, with her skirt held out, so I\'d not see. I\'d like to know what was behind her skirt.', effect: (g) => { g.setStage(Q, 'door'); } },
    e1: { text: 'Did you find it? No, wait. Let me sit.', options: [
      { text: '"There isn\'t a name. They never wrote one down. Yours is the only one they\'ve ever had."', next: 'ep1', moral: { id: 'ldNames:pudding', a: 1, tr: { compassion: 3, honesty: 2 }, npc: { ld_issa: 15 } } },
      { text: '"One of them stayed underneath, to hold it shut. The others couldn\'t bring themselves to say who."', next: 'es1', moral: { id: 'ldNames:stayed', a: 1, tr: { honesty: 3, courage: 1 }, npc: { ld_issa: 10 } } },
      { text: 'Give her a name. "It was Anwen. It\'s on the wall, as plain as day."', next: 'en1', moral: { id: 'ldNames:name', a: 0, tr: { compassion: 2, deception: 3 }, npc: { ld_issa: 10 } } },
      { text: 'I need to think how to say it.' },
    ] },
    ep1: { speaker: 'narrator', text: 'You tell her about the wall, and the five on the rope, and the one sat down underneath with her stick across her knees. You put the bone whistle in her hand. She turns it over a few times.', next: 'ep2' },
    ep2: { text: 'So nobody forgot. My grandmother didn\'t run out of birthdays. She was waiting till I was old enough to hear it.', next: 'ep3' },
    ep3: { text: 'And in three thousand years, with everybody too ashamed to ask, there\'s one person who\'s said good morning to that old woman by any name at all. And it was a cat\'s.', next: 'ep4' },
    ep4: { speaker: 'narrator', text: 'She starts to laugh, and it goes on for some time, and somewhere in the middle it turns into the other thing. Then she wipes her face, and gets up, and puts her palm on the stone. "Well, Pudding," she says. "There you are."', effect: (g) => { g.take('bone_whistle', 1); g.setFlag('ldEnd', 'pudding'); }, next: 'r1' },
    es1: { speaker: 'narrator', text: 'You tell her all of it. The five on the rope. The one underneath. That it had to be somebody, and that it was the oldest, and she\'s drawn sitting down. You put the bone whistle in her hand.', next: 'es2' },
    es2: { text: 'She\'d have blown it when the stone was down. So they\'d know it was shut. And they\'d have stood here and heard it, and then they\'d have had to go home.', next: 'es3' },
    es3: { text: 'That\'s what the gap is, then. That\'s them, not saying it.', next: 'es4' },
    es4: { text: 'I\'m going to stop, after five. I\'ll stop, and I\'ll count ten, and I\'ll think about her with her stick. I should think that\'s how it was meant to go, before somebody\'s grandmother got embarrassed. Poor Pudding. He had a good run.', effect: (g) => { g.take('bone_whistle', 1); g.setFlag('ldEnd', 'stayed'); }, next: 'r1' },
    en1: { speaker: 'narrator', text: 'She says it over. "Anwen." She tries it at the end of the others, and it fits. Of course it does. You picked it so it would.', next: 'en2' },
    en2: { text: 'Anwen. I\'ve been calling her Pudding. Oh, I\'ve been calling that poor woman Pudding since I was nine.', next: 'en3' },
    en3: { speaker: 'narrator', text: 'She goes straight to the stone and puts both hands on it, and apologises. She\'s very thorough. The whistle stays in your pocket. You could still say. It gets a little harder to with every minute she goes on.', effect: (g) => { g.setFlag('ldEnd', 'name'); }, next: 'r1' },
    r1: { text: 'Here. This is what my grandmother left me: resin, from before the taps, when it only came up a drop at a time. The smith at Perch can stitch a coat with it, if you bring enough. And there\'s twenty more of these stones, and a lot of Corvo iron in them.', options: [
      { text: 'I\'ll pull out every one I find.', effect: (g) => { g.give('green_resin', 6); g.addMarks(160); g.addXp('melee', 5200); g.setStage(Q, 'done'); } },
    ] },
    z1: { text: (g) => (f(g, 'ldEnd') === 'pudding' ? 'I told them at Perch. All of them, at the table. I thought they\'d mind. Osier\'s put a saucer out.' : f(g, 'ldEnd') === 'stayed' ? 'I got to ten this morning, and there was a wren. I\'m not saying it was anything. There\'s often a wren.' : 'Good morning, Ossa, good morning, Bren. And good morning, Anwen. I do it properly now. I still feel dreadful about the cat.'), options: [
      { text: 'Where do I find the other stones?', next: 'z2' },
      { text: 'Issa, there was never any Anwen. I made her up.', next: 'zt1', cond: (g) => f(g, 'ldEnd') === 'name' },
      { text: 'Keep well, Issa.' },
    ] },
    zt1: { speaker: 'narrator', text: 'You put the whistle in her hand, and you tell her the rest: the five on the rope, and the one sat underneath, and the place on the wall all those thumbs had worn. She doesn\'t say anything until you\'ve finished.', next: 'zt2' },
    zt2: { text: 'I did wonder. It was a very good name. It was the sort of name somebody\'d pick.', next: 'zt3' },
    zt3: { text: 'I won\'t say thank you for the first time. I\'ll say it for this one. I\'m going to stop after five, tomorrow, and count ten, and have a think about her. And then I might say Pudding, quietly, if there\'s nobody about.', effect: (g) => { g.take('bone_whistle', 1); g.setFlag('ldEnd', 'stayed'); } },
    z2: { text: 'Three on the Shingle Coast, four in the wood, and three each for the Hill, the Shelves and the Cane. Two in the Pitch, and three on the Reach, and I wouldn\'t stand about on those. Whichever\'s open, you\'ll see the light. They take their turns.' },
  },
};

const gil: DialogueTree = {
  start: (g) => { const s = at(g, Q); return s === 'gil' ? 'g1' : s === 'tell' || s === 'done' ? 'z1' : 'hi'; },
  nodes: {
    hi: { text: 'I\'m on my dinner.' },
    g1: { text: 'If you\'re from the Works, I\'ve lost the drill. If you\'re from the wood, I\'m very sorry, and I\'ve got a mother.', options: [
      { text: 'You\'ve been inside. What did you find?', next: 'g2' },
    ] },
    g2: { text: 'Gil Orrin. I was the auger man on this one. Tap 15. You go down through the floor with a hollow bit, and you pull it up, and you knock out what\'s in it, and you write it in the book. Clay. Clay. Gravel. That\'s all it ever is.', next: 'g3' },
    g3: { text: 'Four foot down it was dry. There\'s a space down there, about as big as a cupboard, and somebody had smoothed the walls. I pulled the bit up and knocked it out, and there was this.', next: 'g4' },
    g4: { speaker: 'narrator', text: 'He opens his hand. It\'s a whistle, made of a bird\'s bone, with three holes. The mouth end\'s worn, on one side, by somebody who had teeth on that side only.', next: 'g5' },
    g5: { text: 'Then I had a look at the wall. You\'ve seen the wall. Five of them hauling, and one sat down underneath with her stick. She\'s drawn bigger than the rest. I thought, that\'s the chief, she\'s sat in the shade. And I\'ve got her whistle in my hand, out of a hole with no way in.', options: [
      { text: 'The green pushes. Somebody had to hold it shut from below.', next: 'g6' },
      { text: 'She let them put it on top of her.', next: 'g6' },
    ] },
    g6: { text: 'So I filled it in. Four foot of clay, by hand. I wrote "rock" in the book, and I threw the drill in the river. The foreman docked me the drill.', next: 'g7' },
    g7: { text: 'Here. You have it. I\'ve tried blowing it, and I wish I hadn\'t. It works.', effect: (g) => { g.give('bone_whistle'); g.setStage(Q, 'tell'); } },
    z1: { text: (g) => (at(g, Q) === 'done' ? 'I\'ve found some work at Perch. Carrying water. Nobody asks what I did before. They all just look at my boots, and then give me more soup.' : 'I\'d tell whoever keeps the other one. I\'d want to be told. I think I would.') },
  },
};

const wallText = 'You have to stoop to get in, and then you don\'t. The slabs on both sides have been drawn on, in red and in soot. Most of it is hunting. Behind the left-hand slab, at the height a skirt would hide, there\'s something else. '
  + 'Five people are pulling on a rope. They\'ve been drawn quickly, all the one size, leaning back. The rope goes to a great flat stone. Under the stone there\'s a sixth, sitting on the floor with a stick across her knees. She\'s been drawn slowly. Somebody took trouble over her hands. '
  + 'There\'s a mark over each of the five on the rope: a bird, a hook, a small hand, a house, a boat. That\'s how they\'d have written a name. Over the sixth the rock\'s been rubbed, and rubbed again, by a lot of different thumbs, till there\'s a hollow you could stand an egg in. There was never a mark there. You can see by the soot. They just kept putting their hands on the place where it should have gone. '
  + 'On the floor there\'s a boot-print, new, and somebody\'s crusts. Whoever it is can\'t have gone far.';
const pages: Record<string, Readable> = {
  ldWall: { title: 'The wall in the Low Door', body: wallText, effect: (g) => { if (at(g, Q) === 'door') g.setStage(Q, 'gil'); } },
};

const items: ItemDef[] = [
  { id: 'bone_whistle', name: 'Bone whistle', kind: 'quest', rarity: 'rare', stack: false, value: 0, icon: { shape: 'fang', a: '#e8dcc0' }, desc: 'A bird\'s bone with three holes in it, worn down on one side at the mouth. It came up on a drill from under a stone nobody\'s lifted in three thousand years. It works.' },
];

const quests: Record<string, QuestDef> = {
  [Q]: {
    id: Q, name: 'Good Morning, Pudding', region: 'sallow', depth: 'quest',
    notes: (g, s) => (s === 'lid' ? 'Issa Reed keeps the Listeners, one of twenty-one old stones that hold the green shut. They\'ve been coming open since the spring, and she thinks it\'s something she\'s done. She won\'t say what. I\'m to shut one, and look at what\'s under it.'
      : s === 'tag' ? 'There was a Corvo tap under the stone: an iron pipe drilled down through the floor for the heat, with a number on it. It\'s nothing to do with Issa. I should tell her.'
        : s === 'door' ? 'Six people set the Listeners, and Issa was only taught five of their names before her grandmother died. She was nine. She\'s said "Good morning, Pudding" for the sixth ever since, after her cat. There are pictures inside the Low Door, and her grandmother once stood in front of one so she wouldn\'t see it.'
          : s === 'gil' ? 'Five on the rope, and one sat under the stone. Whoever drew it left out her name, and people have been touching the place ever since. Somebody\'s been camping by the Low Door. He\'ll have seen it too.'
            : s === 'tell' ? 'The green pushes up. Somebody had to sit underneath and hold it while the stone was brought over, and it was the oldest of them. Gil Orrin\'s drill brought her whistle up. Issa\'s grandmother hadn\'t run out of birthdays. She was waiting till Issa was old enough. Now I\'ve got to tell her something.'
              : f(g, 'ldEnd') === 'pudding' ? 'Nobody ever gave the sixth one a name but Issa. She\'s keeping it. Good morning, Pudding.' : f(g, 'ldEnd') === 'stayed' ? 'Issa says five names now, and then she stops, and counts ten.' : 'I told Issa the sixth name was Anwen. She says it every morning. I made it up.'),
    objectives: (g, s) => (s === 'lid' ? [{ text: 'Shut one of the standing stones, wherever the green light is', done: anyShut(g) }] : s === 'tag' ? [{ text: 'Tell Issa Reed what was under the stone', marker: 'ld_issa' }]
      : s === 'door' ? [{ text: 'Look at the wall inside the Low Door, in the Sallow Wood', marker: 'ldWall' }] : s === 'gil' ? [{ text: 'Talk to whoever\'s camping by the Low Door', marker: 'ld_gil' }] : s === 'tell' ? [{ text: 'Go back to Issa Reed at the Listeners', marker: 'ld_issa' }] : []),
    advance: (g, s) => (s === 'lid' && anyShut(g) ? 'tag' : null),
    marks: (_g, s): Marks => (!s ? { ld_issa: '!' } : s === 'tag' || s === 'tell' ? { ld_issa: '?' } : s === 'gil' ? { ld_gil: '?' } : {}),
    walk: { cast: ['ld_issa', 'ld_gil'], auto: { lid: 'tag' } },
  },
};

const npcs: NpcDef[] = [
  who('ld_issa', 'Issa Reed', 'Keeps the Listeners', LOOK.issa, L.x + 6.5, L.z + 4.5, [L.x + 0.5, L.z + 0.5], ['Good morning, Ossa. Good morning, Bren.', 'Mind the mushrooms. They mind you.', 'It\'s humming again.', 'Somebody\'s left a crust on it. That\'ll be a crow.']),
  who('ld_gil', 'Gil Orrin', 'On his dinner', LOOK.gil, D.x + 9.5, D.z + 12.5, [D.x + 0.5, D.z + 9.5], ['Clay. Clay. Gravel.', 'I\'ve still got the boots. They were my boots.', 'You didn\'t see a drill go past in the river?'], (g) => ['gil', 'tell', 'done'].includes(at(g, Q) ?? '')),
];

export const LID_KEEPER: RegionContent = {
  id: 'lidKeeper', npcs, dialogue: { ld_issa: issa, ld_gil: gil }, quests, items, readables: pages,
  things: [{ land: 'serra', id: 'ldWall', x: D.x - 0.5, z: D.z + 0.5, y: D.y, label: 'Look at the wall', radius: 3, read: 'ldWall', look: 'none' }],
};
