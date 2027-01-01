import { addOpening } from './opening';
import type { DialogueTree, GameApi } from '../../game/api';
import { at, type Marks } from './kit';
import type { RegionContent } from './types';
import type { QuestDef } from '../quests';
import type { NpcDef } from '../npcs';
import type { ItemDef } from '../items';
import type { ShopDef } from '../shops';
import type { QuestSpawn, WorldThing } from '../places_regional';
import { GUILD_HOUSES, LOW_ROWS, WARM_STEP } from '../guildHouses';

// THE GUILDS' OTHER HOUSES (owner 2026-11-06: "add mages and fighters guilds to main cities and give questlines for
// each later on"). The two Verandah storylines (magesGuild.ts, fightersGuild.ts) end with the player at the head of the
// Guild, or near it. These are what being at the head of it is like. Two chapters for each, one in Ansbury and one in Callis.
//
//   ghRent   ELEVEN YEARS' RENT (Fighters, Ansbury; Marshal). The Guild's hall on the avenue was shut when the toll
//            riders came in. Hannibal Trounson never left it, and nine families have moved in over him. They've paid
//            their rent in work, chalked on the wall. The Charter has sold the debt to Ezekiel Cutts. The Guild never
//            collects a debt, and this one's its own. ghCutts = 'paid' | 'stood'; ghHouse = 'stay' | 'out'.
//   ghGrey   GUILD GREY (Fighters, Callis; Master). Somebody in Guild grey collects for the moneylender Pla, and says
//            please. It's Petherick, Hamon Kessell's son, whose sword-knot came off on the crane steps (fgChapter).
//            ghPeth = 'home' | 'here'. Ends with Hamon, on the Gullmouth quay, and the knot.
//   ghStep   THE WARM STEP (Mages, Ansbury; Lector). A doorstep that's never cold. The mark under it makes no warmth; it
//            carries it, from whoever sits there to whoever's coldest: from Uriah Penny, eighty-one, to a baby born at
//            seven months. Tell the lane, or take it up. ghStone = 'street' | 'hall'.
//   ghLunch  BEFORE LUNCH (Mages, Callis; Keeper of the Marks). Peder Trembath has put the lifting mark under eleven
//            houses on the mud. He cut each one quicker than the last. ghRows = 'keep' | 'down'.

const RENT = 'ghRent', GREY = 'ghGrey', STEP = 'ghStep', LUNCH = 'ghLunch';
const AF = GUILD_HOUSES.ansFighters, AM = GUILD_HOUSES.ansMages, CF = GUILD_HOUSES.calFighters, CM = GUILD_HOUSES.calMages;
const F = CF.y;
const done = (g: GameApi, q: string) => at(g, q) === 'done';
const rank = (g: GameApi, id: 'fighters' | 'mages', r: number) => { const cur = g.flag('fac:' + id); if (typeof cur !== 'number' || cur < r) g.setFlag('fac:' + id, r); };
const kills = (g: GameApi, tag: string) => Number(g.flag('kills:' + tag) ?? 0);
const seen = (g: GameApi, keys: string[]) => keys.filter((k) => g.flag(k)).length;

/** Cutts's men, on the avenue outside the hall; Pla's boatmen, on the quay. */
const CUTTS_MEN: [number, number][] = [[823.5, 139.5], [821.5, 143.5], [823.5, 147.5], [820.5, 141.5]];
const PIER = { x: 8687.5, z: 1112.5 };
const BOATMEN: [number, number][] = [[PIER.x - 6, PIER.z - 5], [PIER.x - 7, PIER.z + 1], [PIER.x - 6, PIER.z + 6], [PIER.x - 2, PIER.z + 8]];
const OARS = { x: 8684.5, z: 1126.5 };

// ================================================================ Hob Tresidder has the post now

const hobNodes: DialogueTree['nodes'] = {
  hr1: { text: 'Captain. It still sounds wrong. This came from Ansbury, addressed to a man who\'s been dead nine years.', next: 'hr2' },
  hr2: { text: 'The Guild has a hall there, on the avenue. It was shut when the toll riders came in and nobody wanted a caravan guarded. Ancrum kept the deed in his boot.', next: 'hr3' },
  hr3: { text: '"Come quick, they\'ve sold us." Signed, Hannibal Trounson. I don\'t know who he is, and I don\'t know who "us" is. Go and see.', effect: (g) => g.setStage(RENT, 'house') },
  hg1: { text: 'Callis, Captain. We\'ve a house there too. Ramona Sagrera keeps it, and she doesn\'t write unless something\'s on fire.', next: 'hg2' },
  hg2: { text: '"One of ours is collecting for Bonaventura Pla. He wears the grey. He says please." That\'s the whole letter.', next: 'hg3' },
  hg3: { text: 'Collecting. In our coat. Go and get it off him, whoever he is.', effect: (g) => g.setStage(GREY, 'ramona') },
};

// ================================================================ Eleven Years' Rent

const hannibal: DialogueTree = {
  start: (g) => { const s = at(g, RENT); return s === 'house' ? 'a1' : s === 'after' ? 'e1' : s === 'done' ? 'idle' : s ? 'wait' : 'shut'; },
  nodes: {
    shut: { text: 'The Guild\'s shut, friend. Has been eleven years. Mind the floor, I\'ve just oiled it.' },
    wait: { text: 'I\'m keeping the kettle on. I don\'t know why. I don\'t suppose he\'ll want tea.' },
    idle: {
      text: (g) => (g.flag('ghHouse') === 'stay' ? 'Floor\'s oiled, Captain. Mind the small Bolitho, she\'s under the sword rack again.' : 'Floor\'s oiled, Captain. It\'s very quiet. I keep stopping to listen for what\'s broken.'),
      options: [{ text: 'What does the Guild keep for its own?', effect: (g) => g.openShop('gh_fighters') }, { text: 'Carry on, Hannibal.' }],
    },
    a1: { speaker: 'narrator', text: 'A practice floor, oiled till it shines. Nine blunt swords on the rack, in order of length. Overhead, a great many children are running.', next: 'a2' },
    a2: { text: 'You\'re the Captain. Hannibal Trounson. I was a Sword in this house till they shut it. After that I was the man who lived in it.', next: 'a3' },
    a3: { text: 'I\'d a wife with a cough, and nowhere to take her. Then the Tremletts lost their roof. Then the Bolithos. It\'s nine families now.', next: 'a4' },
    a4: { text: 'I wrote to Verandah about the rent. Ancrum wrote back one line. "Is the floor oiled?" So I oiled it. That was eleven years ago.', next: 'a5' },
    a5: { text: 'Only, rent nobody pays goes on a list, and the Charter sells its lists. A man called Cutts bought ours. Three marks in ten. He\'s coming tonight, with men.', next: 'a6' },
    a6: {
      text: 'We\'ve not been idle, mind. Look about you. Then ask Bathsheba, she keeps the tally.',
      options: [{ text: 'How much do you owe?', next: 'a7' }, { text: 'I\'ll look.', effect: (g) => g.setStage(RENT, 'tally') }],
    },
    a7: { text: 'By Cutts\'s book, four hundred and eleven marks. By ours, nothing. You\'ll see.', effect: (g) => g.setStage(RENT, 'tally') },
    e1: {
      text: (g) => (g.flag('ghCutts') === 'paid' ? 'You bought your own rent off him. Ancrum would\'ve laughed till he had to sit down.' : 'He dropped his paper, going. It fell in Bathsheba\'s wash tub. She\'s very sorry. She\'s been sorry at it with a paddle for ten minutes.'),
      next: 'e2',
    },
    e2: {
      text: 'So that\'s tonight. Tomorrow you\'ve still a Guild hall with Tremletts in it, and you\'ll be wanting it back. I would.',
      options: [
        { text: 'The floor is the Guild\'s. Upstairs is theirs. The rent is what it always was.', next: 's1', moral: { id: 'ghRent:stay', tr: { compassion: 2 }, npc: { gh_bathsheba: 15, gh_hannibal: 10 }, note: 'Let nine families keep the upstairs of the Guild\'s hall in Ansbury.' } },
        { text: 'The Guild needs the beds. We\'ll pay their first quarter somewhere dry. [90 marks]', cond: (g) => g.marks >= 90, next: 'o1', moral: { id: 'ghRent:out', tr: { loyalty: 1 }, npc: { gh_bathsheba: -10 }, note: 'Took the Guild\'s hall in Ansbury back for the Guild, and paid nine families\' first quarter elsewhere.' } },
      ],
    },
    s1: { text: 'What it always was. Mondays the floor, Thursdays the swords.', next: 's2', effect: (g) => g.setFlag('ghHouse', 'stay') },
    s2: { text: 'I\'ll tell you something. I never thought anybody would open it again. I didn\'t oil it for that. I oiled it because it was Monday.', next: 's3' },
    s3: { speaker: 'narrator', text: 'He goes to the wall by the stair, finds the end of eleven years of chalk, and writes under it, slowly: Captain came.', effect: finishRent },
    o1: { text: 'That\'s fair. It\'s more than Cutts would have done. I\'ll tell them. No, you stay there. I\'ll tell them.', next: 'o2', effect: (g) => { g.addMarks(-90); g.setFlag('ghHouse', 'out'); } },
    o2: { speaker: 'narrator', text: 'They\'re down the stair with their bedding in an hour. They\'ve done it before. The last is a boy of six, with a pot of grease. He gives it to you.', next: 'o3' },
    o3: { speaker: 'narrator', text: '"It\'s Thursday," he says.', effect: finishRent },
  },
};
function finishRent(g: GameApi): void { g.setStage(RENT, 'done'); rank(g, 'fighters', 4); g.addMarks(250); }

