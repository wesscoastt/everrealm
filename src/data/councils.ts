import type { RegionId } from '../world/terrain';
import type { SkillId } from './items';
import { QUESTIONS } from '../../server/councilVotes.mjs';

// What the towns are arguing about (docs/LIVING_WORLD.md, milestone 6: politics). Three questions are put each week, each in a different town, and each side's put
// by somebody who lives there. You can speak for one side. How much that's worth is down to how well you're known there, and nothing else: nobody's given an office,
// and nobody's in charge of anything. What's decided stands for a week, and it does something. When and how it's counted is server/councilVotes.mjs.

/** What a decision does, in its own country, for a week. */
export type Effect =
  | { k: 'fare' }                        // the Charter Post's a quarter less, to there and from there
  | { k: 'off' }                         // the shops ask a twentieth less
  | { k: 'sell'; of: 'fish' | 'ore' | 'logs' | 'hides' } // those fetch a tenth more
  | { k: 'xp'; skill: SkillId };         // you learn a tenth faster
export const FARE = 0.75, OFF = 0.05, SELL = 1.1, XP = 1.1;
const OF: Record<'fish' | 'ore' | 'logs' | 'hides', { is: RegExp; what: string }> = {
  fish: { is: /^raw_/, what: 'Raw fish sells' }, ore: { is: /_ore$|^star_crystal$|^white_chip$/, what: 'Ore sells' },
  logs: { is: /_logs$/, what: 'Logs sell' }, hides: { is: /_(pelt|hide|shell|scale)$/, what: 'Hides and pelts sell' },
};
export const fits = (e: Effect, item: string): boolean => e.k === 'sell' && OF[e.of].is.test(item);
const SKILL: Partial<Record<SkillId, string>> = { fishing: 'Fishing', mining: 'Mining', woodcutting: 'Woodcutting', hunting: 'Hunting', cooking: 'Cooking', smithing: 'Smithing', farming: 'Farming' };
/** What it does, in words, to follow or be followed by where. */
export function does(e: Effect): string {
  switch (e.k) {
    case 'fare': return 'Charter Post fares there are a quarter less';
    case 'off': return 'The shops ask 5% less';
    case 'sell': return `${OF[e.of].what} for 10% more`;
    case 'xp': return `${SKILL[e.skill] ?? e.skill} there teaches you 10% more`;
  }
}

export interface Side {
  /** Who's for it, and where they are. */
  who: string; at: string;
  /** What it is, as you'd put it on a card; and as it'd follow "voted to". */
  card: string; voted: string;
  pitch: [string, string]; /** When you've spoken for it, and when you've spoken for the other. */ said: string; other: string;
  effect: Effect;
}
export interface Question { id: string; land: RegionId; town: string; /** Who's deciding, as a sentence would start. */ body: string; ask: string; /** What you'd bring to the meeting. */ supper: [string, number, string]; a: Side; b: Side }

