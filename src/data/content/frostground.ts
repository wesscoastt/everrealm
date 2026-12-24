import type { DialogueTree, GameApi } from '../../game/api';
import type { NpcDef } from '../npcs';
import type { WorldThing } from '../places_regional';
import type { QuestDef } from '../quests';
import type { RegionContent } from './types';
import { festivalAt } from '../festivals';
import { HEPZIBAH, FROST_ITEMS, TOYS, type FrostGame } from '../frostGround';
import { at, type Marks } from './kit';

// The Frostfair's people (data/frostGround.ts has the ground, game/FrostGround.ts the games), and The Toys That Came
// Back: a toymaker whose wind-ups walk out of a latched box every night, all the same way. What looks like a thief is a
// child of eight with a candle end, and what it's about is a name that isn't on a lid. The boxes are the clue, his
// sister is the turn, and the choices (xtTold, xtLid) land in what each of them says afterwards.

const Q = 'frostToys';
const on = () => festivalAt()?.id === 'frostfair';
const always = (p: [number, number], face: [number, number], anim: 'idle' = 'idle') => [{ from: 0, to: 24, at: p, face, anim }];
const left = (g: GameApi, k: FrostGame) => g.frostLeft?.(k) ?? 0;
const done = (g: GameApi) => at(g, Q) === 'done';
const found = (g: GameApi) => TOYS.filter((t) => g.flag(t.id)).length;
const told = (g: GameApi) => g.flag('xtTold') === 'polly';

const hepzibahLook: NpcDef['look'] = { skin: '#e0b898', hair: '#d8d4cc', hairStyle: 2, eyes: '#4a5a6a', tunic: '#4a4a5a', trim: '#c8a050', trousers: '#2e2c34', boots: '#1e1a18', apron: true, glasses: '#c8a050', lashes: true, age: 0.75, build: 0.92, frame: 'f' };

const npcs: NpcDef[] = [
  {
    id: 'xt_lubin', name: 'Lubin Trundle', title: 'Toymaker',
    look: { skin: '#e2b490', hair: '#c8c4bc', hairStyle: 3, facial: 7, eyes: '#5a6a4a', tunic: '#7a2a24', trim: '#e0b040', trousers: '#3a3028', boots: '#241c16', apron: true, age: 0.8, build: 1.1 },
    schedule: always([224.5, 201.9], [224.5, 206]),
    barks: ['Wind it, don\'t force it.', 'That one waddles. It\'s meant to.', 'Eleven in the box last night. I counted twice.'],
    when: on,
  },
  {
    id: 'xt_polly', name: 'Polly Trundle', title: 'Lubin\'s granddaughter',
    look: { skin: '#e8bc98', hair: '#a8562a', hairStyle: 4, eyes: '#5a6a4a', tunic: '#2f5a3a', trim: '#f4e8d0', trousers: '#3a2e28', boots: '#241c16', hat: 'bobble', hatColor: '#b0202a', lashes: true, freckles: true, age: 0, build: 0.8, height: 0.72, frame: 'f' },
    schedule: always([227.8, 205.4], [231, 207]),
    barks: ['I\'m not doing anything.', 'That goose goes ever so far.', 'Do you know what time grown-ups go to bed?'],
    when: on,
  },
  {
    id: 'xt_hepzibah', name: 'Hepzibah Trundle', title: 'Springmaker',
    look: hepzibahLook,
    schedule: always(HEPZIBAH.at, HEPZIBAH.face),
    barks: ['If it\'s about a toy, I don\'t want it.', 'Nineteen turns. Not twenty.', 'That fair\'s loud.'],
    when: (g) => on() && !done(g),
  },
  {
    id: 'xt_hepzibah_fair', name: 'Hepzibah Trundle', title: 'Trundles\'',
    look: hepzibahLook,
    schedule: always([222.6, 202], [223, 206]),
    barks: ['He\'s put the key on the wrong side again.', 'Nineteen turns, love. Count them.', 'It\'s a goose. They do bite.'],
    when: (g) => on() && done(g),
  },
  {
    id: 'fr_alban', name: 'Alban Ringer', title: 'The handbells',
    look: { skin: '#b88462', hair: '#3a2a20', hairStyle: 1, facial: 3, eyes: '#3a2a1a', tunic: '#2f528f', trim: '#e0b040', trousers: '#2a2a34', boots: '#1e1a18', cape: '#1e2a4a', age: 0.5, build: 1.05 },
    schedule: always([249.4, 204.6], [247, 206]),
    barks: ['Wrist, not elbow!', 'Who\'ll take the low bell?', 'It\'s a carol, not a fire.'],
    when: on,
  },
  {
    id: 'fr_marjory', name: 'Marjory Stiles', title: 'Skates',
    look: { skin: '#e8c4a4', hair: '#e0c890', hairStyle: 5, eyes: '#4a6a8a', tunic: '#cfe8f4', trim: '#2f528f', trousers: '#2e3a4a', boots: '#e8e4da', hat: 'beret', hatColor: '#2f528f', gloves: '#2f528f', lashes: true, age: 0.25, build: 0.95, frame: 'f' },
    schedule: always([237.2, 219.8], [234, 220]),
    barks: ['Bend your knees!', 'If you\'re going over, go over.', 'The ice was here first.'],
    when: on,
  },
  {
    id: 'fr_perkin', name: 'Perkin Carter', title: 'The snowball range',
    look: { skin: '#c89070', hair: '#2a1e18', hairStyle: 7, eyes: '#4a3a2a', tunic: '#c87a2a', trim: '#f4e8d0', trousers: '#4a3a2e', boots: '#2a2018', hat: 'cap', hatColor: '#5a4632', age: 0.08, build: 0.88, height: 0.93 },
    schedule: always([243.6, 224], [243, 220]),
    barks: ['Five for the King!', 'No stones in them. I check.', 'Lead him! Throw where he\'s going!'],
    when: on,
  },
  {
    id: 'fr_ketty', name: 'Ketty Brewer', title: 'Something hot',
    look: { skin: '#a8704e', hair: '#4a4440', hairStyle: 6, eyes: '#3a2a1a', tunic: '#5a3a5a', trim: '#e8dcc0', trousers: '#3a3034', boots: '#241c1a', hat: 'kerchief', hatColor: '#b0202a', apron: true, lashes: true, age: 0.6, build: 1.18, frame: 'f' },
    schedule: always([218.6, 210], [222, 210]),
    barks: ['Posset! Hot posset!', 'It\'s mostly milk.', 'Bring the mug back.'],
    when: on,
  },
];