const bathsheba: DialogueTree = {
  start: (g) => (at(g, RENT) === 'bath' ? 'b1' : done(g, RENT) ? 'after' : 'idle'),
  nodes: {
    idle: { text: 'If it\'s washing, leave it in the tub. If it\'s rent, read the wall.' },
    after: { text: 'Zacky\'s learnt to write his name. He put it on your wall, under Thursday. I\'d have stopped him, but it\'s spelt right.' },
    b1: { text: 'You\'ve read the wall, then. That\'s the rent. Nobody asked us for money, so we paid in what there was.', next: 'b2' },
    b2: { text: 'Mondays the floor. Thursdays the swords. My Zacky\'s six. He can grease a blade, and he can\'t spell his name.', next: 'b3' },
    b3: { text: 'Mr Cutts says chalk isn\'t money. He\'s right, it isn\'t. I do his sister\'s sheets.', next: 'b4' },
    b4: {
      text: 'So. It\'s your hall, and it\'s your rent. But I\'m told there\'s a thing you people won\'t do.',
      options: [
        { text: 'We don\'t collect debts. Not even our own.', next: 'b5' },
        { text: 'What would you do, if I told you to go?', next: 'b6' },
      ],
    },
    b6: { text: 'Put the washing in the cart. I\'ve done it twice. You put the heavy things in first, and the children last, so they don\'t get out again.', next: 'b4' },
    b5: { text: 'Then go and not collect it where he can see you. He\'s outside.', effect: (g) => g.setStage(RENT, 'cutts') },
  },
};

const zacky: DialogueTree = {
  start: () => 'z',
  nodes: { z: { text: (g) => (done(g, RENT) ? 'I did the long one. That\'s the hardest. You have to stand on the box.' : 'Is it you that owns the swords? You\'ve been holding them too low. All the grease is on the top half.') } },
};

const cutts: DialogueTree = {
  start: () => 'c1',
  nodes: {
    c1: { text: 'Ezekiel Cutts. Debts, bought and sold. That\'s the Charter\'s stamp, Captain. Four hundred and eleven marks, or nine families in the road by midnight.', next: 'c2' },
    c2: {
      text: 'Your Guild gives its word not to collect, I know that. I\'m not asking you to collect. I\'m asking you to go for a walk.',
      options: [
        { text: 'I\'ll buy the paper from you. What did you give for it?', next: 'c3' },
        { text: 'I\'m not going anywhere. Send your men up.', next: 'cF' },
      ],
    },
    c3: {
      text: 'A hundred and twenty-three. But I\'ve walked here, and I\'ve hired four men. Call it two hundred.',
      options: [
        { text: 'Two hundred. Give me the paper. [200 marks]', cond: (g) => g.marks >= 200, next: 'cP', effect: (g) => { g.addMarks(-200); g.setFlag('ghCutts', 'paid'); g.setStage(RENT, 'after'); }, moral: { id: 'ghRent:paid', tr: { generosity: 2 }, npc: { gh_bathsheba: 5 } } },
        { text: 'No. Send your men up.', next: 'cF' },
      ],
    },
    cP: { text: 'You\'ve just paid your own rent, to me, so as not to ask for it. I do admire a Guild.' },
    cF: { text: 'I\'d hoped you\'d say the walk. Lads, the Captain would like it explained.', effect: (g) => { g.setFlag('ghCutts', 'stood'); g.setStage(RENT, 'fight'); } },
  },
};

const initiate: DialogueTree = {
  start: () => 'i',
  nodes: {
    i: {
      text: (g) => (g.flag('ghHouse') === 'stay' ? 'Mary Bolitho, Captain. Second floor, back. I\'ve been hearing that floor through the boards since I was eight. I already know which bits creak.'
        : 'Mary Bolitho, Captain. I used to live here. I signed on the day after we left. It was the quickest way back in.'),
    },
  },
};

// ================================================================ Guild Grey

const ramona: DialogueTree = {
  start: (g) => { const s = at(g, GREY); return s === 'ramona' ? 'r1' : s === 'report' ? 'f1' : s === 'done' || s === 'hamon' ? 'idle' : s ? 'wait' : 'hello'; },
  nodes: {
    hello: { text: 'The Fighters Guild, Callis house. We guard the quarry carts. If you\'re here about a debt, you\'re in the wrong house, whatever you\'ve heard.' },
    wait: { text: 'He\'s one of ours until you say he isn\'t. I\'ve told my four that twice a day.' },
    idle: {
      text: 'Quarry carts on Tuesday, salt carts on Friday, and nobody at anybody\'s door. What do you need, Captain?',
      options: [{ text: 'Show me what the house keeps.', effect: (g) => g.openShop('gh_fighters') }, { text: 'Nothing. Good work.' }],
    },
    r1: { text: 'Good, you came yourself. I\'ve four swords, and every one of them wants to go and hit him. I\'ve said no. He\'s one of ours until you say he isn\'t.', next: 'r2' },
    r2: { text: 'Pla lends to people nobody else will lend to. When they can\'t pay, he sends the boy. They see the badge and they open the door. Why wouldn\'t they?', next: 'r3' },
    r3: { text: 'Three I know of. Ximo, who mends chairs, up the street. Assumpta Queralt, across from us. And a boatman on the quay. Ask them. Then find him.', effect: (g) => g.setStage(GREY, 'doors') },
    f1: {
      text: (g) => (g.flag('ghPeth') === 'home' ? 'On the packet, was he? He took Ximo\'s chair back first. He\'d mended the leg, waiting. Ximo is furious.'
        : 'He\'s been up and down those stairs since six. There was a mangle. Assumpta came out and gave him the clock to carry, and then she made him carry it back.'),
      next: 'f2',
    },
    f2: { text: 'And Pla\'s lawyer called. I introduced him to my four swords, and they showed him the stairs. They\'ve been very good all month. I thought they\'d earned it.', next: 'f3' },
    f3: { text: 'The father\'s on your way home. Somebody ought to tell him, and it oughtn\'t to be a letter.', effect: (g) => g.setStage(GREY, 'hamon') },
  },
};

const ximo: DialogueTree = {
  start: (g) => (at(g, GREY) === 'doors' && !g.flag('ghXimo') ? 'x1' : done(g, GREY) ? 'after' : 'idle'),
  nodes: {
    idle: { text: 'Chairs mended. Yours or anybody\'s.' },
    after: { text: 'He mended the back leg while he had it. Mended it well. I\'ve had to tell people I did it.' },
    x1: { text: 'He took my chair. I mend chairs. It was the only one in the shop with four legs.', next: 'x2' },
    x2: { text: 'He said sorry. He carried it down himself, so it wouldn\'t knock the wall. I held the door for him. What was I doing, holding the door?', effect: (g) => { g.setFlag('ghXimo', 1); doorsDone(g); } },
  },
};
const assumpta: DialogueTree = {
  start: (g) => (at(g, GREY) === 'doors' && !g.flag('ghAssumpta') ? 'q1' : done(g, GREY) ? 'after' : 'idle'),
  nodes: {
    idle: { text: 'I\'m not in.' },
    after: { text: 'I\'m in, these days. It\'s a nuisance. People call.' },
    q1: { text: 'He wanted the clock. I said it was my husband\'s. He stood there a while, and then he said, "I\'ll tell him you weren\'t in."', next: 'q2' },
    q2: { text: 'He\'s been back twice since. I\'m never in. I make him a coffee, and he drinks it on the step, and I\'m not in.', effect: (g) => { g.setFlag('ghAssumpta', 1); doorsDone(g); } },
  },
};
function doorsDone(g: GameApi): void { if (at(g, GREY) === 'doors' && g.flag('ghXimo') && g.flag('ghAssumpta') && g.flag('ghOars')) g.setStage(GREY, 'pier'); }