export const COUNCILS: Record<string, Question> = {
  ford: {
    id: 'ford', land: 'greenwake', town: 'Hollin Ford', body: 'The moot', ask: 'Should carts pay to go over the bridge?', supper: ['bread', 10, 'ten heels of bread'],
    a: {
      who: 'bess', at: 'by the Charter Post', card: 'Leave the bridge free', voted: 'leave the bridge free', effect: { k: 'fare' },
      pitch: ['It’s been a free bridge for forty-one years. Now they want a penny a cart. I’ve counted the carts, and I’m eleven of them.', 'If they charge me, I’ll have to charge you. If they don’t, I’ll take something off. I’d sooner take something off. I’ve only got small pockets.'],
      said: 'You’re a love. I’d give you a lift home, but it’d be a conflict.', other: 'I heard you’d been in the Low Water. I heard what you said, as well. I’ll still take you where you’re going.',
    },
    b: {
      who: 'agnes', at: 'in the Low Water', card: 'A penny a cart', voted: 'charge a penny a cart for the bridge', effect: { k: 'off' },
      pitch: ['Have you looked at the middle of that bridge? There’s a plank that only stays up because nobody’s told it.', 'So it’s a penny. That mends the bridge, and what’s over goes to the shops, and they bring their prices down. I did the sum on a plate. Somebody’s washed it, but it was right.'],
      said: 'There. That’s all I wanted, was for somebody to look at the plank.', other: 'So you’re for Bess. Well, mind the middle.',
    },
  },
  midnight: {
    id: 'midnight', land: 'vikings', town: 'the Strand', body: 'The Thing', ask: 'Should the halls shut at midnight?', supper: ['cooked_trout', 10, 'ten grilled trout'],
    a: {
      who: 'vs_sigrun', at: 'with the Strand Watch', card: 'Shut at midnight', voted: 'shut the halls at midnight', effect: { k: 'off' },
      pitch: ['I have four people on the Watch. At one in the morning, I have four hundred idiots. I would like to go to bed.', 'If people go home, then things are still where you put them down. The traders would take something off everything, just for that.'],
      said: 'Good. I’ll write it down, and then I’ll lie down.', other: 'Bersi bought you a drink. No, don’t tell me. He buys everybody one.',
    },
    b: {
      who: 'vs_bersi', at: 'behind the bar at the Golden Prow', card: 'Leave them open', voted: 'leave the halls open all night', effect: { k: 'sell', of: 'fish' },
      pitch: ['Nobody’s ever said anything good before midnight. I’ve stood here for thirty years, and I’ve been listening.', 'And if they’re up all night, they’re eating all night. I’d have to pay more for fish. I’ve done the sum. I did it after midnight, and it was beautiful.'],
      said: 'That’s it! Have one on me. Have it after midnight, so it counts.', other: 'You want us all in bed. You look well on it. I won’t say you don’t.',
    },
  },
  pipe: {
    id: 'pipe', land: 'kell', town: 'Brasswick', body: 'The Wheel meeting', ask: 'Should the steam pipe go under the allotments?', supper: ['moor_pasty', 6, 'six moor pasties'],
    a: {
      who: 'kenver', at: 'at the Works', card: 'Run the pipe', voted: 'run the steam pipe under the allotments', effect: { k: 'xp', skill: 'smithing' },
      pitch: ['It’s four hundred yards shorter that way. I’ve got a drawing. People tell me they’ve seen the drawing. They’ve seen that there is one.', 'There’d be more steam at every forge in Kell. You’d learn more in a day than I did in a year, and I finished that year with one eyebrow.'],
      said: 'You’ve looked at the drawing. I could kiss you. I won’t. There’s oil on me.', other: 'It was the marrows, wasn’t it? She shows everybody the marrows.',
    },
    b: {
      who: 'co_elestren', at: 'near the Counting House', card: 'Leave the allotments alone', voted: 'leave the allotments alone', effect: { k: 'xp', skill: 'farming' },
      pitch: ['I’ve got marrows. I’m not going to tell you how big. I’ve known them since they were seeds.', 'He says it won’t leak. He said that about the last one. We’d boiled cabbage for a week, and it was still in the ground.'],
      said: 'I’ll show you how I do it, then. You talk to them. I’ll tell you what you say.', other: 'If I come out one morning and my marrows are soup, I’ll bring you some.',
    },
  },
  restday: {
    id: 'restday', land: 'crownroad', town: 'Ansbury', body: 'The Charter Assembly', ask: 'Should the market open on Seventhday?', supper: ['bread', 12, 'twelve heels of bread'],
    a: {
      who: 'perrin', at: 'in the Charter Market', card: 'Open all seven days', voted: 'open the market on Seventhday', effect: { k: 'off' },
      pitch: ['We shut, and people come and look at the shutters. I’ve seen somebody stroke one.', 'If I’d a seventh day to sell on, I could ask less on the other six. It’s only sums. I’ve done them on the shutter.'],
      said: 'Good. I’ll see you on Seventhday. I’ll be the one who’s crying.', other: 'Nan’s got to you. She sat down, didn’t she? She does that, and you want to sit down.',
    },
    b: {
      who: 'nan', at: 'at the Charter Arms', card: 'Keep a day off', voted: 'keep Seventhday as a day off', effect: { k: 'xp', skill: 'cooking' },
      pitch: ['I’m on my feet for six days. On the seventh, I shut the door, and I cook something for me, and nobody tells me it’s nice.', 'You’re a better cook for a day off. You can taste it in the gravy. You can taste it when they haven’t had one, and all.'],
      said: 'Thank you. I’d get up, but I’m practising.', other: 'Seven days. I’ll have to tell my feet. I’ll do it tonight, when they’re sat down.',
    },
  },
  reeds: {
    id: 'reeds', land: 'glades', town: 'Reedwater', body: 'The reeve’s table', ask: 'Should the north reeds be shut while the birds are sitting?', supper: ['cooked_trout', 10, 'ten grilled trout'],
    a: {
      who: 'rw_joan', at: 'on the walks at Reedwater', card: 'Shut the north reeds', voted: 'shut the north reeds while the birds are sitting', effect: { k: 'sell', of: 'hides' },
      pitch: ['They’re on eggs. I was cutting, and I parted the reeds, and there was a face. We both said sorry.', 'And if nobody’s in there with a bow, there’ll not be many skins about, and you’ll get more for yours. I’m not soft. I know what to say to people.'],
      said: 'I’ll tell her. The bird. I know where she lives.', other: 'You go in there, then. And if there’s a face, you can be the one to explain.',
    },
    b: {
      who: 'rw_lem', at: 'on the west walk', card: 'Leave them open', voted: 'leave the north reeds open', effect: { k: 'xp', skill: 'hunting' },
      pitch: ['My father hunted the north reeds, and so did his. We’ve never caught a lot. That’s not what it’s about.', 'You’ll learn more in there in a morning than you will anywhere. I learnt that I can’t swim.'],
      said: 'That’s good of you. You can come in with me. You can be the one who can swim.', other: 'It was the bird with the face. I’ve heard about that bird. I think it’s a duck.',
    },
  },
  post: {
    id: 'post', land: 'keys', town: 'Saltpenny', body: 'The Captains’ Table', ask: 'Should the Charter’s post come all the way in?', supper: ['fishermans_pie', 6, 'six fisherman’s pies'],
    a: {
      who: 'annie_coe', at: 'at the Leaning Mast', card: 'Let the post in', voted: 'let the Charter’s post in', effect: { k: 'fare' },
      pitch: ['I’ve not had a letter in nine years. It might be that nobody’s written. I’d like to know which.', 'They’d take a quarter off the fares, to have us. They’ve said so. I expect they put it in a letter.'],
      said: 'I’ll write to somebody, and say you said so. I’ll have to think who.', other: 'No post, then. Well, if anybody asks, I was told it was full of bills.',
    },
    b: {
      who: 'ned_vey', at: 'at the Captains’ Table', card: 'Keep the post out', voted: 'keep the Charter’s post out', effect: { k: 'off' },
      pitch: ['We’ve no post. So we’ve no bills. Think about that. I think about it every night, and I sleep like a child.', 'No bills, so nobody puts their prices up to pay them. It’s cheaper for you, it’s cheaper for me, and there’s a man in Ansbury with a pen who’s very upset.'],
      said: 'I’d put that in writing. But you see how it is.', other: 'First it’s a letter. Then it’s a letter with a red line under it. You’ll see.',
    },
  },
  near: {
    id: 'near', land: 'saltwind', town: 'Gullmouth', body: 'The harbour council', ask: 'Should the near water be shut for a while?', supper: ['bread', 12, 'twelve heels of bread'],
    a: {
      who: 'co_cadan', at: 'near the Counting House', card: 'Shut the near water', voted: 'shut the near water', effect: { k: 'sell', of: 'fish' },
      pitch: ['There’s less fish than there was. I’m a fish-curer, and last week I cured a turnip.', 'Leave them be, and they’ll come back. And while they’re thinking about it, any fish you’ve got is worth a bit more.'],
      said: 'That’s good of you. Here, do you want a turnip?', other: 'You had the turnip, didn’t you? It was the turnip that did it.',
    },
    b: {
      who: 'jory', at: 'on the quay', card: 'Leave it open', voted: 'leave the near water open', effect: { k: 'xp', skill: 'fishing' },
      pitch: ['They want to shut the sea. I’d like to see them do it. I’d like to see the door.', 'If we’re let alone, I’ll tell people what I know. I’ve never told anybody where the huss are. I’d tell you where the huss are.'],
      said: 'Right. They’re by the third post. Don’t look at it.', other: 'You’ve shut the sea, then. I’ll go and sit by it. It’ll be company for it.',
    },
  },
  quay: {
    id: 'quay', land: 'bright', town: 'Callis', body: 'The Assembly of Callis', ask: 'Should the quay be lit all night?', supper: ['callis_sardines', 8, 'eight plates of grilled sardines'],
    a: {
      who: 'xisca_mir', at: 'at the Lamp Company', card: 'Light it all night', voted: 'light the quay all night', effect: { k: 'off' },
      pitch: ['At night the quay’s the same colour as the water. Every week there’s a hat floating, and we all stand there, and we wait.', 'With lamps, the ships can unload in the night, and it’s all cheaper in the morning. I told the Assembly. I drew them a lamp.'],
      said: 'Good. I’ll name one after you. It’ll be one of the ones that works.', other: 'Then look where you put your feet. I mean it. I liked you.',
    },
    b: {
      who: 'cl_fina', at: 'on the quay, with the nets', card: 'Leave it dark', voted: 'leave the quay dark', effect: { k: 'xp', skill: 'fishing' },
      pitch: ['The sardines come in for the dark. They’re like anybody. They don’t want to be looked at while they’re eating.', 'Come out with no lamp, and I’ll show you. You put your hand in, and the whole sea’s moving.'],
      said: 'Come tonight, then. Don’t bring a lamp. Don’t bring a white hat, either.', other: 'Lamps. Well. They’ll see us coming, and they’ll go to Cala Roja. I’d go to Cala Roja.',
    },
  },
  gate: {
    id: 'gate', land: 'tolmen', town: 'Scarrow Tor', body: 'The Tor meeting', ask: 'Should the moor gate come down?', supper: ['bread', 10, 'ten heels of bread'],
    a: {
      who: 'stable_scarrow', at: 'at the stables', card: 'Take the gate down', voted: 'take the moor gate down', effect: { k: 'fare' },
      pitch: ['I’ve opened that gate and shut that gate, eleven times a day, for thirty years. There’s no fence. It’s only a gate.', 'Take it down, and the Post’s quicker, and then it’s cheaper. Go round it? Of course you could go round it. You’d feel dreadful.'],
      said: 'Thirty years. I might keep it. I might put it up at home.', other: 'Then you can come and open it. I start at five.',
    },
    b: {
      who: 'josstre', at: 'out with the sheep', card: 'Leave it up', voted: 'leave the moor gate where it is', effect: { k: 'xp', skill: 'hunting' },
      pitch: ['The sheep don’t know there isn’t a fence. They look at the gate, and it’s shut, and they go home.', 'It’s the same with wolves. If it’s shut, they stop up on the tops, where you can find them. I’ll tell you where to stand.'],
      said: 'I’ll let the sheep know. They’ll not say much.', other: 'You tell them, then. That one with the black face is in charge.',
    },
  },
  hooter: {
    id: 'hooter', land: 'redstone', town: 'Harrowgate', body: 'The Works meeting', ask: 'Should the morning hooter go an hour later?', supper: ['bread', 12, 'twelve heels of bread'],
    a: {
      who: 'rd_lizzie', at: 'on Company Row', card: 'An hour later', voted: 'have the hooter an hour later', effect: { k: 'xp', skill: 'mining' },
      pitch: ['It goes at six. I’ve three in the one bed, and they all sit up at once, like a trap.', 'They’d dig better for another hour. There was a man last week got down to the face, and went to light his lamp, and it was a carrot.'],
      said: 'I could cry. I’d do it now, but I’ve got the copper on.', other: 'Six o’clock it is. I’ll think of you. I’ll think of you every single morning.',
    },
    b: {
      who: 'land_nell', at: 'at the Company office', card: 'Leave it at six', voted: 'leave the hooter at six', effect: { k: 'sell', of: 'ore' },
      pitch: ['The first cart goes at seven, and the ore’s got to be on it. If it isn’t, it’s yesterday’s ore, and they pay you yesterday’s price.', 'I don’t like six, either. I’ve been told I look like it.'],
      said: 'Thank you. I’ll put it in the book. I’ve been up since four, doing the book.', other: 'An hour later. I’ll still wake up at six. I’ll just have nobody to blame.',
    },
  },
  ride: {
    id: 'ride', land: 'amberwold', town: 'Branchley', body: 'The long seat', ask: 'Should they cut a road through the wood for carts?', supper: ['wold_bread', 8, 'eight loaves of acorn bread'],
    a: {
      who: 'bw_will', at: 'under the trees in Branchley', card: 'Cut a road', voted: 'cut a road through the wood', effect: { k: 'xp', skill: 'woodcutting' },
      pitch: ['You can’t get a cart in. You can’t get a wheelbarrow in. I’ve been bringing the same plank home since the summer.', 'With a road, I could show people how to fell a tree. What I show them now is how to get one stuck.'],
      said: 'I’ll cut your name on the first post. What’s it got in it? Has it got an S? I’m bad at an S.', other: 'Then I’ll see you in the spring. I’ll be the one behind the plank.',
    },
    b: {
      who: 'bw_nell', at: 'near the cider, in Branchley', card: 'Leave the wood alone', voted: 'leave the wood alone', effect: { k: 'sell', of: 'logs' },
      pitch: ['Grandad says that if you cut a line in a wood, the wind finds it. And then it knows where you live.', 'And if it’s hard to get logs out, then you’d get more money for the ones you got out. I did that by myself. Grandad was asleep.'],
      said: 'I’m not allowed to vote. So you’re my one.', other: 'I’m not allowed to vote. I was going to ask you. It doesn’t matter.',
    },
  },
  forge: {
    id: 'forge', land: 'verandah', town: 'Verandah', body: 'The King’s table', ask: 'How early can the forges start?', supper: ['mutton_pie', 6, 'six mutton pies'],
    a: {
      who: 'ver_smith_kessell', at: 'at his forge', card: 'Start at six', voted: 'let the forges start at six', effect: { k: 'xp', skill: 'smithing' },
      pitch: ['Iron’s like a child. It’s at its best in the morning. After dinner it won’t do one thing you tell it.', 'Let me start at six, and anybody who wants to can come and work next to me. I’d be glad of them. I’ll be shouting, but I’ll be glad.'],
      said: 'Six o’clock, then. Bring your own ears.', other: 'Eight. I’ll be stood here in the dark for two hours, holding a hammer. People will talk.',
    },
    b: {
      who: 'ver_ada', at: 'at the Dolphyn', card: 'Not before eight', voted: 'keep the forges quiet till eight', effect: { k: 'xp', skill: 'cooking' },
      pitch: ['I’ve forty people asleep upstairs, and they’ve paid to be. At six o’clock, I’ve forty people on the stairs, in blankets.', 'You can’t teach anybody a sauce with that going on, either. Every time he hits it, the sauce jumps.'],
      said: 'Bless you. Come by at seven. You’ll hear it. You’ll hear nothing at all.', other: 'I’ll send them round to you, then. All forty. You can tell them about iron.',
    },
  },
};
/** (A question with no words, or words with no question, is a mistake in one of the two files.) */
export const MISSING = [...QUESTIONS.filter((q) => !COUNCILS[q]), ...Object.keys(COUNCILS).filter((q) => !QUESTIONS.includes(q))];
/** "Hollin Ford: the moot voted to leave the bridge free." */
export const outcome = (q: Question, won: 'a' | 'b'): string => `${q.town.charAt(0).toUpperCase() + q.town.slice(1)}: ${q.body.charAt(0).toLowerCase() + q.body.slice(1)} voted to ${q[won].voted}`;