// ---------------------------------------------------------------- The games
const alban: DialogueTree = {
  start: () => 'hello',
  nodes: {
    hello: {
      text: (g) => (left(g, 'bells') ? 'Four bells to a ringer, and a carol to get through. The better you ring it, the more pennies there are in the hat. More again if there\'s company to hear you.' : 'You\'ve had your three from the hat today. Ring on, though. Nobody ever told a bell to stop at three.'),
      options: [{ text: 'Give me the bells.', effect: (g) => g.frostPlay?.('bells') }, { text: 'Which carols do you have?', next: 'which' }, { text: 'Later.' }],
    },
    which: { text: 'Five, and you can choose. Start with Good King Wenceslas, it walks at a decent pace. God Rest You Merry will have your arm off.', next: 'hello' },
  },
};
const marjory: DialogueTree = {
  start: () => 'hello',
  nodes: {
    hello: {
      text: (g) => (left(g, 'skate') ? 'There are bells hung on the ice, and one lights at a time. Touch it and the next one lights. Forty-five seconds. My best is twenty-two, and I was nine.' : 'That\'s your three for pennies. The ice doesn\'t shut. Go round as long as you like.'),
      options: [{ text: 'Time me.', effect: (g) => g.frostPlay?.('skate') }, { text: 'How do I stop?', next: 'stop' }, { text: 'Later.' }],
    },
    stop: { text: 'You let go early and hope. If you mean to turn, start turning before you want to. It\'s the same as talking to my mother.', next: 'hello' },
  },
};
const perkin: DialogueTree = {
  start: () => 'hello',
  nodes: {
    hello: {
      text: (g) => (left(g, 'snow') ? 'I built thirty of them. You get forty seconds to knock down as many as you can. Front row\'s one, back row\'s three, and the one in the crown\'s five, only he doesn\'t stay up long.' : 'You\'ve cleaned me out of pennies for today. You can still throw. I like putting them back up.'),
      options: [{ text: 'I\'ll throw.', effect: (g) => g.frostPlay?.('snow') }, { text: 'Can I throw one at somebody?', next: 'some' }, { text: 'Later.' }],
    },
    some: { text: 'There\'s heaps of snow all over the fair. Take a few balls off one and see who\'s about. Not Ketty. She throws back, and she throws the ladle.', next: 'hello' },
  },
};
const ketty: DialogueTree = {
  start: () => 'hello',
  nodes: {
    hello: {
      text: 'Milk, honey, ale and nutmeg. It\'s a frost penny, and the mug\'s mine.',
      options: [
        { text: 'One, please. (1 frost penny)', cond: (g) => g.count('frost_penny') > 0, effect: (g) => { if (g.take('frost_penny')) { g.give('mulled_posset'); g.toast('It\'s too hot to drink for the first minute, so you hold it.'); } }, next: 'there' },
        { text: 'I\'ve no pennies.', cond: (g) => g.count('frost_penny') < 1, next: 'none' },
        { text: 'Who put all this up?', next: 'who' },
        { text: 'Not now.' },
      ],
    },
    there: { text: 'Both hands round it. There.' },
    none: { text: 'Then ring a bell or fall over on the ice, and come back. I\'ve been here since four this morning. I\'ll be here.' },
    who: { text: 'The whole town, in a day. The tree came down the Wend on a raft and it took thirty of us to stand it up. Then Prudence walked round it once and said it leaned. It does lean. Don\'t tell her I said so.', next: 'hello' },
  },
};