const petherick: DialogueTree = {
  start: (g) => { const s = at(g, GREY); return s === 'pier' ? 'p1' : s === 'after' ? 'v1' : s === 'done' || s === 'hamon' || s === 'report' ? 'idle' : 'wait'; },
  nodes: {
    wait: { text: 'Behind you!' },
    idle: { text: 'Two more doors, and the mangle again. She says it doesn\'t sound the same. I think she likes the company.' },
    p1: { speaker: 'narrator', text: 'He\'s sitting on a bollard with somebody\'s kitchen chair beside him. Guild grey, Guild badge, a bare hilt with nothing tied on it. He sees you, and stands up.', next: 'p2' },
    p2: { text: 'You\'re from Verandah. I\'m Petherick Kessell. You\'ve met my father. I think you had something of mine.', next: 'p3' },
    p3: { text: (g) => (g.flag('fgJory') === 'off' ? 'They say he was struck off. They say he sweeps the floor.' : 'They say he tore the letter up. In the end.') + ' I swore the word on a Sunday, and I broke it on the Tuesday. So I thought, well, that\'s that. You can\'t break it twice.', next: 'p4' },
    p4: {
      text: 'Pla lent me my passage. Sixty marks. I\'ve paid him seventy, and I owe him ninety.',
      options: [{ text: 'You can break it every day. You have been.', next: 'p5' }, { text: 'Whose is the chair?', next: 'p4b' }],
    },
    p4b: { text: 'Ximo\'s. I can\'t take it to Pla, and I can\'t take it back. I\'ve been carrying it about since Thursday. It\'s a good chair.', next: 'p4' },
    p5: { speaker: 'narrator', text: 'He looks at the chair for a while.', next: 'p6' },
    p6: { text: 'It\'s the clock tonight. He says if I won\'t fetch it, his boatmen will, and they won\'t ask if she\'s in. I came here to decide. That was at noon.', next: 'p7' },
    p7: {
      text: 'That\'s them. On the steps.',
      options: [{ text: 'Then decide. I\'m standing here. Are you?', effect: (g) => g.setStage(GREY, 'fight'), moral: { id: 'ghGrey:stand', tr: { courage: 1 } } }],
    },
    v1: { text: 'Nobody\'s ever stood next to me before. On the crane steps I was in front, and they were all behind.', next: 'v2' },
    v2: {
      text: 'What happens to me now?',
      options: [
        { text: 'Go home. Your father kept the knot.', next: 'vH', moral: { id: 'ghGrey:home', tr: { compassion: 2 }, npc: { fg_jory: 15 } } },
        { text: 'You stay. Everything you took goes back, by your own hand, door by door.', next: 'vS', moral: { id: 'ghGrey:here', tr: { honesty: 1, loyalty: 1 }, npc: { gh_ramona: 10 } } },
      ],
    },
    vH: { text: 'He kept it?', next: 'vH2', effect: (g) => g.setFlag('ghPeth', 'home') },
    vH2: { speaker: 'narrator', text: 'He turns the bare hilt over, twice, as if it might be on the other side. Then he picks up the chair. "I\'ll take this back first," he says.', effect: (g) => g.setStage(GREY, 'report') },
    vS: { text: 'All of it? There\'s a mangle.', next: 'vS2', effect: (g) => g.setFlag('ghPeth', 'here') },
    vS2: { speaker: 'narrator', text: 'You don\'t say anything. He looks up at the city, all of it stairs, and picks up the chair.', effect: (g) => g.setStage(GREY, 'report') },
  },
};

const hamonNodes: DialogueTree['nodes'] = {
  kh1: { text: (g) => (g.flag('ghPeth') === 'home' ? 'He came off the packet with his collar up, as if I wouldn\'t know him.' : 'You\'ve seen him. Is he eating?'), next: 'kh2' },
  kh2: {
    speaker: 'narrator',
    text: (g) => (g.flag('ghPeth') === 'home' ? 'The boy\'s at the end of the table. Between them lies a grey cord with a red thread in it. Neither of them has touched it.' : 'You tell him. All of it, and the mangle. He listens with his head down, and when you get to the coffee on the step he puts his hand over his eyes.'),
    next: 'kh3',
  },
  kh3: {
    text: (g) => (g.flag('ghPeth') === 'home' ? 'I can\'t tie it. I broke the word before he did, and I sent him to do it. It ought to be you.' : 'Don\'t take it to him. I thought I\'d ask you to, and I won\'t. He can come and fetch it, when the last thing\'s gone back.'),
    next: 'kh4',
  },
  kh4: {
    speaker: 'narrator',
    text: (g) => (g.flag('ghPeth') === 'home' ? 'You tie it on. It takes you three goes, and nobody says anything.' : 'He hangs the grey knot on the hook behind the door, where he used to hang his sword. Then he goes back and turns it, so it can be seen from the street.'),
    effect: (g) => { g.setStage(GREY, 'done'); rank(g, 'fighters', 5); g.addMarks(350); g.give('gh_master_badge', 1); },
  },
};

// ================================================================ The Warm Step

const selinaNodes: DialogueTree['nodes'] = {
  sw1: { text: 'We have a house in Ansbury. I signed for it on Tuesday, and I\'ve regretted it since Wednesday.', next: 'sw2' },
  sw2: { text: (g) => (g.flag('mgPage') === 'share' ? 'Walter Gilby found us the lease. It came with a four-page letter, and three of the pages were an argument.' : 'The Collegium objected, in writing, twice. The Speaker has her own opinion of the Collegium\'s writing, these days.'), next: 'sw3' },
  sw3: { text: 'Wilmot Cobbledick keeps it. Thirty years a Reader, and she trusts nobody under fifty. She\'s found a stone she can\'t leave alone. Go and look at it for me.', effect: (g) => g.setStage(STEP, 'hall') },
  sl5: { text: 'Peder has written. From Callis.', next: 'sl6' },
  sl6: { text: (g) => (g.flag('mgEnd') === 'burn' ? 'He left us at Easter. He said I\'d burnt the one good thing he ever made. He did make it. I\'ll give him that.' : 'I sent him to keep our house there. White towers, old stone, sensible people. I thought it would be quiet.'), next: 'sl7' },
  sl7: { text: 'Three pages. He uses the word "perfectly" four times. Thirty years I\'ve taught, and nobody\'s ever used that word about something that was.', next: 'sl8' },
  sl8: { text: 'Go and see what he\'s done. And look at it before you listen to him.', effect: (g) => g.setStage(LUNCH, 'peder') },
};

const wilmot: DialogueTree = {
  start: (g) => { const s = at(g, STEP); return s === 'hall' ? 'w1' : s === 'read' ? 'r1' : s === 'back' ? 'f1' : s === 'done' ? 'idle' : s ? 'wait' : 'hello'; },
  nodes: {
    hello: { text: 'The Mages Guild, Ansbury house. If you\'ve found a mark, describe it. If you\'ve found a bootprint, don\'t.' },
    wait: { text: 'Well? Don\'t tell me about it. Go and finish looking.' },
    idle: {
      text: (g) => (g.flag('ghStone') === 'hall' ? 'Quietly. He\'s only just gone off. It\'s my turn till nine.' : 'The dog has done two hours today. I\'ve written it up.'),
      options: [{ text: 'What does the house keep for members?', effect: (g) => g.openShop('gh_mages') }, { text: 'I\'ll leave you to it.' }],
    },
    w1: { text: 'Magister. Mind the third stair. I\'ve been here five weeks, and eleven people have brought me marks. Nine of them were bootprints.', next: 'w2' },
    w2: { text: 'The tenth was a mason\'s joke. The eleventh is a doorstep, in the lane behind us. It\'s warm.', next: 'w3' },
    w3: { text: 'I went at four in the morning. There was frost on the step to the left of it, and frost on the step to the right.', next: 'w4' },
    w4: { text: 'Go and put your hand on it. And don\'t say what you are. People stand differently.', effect: (g) => g.setStage(STEP, 'step') },
    r1: { speaker: 'narrator', text: 'She reads the rubbing with one finger, twice. Then she takes her spectacles off, and doesn\'t put them back on.', next: 'r2' },
    r2: { text: 'It isn\'t a warming mark. There\'s no such thing. You can\'t get warmth out of a stone. This one carries it.', next: 'r3' },
    r3: { text: 'From whoever\'s sitting there, to whoever\'s coldest. They cut them for sickrooms. Six people to a bench, and changed on the hour.', next: 'r4' },
    r4: {
      text: 'Nobody has changed Mr Penny since March.',
      options: [
        { text: 'Then we tell them. All of them. It\'s their step.', next: 'rT', moral: { id: 'ghStep:street', tr: { honesty: 2 }, npc: { gh_uriah: 15, gh_jenifer: 10 } } },
        { text: 'It comes up tonight, before it kills him.', next: 'rL', moral: { id: 'ghStep:hall', tr: { courage: 1, compassion: 1 }, npc: { gh_wilmot: 5, gh_jenifer: -10 } } },
      ],
    },
    rT: { text: 'Tell them. Hm. In my day we\'d have written a paper, and he\'d have been dead by the second draft. Go on, then. Start with him.', effect: (g) => g.setStage(STEP, 'tell') },
    rL: { text: 'There\'s a bar behind the door. Lift from the left. And bring it here, I\'m not having it sat on by the Collegium.', effect: (g) => g.setStage(STEP, 'lift') },
    f1: {
      text: (g) => (g.flag('ghStone') === 'hall' ? 'I\'ve had that child in my lap from eight till nine. He was sick on the Kestle readings. It improved them.'
        : 'I went by at six. There were nine of them out there, with a rota chalked on the door, and a dog. The dog is on the rota.'),
      next: 'f2',
    },
    f2: { text: 'I\'ve read marks for thirty years. I don\'t think I\'d ever seen one used.', next: 'f3' },
    f3: { text: 'Lector of the Guild. It means people will ask you things. I recommend the spectacles. You can take them off.', effect: (g) => { g.setStage(STEP, 'done'); rank(g, 'mages', 4); g.addMarks(250); } },
  },
};

