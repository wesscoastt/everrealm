import type { DialogueTree, DNode, GameApi } from '../../game/api';
import type { Appearance } from '../../entities/humanoid';
import type { QuestDef } from '../quests';
import { STAIR_LANDING } from '../../world/serra';
import { at, compSays, hook, type Marks } from './kit';
import type { RegionContent } from './types';
import { DELIA_LOOK } from './actSixB';
import { HILDA } from './actSevenG';

// THE BOOK OF NAMES, the main story's tenth act and its last, first part (docs/STORY_PLAN.md, "Act X. The Book of Names, as built").
//
//   LXXXV   The Packet Home (storyPacketHome). Anna Ruys will take you the whole way to Gullmouth, for once. Hilda gives you her
//           black book to carry to the Glass Kirk, and doesn't say why. The purser's list wants your name, where you're from, what
//           you do, and what for. `packetJob`, `packetFor` ('bell' | 'home' | 'blank').
//   LXXXVI  Hollin Ford (storyHollinFord). Dilly sees you first, and rings the flood bell about it. Nobody in the village knows
//           you've been further than Ansbury. Delyth Morgan has come with a cart and a stone. Then Pell says that the river's gone
//           down, in this rain, and up at the bend you find out why: the Pit's spoil has slid across it, and the props that were
//           meant to hold it have a P in the end. You run back and ring the bell.
//
// Next: LXXXVII, The Big Water (storyBigWater, content/actTenB.ts).

export const ACT_X = 'The Book of Names';
const PH = 'storyPacketHome', HF = 'storyHollinFord';
const ph = (g: GameApi) => at(g, PH), hf = (g: GameApi) => at(g, HF);
export const alive = (g: GameApi, id: string) => !!g.flag(`comp:${id}:joined`) && !g.flag(`comp:${id}:gone`) && !g.flag(`comp:${id}:dead`);
export const N = (text: DNode['text'], next?: string, effect?: (g: GameApi) => void): DNode => ({ speaker: 'narrator', text, ...(next ? { next } : {}), ...(effect ? { effect } : {}) });

/** Somebody you know, standing somewhere new: `like` is who (npcs.ts gives them their own look, and takes them away from home meanwhile). */
export const who = (id: string, like: string | null, name: string, title: string, p: [number, number], face: [number, number], when: (g: GameApi) => boolean, o: { look?: Appearance; anim?: 'idle' | 'talk' | 'sit' | 'seated'; barks?: string[]; y?: number; land?: 'serra' } = {}) =>
  ({ ...(o.land ? { land: o.land } : {}), id, ...(like ? { like } : {}), name, title, look: o.look ?? ({} as Appearance), schedule: [{ from: 0, to: 24, at: p, face, anim: o.anim ?? ('idle' as const), ...(o.y === undefined ? {} : { y: o.y }) }], barks: o.barks ?? [], when });

// ================================================================ LXXXV. The Packet Home

const Q = STAIR_LANDING, HAND = (g: GameApi) => g.flag('hildaCut') === 'alone';
const PELS = { skin: '#d8b094', hair: '#4a4038', hairStyle: 1, facial: 4, eyes: '#4a4a3a', tunic: '#2e3a34', trim: '#b8a878', shirt: '#e8e2d4', trousers: '#26282a', boots: '#1a1614', hat: 'cap', hatColor: '#2e3a34', build: 0.88, height: 0.97, age: 0.6 } as Appearance;