// ---------------------------------------------------------------- The Toys That Came Back
const lubin: DialogueTree = {
  start: (g) => {
    const st = at(g, Q);
    if (!st) return 'i0';
    if (st === 'look') return 'look';
    if (st === 'hepzibah') return 'west';
    if (st === 'polly') return 'pollywait';
    if (st === 'lubin') return 'j0';
    if (st === 'lid') return 'lidwait';
    return 'after';
  },
  nodes: {
    i0: { text: 'Don\'t touch the bear. Sorry. Touch the bear. I\'ve had a bad night.', next: 'i1' },
    i1: { text: 'I shut my wind-ups in that box at closing, and I latch it. Every morning it\'s still latched and there are fewer in it. Nine gone since the fair opened.', next: 'i2' },
    i2: { text: 'It isn\'t the money. I make them all year for this. There\'s a boy who comes from Sallowmere every Christmas for one, and I had to tell him there wasn\'t a goose.', next: 'ask' },
    ask: { text: 'Three more went last night, and there\'s snow down. A thief would have left feet in it. Would you look?', options: [{ text: 'I\'ll follow them.', effect: (g) => g.setStage(Q, 'look'), next: 'look' }, { text: 'Did you wind them before you shut the lid?', next: 'wind' }, { text: 'Not today.' }] },
    wind: { text: 'Never. A wound toy in a box walks into the side of it all night. You\'d hear. I sleep under the counter and I heard nothing.', next: 'ask' },
    look: { text: 'A drummer, a goose and a small bear. Out by the gate first, I\'d say. They can\'t climb.' },
    west: { text: 'West? Over the bridge? No. There\'s nothing over there for a toy.', next: 'west2' },
    west2: { text: 'There\'s a house by the bridge end. You needn\'t mention that I said so.' },
    pollywait: { text: 'You\'ve been to see Hepzibah. You\'ve got the look. What did she say about me? No. Don\'t.' },
    j0: { text: 'Well? Who\'s had them?', options: [
      { text: 'Polly. She winds them and points them at your sister\'s door.', effect: (g) => g.setFlag('xtTold', 'polly'), next: 'jn' },
      { text: 'Nobody you need to shout at. They all went to Hepzibah.', effect: (g) => g.setFlag('xtTold', 'kept'), next: 'jk' },
    ] },
    jn: { text: 'Polly. She\'d have had to climb over me to do it. Every night, over my own legs, with a goose.', next: 'j1' },
    jk: { text: 'Nobody. There was candle wax on that box, at about the height of a coat button. But I\'ll take nobody, if that\'s who it was.', next: 'j1' },
    j1: { text: 'Hepzibah made the spring. I couldn\'t make a toy stand up before Hepzibah. Then I put TRUNDLE\'S on the lid as if there were one of us, and she read it, and she went home.', next: 'j2' },
    j2: { text: 'The painter charged by the letter. I had elevenpence, and there are eight letters in Hepzibah. I meant to have her put on after Christmas. By then I\'d sold out, and everybody was calling me Trundle\'s.', next: 'j3' },
    j3: { text: 'That was thirty-one years ago. You can\'t go over a bridge after thirty-one years and say elevenpence.', next: 'j4' },
    j4: { text: 'There\'s the lid. There\'s the paint. What would you put?', options: [
      { text: 'Both your names, and hers first.', effect: (g) => { g.setFlag('xtLid', 'both'); g.setStage(Q, 'lid'); }, next: 'lb' },
      { text: 'Nothing. Send her the lid and the brush.', effect: (g) => { g.setFlag('xtLid', 'brush'); g.setStage(Q, 'lid'); }, next: 'lr' },
    ] },
    lb: { text: 'Hers first. Yes. My hand\'s shaking, look. It\'ll look as if a goose did it. Take it to her before I start thinking.' },
    lr: { text: 'And let her say. She might put anything. She might put something about me. Go on, take it, and take the good brush.' },
    lidwait: { text: 'Is she coming out? I can\'t see from here. I\'ve been not looking since you went.' },
    after: {
      text: (g) => (g.flag('xtLid') === 'brush' ? 'One mark. She moved one mark, and it was right. She\'s already told me the bears are too heavy in the head.' : 'HEPZIBAH AND LUBIN TRUNDLE. A man asked me who Lubin was. I\'ve never been so pleased.'),
      options: [{ text: 'And the box?', next: 'box' }, { text: 'Happy Christmas, Lubin.', next: 'bye' }],
    },
    box: { text: (g) => (told(g) ? 'I don\'t latch it. Polly\'s on the bench with us, mornings. She\'s got her great-aunt\'s hands and my manners, poor girl.' : 'I leave it unlatched and a candle end beside it. It\'s still there every morning. Nobody hasn\'t needed it.'), next: 'after' },
    bye: { text: 'And you. Mind the goose.' },
  },
};