const uriah: DialogueTree = {
  start: (g) => { const s = at(g, STEP); return s === 'sit' ? 'u1' : s === 'tell' ? 't1' : s === 'done' || s === 'back' ? 'after' : 'idle'; },
  nodes: {
    idle: { text: 'Room for one more, if you\'re thin.' },
    after: { text: (g) => (g.flag('ghStone') === 'hall' ? 'I go up to the Guild at ten and hold him for my hour. They gave me a chair with arms. I don\'t know what I\'ve done to deserve arms.' : 'I\'m ten till eleven. Then I go home and have my dinner hot, and I can feel that it\'s hot. I\'d forgotten.') },
    u1: { text: 'Room for one more, if you\'re thin. Best seat in Ansbury. Forty years a lamplighter, and I never had warm feet till I found it.', next: 'u2' },
    u2: { speaker: 'narrator', text: 'He shakes your hand. His is as cold as a key.', next: 'u3' },
    u3: {
      text: 'I sit from the bell till dark. You\'d think it would do me more good than it does.',
      options: [{ text: 'You\'re freezing, Mr Penny.', next: 'u4' }],
    },
    u4: { text: 'Am I? I don\'t feel it. It\'s the boy\'s step, really. I only keep the place for him. Ask his mother. She tells everybody.', effect: (g) => g.setStage(STEP, 'mother') },
    t1: { speaker: 'narrator', text: 'You tell him. He looks across at the child for some time.', next: 't2' },
    t2: { text: 'Out of me, and into him. I did wonder. I put my foot in the grate in August, and I didn\'t know till Jenifer shouted.', next: 't3' },
    t3: {
      text: 'Nobody\'s needed anything off me since they gave my ladder to a younger man. Don\'t you take it up.',
      options: [{ text: 'Then not by yourself. An hour each, and you go home at noon.', next: 't4' }],
    },
    t4: { text: 'An hour each. And who\'d come?', next: 't5' },
    t5: { speaker: 'narrator', text: 'The door behind him opens, and then the one across the lane. They\'ve heard all of it, as lanes do. Somebody has already brought a chair.', effect: (g) => { g.setFlag('ghStone', 'street'); g.setStage(STEP, 'back'); } },
  },
};

const jenifer: DialogueTree = {
  start: (g) => { const s = at(g, STEP); return s === 'mother' ? 'j1' : s === 'lifted' ? 'l1' : s === 'done' || s === 'back' ? 'after' : 'idle'; },
  nodes: {
    idle: { text: 'Shh. He\'s just gone off.' },
    after: { text: (g) => (g.flag('ghStone') === 'hall' ? 'They argue over whose hour it is. Grown scholars. He\'s got a tooth coming, and there\'s a paper on it.' : 'He\'s called Samuel. I held off till Michaelmas. He\'s had forty-one people hold him, and he\'s only been sick on the Toll Office.') },
    j1: { text: 'He came at seven months. The midwife said not to name him yet. I brought him out here in the night, so the others wouldn\'t hear me.', next: 'j2' },
    j2: { text: 'And he pinked up. Here, on the step, in my lap. I thought I\'d gone mad. I\'ve had him out every morning since, and look at him.', next: 'j3' },
    j3: { speaker: 'narrator', text: 'He\'s at the far end of it from the old man, very small, and very pink, asleep. Where the shawl hangs over the edge, it\'s stiff with frost.', next: 'j4' },
    j4: { text: 'Mr Penny sits all day, bless him, so I never lose the place. Is there something the matter with it?', options: [{ text: 'I don\'t know yet. May I take a rubbing?', effect: (g) => g.setStage(STEP, 'rub') }] },
    l1: { text: 'You took it. You came in the night and you took it, and you left a hole.', options: [{ text: 'It was coming out of Mr Penny. He wouldn\'t have seen the spring.', next: 'l2' }] },
    l2: { speaker: 'narrator', text: 'She looks round. The old man is sitting on the edge of the hole, out of habit, with his hands in his sleeves.', next: 'l3' },
    l3: { text: 'He never said. He never said a word.', next: 'l4' },
    l4: { text: 'Then what do I do about the boy?', options: [{ text: 'Bring him up to the Guild, every morning. We\'ll take it in turns to sit.', next: 'l5' }] },
    l5: { text: 'All of you? Even her with the spectacles?', options: [{ text: 'She\'s put herself down for eight.', effect: (g) => { g.setFlag('ghStone', 'hall'); g.setStage(STEP, 'back'); } }] },
  },
};

// ================================================================ Before Lunch

const peder: DialogueTree = {
  start: (g) => { const s = at(g, LUNCH); return s === 'peder' ? 'k1' : s === 'count' ? 'n1' : s === 'last' ? 'f1' : s === 'done' ? 'idle' : 'wait'; },
  nodes: {
    wait: { text: 'I\'ll be here. I\'m not going anywhere. I\'m just going to stand here and not touch anything.' },
    idle: {
      text: (g) => (g.flag('ghRows') === 'keep' ? 'I did the fourth one yesterday. It took nine hours. It\'s very deep. It\'s not perfect.' : 'They\'re all down. I go and bail, when it\'s high water. Quimeta says I bail like a scholar.'),
      options: [{ text: 'What does the house keep for members?', effect: (g) => g.openShop('gh_mages') }, { text: 'Keep at it, Peder.' }],
    },
    k1: { speaker: 'narrator', text: 'Along one wall he\'s pinned eleven charcoal drawings of the same mark. Each was done a little faster than the one before.', next: 'k2' },
    k2: { text: 'You came! Don\'t sit down. The Low Rows, by the south docks. Built on mud. They\'ve had the sea in over the floors every spring for sixty years.', next: 'k3' },
    k3: { text: 'Eleven houses. I put the lifting mark under every one. They went up a hand\'s breadth, and they\'re dry as bread. It took me nine days. It\'s perfectly safe.', next: 'k4' },
    k4: { text: 'You\'re doing her face. The Warden\'s face.', options: [{ text: 'How long does the mark last, Peder?', next: 'k5' }] },
    k5: { text: 'Forty years! By the Kestle stone. I worked it out before lunch. Go and look. Go and put your hand on one.', effect: (g) => g.setStage(LUNCH, 'rows') },
    n1: { text: 'One beat in nine? No. At four months it\'d be one in ninety. You counted wrong. I checked.', next: 'n2' },
    n2: { speaker: 'narrator', text: 'He goes along the drawings on the wall, touching each of them. By the seventh, he\'s stopped touching them.', next: 'n3' },
    n3: { text: 'I was so pleased with how quick I\'d got. They\'re shallower. Every one\'s shallower than the last.', next: 'n4' },
    n4: { text: 'Three years. The last one, maybe one. And it won\'t sink, when it goes. It\'ll drop. With her in it. With the carpet.', next: 'n5' },
    n5: {
      text: (g) => (g.flag('mgEnd') === 'burn' ? 'You told me to burn it. I thought you were a coward. What do I do?' : 'You told me to teach it slowly. I did mean to. What do I do?'),
      options: [
        { text: 'Cut them again, deep. And somebody watches them, every year, as long as there are houses.', next: 'nK', moral: { id: 'ghLunch:keep', tr: { loyalty: 2 }, npc: { ver_trembath: 10 } } },
        { text: 'Take the stones out, one at a time, and let the houses down gently.', next: 'nD', moral: { id: 'ghLunch:down', tr: { honesty: 1, courage: 1 }, npc: { ver_trembath: 5 } } },
      ],
    },
    nK: { text: 'Every year. But that\'s all of them. I\'m nineteen. That\'s my whole life, and it\'s eleven doorsteps.', next: 'nK2', effect: (g) => g.setFlag('ghRows', 'keep') },
    nK2: { speaker: 'narrator', text: 'You wait. He unpins the eleventh drawing, and looks at the back of it, where there\'s nothing.', next: 'nK3' },
    nK3: { text: 'All right. Somebody should tell Quimeta. I know it should be me. Will you stand there while I think about it, and then go and do it?', effect: (g) => g.setStage(LUNCH, 'tell') },
    nD: { text: 'Back into the mud. Yes. She\'ll have to take the carpet up.', next: 'nD2', effect: (g) => g.setFlag('ghRows', 'down') },
    nD2: { text: 'Will you tell her? I\'ll get the jacks. I\'m good with jacks. I\'ll be very slow.', effect: (g) => g.setStage(LUNCH, 'tell') },
    f1: { text: (g) => (g.flag('ghRows') === 'keep' ? 'She came up here with an egg. She put it on the table, and she said, "Every year, mind." Then she cried, and then I did.' : 'We let hers down this morning. It took till four. She made me stay for supper, and we all had our feet on the chairs.'), next: 'f2' },
    f2: { text: 'I\'ve written to the Warden. One page. I didn\'t use the word.', next: 'f3' },
    f3: { text: 'You keep this. It\'s the eleventh. If I ever say I\'ve done something before lunch, would you send it to me?', effect: (g) => { g.setStage(LUNCH, 'done'); rank(g, 'mages', 5); g.addMarks(350); g.give('gh_eleventh', 1); } },
  },
};