const ruysNodes: Record<string, DNode> = {
  a35r1: { text: 'You’re going home. I can tell. People stand differently. They stand as if they’ve left something on the stove.', next: 'a35r2' },
  a35r2: { text: 'I don’t go to Gullmouth. I go to Callis, and I turn round. But there’s forty people on this quay who came out here with you lot, one way and another. So this once I’ll go the whole way.', next: 'a35r3' },
  a35r3: {
    text: 'No fare. Your Delia’s seen to it. She paid in onions. I didn’t ask.',
    options: [{ text: 'When do we sail?', next: 'a35r4' }, { text: 'Why this once?', next: 'a35r3b' }],
  },
  a35r3b: { text: 'You held that beam up, on the strand. I was sixty yards off with my lines singled up, and I could see you doing it. I’ve thought about it since. Get your bag.', next: 'a35r4' },
  a35r4: { text: 'When the purser’s got his list. And there’s two ladies over there who’ve been pretending to look at a gull since eight o’clock. I think they want a word.', effect: (g) => { if (ph(g) === 'anna') g.setStage(PH, 'hilda'); } },
  a35r5: { text: (g) => (ph(g) === 'hilda' ? 'They’re still looking at that gull.' : 'He’s called Pels. He came with the ship. I’ve tried giving him away.') },
  a35r6: {
    text: 'All aboard that’s coming. We’ll go up past the Callis course and then bear away. You might see the light.',
    options: [{ text: 'What light?', next: 'a35r7' }, { text: 'I’m ready.', next: 'a35r9' }],
  },
  a35r7: { text: 'There’s one, north of the course. It’s low down, and red. I’ve passed it for four years, and it isn’t on any chart. I showed it to the Admiralty, and they said that it wasn’t there.', next: 'a35r8' },
  a35r8: { text: 'You can hear hammering, on a still night. I’ve never gone in. You don’t, when somebody’s gone to that much trouble to be left alone.', next: 'a35r9' },
  a35r9: { text: 'Mind the boom. Cast off!', options: [{ text: 'Stand at the rail, and watch Serra go down.', effect: (g) => { if (ph(g) !== 'sail') return; g.storyTheme('wonder', 90); g.setStage(PH, 'done'); g.crossLand('counties'); } }, { text: 'Not just yet.' }] },
};

const hilda: DialogueTree = {
  start: (g) => (ph(g) === 'hilda' ? 'h1' : 'z'),
  nodes: {
    h1: { text: 'There you are. I’ve something for you to carry. It isn’t heavy.', next: 'h2' },
    h2: N((g) => `She takes a small black book out of her coat${HAND(g) ? ', with her left hand, because the right one doesn’t close' : ''}. You’ve seen it before. You’ve never seen it in anybody’s hand but hers.`, 'h3'),
    h3: { text: 'I’d like it to go to the Glass Kirk. To the woman who keeps it. I’ve written to her, so she won’t be surprised. She may be, a little.', next: 'h4' },
    h4: {
      text: 'They’ve a book up there where people write names down. I’ve been keeping one, for thirty-one years, for the same reason. I thought that they ought to be on the same shelf.',
      options: [
        { text: 'You could take it yourself.', next: 'h5' },
        { text: 'Is Joan in it?', next: 'h7' },
      ],
    },
    h5: N('She looks at the ship for some time.', 'h6'),
    h6: { text: 'No. I don’t think I could. I’d get as far as the door, and I’d start estimating the door. You go.', next: 'h8' },
    h7: { text: 'Last line. I did it on Thursday. It took me from nine until about a quarter past four.', next: 'h8' },
    h8: { text: (g) => (HAND(g) ? 'Delia held the page still. I’m told that it’s legible.' : 'Delia made tea. She made it eleven times. I don’t believe either of us drank any.'), next: 'h9' },
    h9: { text: 'You may read it. I’d rather that you did, before you hand it over. Somebody should have read it who wasn’t me.', effect: (g) => { if (ph(g) !== 'hilda') return; if (!g.has('hilda_blackbook')) g.give('hilda_blackbook'); g.setStage(PH, 'list'); }, next: 'h10' },
    h10: N('She holds on to it for a second longer than she needs to, and then she hasn’t got it any more. She puts her hand in the empty pocket, and leaves it there.'),
    z: { text: 'I keep patting my coat. I expect that’ll stop.' },
  },
};
const delia: DialogueTree = {
  start: () => 'd1',
  nodes: {
    d1: { text: (g) => (ph(g) === 'hilda' ? 'Talk to her first. She’s been practising.' : 'She’s slept. Two nights, right through. I went in to check on her and she told me to get out. It was lovely.'), next: 'd2' },
    d2: { text: 'We’re stopping here. There’s a firm to run that hasn’t got any money, and I’ve found out I like that much better. If you see anyone from the Works, tell them they’ve got Mondays.', options: [{ text: 'I’ll tell them.' }] },
  },
};