const hepzibah: DialogueTree = {
  start: (g) => {
    const st = at(g, Q);
    if (st === 'hepzibah') return 'd0';
    if (st === 'lid') return g.flag('xtLid') === 'brush' ? 'r0' : 'b0';
    if (st === 'polly' || st === 'lubin') return 'wait';
    return 'no';
  },
  nodes: {
    no: { text: 'I mend clocks, and I\'m not mending any today.' },
    wait: { text: 'I\'m not cross with the child, if it is a child. Tell her to wrap up. It\'s a cold hour to be out aiming geese.' },
    d0: { text: 'If you\'ve come for the toys, they\'re on the bench. Take them. Take every one of them back to him.', options: [{ text: 'Why are they facing the wall?', next: 'd1' }, { text: 'They walked here by themselves.', next: 'd2' }] },
    d1: { text: 'Because he puts his own face on them. He always has. Look at that bear and tell me that isn\'t Lubin being told it\'s raining.', next: 'd2' },
    d2: { text: 'I lie there and I hear them come over the bridge. Tick, tick, tick. Then a bump at the bottom of my door. I know that spring. I should. I made it.', next: 'd3' },
    d3: { text: 'I was twenty-six. Nineteen turns, and a thing that weighed two pounds would cross a field. He cried when it worked. Then he painted a lid. It said TRUNDLE\'S. One of us, that means. Look where he\'s put the mark.', next: 'd4' },
    d4: { text: 'And now he sends me a bear a night, and can\'t walk forty yards himself. Is that sorry? Is that what it is?', options: [
      { text: 'He isn\'t sending them. He thinks they\'re being stolen.', next: 'd5' },
      { text: 'There\'s wax on every left wheel. Somebody steered them.', next: 'd5' },
    ] },
    d5: { text: 'He doesn\'t know. No. He\'d have told me the price of each.', next: 'd6' },
    d6: { text: 'Wax on the left wheel, to pull it round at the bridge. That\'s clever. That\'s what I\'d have done. How old is the granddaughter now?', effect: (g) => g.setStage(Q, 'polly') },
    b0: { speaker: 'narrator', text: 'She holds the lid out at arm\'s length. HEPZIBAH AND LUBIN TRUNDLE, it says, in letters that lean on one another. The paint\'s still wet and it comes off on her thumb.', next: 'b1' },
    b1: { text: 'He\'s spelt me right. I\'d wondered if he would.', next: 'b2' },
    b2: { text: 'Elevenpence. I\'d have lent it to him. I had elevenpence, I was standing next to him.', next: 'end' },
    r0: { speaker: 'narrator', text: 'She looks at the brush for a while before she takes it. She doesn\'t paint a word. She scrapes off one small mark with her thumbnail, and puts it back one letter along. TRUNDLES\'.', next: 'r1' },
    r1: { text: 'There. That\'s all it ever wanted. Thirty-one years, and it\'s the width of a barleycorn.', next: 'end' },
    end: { text: 'Hold my door. If I stop to fetch a coat I\'ll have thought about it. And here, this one\'s yours. It came four nights running and I got fond of it.', effect: (g) => { g.give('pet_windup_goose'); g.give('frost_penny', 25); g.addMarks(40); g.setFlag('xtDone', true); g.setStage(Q, 'done'); } },
  },
};