const quimeta: DialogueTree = {
  start: (g) => { const s = at(g, LUNCH); return s === 'tenant' ? 'q1' : s === 'tell' ? 't1' : s === 'done' || s === 'last' ? 'after' : 'idle'; },
  nodes: {
    idle: { text: 'Mind the step. It\'s higher than it looks.' },
    after: { text: (g) => (g.flag('ghRows') === 'keep' ? 'He\'s on number four. He sings to it. I don\'t think he knows.' : 'It came in on Thursday, up to the second stair. I knew where I was with it.') },
    q1: { text: 'Mind the step, it\'s higher than it looks. Everything is, now. You\'re a friend of the boy\'s?', next: 'q2' },
    q2: { text: 'I was born in this house, and I\'d never had a carpet. What would you put it on? So I bought one. Green. I\'m paying it off.', next: 'q3' },
    q3: { text: 'We go round it. I\'ve told the children. We\'ll walk on it at Christmas.', next: 'q4' },
    q4: { text: 'You\'ve a face like a doctor. What is it?', options: [{ text: 'I have to ask Peder something first.', next: 'q5' }] },
    q5: { text: 'Well, tell him there\'s an egg for him. He never eats.', effect: (g) => g.setStage(LUNCH, 'count') },
    t1: { text: 'You\'ve come back with the same face. Go on.', options: [
      { text: 'The stones are failing. He\'ll cut them again, properly, and watch them every year.', cond: (g) => g.flag('ghRows') === 'keep', next: 'tK' },
      { text: 'The stones are failing. He\'s coming to let the house down, while it\'ll still go gently.', cond: (g) => g.flag('ghRows') === 'down', next: 'tD' },
    ] },
    tK: { text: 'So it was going to come down on us.', next: 'tK2' },
    tK2: { text: 'Every year? At his age? He\'ll want feeding.', next: 'tK3' },
    tK3: { speaker: 'narrator', text: 'She goes in for the egg. She\'s halfway back before she sees what she\'s done. She\'s walked straight across the carpet.', effect: (g) => g.setStage(LUNCH, 'last') },
    tD: { text: 'All my life I knew how high the water came. I could have told you in the dark.', next: 'tD2' },
    tD2: { text: 'Take the other end, then. I\'m not having it trodden on.', next: 'tD3' },
    tD3: { speaker: 'narrator', text: 'You roll it up between you, and carry it to her sister\'s. All the way up the street she holds her end higher than she needs to.', effect: (g) => g.setStage(LUNCH, 'last') },
  },
};

// ================================================================ Quests