const ask = (k: 'packetJob' | 'packetFor', v: string) => (g: GameApi) => g.setFlag(k, v);
const pels: DialogueTree = {
  start: (g) => (ph(g) === 'list' ? 'p1' : ph(g) === 'sail' ? 'z1' : 'z'),
  nodes: {
    p1: { text: 'Name.', next: 'p2' },
    p2: N((g) => `You give it to him. He writes it down, in a column, with a ruler under it. Then he looks it over as if it might be somebody else’s. “From?”${elf(g) ? ' He looks at your ears, and at the sky, and back at the page.' : ''}`, 'p3'),
    p3: {
      text: 'Where are you from? One word, please. It’s a narrow column.',
      options: [{ text: '“Hollin Ford.”', next: 'p4' }, { text: '“That’s two words.”', next: 'p3b' }],
    },
    p3b: { text: 'Is it? Oh, no. It is. I’ve had people from Hollin Ford before. I’ve been putting “Hollin.”', next: 'p4' },
    p4: {
      text: 'Occupation.',
      options: [
        { text: '“I deliver things.”', effect: ask('packetJob', 'carrier'), next: 'p5' },
        { text: '“I’ve been meaning to ask somebody that.”', effect: ask('packetJob', 'unsure'), next: 'p6' },
        { text: '“I killed a good many monsters.”', effect: ask('packetJob', 'monsters'), next: 'p7' },
      ],
    },
    p5: { text: 'Carrier. That’s a good one. That goes straight in. You’d be surprised what people say. I had a “dreamer” last week, and I had to put him down as luggage.', next: 'p8' },
    p6: { text: '“Passenger.” It isn’t a lie. I’ve put it for nine people today. One of them was a bishop.', next: 'p8' },
    p7: { text: 'Pest control. Is that one word? I’ll hyphenate it.', next: 'p8' },
    p8: { text: 'And the last one. “What for.”', next: 'p9' },
    p9: {
      text: 'The purpose of the journey. It isn’t my idea. It’s on the form. They’ve all of them stood there and looked at me when I get to this one.',
      options: [
        { text: '“To see if they’ve mended the bell.”', effect: ask('packetFor', 'bell'), next: 'p10' },
        { text: '“I’m going home.”', effect: ask('packetFor', 'home'), next: 'p11' },
        { text: '“Leave it blank.”', effect: ask('packetFor', 'blank'), next: 'p12' },
      ],
    },
    p10: { text: 'Bell inspection. Good. That’s the first sensible answer that I’ve had since Tuesday.', next: 'p13' },
    p11: { text: 'I thought that it might be that. I’ve got a stamp for it. Nobody ever lets me use it, they always start explaining.', next: 'p13' },
    p12: { text: 'I can’t leave it blank. There’s a box. I’ll put a dash. A dash isn’t a blank. It means that somebody was asked.', next: 'p13' },
    p13: N('He blots it, and turns the page round so that you can check it. There are forty names on it. You know eleven of them, and under “What for” nearly everybody’s got a dash.', undefined, (g) => { if (ph(g) === 'list') g.setStage(PH, 'sail'); }),
    z: { text: 'I’ll be with you in a moment. I’m ruling.' },
    z1: { text: 'You’re on the list. You may go on the ship. It’s the big wooden thing.' },
  },
};
function elf(g: GameApi) { return g.race?.() === 'elf'; }

const BLACK = (g: GameApi): string => `It's a pocket book, with the corners gone round. There's nothing on the front.

The first page is in a girl's handwriting, very upright. It says NETHER HALLOW, and the date, and then twenty-nine names. Each one has an age after it. Somebody has gone over the youngest in ink twice, so that it wouldn't fade. Tom Aske, 13.

After that the hand gets smaller and faster. There are forty years of it. A line for each. What the job was, and who. Some of them have a figure in the margin, and it isn't money. It's what she had thought it would be, beforehand.

${g.flag('emptyWarn') === 'bells' ? '' : 'Near the end: "Cellar Row. One. I had reckoned on none."\n\n'}${g.flag('martaDead') || ['wenna', 'companion', 'marta'].includes(String(g.flag('towerFall'))) ? '"Callis. Marta Vidal. Not ours to count, they\'ll say. I have counted her."\n\n' : ''}${['tam', 'clerks'].includes(String(g.flag('towerFall'))) ? '"Callis. Eleven clerks. I didn\'t know their names, so I wrote and asked."\n\n' : ''}The last line is by itself on a right-hand page. It says "Joan." There isn't an age. There's a figure in the margin, with a line through it, and then another, with a line through that.

Under it there's nothing. It's the only page in the book that's been left with room on it.`;

// ================================================================ LXXXVI. Hollin Ford

const V = (k: string) => (g: GameApi) => !!g.flag('a36' + k);
const TALKS = ['Maud', 'Smithy', 'Tamsin'];
const round3 = (g: GameApi) => TALKS.every((k) => V(k)(g));
const seen = (k: string) => (g: GameApi) => { if (hf(g) !== 'village') return; g.setFlag('a36' + k, 1); if (round3(g)) g.setStage(HF, 'delyth'); };
/** Where the spoil came down: the bend above the village, between the falls and the first houses. */
export const DAM = { x: 125, z: 134, ry: Math.atan2(16, 20) };
const LEDGE: [number, number] = [129.5, 140.5];