const hepzibahFair: DialogueTree = {
  start: () => 'a',
  nodes: {
    a: { text: (g) => (g.flag('xtLid') === 'brush' ? 'He wanted to know if I\'d put the mark in the right place. I said, count us.' : 'He\'s put my name first, and it\'s crooked, and I\'m not having it straightened.'), options: [
      { text: 'Is it strange, being back?', next: 'back' }, { text: 'How\'s the goose meant to be wound?', next: 'goose' }, { text: 'Happy Christmas, Hepzibah.' },
    ] },
    back: { text: 'He still hums. I\'d forgotten he hums. I give it till Twelfth Night before I say something.', next: 'a' },
    goose: { text: 'Nineteen turns. Twenty and it goes for ankles. I did that on purpose when I was twenty-six and I\'ve never been sorry.', next: 'a' },
  },
};

const polly: DialogueTree = {
  start: (g) => {
    const st = at(g, Q);
    if (st === 'polly') return 'n0';
    if (st === 'lubin' || st === 'lid') return 'wait';
    if (st === 'done') return 'done';
    return 'hello';
  },
  nodes: {
    hello: { text: (g) => (at(g, Q) === 'look' || at(g, Q) === 'hepzibah' ? 'I haven\'t seen any toys go anywhere. Why, how far did they get?' : 'I\'m helping. I do the ribbons. I\'m allowed up till nine.') },
    n0: { text: 'Did the bear get there? It pulls to the right. I had to do the wax twice.', options: [{ text: 'It got there. Why, Polly?', next: 'n1' }, { text: 'Your grandfather thinks he\'s being robbed.', next: 'nr' }] },
    nr: { text: 'I know. I was going to stop. I only had the drummer left to send, and he\'s the best one.', next: 'n1' },
    n1: { text: 'Gran said Grandad and Aunt Hepzibah never talked about anything but toys. Then they stopped. So I thought, if she had some.', next: 'n2' },
    n2: { text: 'She puts them on the bench. I go and look before breakfast. She turns them round to the wall, but she doesn\'t leave them out in the snow. She brushes it off them.', next: 'n3' },
    n3: { text: 'Gran\'s chair\'s empty this Christmas. I thought somebody could sit in it.', next: 'n4' },
    n4: { text: 'Are you going to tell him it was me?', options: [
      { text: 'I\'ll have to tell him something. Come to the stall in a while.', effect: (g) => g.setStage(Q, 'lubin'), next: 'ok' },
      { text: 'I think he\'d want to know what you just told me.', effect: (g) => g.setStage(Q, 'lubin'), next: 'ok' },
    ] },
    ok: { text: 'He\'ll do the eyebrows. That\'s all he ever does. You can say if you want. I don\'t mind the eyebrows.' },
    wait: { text: 'I\'m not looking over the bridge. You look, and tell me.' },
    done: { text: (g) => (told(g) ? 'I\'ve got an apron. It goes round me twice. Aunt Hepzibah says wax is cheating and she\'s going to show me how to do it with the cam.' : 'She\'s in Gran\'s chair! She says it wobbles. Grandad says it always wobbled. Nobody\'s said anything about the wax, and I think they both know.') },
  },
};