const TALLY = ['ghSwords', 'ghFloor', 'ghWall'], ROWS = ['ghRow1', 'ghRow2', 'ghRow3'], DOORS = ['ghXimo', 'ghAssumpta', 'ghOars'];
const quests: Record<string, QuestDef> = {
  [RENT]: {
    id: RENT, name: 'Eleven Years\' Rent', region: 'crownroad', depth: 'storyline',
    notes: (g, s) => ({
      house: 'A letter from the Guild\'s hall in Ansbury, which has been shut eleven years: "Come quick, they\'ve sold us." Hannibal Trounson signed it. The hall is on the avenue in the Guild Ward.',
      tally: 'Nine families live in the Guild\'s hall. The Charter sold their unpaid rent to Ezekiel Cutts, who\'s coming tonight. Hannibal says to look about the hall.',
      bath: 'They\'ve paid their rent in work, and chalked it on the wall, every week for eleven years. I should speak to Bathsheba Tremlett.',
      cutts: 'The Guild never collects a debt. This one is owed to us. Cutts is on the avenue outside.',
      fight: 'I wouldn\'t go for a walk. Cutts\'s men are on the avenue.',
      after: 'Cutts is gone. Hannibal wants to know what happens to the hall.',
      done: (g.flag('ghCutts') === 'paid' ? 'I bought the Guild\'s own rent book off Ezekiel Cutts. ' : 'Ezekiel Cutts came for the Guild\'s back rent with four men, and left without it. ')
        + (g.flag('ghHouse') === 'stay' ? 'The Guild has its floor back in Ansbury, and nine families still live over it. The rent is what it always was.' : 'The Guild has its hall back in Ansbury. The nine families are lodged elsewhere, their first quarter paid.'),
    } as Record<string, string>)[s ?? ''] ?? '',
    objectives: (g, s) => (s === 'house' ? [{ text: 'Find Hannibal Trounson at the Guild\'s hall on the avenue, Ansbury', marker: 'gh_hannibal' }]
      : s === 'tally' ? [{ text: `Look about the hall (${seen(g, TALLY)}/3)`, marker: TALLY.find((k) => !g.flag(k)) ?? 'ghWall' }]
      : s === 'bath' ? [{ text: 'Speak to Bathsheba Tremlett', marker: 'gh_bathsheba' }]
      : s === 'cutts' ? [{ text: 'Speak to Ezekiel Cutts, outside', marker: 'gh_cutts' }]
      : s === 'fight' ? [{ text: `Send Cutts\'s men home (${Math.min(4, kills(g, 'ghCuttsMen'))}/4)`, marker: 'ghAvenue' }]
      : s === 'after' ? [{ text: 'Go back in to Hannibal', marker: 'gh_hannibal' }] : []),
    advance: (g, s) => (s === 'tally' && seen(g, TALLY) === 3 ? 'bath' : s === 'fight' && kills(g, 'ghCuttsMen') >= CUTTS_MEN.length ? 'after' : null),
    marks: (g, s): Marks => (!s ? (done(g, 'fgWord') ? { ver_tresidder: '!' } : {}) : s === 'house' || s === 'after' ? { gh_hannibal: '?' } : s === 'bath' ? { gh_bathsheba: '?' } : s === 'cutts' ? { gh_cutts: '?' } : {}),
    walk: { from: { quests: { fgFeet: 'done', fgChapter: 'done', fgLights: 'done', fgWord: 'done' }, flags: { 'fac:fighters': 3 } }, cast: ['ver_tresidder', 'gh_hannibal', 'gh_bathsheba', 'gh_cutts'], auto: { tally: 'bath', fight: 'after' } },
  },
  [GREY]: {
    id: GREY, name: 'Guild Grey', region: 'bright', depth: 'storyline',
    notes: (g, s) => ({
      ramona: 'Somebody in Guild grey is collecting debts in Callis for a moneylender, and says please. Ramona Sagrera keeps the Guild\'s house there, on Guild Row.',
      doors: 'He goes to people\'s doors with our badge on, and they open them. I\'m to ask Ximo the chair-mender, Assumpta Queralt, and a boatman on the quay.',
      pier: 'He carries the chairs down carefully. He tells Pla that people weren\'t in. He left a coin where the oars had been, tied up in grey cord. He\'ll be on the quay.',
      fight: 'It\'s Petherick Kessell, Hamon\'s son. Pla\'s boatmen are here for Assumpta\'s clock.',
      after: 'The boatmen are beaten. Petherick wants to know what happens to him.',
      report: 'I should tell Ramona how it came out.',
      hamon: 'Hamon Kessell should hear about his son from somebody who was there. He\'s at the chapter house on the Gullmouth quay.',
      done: g.flag('ghPeth') === 'home' ? 'Petherick Kessell collected for a moneylender in Guild grey, because he thought a word could only be broken once. I sent him home. Hamon asked me to tie the knot back on.'
        : 'Petherick Kessell collected for a moneylender in Guild grey, because he thought a word could only be broken once. He\'s taking it all back, door by door. The knot is on his father\'s hook till he\'s done.',
    } as Record<string, string>)[s ?? ''] ?? '',
    objectives: (g, s) => (s === 'ramona' ? [{ text: 'Find Ramona Sagrera at the Guild\'s house on Guild Row, Callis', marker: 'gh_ramona' }]
      : s === 'doors' ? [{ text: `Ask at the doors he\'s been to (${seen(g, DOORS)}/3)`, marker: !g.flag('ghXimo') ? 'gh_ximo' : !g.flag('ghAssumpta') ? 'gh_assumpta' : 'ghOars' }]
      : s === 'pier' || s === 'after' ? [{ text: s === 'pier' ? 'Find the man in grey, on the quay' : 'Talk to Petherick Kessell', marker: 'gh_petherick' }]
      : s === 'fight' ? [{ text: `See off Pla\'s boatmen (${Math.min(4, kills(g, 'ghBoatmen'))}/4)`, marker: 'ghPier' }]
      : s === 'report' ? [{ text: 'Go back to Ramona Sagrera', marker: 'gh_ramona' }]
      : s === 'hamon' ? [{ text: 'Tell Hamon Kessell, on the Gullmouth quay', marker: 'fg_jory' }] : []),
    advance: (g, s) => (s === 'doors' && seen(g, DOORS) === 3 ? 'pier' : s === 'fight' && kills(g, 'ghBoatmen') >= BOATMEN.length ? 'after' : null),
    marks: (g, s): Marks => (!s ? (done(g, RENT) ? { ver_tresidder: '!' } : {}) : s === 'ramona' || s === 'report' ? { gh_ramona: '?' } : s === 'doors' ? { ...(g.flag('ghXimo') ? {} : { gh_ximo: '?' as const }), ...(g.flag('ghAssumpta') ? {} : { gh_assumpta: '?' as const }) } : s === 'pier' || s === 'after' ? { gh_petherick: '?' } : s === 'hamon' ? { fg_jory: '?' } : {}),
    walk: { from: { quests: { fgFeet: 'done', fgChapter: 'done', fgLights: 'done', fgWord: 'done', [RENT]: 'done' }, flags: { 'fac:fighters': 4 } }, cast: ['ver_tresidder', 'gh_ramona', 'gh_ximo', 'gh_assumpta', 'gh_petherick', 'fg_jory'], auto: { doors: 'pier', fight: 'after' } },
  },
  [STEP]: {
    id: STEP, name: 'The Warm Step', region: 'crownroad', depth: 'storyline',
    notes: (g, s) => ({
      hall: 'The Mages Guild has a house in Ansbury now, on the avenue in the Guild Ward. Wilmot Cobbledick keeps it, and there\'s a stone she can\'t leave alone.',
      step: 'There\'s a doorstep in the lane behind the Guild\'s house that\'s warm at four in the morning, with frost either side of it. I\'m to put my hand on it.',
      sit: 'It\'s warm the way a person is. There\'s a mark cut in it, and it hums. An old man sits there all day.',
      mother: 'Uriah Penny sits on the step from the bell till dark, and his hands are like ice. He says it\'s the boy\'s step, really.',
      rub: 'Jenifer Penrice\'s boy was born at seven months and wasn\'t meant to live. She sat on the step with him and he pinked up. I need a rubbing of the mark.',
      read: 'I have the rubbing. Wilmot can read it.',
      tell: 'The mark makes no warmth. It carries it, from whoever sits there to whoever\'s coldest. I\'m going to tell Uriah, and the lane.',
      lift: 'The mark makes no warmth. It carries it, from whoever sits there to whoever\'s coldest. I\'m taking the step up before it kills Uriah Penny.',
      lifted: 'I have the stone. Jenifer Penrice has seen the hole.',
      back: 'Wilmot will want to hear how it came out.',
      done: g.flag('ghStone') === 'hall' ? 'The warm step carried the warmth out of Uriah Penny and into a baby. It\'s in the Guild\'s house now. So is the baby, every morning, and the Readers take it in turns.'
        : 'The warm step carried the warmth out of Uriah Penny and into a baby. I told the lane. They take an hour each now, and there\'s a rota on the door.',
    } as Record<string, string>)[s ?? ''] ?? '',
    objectives: (g, s) => (s === 'hall' ? [{ text: 'Find Wilmot Cobbledick at the Guild\'s house on the avenue, Ansbury', marker: 'gh_wilmot' }]
      : s === 'step' ? [{ text: 'Put your hand on the doorstep in the lane', marker: 'ghStepFeel' }]
      : s === 'sit' || s === 'tell' ? [{ text: s === 'sit' ? 'Talk to the old man on the step' : 'Tell Uriah Penny', marker: 'gh_uriah' }]
      : s === 'mother' || s === 'lifted' ? [{ text: s === 'mother' ? 'Ask the boy\'s mother' : 'Face Jenifer Penrice', marker: 'gh_jenifer' }]
      : s === 'rub' ? [{ text: 'Take a rubbing of the step', marker: 'ghStepRub' }]
      : s === 'lift' ? [{ text: 'Take up the step', marker: 'ghStepLift' }]
      : s === 'read' || s === 'back' ? [{ text: s === 'read' ? 'Bring the rubbing to Wilmot' : 'Go back to Wilmot Cobbledick', marker: 'gh_wilmot' }] : []),
    marks: (g, s): Marks => (!s ? (done(g, 'mgSlow') ? { ver_pendarves: '!' } : {}) : s === 'hall' || s === 'read' || s === 'back' ? { gh_wilmot: '?' } : s === 'sit' || s === 'tell' ? { gh_uriah: '?' } : s === 'mother' || s === 'lifted' ? { gh_jenifer: '?' } : {}),
    walk: { from: { quests: { mgHum: 'done', mgPetition: 'done', mgSink: 'done', mgSlow: 'done' }, flags: { 'fac:mages': 3 } }, cast: ['ver_pendarves', 'gh_wilmot', 'gh_uriah', 'gh_jenifer'] },
  },
  [LUNCH]: {
    id: LUNCH, name: 'Before Lunch', region: 'bright', depth: 'storyline',
    notes: (g, s) => ({
      peder: 'Peder Trembath is at the Guild\'s house in Callis, and has written to say that something is perfectly safe. Selina wants it looked at.',
      rows: 'Peder has put the lifting mark under eleven houses on the mud by the south docks, and raised them out of the sea\'s way. He says it will hold forty years.',
      tenant: 'The first two stones hum steadily. The third misses a beat in nine. A tenant is watching me from her door.',
      count: 'Quimeta Brull has bought a carpet, the first she\'s ever had. I need to ask Peder about one beat in nine.',
      tell: 'Peder cut each mark quicker than the last. They\'ll fail in three years, not forty, and the houses will drop. Somebody has to tell Quimeta.',
      last: 'Quimeta knows. I should see how Peder is.',
      done: g.flag('ghRows') === 'keep' ? 'Peder cut eleven lifting marks too quickly. He\'s cutting them all again, deep, one a month, and he\'ll watch them every year for the rest of his life. Quimeta has walked on her carpet.'
        : 'Peder cut eleven lifting marks too quickly. He\'s let the houses back down into the mud, gently, one at a time. Quimeta\'s carpet is at her sister\'s.',
    } as Record<string, string>)[s ?? ''] ?? '',
    objectives: (g, s) => (s === 'peder' || s === 'count' || s === 'last' ? [{ text: s === 'peder' ? 'Find Peder at the Guild\'s house on Guild Row, Callis' : s === 'count' ? 'Ask Peder about the third stone' : 'Go back to Peder', marker: 'gh_peder' }]
      : s === 'rows' ? [{ text: `Listen to the doorstones on the Low Rows (${seen(g, ROWS)}/3)`, marker: ROWS.find((k) => !g.flag(k)) ?? 'ghRow3' }]
      : s === 'tenant' || s === 'tell' ? [{ text: s === 'tenant' ? 'Talk to the woman at the door' : 'Tell Quimeta Brull', marker: 'gh_quimeta' }] : []),
    advance: (g, s) => (s === 'rows' && seen(g, ROWS) === 3 ? 'tenant' : null),
    marks: (g, s): Marks => (!s ? (done(g, STEP) ? { ver_pendarves: '!' } : {}) : s === 'peder' || s === 'count' || s === 'last' ? { gh_peder: '?' } : s === 'tenant' || s === 'tell' ? { gh_quimeta: '?' } : {}),
    walk: { from: { quests: { mgHum: 'done', mgPetition: 'done', mgSink: 'done', mgSlow: 'done', [STEP]: 'done' }, flags: { 'fac:mages': 4 } }, cast: ['ver_pendarves', 'gh_peder', 'gh_quimeta'], auto: { rows: 'tenant' } },
  },
};

// ================================================================ The world

const spawns: QuestSpawn[] = [
  { tag: 'ghCuttsMen', type: 'hd_hireling', at: CUTTS_MEN, when: (g) => at(g, RENT) === 'fight' },
  { land: 'morrow', tag: 'ghBoatmen', type: 'saltreaver', at: BOATMEN, when: (g) => at(g, GREY) === 'fight' },
];