const HESK_LINE = 'The Pit tips its spoil on the far bank, above the bend, where nobody’d have to look at it. It’s been doing it since the spring.';

const maudN: Record<string, DNode> = {
  a36m1: { text: 'That bell’s for water. I’ve told her. I’ve told her mother. It’s for water, and for fire, and it isn’t for people.', next: 'a36m2' },
  a36m2: { text: 'You’ve been gone a while. Ansbury, was it?', options: [{ text: 'Further than that.', next: 'a36m3' }, { text: 'Ansbury. Among other places.', next: 'a36m3b' }, { text: 'A dragon woke up under a city.', next: 'a36m3c' }] },
  a36m3: { text: 'Cotter’s End? You want to watch yourself in Cotter’s End.', next: 'a36m4' },
  a36m3b: { text: 'I went to Ansbury once. They charge you to sit down.', next: 'a36m4' },
  a36m3c: { text: 'Did it. We had a ram get into the chapel.', next: 'a36m4' },
  a36m4: { text: 'Well, you’ve come back in time to be useful. There’s five fingers in the gauge, and it’s been raining since Firstday. And there’s a young woman in the square with a cart, who says that I’m expecting about two hundred people.', next: 'a36m5' },
  a36m5: N('She looks you up and down. She looks at your boots for the longest.', 'a36m6'),
  a36m6: { text: 'You’ve got thin. There’s soup.', effect: seen('Maud') },
  a36mz: { text: 'Five fingers. At six, the Wetlings go under.' },
};
const bramN: Record<string, DNode> = {
  a36b1: { text: 'Is that the same sword?', next: 'a36b2' },
  a36b2: N('He takes it off you, and sights along it, and runs his thumb down the flat. He finds something. He finds something else. He goes very quiet.', 'a36b3'),
  a36b3: { text: 'What have you been hitting?', options: [{ text: 'All sorts.', next: 'a36b4' }, { text: 'You’d have to sit down.', next: 'a36b4' }] },
  a36b4: { text: 'Three days. I’ll have to let the heat right down. Don’t lend it to anybody.', next: 'a36b5' },
  a36b5: N((g) => `Nance comes round the end of the forge, wiping her hands. She’s two inches taller, and she’s got her own hammer. “I made the hinges on the new sluice,” she says. “All of them. He didn’t touch one.” “I looked at them,” says Bram. “He looked at them,” says Nance, “and then he had to go outside.”${g.flag('bellChoice') === 'cover' || g.flag('bellChoice') === 'silent' ? ' Bram sees you look at the ledger. He shakes his head, a very little. She still doesn’t know where the old bell went.' : ''}`, undefined, seen('Smithy')),
  a36bz: { text: 'Three days. I said three. Go and bother Tamsin.' },
};
const tamsinN: Record<string, DNode> = {
  a36t1: { text: 'You! I’ve been keeping something for you. I’ve had it since the summer. I’d nearly sold it.', next: 'a36t2' },
  a36t2: N('She gets down under the stall, and there’s a good deal of moving about, and she comes up with a loaf tin. It’s dented at one corner.', 'a36t3'),
  a36t3: { text: 'It’s yours. You left it on the cart, the day you came. Bess Tull dropped it off. I thought, they’ll be back for that.', next: 'a36t4' },
  a36t4: {
    text: 'What did you do for a tin?',
    options: [{ text: 'I managed.', next: 'a36t5' }, { text: 'I’ve never seen that tin before.', next: 'a36t6' }],
  },
  a36t5: { text: 'You’ll be glad to have it, though. That’s a good tin.', effect: (g) => { if (!g.has('left_tin')) g.give('left_tin'); seen('Tamsin')(g); } },
  a36t6: { text: 'It’s got a bun in it. It had a bun in it. Well, somebody’s been gone for a year and a half without their tin, then, and I hope they’re all right. You have it.', effect: (g) => { if (!g.has('left_tin')) g.give('left_tin'); seen('Tamsin')(g); } },
  a36tz: { text: 'You want to grease that before you use it.' },
};
const jossN: Record<string, DNode> = {
  a36j1: { text: 'You’ve not got my sieve, have you? No. I just ask everybody.' },
};