const toyText: Record<string, string> = {
  xtDrummer: 'The drummer, on his side in the snow, one arm still going. One straight line of wheel marks leads here from the stall, and no footprints but yours. On his left wheel there\'s a dab of candle wax.',
  xtGoose: 'The goose got as far as the bridge and ran down with its beak against the kerb. There\'s wax on this one too, and on the left again. It makes them steer. They were all sent the same way.',
  xtBear: 'The bear is over the bridge, pushing at a snowdrift, very slowly. Past it the marks of older wheels run on to a bench by a door. There are nine toys on the bench. Every one has been turned to face the wall.',
};

const quest: QuestDef = {
  id: Q, name: 'The Toys That Came Back', region: 'greenwake', depth: 'quest',
  notes: (g, st) => ({
    look: 'Lubin Trundle\'s wind-up toys are vanishing from a latched box at the Frostfair, a few every night. Three went last night, and there\'s fresh snow to follow them in.',
    hepzibah: 'Nobody carried them off. Somebody wound them, waxed a wheel to steer them and sent them over the bridge, to a door on the west bank where nine more sit facing the wall.',
    polly: 'Hepzibah Trundle is Lubin\'s sister. She made the spring that drives every toy he sells, and he left her off the lid. She thought he was sending them. He isn\'t. She asked how old his granddaughter is.',
    lubin: 'It was Polly, eight years old, with a candle end. Her gran had told her the two of them only ever talked about toys. Lubin is waiting to hear who had them.',
    lid: g.flag('xtLid') === 'brush' ? 'Lubin had elevenpence, and the painter charged by the letter. The lid and a brush are for Hepzibah, and she can put what she likes.' : 'Lubin had elevenpence, and the painter charged by the letter. He\'s painted both names on the lid at last, hers first. It wants taking over the bridge.',
    done: `Hepzibah Trundle is back behind the stall with her brother, after thirty-one years. ${g.flag('xtLid') === 'brush' ? 'She moved one mark on the lid.' : 'Her name is first on the lid, and crooked.'} ${told(g) ? 'Polly has an apron.' : 'Nobody has mentioned the wax.'}`,
  } as Record<string, string>)[st] + (st !== 'done' && !on() ? ' The Frostfair is over for this year. It comes round again in December.' : ''),
  objectives: (g, st) => {
    if (st === 'look') return TOYS.map((t, i) => ({ text: `Follow the wheel marks to the runaway toys (${i + 1}/3)`, done: !!g.flag(t.id), marker: t.id }));
    if (st === 'hepzibah') return [{ text: 'Ask at the house where the toys are lined up', marker: 'xt_hepzibah' }];
    if (st === 'polly') return [{ text: 'Talk to Polly Trundle at the fair', marker: 'xt_polly' }];
    if (st === 'lubin') return [{ text: 'Tell Lubin Trundle who had his toys', marker: 'xt_lubin' }];
    if (st === 'lid') return [{ text: 'Take the lid to Hepzibah Trundle', marker: 'xt_hepzibah' }];
    return [];
  },
  advance: (g, st) => (st === 'look' && found(g) >= TOYS.length ? 'hepzibah' : null),
  marks: (g, st): Marks => {
    if (!on()) return {};
    return !st ? { xt_lubin: '!' } : st === 'hepzibah' || st === 'lid' ? { xt_hepzibah: '?' } : st === 'polly' ? { xt_polly: '?' } : st === 'lubin' ? { xt_lubin: '?' } : ({} as Marks);
  },
  walk: { cast: ['xt_lubin', 'xt_hepzibah', 'xt_polly'], from: { flags: {} } },
};

const things: WorldThing[] = TOYS.map((t) => ({
  id: t.id, x: t.x, z: t.z, label: { drummer: 'Pick up the drummer', goose: 'Pick up the goose', bear: 'Pick up the bear' }[t.kind], radius: 2.4, look: 'none',
  when: (g: GameApi) => on() && at(g, Q) === 'look' && !g.flag(t.id),
  use: (g: GameApi) => { g.setFlag(t.id, true); g.toast(toyText[t.id]); },
}));

export const FROST_GROUND_CONTENT: RegionContent = {
  id: 'frostground', items: FROST_ITEMS, npcs,
  dialogue: { xt_lubin: lubin, xt_polly: polly, xt_hepzibah: hepzibah, xt_hepzibah_fair: hepzibahFair, fr_alban: alban, fr_marjory: marjory, fr_perkin: perkin, fr_ketty: ketty },
  quests: { [Q]: quest }, things,
};