const look = (id: string, x: number, z: number, label: string, q: string, s: string, text: string, kind: WorldThing['look'], y?: number, morrow = false): WorldThing => ({
  ...(morrow ? { land: 'morrow' as const } : {}), id, x, z, ...(y === undefined ? {} : { y }), label, radius: 2.2, look: kind,
  when: (g) => at(g, q) === s && !g.flag(id), use: (g) => { g.setFlag(id, 1); g.toast(text); doorsDone(g); },
});
const things: WorldThing[] = [
  { id: 'ghAvenue', x: 822, z: 143.5, label: 'The avenue', radius: 0, look: 'none', when: () => false },
  { land: 'morrow', id: 'ghPier', x: PIER.x - 4, z: PIER.z, label: 'The quay', radius: 0, look: 'none', when: () => false },
  look('ghSwords', AF.x0 + 4.5, AF.z0 + 2.2, 'Look at the sword rack', RENT, 'tally', 'Nine practice swords, greased to the point. By the shortest, somebody has cut notches in the post, for the height of a child. There are six.', 'none', AF.y),
  look('ghFloor', AF.x0 + 7.5, AF.z0 + 5.5, 'Look at the practice floor', RENT, 'tally', 'Oak, and you could see your face in it. Somebody has gone round the ring on their knees every week for eleven years.', 'none', AF.y),
  look('ghWall', AF.x0 + 11.5, AF.z0 + 2.2, 'Read the chalk on the wall', RENT, 'tally', '"Floor, oiled. Swords, nine, greased. Two slates, N side." A line a week, from the ceiling to the skirting. Eleven years of it, in four different hands.', 'none', AF.y),
  look('ghOars', OARS.x, OARS.z, 'Look at the empty oar pegs', GREY, 'doors', 'Two pegs for oars, and no oars. On the upper one a coin hangs in a twist of grey cord. It would buy about half an oar.', 'none', F, true),
  { id: 'ghStepFeel', x: WARM_STEP.x, z: WARM_STEP.z, label: 'Put your hand on the step', radius: 2.4, look: 'none', when: (g) => at(g, STEP) === 'step',
    use: (g) => { g.setStage(STEP, 'sit'); g.toast('It\'s warm the way a person is warm. Under two hundred years of boots there\'s a mark, and it hums against your palm.'); } },
  { id: 'ghStepRub', x: WARM_STEP.x, z: WARM_STEP.z, label: 'Take a rubbing of the step', radius: 2.4, look: 'none', when: (g) => at(g, STEP) === 'rub',
    use: (g) => { g.setStage(STEP, 'read'); g.toast('The charcoal finds the mark: two hands, or two cups, and a line from the one to the other. When you stand up, your knees are cold.'); } },
  { id: 'ghStepLift', x: WARM_STEP.x, z: WARM_STEP.z, label: 'Take up the step', radius: 2.4, look: 'none', when: (g) => at(g, STEP) === 'lift',
    use: (g) => { g.setStage(STEP, 'lifted'); g.toast('You lift from the left. It comes up at two in the morning, with a sigh, and it\'s lighter than it ought to be. A door opens behind you.'); } },
  look('ghRow1', LOW_ROWS[0][0], LOW_ROWS[0][1], 'Listen to the doorstone', LUNCH, 'rows', 'The doorstone has come up a hand\'s breadth out of the paving, and the whole house has come up with it. It hums, steady as a cat.', 'none', F, true),
  look('ghRow2', LOW_ROWS[1][0], LOW_ROWS[1][1], 'Listen to the doorstone', LUNCH, 'rows', 'It hums. Through the window you can see the edge of a carpet, and a line of small shoes along the wall, well back from it.', 'none', F, true),
  look('ghRow3', LOW_ROWS[2][0], LOW_ROWS[2][1], 'Listen to the doorstone', LUNCH, 'rows', 'The last one he did. It hums, and then it doesn\'t, and then it hums. You count. It\'s missing one beat in nine.', 'none', F, true),
];

const stand = (x: number, z: number, fx: number, fz: number, y?: number, anim: 'idle' | 'sit' | 'attack' = 'idle') => [{ from: 0, to: 24, at: [x, z] as [number, number], face: [fx, fz] as [number, number], ...(y === undefined ? {} : { y }), anim }] as NpcDef['schedule'];
const GREY_COAT = { tunic: '#6a6a64', trim: '#5a2a24', trousers: '#2a2620', boots: '#1e1a16' };
const rentOn = (g: GameApi) => !done(g, RENT) || g.flag('ghHouse') === 'stay';
const people: NpcDef[] = [
  { id: 'gh_hannibal', name: 'Hannibal Trounson', title: 'The Fighters Guild, Ansbury', look: { skin: '#d8a888', hair: '#d8d4cc', hairStyle: 3, facial: 2, eyes: '#4a5a6a', ...GREY_COAT, age: 0.9, build: 1.1 }, schedule: stand(AF.x0 + 5.5, AF.z0 + 7.5, AF.x0 + 1, AF.z0 + 5.5, AF.y), barks: ['Mind the floor.', 'Mondays the floor. Thursdays the swords.'] },
  { id: 'gh_bathsheba', name: 'Bathsheba Tremlett', title: 'Laundress, second floor front', look: { frame: 'f', skin: '#e0b494', hair: '#6a2e1a', hairStyle: 4, eyes: '#3a5a3a', tunic: '#8a8a9a', trim: '#e8e0d0', trousers: '#4a4650', boots: '#2a2018', hat: 'kerchief', hatColor: '#b8453a', lashes: true, age: 0.35, build: 1.05 }, schedule: stand(AF.x0 + 9.5, AF.z0 + 7.5, AF.x0 + 6, AF.z0 + 5, AF.y), when: rentOn, barks: ['Zacky. Off the rack.', 'It\'s not dry. Nothing\'s ever dry.'] },
  { id: 'gh_zacky', name: 'Zacky Tremlett', title: 'Six', look: { skin: '#e0b494', hair: '#6a2e1a', hairStyle: 2, eyes: '#3a5a3a', tunic: '#5a7a8a', trim: '#e8e0d0', trousers: '#4a3a2a', boots: '#2a2018', build: 0.6, age: 0 }, schedule: stand(AF.x0 + 3.5, AF.z0 + 3.5, AF.x0 + 4.5, AF.z0 + 1, AF.y), when: rentOn, barks: ['That one\'s the longest.'] },
  { id: 'gh_cutts', name: 'Ezekiel Cutts', title: 'Debts, bought and sold', look: { skin: '#d8b498', hair: '#2a2420', hairStyle: 1, facial: 1, eyes: '#5a5a5a', tunic: '#2a2a32', trim: '#8a7a4a', trousers: '#22222a', boots: '#141210', hat: 'wide', hatColor: '#1e1e24', age: 0.5, build: 0.95 }, schedule: stand(824.5, 143.5, AF.x0, 143.5), when: (g) => at(g, RENT) === 'cutts', barks: ['By midnight, I said.'] },
  { id: 'gh_mary', name: 'Mary Bolitho', title: 'Initiate, the Fighters Guild', look: { frame: 'f', skin: '#c89468', hair: '#1e1612', hairStyle: 5, eyes: '#3a2a1e', ...GREY_COAT, lashes: true, age: 0.15 }, schedule: stand(AF.x0 + 8.5, AF.z0 + 4.5, AF.x0 + 6.5, AF.z0 + 4.5, AF.y, 'attack'), when: (g) => done(g, RENT), barks: ['Feet first. Feet first.'] },
  { id: 'gh_wilmot', name: 'Wilmot Cobbledick', title: 'Reader, the Mages Guild, Ansbury', look: { frame: 'f', skin: '#e8c8ac', hair: '#b8b4ac', hairStyle: 2, eyes: '#5a6a7a', tunic: '#2a3a6a', trim: '#c8b070', trousers: '#2a2630', boots: '#1e1a16', glasses: '#8a7a4a', lashes: true, age: 0.85 }, schedule: stand(AM.x0 + 6.5, AM.z0 + 5.5, AM.x0 + 1, AM.z0 + 5.5, AM.y), barks: ['That\'s a bootprint.', 'Mind the third stair.'] },
  { id: 'gh_uriah', name: 'Uriah Penny', title: 'Lamplighter, retired', look: { skin: '#dcc4b4', hair: '#e8e4dc', hairStyle: 3, facial: 2, eyes: '#6a7a8a', tunic: '#5a4a3a', trim: '#8a7a5a', trousers: '#3a342c', boots: '#2a221a', hat: 'cap', hatColor: '#3a342c', age: 1, build: 0.9 }, schedule: [{ from: 0, to: 24, at: [WARM_STEP.x + 0.5, WARM_STEP.z - 0.1], face: [WARM_STEP.x + 0.5, WARM_STEP.z - 5], anim: 'seated', sitOn: 0.3 }], barks: ['Room for one more.', 'Best seat in Ansbury.'] },
  { id: 'gh_jenifer', name: 'Jenifer Penrice', title: 'Number four, the back lane', look: { frame: 'f', skin: '#e8c4a8', hair: '#c8a060', hairStyle: 4, eyes: '#4a6a8a', tunic: '#7a5a6a', trim: '#e8e0d0', trousers: '#4a4048', boots: '#2a2018', lashes: true, age: 0.2 }, schedule: stand(WARM_STEP.x - 1.6, WARM_STEP.z - 1.1, WARM_STEP.x, WARM_STEP.z - 4), barks: ['Shh.', 'He\'s just gone off.'] },
  { land: 'morrow', id: 'gh_ramona', name: 'Ramona Sagrera', title: 'The Fighters Guild, Callis', look: { frame: 'f', skin: '#b87a52', hair: '#1e1612', hairStyle: 5, eyes: '#3a2a1e', ...GREY_COAT, lashes: true, scar: true, age: 0.5, build: 1.15 }, schedule: stand(CF.x0 + 9.5, CF.z0 + 5.5, CF.x0 + 15, CF.z0 + 5.5, F), barks: ['No. We\'re not hitting him.', 'Quarry carts at six.'] },
  { land: 'morrow', id: 'gh_ximo', name: 'Ximo Tarrós', title: 'Chairs mended', look: { skin: '#b8845c', hair: '#4a3a32', hairStyle: 0, facial: 1, eyes: '#3a2a1e', tunic: '#8a6a3a', trim: '#4a3a2a', trousers: '#3a342c', boots: '#2a1e14', age: 0.6 }, schedule: stand(8420.5, 1049.5, 8416, 1049.5, F), barks: ['Three legs is a stool. It\'s a compliment.'] },
  { land: 'morrow', id: 'gh_assumpta', name: 'Assumpta Queralt', title: 'Not in', look: { frame: 'f', skin: '#c8946a', hair: '#c8c4bc', hairStyle: 2, eyes: '#3a2a1e', tunic: '#1e1e22', trim: '#4a4a50', trousers: '#1e1e22', boots: '#1a1612', lashes: true, age: 0.85 }, schedule: stand(8424.5, 1076.5, 8418, 1076.5, F), barks: ['I\'m not in.'] },
  { land: 'morrow', id: 'gh_petherick', name: 'Petherick Kessell', title: 'In Guild grey', look: { skin: '#e0b090', hair: '#7a5a3a', hairStyle: 2, eyes: '#3a4a5a', ...GREY_COAT, age: 0.1, build: 1 }, schedule: stand(PIER.x, PIER.z, PIER.x - 4, PIER.z, F), when: (g) => { const s = at(g, GREY); return s === 'pier' || s === 'fight' || s === 'after' || (!!s && s !== 'ramona' && s !== 'doors' && g.flag('ghPeth') === 'here'); }, barks: ['Sorry.', 'Is she in?'] },
  { id: 'gh_petherick_home', name: 'Petherick Kessell', title: 'The Gullmouth chapter, the Fighters Guild', look: { skin: '#e0b090', hair: '#7a5a3a', hairStyle: 2, eyes: '#3a4a5a', ...GREY_COAT, age: 0.1, build: 1 }, schedule: stand(1751.5, 602.5, 1749.5, 601.5), when: (g) => g.flag('ghPeth') === 'home' && (at(g, GREY) === 'hamon' || done(g, GREY)), barks: ['He\'s making me fix the roof.'] },
  { land: 'morrow', id: 'gh_peder', name: 'Peder Trembath', title: 'The Mages Guild, Callis', look: { skin: '#e8c4a4', hair: '#c88a3a', hairStyle: 2, eyes: '#3a5a6a', tunic: '#3a4a7a', trim: '#e8dcc0', trousers: '#2a2630', boots: '#1e1a16', age: 0.1 }, schedule: stand(CM.x0 + 8.5, CM.z0 + 5.5, CM.x0 + 14, CM.z0 + 5.5, F), when: (g) => !!at(g, LUNCH), barks: ['It\'s not that quick, really.', 'Don\'t touch the wall. It\'s charcoal.'] },
  { land: 'morrow', id: 'gh_quimeta', name: 'Quimeta Brull', title: 'The Low Rows', look: { frame: 'f', skin: '#b8845c', hair: '#3a2a22', hairStyle: 4, eyes: '#3a2a1e', tunic: '#3a7a5a', trim: '#e8dcc0', trousers: '#4a4038', boots: '#2a1e14', hat: 'kerchief', hatColor: '#c8a03a', lashes: true, age: 0.45, build: 1.1 }, schedule: stand(LOW_ROWS[1][0] - 1.4, LOW_ROWS[1][1] + 1.6, LOW_ROWS[1][0] - 5, LOW_ROWS[1][1], F), barks: ['Round it. Go round it.', 'Mind the step.'] },
];