const delyth: DialogueTree = {
  start: (g) => (hf(g) === 'delyth' ? 'd1' : hf(g) === 'village' || hf(g) === 'road' ? 'z' : 'z2'),
  nodes: {
    d1: { text: 'You got my letter! Or you didn’t, and you’ve just come. That’s better. Look. Look at it. Mind the rope.', next: 'd2' },
    d2: N('There’s a stone on the cart, as tall as you are, with sacking round it. It’s quite blank. She pats it as you’d pat a horse.', 'd3'),
    d3: { text: 'It’s off the big isle. It was going to be the forty-third stone, and nobody ever cut it. Gethin let me have the basket. He said, “That’s the last thing I’m ever bringing down.” He cried a bit. He said it was the wind.', next: 'd4' },
    d4: {
      text: 'I’ve been going about with my book, since the spring. Anywhere that something happened. I ask who was there. I write them down. And they all say, “You want to talk to” and then it’s you. In all the different places. It’s you!',
      options: [{ text: 'What’s the stone for?', next: 'd5' }, { text: 'What did you write down for me?', next: 'd4b' }],
    },
    d4b: { text: 'Nothing. I’ve left the line. I didn’t know what you’d want. I don’t think that anyone’s ever asked you, have they? They just tell you where the jellies are.', next: 'd5' },
    d5: { text: 'I want there to be one place. It needn’t be big. And I thought, where? They’ve all got a claim. So I thought about where you’d got off the cart.', next: 'd6' },
    d6: { text: 'So I’ve asked everyone. To come here, and help put it up. I might have asked rather a lot of people. They’re in the meadow past the Waystation, in tents. In this! Some of them have come from Morrow.', next: 'd7' },
    d7: { speaker: 'narrator', text: (g) => compSays(g, {
      wenna: 'Wenna’s been counting on her fingers. “The Riders are in that field,” she says. “I can smell the saddle soap. I’m not going over there until I’ve had something to eat.”',
      ottilie: 'Ottilie walks round the stone, and puts her palm on it, and then her ear. “It wants to go up!” she says. “Only a bit. You’ll have to peg it.”',
      tam: '“Two hundred people,” says Tam, “and I’ll owe money to about ninety of them.” He sounds quite happy about it.',
      wend: 'Wend’s looking at the square, and the mossy arch, and the hen on the trough. “You never said that it was small,” she says. “You always said it as if it was big.”',
    }) || 'The rain runs off the sacking and down the back of her neck, and she doesn’t seem to have noticed.', next: 'd8' },
    d8: { text: 'They’re all coming down tomorrow, if it clears. It’ll clear. Won’t it? That old man by the water keeps looking at the river in a funny way. Is he always like that?', effect: (g) => { if (hf(g) === 'delyth') g.setStage(HF, 'pell'); } },
    z: { text: 'Go and say hello to everybody first! I’m not going anywhere. I’ve got a stone on a cart.' },
    z2: { text: 'It’s only weather. It’s stopped before.' },
  },
};

const pellN: Record<string, DNode> = {
  a36p1: { text: 'Look at that stake.', next: 'a36p2' },
  a36p2: N('There’s a stake by the end of the landing, with notches in it. The top three are wet. The river’s well below them.', 'a36p3'),
  a36p3: { text: 'It’s rained for six days. I’ve had water in my bed. And since dinner-time, that river’s dropped a hand.', options: [{ text: 'Isn’t that good?', next: 'a36p4' }, { text: 'Where’s it going?', next: 'a36p5' }] },
  a36p4: { text: 'No.', next: 'a36p5' },
  a36p5: { text: 'I’ve fished this seventy years. It’s done that once. I was six. My dad picked me up under his arm and ran, and he didn’t stop to put his boots on.', next: 'a36p6' },
  a36p6: { text: `If it isn’t coming down here, it’s stopping somewhere. ${HESK_LINE}`, next: 'a36p7' },
  a36p7: { text: `Go up and look at the bend. Keep to this side. I’d go, only I’d still be going on Thirdday.`, effect: (g) => { if (hf(g) === 'pell') g.setStage(HF, 'dam'); } },
  a36pz: { text: 'Two hands, now.' },
};