const petherickHome: DialogueTree = { start: () => 'p', nodes: { p: { text: 'He\'s got me up on the roof. He holds the ladder. He\'s never once let go of it to tell me I\'m doing it wrong.' } } };

const items: ItemDef[] = [
  { id: 'gh_master_badge', name: 'The Master\'s badge', kind: 'collectible', rarity: 'epic', stack: false, value: 0, icon: { shape: 'coin', a: '#8a8a7a', b: '#c8a050' }, desc: 'The Fighters Guild\'s first badge, worn so smooth you have to know what it says. It says: not for a debt, and not for a strike.' },
  { id: 'gh_eleventh', name: 'The eleventh drawing', kind: 'collectible', rarity: 'epic', stack: false, value: 0, icon: { shape: 'scroll', a: '#e8dcc0', b: '#2a2a30' }, desc: 'The lifting mark, in Peder Trembath\'s hand, done in a great hurry. On the back, much more slowly: "Before lunch."' },
];

const member = (id: 'fighters' | 'mages') => (g: GameApi) => { const r = g.flag('fac:' + id); return typeof r === 'number' ? 1 - 0.04 * Math.min(5, r + 1) : 1.25; };
const shops: Record<string, ShopDef> = {
  gh_fighters: {
    id: 'gh_fighters', name: 'The Guild\'s Stores', owner: 'gh_hannibal',
    stock: [{ item: 'bread', price: 5 }, { item: 'cooked_mackerel', price: 24 }, { item: 'w_charter_sword', price: 220 }, { item: 'w_charter_longsword', price: 260 }, { item: 'w_charter_spear', price: 240 }, { item: 'w_charter_mace', price: 240 }, { item: 's_charter_heater', price: 200 }, { item: 's_charter_kite', price: 240 },
      ...['leather_chest', 'leather_legs', 'leather_hands', 'leather_feet'].map((item) => ({ item, price: 90 }))],
    buyRate: () => 0.5, priceMult: member('fighters'),
    footer: (g) => (typeof g.flag('fac:fighters') === 'number' ? 'The Guild sells to its own, cheaper the higher you\'ve climbed' : 'Strangers pay a quarter over'),
  },
  gh_mages: {
    id: 'gh_mages', name: 'The Readers\' Cupboard', owner: 'gh_wilmot',
    stock: [{ item: 'w_collegium_staff', price: 260 }, { item: 'w_collegium_dagger', price: 200 }, ...['flame', 'frost', 'leech', 'storm', 'warding', 'vigour', 'thorns', 'swift'].map((k) => ({ item: `glyph_${k}_1`, price: 150 })),
      ...['linen_chest', 'linen_legs', 'linen_hands', 'linen_feet'].map((item) => ({ item, price: 60 }))],
    buyRate: () => 0.5, priceMult: member('mages'),
    footer: (g) => (typeof g.flag('fac:mages') === 'number' ? 'The Guild sells to its own, cheaper the higher you\'ve climbed' : 'Strangers pay a quarter over'),
  },
};

export const GUILD_HOUSES_CONTENT: RegionContent = {
  id: 'guildHouses', items, npcs: people, quests, spawns, things, shops,
  dialogue: {
    gh_hannibal: hannibal, gh_bathsheba: bathsheba, gh_zacky: zacky, gh_cutts: cutts, gh_mary: initiate, gh_wilmot: wilmot, gh_uriah: uriah, gh_jenifer: jenifer,
    gh_ramona: ramona, gh_ximo: ximo, gh_assumpta: assumpta, gh_petherick: petherick, gh_petherick_home: petherickHome, gh_peder: peder, gh_quimeta: quimeta,
  },
  hooks: (D) => {
    const join = (id: string, pick: (g: GameApi) => string | undefined, nodes: DialogueTree['nodes']) => { const t = D[id]; if (!t) return; addOpening(t, pick); Object.assign(t.nodes, nodes); };
    join('ver_tresidder', (g) => (done(g, 'fgWord') && !at(g, RENT) ? 'hr1' : done(g, RENT) && !at(g, GREY) ? 'hg1' : undefined), hobNodes);
    join('fg_jory', (g) => (at(g, GREY) === 'hamon' ? 'kh1' : undefined), hamonNodes);
    join('ver_pendarves', (g) => (done(g, 'mgSlow') && !at(g, STEP) ? 'sw1' : done(g, STEP) && !at(g, LUNCH) ? 'sl5' : undefined), selinaNodes);
  },
};