const QUESTS: Record<string, QuestDef> = {
  [PH]: {
    id: PH, name: 'The Packet Home', story: { chapter: 85, title: 'The Packet Home', act: ACT_X }, next: [HF, 'road'],
    notes: (g, s) => (s === 'anna' ? 'The Hill’s settled, and nobody in the south needs anything from me. Anna Ruys is on the quay at Stair with the Fair Return. I think I’ll go home and see how everybody is.'
      : s === 'hilda' ? 'Anna will take me all the way to Gullmouth. Hilda and Delia Harrowgate are on the quay, looking at a gull.'
        : s === 'list' ? 'Hilda has given me her black book, to take to the Glass Kirk. The purser wants my name for his list.'
          : s === 'sail' ? 'I’m on the list. Anna Ruys is ready to sail.'
            : `I sailed home from Serra, with Hilda’s black book in my coat. Where the purser’s list says “What for”, mine says ${g.flag('packetFor') === 'bell' ? '“bell inspection.”' : g.flag('packetFor') === 'home' ? '“home.”' : 'a dash.'}`),
    objectives: (_g, s) => (s === 'anna' ? [{ text: 'Talk to Anna Ruys, on the quay at Stair', marker: 'ruys_stair' }] : s === 'hilda' ? [{ text: 'See what the Harrowgates want', marker: 'a35_hilda' }] : s === 'list' ? [{ text: 'Give the purser your name', marker: 'a35_pels' }] : s === 'sail' ? [{ text: 'Sail for home with Anna Ruys', marker: 'ruys_stair' }] : []),
    marks: (_g, s): Marks => (s === 'anna' || s === 'sail' ? { ruys_stair: '?' } : s === 'hilda' ? { a35_hilda: '?' } : s === 'list' ? { a35_pels: '?' } : {}),
    // (home by yourself before you'd been to the quay: then she's brought it to you there, and you've come back for it)
    walk: { cast: ['ruys_stair', 'a35_hilda', 'a35_delia', 'a35_pels'], from: { quests: { storyCamp9: 'done', [PH]: 'anna' }, flags: {}, each: [{ hildaCut: 'alone' }, { hildaCut: 'both', towerFall: 'clerks' }] } },
  },
  [HF]: {
    id: HF, name: 'Hollin Ford', story: { chapter: 86, title: 'Hollin Ford', act: ACT_X }, next: ['storyBigWater', 'night'],
    notes: (g, s) => (s === 'road' ? 'The packet’s in at Gullmouth. Hollin Ford’s up the road, where I got off Bess Tull’s cart.'
      : s === 'village' ? 'Dilly rang the flood bell because she saw me. Everybody’s asked me whether I’ve been to Ansbury. I ought to go round and say hello.'
        : s === 'delyth' ? 'Delyth Morgan’s in the square at Hollin Ford, with a stone on a cart.'
          : s === 'pell' ? 'Delyth has asked half the Counties to come and put up her stone, and they’re camped past the Waystation in the rain. Pell Garrow, on his landing, doesn’t like the look of the river.'
            : s === 'dam' ? 'It’s rained for six days, and the river’s gone down. Pell says that the Pit tips its spoil on the bank above the bend, upstream.'
              : s === 'bell' ? 'The spoil’s slid right across the Wend, and the river’s backing up behind it. It’s held by a few rotten props with a P cut in the end. I have to get back and ring that bell.'
                : 'I came home to Hollin Ford, and nobody had noticed I’d been away. Then the river stopped, because a bank of the Pit’s spoil had slid across it, propped with Aubrey Pryce’s cheap oak. I ran back and rang the bell.'),
    objectives: (g, s) => (s === 'road' ? [{ text: 'Go home to Hollin Ford' }] : s === 'village' ? [{ text: 'See Maud Ashby', done: V('Maud')(g), marker: 'maud' }, { text: 'See Bram Tolley at the smithy', done: V('Smithy')(g), marker: 'bram' }, { text: 'See Tamsin Pargeter at her stall', done: V('Tamsin')(g), marker: 'tamsin' }]
      : s === 'delyth' ? [{ text: 'Find out what Delyth’s got on her cart', marker: 'a36_delyth' }] : s === 'pell' ? [{ text: 'Ask Pell Garrow about the river', marker: 'pell' }] : s === 'dam' ? [{ text: 'Go up the river to the bend, and see what’s stopped it', marker: 'a36Dam' }] : s === 'bell' ? [{ text: 'Run back and ring the Ford Bell', marker: 'a36Bell' }] : []),
    marks: (g, s): Marks => (s === 'village' ? { ...(V('Maud')(g) ? {} : { maud: '?' as const }), ...(V('Smithy')(g) ? {} : { bram: '?' as const }), ...(V('Tamsin')(g) ? {} : { tamsin: '?' as const }) } : s === 'delyth' ? { a36_delyth: '?' } : s === 'pell' ? { pell: '?' } : {}),
    advance: (g, s) => (s === 'road' && g.flag('scene:a36Home') ? 'village' : null),
    walk: { cast: ['maud', 'bram', 'tamsin', 'a36_delyth', 'pell'], auto: { road: 'village' }, from: { quests: { storyCamp9: 'done', [PH]: 'done', [HF]: 'road', fordBell: 'done' }, flags: {}, each: [{ bellChoice: 'cover' }, { bellChoice: 'confess' }] } },
  },
};

const onQuay = (g: GameApi) => !!ph(g) && ph(g) !== 'done';
export const MEADOW = { x: 688.5, z: 646.5 };

export const ACT_TEN: RegionContent = {
  id: 'actTen',
  items: [
    { id: 'hilda_blackbook', name: 'Hilda Harrowgate’s black book', kind: 'quest', rarity: 'rare', stack: false, value: 0, icon: { shape: 'letter', a: '#1e1c20', b: '#4a4650' }, desc: 'A pocket book with round corners. It starts with twenty-nine names in a girl’s handwriting, and it stops at Joan.' },
    { id: 'left_tin', name: 'The tin you left on the cart', kind: 'collectible', rarity: 'uncommon', stack: false, value: 4, icon: { shape: 'bar', a: '#a8acae', b: '#6a6e70' }, desc: 'A loaf tin, dented at one corner. Tamsin kept it for you the whole time. You’ve never seen it before in your life.' },
  ],
  npcs: [
    who('a35_hilda', null, 'Hilda Harrowgate', 'Partner, Harrowgate & Daughters', [Q.x - 5, Q.z - 4], [Q.x - 5, Q.z - 12], onQuay, { look: HILDA, land: 'serra' }),
    who('a35_delia', null, 'Delia Harrowgate', 'Partner, Harrowgate & Daughters', [Q.x - 6.4, Q.z - 3.6], [Q.x - 5, Q.z - 12], onQuay, { look: DELIA_LOOK as Appearance, land: 'serra' }),
    who('a35_pels', null, 'Govert Pels', 'Purser of the Fair Return', [Q.x + 0.5, Q.z + 4.5], [Q.x + 0.5, Q.z], onQuay, { look: PELS, land: 'serra', barks: ['One word, please.'] }),
    who('a36_delyth', 'delyth', 'Delyth Morgan', 'Keeper of the stones', [154.5, 183.6], [151.5, 183.6], (g) => !!hf(g) && hf(g) !== 'done', { barks: ['Mind the rope.'] }),
  ],
  dialogue: { a35_hilda: hilda, a35_delia: delia, a35_pels: pels, a36_delyth: delyth },
  hooks: (D) => {
    hook(D, 'ruys_stair', (g) => (ph(g) === 'anna' ? 'a35r1' : ph(g) === 'hilda' || ph(g) === 'list' ? 'a35r5' : ph(g) === 'sail' ? 'a35r6' : undefined), ruysNodes);
    const inV = (g: GameApi) => hf(g) === 'village';
    hook(D, 'maud', (g) => (inV(g) ? (V('Maud')(g) ? 'a36mz' : 'a36m1') : undefined), maudN);
    hook(D, 'bram', (g) => (inV(g) ? (V('Smithy')(g) ? 'a36bz' : 'a36b1') : undefined), bramN);
    hook(D, 'tamsin', (g) => (inV(g) ? (V('Tamsin')(g) ? 'a36tz' : 'a36t1') : undefined), tamsinN);
    hook(D, 'joss', (g) => (inV(g) ? 'a36j1' : undefined), jossN);
    hook(D, 'pell', (g) => (hf(g) === 'pell' ? 'a36p1' : hf(g) === 'dam' || hf(g) === 'bell' ? 'a36pz' : undefined), pellN);
  },
  quests: QUESTS,
  readables: {
    a35Black: { title: 'The black book', body: BLACK, effect: (g) => g.setFlag('a35Read', 1) },
    a36Slip: {
      title: 'The bend above the village',
      body: `There isn't a river here. There's a bank where a river ought to be.

It's spoil from Sallow Pit, orange and grey, and it's come down the far side in one piece and gone right across. Behind it the Wend's backed up as far as you can see, brown, and nearly level with the top. In front of it there's a wet bed with a trout flapping in it.

All that's holding it is what came down with it: a dozen pit props, jammed across like the sticks in a bird's nest. You get hold of the nearest. It's oak, and it's green, and it was never seasoned. It bends. There's a letter cut in the end of it, so that whoever bought it would get the credit.

P.

You put your hand flat on the heap. It's moving. It isn't moving fast.`,
      effect: (g) => { if (hf(g) === 'dam') { g.quake(0.35); g.setStage(HF, 'bell'); } },
    },
    a36Ring: {
      title: 'The Ford Bell',
      body: `You don't stop to explain. You get both hands on the rope, and you ring it.

It isn't a pretty bell. It's loud. You carried the metal for it out of the Pit in your own two hands, a long time ago, when you thought that was going to be the whole of it.

"It's for WATER!" says Maud, coming out of her door with her hair down. And then she sees your face, and she looks at the river, and at where the river isn't.

"Oh," says Maud. "It is."`,
      effect: (g) => { if (hf(g) === 'bell') { g.storyTheme('ruins', 150); g.setStage(HF, 'done'); } },
    },
  },
  things: [
    { land: 'serra', id: 'a35BlackT', x: Q.x - 3.4, z: Q.z - 3.4, y: 20, label: 'Read Hilda’s black book', radius: 2.2, read: 'a35Black', when: (g) => ph(g) === 'list' || ph(g) === 'sail' },
    { id: 'a36Dam', x: LEDGE[0], z: LEDGE[1], label: 'Look at what’s stopped the river', radius: 4.2, read: 'a36Slip', when: (g) => hf(g) === 'dam' },
    { id: 'a36Bell', x: 171.5, z: 182.2, y: 19, label: 'Ring the bell', radius: 3, read: 'a36Ring', when: (g) => hf(g) === 'bell' },
  ],
  pieces: [
    { id: 'a36Slip', kind: 'slipdam', x: DAM.x, z: DAM.z, y: 15.6, ry: DAM.ry, len: 15, when: (g) => ['delyth', 'pell', 'dam', 'bell'].includes(String(hf(g))) || ['night', 'ring'].includes(String(at(g, 'storyBigWater'))) },
    { id: 'a36Low', kind: 'lowriver', x: 165, z: 180, y: 0, when: (g) => ['delyth', 'pell', 'dam', 'bell'].includes(String(hf(g))) },
    { id: 'a36Wagon', kind: 'wagon', x: 150.6, z: 183.2, ry: Math.PI / 2, when: (g) => !!hf(g) && hf(g) !== 'done' },
  ],
  skies: [
    { at: [165, 185], r: 420, when: (g) => !!hf(g) && hf(g) !== 'done', rain: 0.62, name: 'Six days of rain' },
  ],
  scenes: [
    {
      // You come into the square, and the bell goes
      id: 'a36Home', at: [162, 184], r: 26, when: (g) => hf(g) === 'road', shots: true,
      beats: [
        { who: 'dilly', to: [168.5, 183.2], face: [171.5, 180.4], anim: 'attack', wait: 1.2, effect: (g) => g.toast('The Ford Bell is ringing') },
        { who: 'dilly', face: 'you', anim: 'talk', say: 'IT’S YOU! I SAW YOU FROM THE WALL! I’M RINGING IT FOR YOU!', shot: 'close' },
        { who: 'joss', to: [157.5, 189.5], face: [171.5, 180.4], anim: 'idle', say: 'I’ve got the ewes as far as the gate! Which way’s it coming?', shot: 'wide' },
        { who: 'maud', to: [166.4, 184.4], face: 'dilly', anim: 'talk', say: 'Dilly Ashcroft. Is there a flood?', with: 'dilly', shot: 'over' },
        { who: 'dilly', face: 'maud', anim: 'idle', say: 'No.', with: 'maud', shot: 'close' },
        { who: 'maud', face: 'dilly', anim: 'talk', say: 'Then what are you doing?', with: 'dilly', shot: 'over' },
        { who: 'dilly', face: 'you', anim: 'talk', say: 'They’ve come HOME.', shot: 'close' },
        { who: 'maud', face: 'you', anim: 'idle', say: (g) => (g.flag('packetJob') === 'carrier' ? 'Oh. It’s you. You’ll want to wipe your feet.' : 'Oh. It’s you. Have you been somewhere?'), shot: 'over' },
        { who: 'joss', face: 'maud', anim: 'talk', say: 'So I can put the ewes back?', with: 'maud', shot: 'over' },
      ],
      done: (g) => { if (hf(g) === 'road') g.setStage(HF, 'village'); },
    },
  ],
};
