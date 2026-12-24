import type { DialogueTree, DNode, DOption, GameApi } from '../../game/api';
import type { Appearance } from '../../entities/humanoid';
import { AX, AZ } from '../../world/ambry';
import { GUILDS, GUILD_BY_ID, guildOf, JOURNEYMAN_AT, MASTER_AT, orderDone, ordersToday, pay, rankIn, type GuildId } from '../ambryGuilds';
import type { ItemDef } from '../items';
import type { NpcDef } from '../npcs';
import type { QuestDef } from '../quests';
import type { ShopDef } from '../shops';
import type { WorldThing } from '../places_regional';
import { at, hook, type Marks } from './kit';
import type { Readable, RegionContent } from './types';

// THE GUILDS OF AMBRY (docs/CONTINENT3.md "Side activities"; the rules, ranks and daily orders are data/ambryGuilds.ts). You join one
// of five, fill its orders, and go from apprentice to journeyman. Then you make your masterpiece, and each of those is a story:
//
//   gmDyers, "A Very Good Yellow". Three masters put their thumbs to your cloth. Wout Verhulst has kept the Weld House for nineteen years
//     and can't tell one colour from another. He does it by the clock and the smell. `gmDyersEnd` = 'kept' | 'told' | 'reported'.
//     (Oda has known for years. She always says the colour first, so he can hear it.)
//   gmGold, "Eighteen Carat". Harmen Quist carried coal two years for his wife's ring, and it's brass, with the guild's own mark on it.
//     Betje's known since the first winter. `gmGoldEnd` = 'gold' | 'paper' | 'law'.
//   gmGlass, "A Good Likeness". Lorens Baak lost an eye to one of the guild's bottles, and has sent back four glass ones. Nobody buys
//     a pie for a man with two eyes. His daughter keeps the third in a box. `gmGlassEnd` = 'plain' | 'fish' | 'none'.
//   gmStone, "Nineteen Winters". The next course of the dome wants forty-one stones, and the forty-first has been in the yard since the
//     day Ruben Huybert finished it and fell. His widow eats her dinner on it. Everybody walks round her. She thinks she's in the way,
//     and she's been moving over for nineteen years, waiting for somebody to come and get it. `gmStoneEnd` = 'up' | 'seat' | 'left'.
//   gmPress, "The Broken G". Somebody buys one of everything the press prints and pushes it back under the door with the mistakes ringed
//     in red. Cobus Ree is a scrivener, and the press is going to finish him, and he can't help himself. `gmPressEnd` = 'reader' | 'paid' | 'type'.
//
// A master of any guild has its vote on whether the printers should be let out of their cellar (`guildVote` = 'yes' | 'no').

const f = (g: GameApi, k: string) => g.flag(k);
const P = (dx: number, dz: number): [number, number] => [AX + dx, AZ + dz];
const ODA = P(-181.5, 311.5), TRUITJE = P(-36.5, 319.5), BASTIAAN = P(-5.5, -149.5), GEERT = P(58.5, 36.5), KATRIJN = P(-102.5, 417.5);
const HARMEN = P(-37.5, 314.5), BETJE = P(-58.5, 447.5), LORENS = P(6.5, 454.5), ANNEKE = P(9.5, 452.5), NEEL = P(86.5, 50.6), NEEL_IN = P(6.5, 28.5), COBUS = P(26.5, 423.5);
/** Ruben Huybert's stone, in the Builders' Yard (its thing; the block's a prop of world/ambryGuilds). */
export const RUBEN_STONE = { x: AX + 86.5, z: AZ + 50.5 };

const LOOK: Record<string, Appearance> = {
  oda: { hat: 'kerchief', hatColor: '#c84a2a', frame: 'f', skin: '#d8a888', hair: '#8a8078', hairStyle: 6, eyes: '#4a5a6a', tunic: '#4a3a5a', trim: '#c8902a', trousers: '#3a3038', boots: '#2a2018', apron: true, build: 1.12, age: 0.6 } as Appearance,
  truitje: { hat: 'coif', hatColor: '#e8e4da', glasses: '#c8a050', frame: 'f', skin: '#e0b898', hair: '#c8b080', hairStyle: 5, eyes: '#6a7a5a', tunic: '#1e2a2e', trim: '#d8b04a', trousers: '#22262a', boots: '#1a1614', build: 0.88, age: 0.5 } as Appearance,
  bastiaan: { hat: 'band', hatColor: '#8a3a2a', skin: '#c87a5a', hair: '#d8d4cc', hairStyle: 1, facial: 3, eyes: '#5a4a3a', tunic: '#8a5a3a', trim: '#3a2a20', trousers: '#4a4038', boots: '#2a2018', apron: true, build: 1.2, age: 0.8 } as Appearance,
  geert: { hat: 'flatcap', hatColor: '#8a7a5a', skin: '#d8a080', hair: '#a86a3a', hairStyle: 2, facial: 4, eyes: '#4a6a8a', tunic: '#c8bca0', trim: '#7a6a4a', trousers: '#6a5a44', boots: '#3a2e22', apron: true, build: 1.3, age: 0.45 } as Appearance,
  katrijn: { frame: 'f', skin: '#d0a080', hair: '#2a2220', hairStyle: 7, eyes: '#3a3a2a', tunic: '#5a3a2e', trim: '#1a1a1e', trousers: '#2a2a2e', boots: '#1a1614', apron: true, build: 0.92, age: 0.25 } as Appearance,
  harmen: { hat: 'flatcap', hatColor: '#3a3a36', skin: '#c89878', hair: '#e0dcd4', hairStyle: 3, facial: 1, eyes: '#6a8a9a', tunic: '#4a4a44', trim: '#8a7a5a', trousers: '#3a3a36', boots: '#2a2420', build: 1.05, age: 0.95 } as Appearance,
  betje: { hat: 'coif', hatColor: '#f0ece4', frame: 'f', skin: '#d8ac90', hair: '#f0ece4', hairStyle: 6, eyes: '#5a4a3a', tunic: '#5a6a7a', trim: '#e8e0d0', trousers: '#3a3a40', boots: '#2a2420', apron: true, build: 0.95, age: 0.95 } as Appearance,
  lorens: { hat: 'cap', hatColor: '#7a2a24', skin: '#c89070', hair: '#4a3626', hairStyle: 2, facial: 2, eyes: '#5a3a20', tunic: '#7a2a24', trim: '#c8a050', trousers: '#3a3a3e', boots: '#2a2018', build: 1.15, age: 0.4, patch: true } as Appearance,
  anneke: { frame: 'f', skin: '#d8a484', hair: '#5a4230', hairStyle: 7, eyes: '#5a3a20', tunic: '#c8902a', trim: '#7a2a24', trousers: '#5a4a3a', boots: '#3a2a20', build: 0.72, age: 0.02 } as Appearance,
  neel: { hat: 'kerchief', hatColor: '#5a6a5a', frame: 'f', skin: '#d0a488', hair: '#a8a098', hairStyle: 5, eyes: '#4a5a4a', tunic: '#3a4a3a', trim: '#8a8a7a', trousers: '#34342e', boots: '#2a2420', build: 1.0, age: 0.7 } as Appearance,
  cobus: { hat: 'beret', hatColor: '#1e1a1a', glasses: '#4a4a4e', skin: '#d8b49c', hair: '#8a8a88', hairStyle: 1, facial: 5, eyes: '#6a6a7a', tunic: '#2e2a2a', trim: '#a02a24', trousers: '#2a2626', boots: '#1a1614', build: 0.85, age: 0.75 } as Appearance,
};
const who = (id: string, name: string, title: string, look: Appearance, [x, z]: [number, number], face: [number, number], barks: string[], when?: (g: GameApi) => boolean): NpcDef =>
  ({ land: 'serra', id, name, title, look, schedule: [{ from: 0, to: 24, at: [x, z], face, anim: 'idle' }], barks, ...(when ? { when } : {}) }) as NpcDef;

// ================================================================ The wardens: joining, orders, going up

/** What each warden says. (Their nodes are made below; nothing here is said by two of them.) */
interface Words {
  hi: string; about: string; about2: string; join: string; switch: string;
  /** Behind the same door every day: no orders left. */
  none: string; today: string; rest: string; menu: (r: number) => string;
  /** You've brought it. By turns. */
  paid: string[];
  journey: [string, string]; soon: string; piece: [string, string]; pieceOpt: string; waiting: string;
  master: (g: GameApi) => string; vote: string; bye: string;
}
const WORDS: Record<GuildId, Words> = {
  dyers: {
    hi: 'Don’t lean on that wall, it’s Tuesday’s. Oda Kramp, Warden of the Dyers. If you’ve come about the smell, I’ve been told, and I can’t smell it. That goes in your second year.',
    about: 'Four houses, one river. Blue on a Monday, red on a Tuesday, yellow Wednesday, and round again. Sunday she runs clear and we all go and look at her, like a relation who’s got sober.',
    about2: 'You’d start by fetching. Everybody starts by fetching. I write up three things every morning that the houses are short of, and you bring me what you can. Do enough of that and you’re a journeyman. After that you dye me a yard of something nobody’s seen before, and you’re a master, and somebody else fetches.',
    join: 'Hands. No, both sides. Well, they’re clean, and you’ll not see that again. You’re an apprentice of the Dyers of Ambry. Don’t drink out of the blue jug.',
    switch: 'You’ve another guild’s mark on you. I don’t mind where you’ve been, but they’ll want paying off, and so will my clerk. Three hundred marks. Your place there’ll keep if you go back.',
    today: 'Three things. I’ve written them on the door, but Tibbe’s leaned on it.', rest: 'There’s still these.',
    none: 'That’s the lot for today. Come back in the morning. I’ll have thought of something worse.',
    menu: (r) => (r === 2 ? 'Morning, Master. Look at your fingers, you could be a rainbow. What’ll it be?' : r === 1 ? 'There’s my journeyman. You’ve got some on your ear.' : 'You’re early, or I’m late. What have you got for me?'),
    paid: ['Lovely. In that basket, no, that one. The other one’s got the cat in.', 'That’ll go straight in the vat. You’ll see it walking about on some alderman’s wife by Friday.', 'Good. And you’ve wiped your feet, I noticed that.'],
    journey: ['Hold your hands up to the light again. There. That’s madder, that’s woad, and I don’t want to know what that is. You’ll never get them clean now, love, so you may as well be paid for it.', 'Journeyman. Here’s the cloak. Rolled hem, a vat on the back with a stick in it. You can have what’s on the top shelf at the guild’s price, and I’ll show you how to hang a cloth so it stays hung.'],
    soon: 'Bring me a bit more and I’ll have you up in front of the masters.',
    piece: ['Twelve pieces of work, and not one of them wet when it should’ve been dry. You’d better do your masterpiece before somebody notices you haven’t.', 'It’s one yard of cloth, in a colour of your own, with a name to it. Three masters look at it, and if they like it they each put a thumb to the edge, inked. Then it goes in the chest with all the others. There’s been cloths in that chest since before the wall. So. What’s it to be?'],
    pieceOpt: 'I think I’m ready to make my masterpiece.',
    waiting: 'Three thumbs, and then you come back to me with it. Don’t fold it wet.',
    master: (g) => (f(g, 'gmDyersEnd') === 'reported' ? 'It’s in the chest. Two thumbs and a gap. I’d not look at it for a while, if I were you. You’re a master of this guild, and you were quite right, and I wish you’d shut the door.' : 'It’s in the chest, on the top. I had a look at it again this morning. That’s a proper colour, that is.'),
    vote: 'The printers? In their cellar that nobody’s supposed to know about, that I’ve sold three gallons of black to since Easter? They’ve asked to be a guild. There’s five of us at the Table and we’re split down the middle, and you’re the newest master we’ve got, so you say it first and the rest of us hide behind you.',
    bye: 'Go on, then. Mind Tuesday.',
  },
  goldsmiths: {
    hi: 'Good day. One moment. You’re about twelve stone nine, with the boots. Forgive me, it’s a habit. Truitje Blom. I’m the Warden of the Touch.',
    about: 'Everything sold on this bridge is touched first. You draw the piece across a black stone, and you put a drop of acid on the streak. If it’s gold, the streak stays. If it isn’t, it goes green while you watch, and I have a quiet word with somebody. Then it gets our mark, which is a small fish.',
    about2: 'We’re over the water so that the sweepings have only one way to go. There’s a net. An apprentice empties it. An apprentice brings what the benches need, too: there are three orders a day, and I weigh them. When I’ve enough of your work in the book, you’ll go up to journeyman, and after that I’ll put a customer in front of you, and we’ll see.',
    join: 'Turn out your pockets, please. It’s only the once. Thank you. You’re an apprentice of the Goldsmiths’ Bridge. You’ll find you start looking at people’s hands.',
    switch: 'You’re in another guild’s book already. I can cross you into ours. It’s three hundred marks, and I don’t give change. You’d keep your place there, if you ever wanted it back.',
    today: 'Three, today. I’ve put the weights out ready.', rest: 'That leaves these.',
    none: 'Nothing more today. The scales are put away, and I don’t like to wake them.',
    menu: (r) => (r === 2 ? 'Master. You’ve lost two pounds. I hope you’re eating.' : r === 1 ? 'Good day. Your cloak’s straight. I noticed that from the other end of the bridge.' : 'Good day. On the cloth, please, and not touching each other.'),
    paid: ['Exact. I do like it when it’s exact.', 'A hair over. I’ve put the hair in the box for the poor.', 'Thank you. Yes. That’s what it says it is, and there’s not much in the world you can say that about.'],
    journey: ['I’ve been through the book twice. You’ve never once been short. I’ve had apprentices since I was nineteen, and that’s two of you.', 'You’re a journeyman of the Bridge. This is the cloak, with the fish. The top drawer’s open to you now, and there’s a pattern in it I think you’ll like. And I’ll stop counting the spoons, though I’ll probably still know.'],
    soon: 'A few more pieces in the book, and we’ll talk about it.',
    piece: ['I said I’d put a customer in front of you, when it was time. Well, he’s just there. He’s been up and down the bridge since eight o’clock, working himself up to it.', 'That’s the masterpiece. Take the next one who comes, whoever they are, whatever they want. Do it properly. I shan’t say anything, unless you’re about to hurt yourself.'],
    pieceOpt: 'I’m ready for my masterpiece.',
    waiting: 'He’s your customer. I’m only here to hold the lamp.',
    master: (g) => (f(g, 'gmGoldEnd') === 'law' ? 'Master. It’s up there on the board, underneath the gate-weights. BLOM, it says, in quite small letters. People do stop and read it. I’ve decided that’s what it’s for.' : 'Master. I’ve given you my father’s bench. I took his punch off the rail, and I’ve put yours where it was.'),
    vote: 'The printers have applied to the Table. There are four sworn guilds, two for and two against, and I’ve told them we’d let our newest master speak first. It’s only fair to say that every one of us has something printed under the mattress.',
    bye: 'Good day. Mind the third plank.',
  },
  glass: {
    hi: 'WHAT? Oh. You’re just stood there. Come round this side, I’ve got no ear on that one. Bastiaan Kwast. I’ve the furnace, behind the shop. Orsola does the talking, and I do the glass. She’s got the better job.',
    about: 'It’s sand and ash, that’s all it is. You could make it on a beach by accident. People have. Then it’s hot and it’s soft, and you’ve got about as long as it takes to say your own name to make it into something, and then it’s that for ever. I’ve been doing it fifty-one years, and I still hold my breath.',
    about2: 'Murra has the secret, and the Ambry guild has the bill. We make here what they won’t bother with over there: bottles, panes, lamps, spectacles. You’d fetch, to start. Ash, sand, colours, wood, always wood. Three lots a day. When you’ve stopped flinching you’re a journeyman, and when you’ve made something I couldn’t have, you’re a master.',
    join: 'Give us your hand. That’s hot, isn’t it? That’s what it’s like from over HERE. You’re an apprentice of the Glass. Never pick up anything because it looks cold.',
    switch: 'You’re somebody else’s! It’s on your collar! Well, we can fix that, it’s three hundred marks to have you written over. They’ll keep your place, they always do. We all say we won’t.',
    today: 'Three! Three things! I had it a minute ago. Yes!', rest: 'There’s more! There’s these!',
    none: 'WHAT? No. That’s it for today. Go and stand in some shade for me.',
    menu: (r) => (r === 2 ? 'MASTER! Come in, come in, mind the floor, it’s still going.' : r === 1 ? 'There you are. You’ve no eyebrows. That’s how you can tell a good one.' : 'WHAT? Oh, it’s you. What’ve you brought?'),
    paid: ['Beautiful. Put it down. Put it DOWN, it’s next to the fire.', 'Good lad, or whatever you are. I can’t see that far.', 'That’s tomorrow seen to. I can go home and lie on the tiles.'],
    journey: ['You put your hand out for the pipe this morning and you didn’t look. Did you notice that? I noticed. I’ve been waiting for it. After that you’re never any use for anything else.', 'You’re a JOURNEYMAN. There. There’s a cloak with a bottle on it, and there’s a pattern on the shelf that I did for a duke, and he never paid. You make them now. He’ll be sick.'],
    soon: 'A bit more fetching. You’re still flinching.',
    piece: ['Right! Your masterpiece. I’ve been keeping this one. I’ve given it to four journeymen, and it’s had all of them. It’s only small. It’s an eye.', 'There’s a man on the South Gate, Lorens Baak. Two winters back, one of our bottles went off in his face. It was a bad batch, and we should’ve known. So the guild owes him an eye. I’ve sent him four. I’ve held them up next to his good one myself, and you couldn’t tell. And he sends them back! “Not right.” So you go. Have a look at him. Find out what’s not right.'],
    pieceOpt: 'What would you want for a masterpiece?',
    waiting: 'Have you got it? Is that it? Don’t DROP it.',
    master: (g) => (f(g, 'gmGlassEnd') === 'fish' ? 'I saw him go by! It was looking at me! I nearly went in the canal. FIFTY-ONE YEARS, and I never once thought of putting a fish in it.' : f(g, 'gmGlassEnd') === 'plain' ? 'He came by and he looked at me with both of them. And I’ll tell you what, I looked away first.' : 'It’s in the window. Orsola’s put a card by it. EYE, NOT FOR SALE. We’ve never had so many people in.'),
    vote: 'WHO? The PRINTERS? They’re supposed to be a secret! They want in at the Table, and it’s two and two, and they’re all looking at us. You say it. You’re the new one. If it goes wrong we’ll say you were young.',
    bye: 'WHAT?',
  },
  builders: {
    hi: 'Hold that. Lovely. No, keep hold of it. I’m Geert Pannekoek, I’m the lodge-master. All right, you can put it down now. I only wanted to see if you would.',
    about: 'Hundred and forty years we’ve been putting a roof on that church. My grandfather’s in the north wall. I don’t mean he’s buried there, he fell in the mortar. They got him out. His hat’s still in there.',
    about2: 'It goes up by courses. One ring of stone, all the way round, and then you let it be, and then the next one. You’ll bring what the yard’s short of, three things a day, and one of them’s generally dinner. When you’ve carried enough I’ll cut you a mark of your own, and you’re a journeyman. And when there’s a stone up there with your mark on it, you’re a master, and you can walk round underneath it with your neck bent for the rest of your life, like the rest of us.',
    join: 'You kept hold of it. You’d be surprised how many don’t. That’s you an apprentice of the lodge. The pies are for everybody, but the big one’s mine.',
    switch: 'Oh, you’ve got somebody’s badge on. It’s three hundred marks to come over the wall. That’s not me, that’s the rules. I’d let you in for a sausage. They’ll keep your place for you.',
    today: 'Right. We’re after three things, and I’ve had breakfast, so none of them’s urgent.', rest: 'Just what’s left, then.',
    none: 'Yard’s full. Go home. Have your dinner. Have somebody else’s.',
    menu: (r) => (r === 2 ? 'Master! Have you been in to look at it today? I have. I go in and I say, that’s theirs, to people. Strangers.' : r === 1 ? 'There’s your mark, over by the door, look. Somebody’s spelled it right and everything.' : 'What’ve you got? Is any of it hot?'),
    paid: ['Down there, by the other one. Bend your knees. Your knees. Everybody thinks they’re doing it.', 'Champion. That’ll be forty foot up by the weekend.', 'Good. That’s good, that is. Have a bit of cheese.'],
    journey: ['Come over here. You see that slab, with all the marks on it? That’s everybody. There’s nine hundred and eleven. That’s my grandad, he was a hat, for a joke, after. There’s a space there, and I’d like you to put something in it.', 'Journeyman. That’s your mark now, and nobody else can have it, ever, not if they beg. Here’s the cloak. You can use the good drawings, on the shelf. Don’t cry on them, they’re chalk.'],
    soon: 'Few more loads. It’ll come. You can’t rush a wall.',
    piece: ['You’re ready for your stone. I’ve been trying to think how to put this, and I’ve had to have two dinners over it.', 'The next course is forty-one stones, and one of them’s your masterpiece. We’ve got forty cut. Thing is, we’ve got forty-one. The last one’s been here nineteen years. It’s under that sheet at the top of the yard. It was made for this very course, they cut ahead in those days. And nobody’ll touch it. So you’ve to decide if you’re cutting one or not. Go and have a look at it. Go when she’s not sat on it. No, go when she is.'],
    pieceOpt: 'I’d like to put a stone in that dome.',
    waiting: 'Have you talked to her? I can’t. I start, and then I find I’m telling her about the weather.',
    master: (g) => (f(g, 'gmStoneEnd') === 'up' ? 'Forty-one. All in. I watched her go up in that basket. I shut my eyes. She waved. I had them shut, but they told me.' : f(g, 'gmStoneEnd') === 'seat' ? 'Forty-one, all in, and that seat of yours has never been empty since. I’ve to queue. I’m the lodge-master.' : 'Forty-one, all in, and yours is as good as any of them. I still walk round the other one. You get so you don’t know you’re doing it.'),
    vote: 'It’s this business with the printers. They want to be a guild. Table’s two each way. My lot said, let the new master say, and I said, that’s not fair, and they said, you do it then, and I said, let the new master say.',
    bye: 'Mind your head. That’s not a joke, it’s that beam.',
  },
  printers: {
    hi: 'Wedding songs! Halfpenny! Did somebody send you? You don’t look like a wedding. Keep looking at the songs. Is there anybody behind you?',
    about: 'I’m Katrijn Loos, and I haven’t got a press. If I did have one, there’d be five of us, and it’d be in a cellar, and it’d do in a morning what the scriveners take a year over. And the Council would like it very much if I hadn’t, because then somebody might read something. So I haven’t. It’s a halfpenny.',
    about2: 'There’s no guild. There’s a table with a short leg. But we do it properly, we’ve got a book, and I’m the Warden, because I wrote it down before Joost could. We want three things a day that we can’t be seen buying. Bring them, and don’t whistle. You go up to journeyman when I trust you, and to master when you’ve made a sheet with no mistakes on it. Nobody has.',
    join: 'All right. All right! That’s six of us. You’re an apprentice of the guild that isn’t. There’s no badge, obviously. If anybody asks you, you like weddings.',
    switch: 'You’re in a real one! With a hall, and a dinner! And you want to come and be in ours? It’s three hundred marks. That isn’t a rule, I just made it up, we need the lead. They’ll keep your place. They’d never believe you’d left it.',
    today: 'Three. Don’t write it down. I’ve written it down. Don’t let anybody see it.', rest: 'There’s these, still. Quick, there’s a man.',
    none: 'That’s everything. Go away in a different direction from the one you came in.',
    menu: (r) => (r === 2 ? 'Master. I keep saying it. Nobody’s ever been one before. How are you finding it?' : r === 1 ? 'Wedding songs. Oh, it’s you. Quick.' : 'Don’t wave. I said not to wave.'),
    paid: ['In the basket, under the songs. That’s it. That’s a very happy marriage.', 'Oh, you star. We’d have been printing with soup.', 'Good. Now I’ve sold you a song, so take the song.'],
    journey: ['You haven’t told anybody. I know, because I told Joost to ask you, in a hat, and you said you liked weddings. I nearly cried. He did a voice and everything.', 'You’re a journeyman. We’ve got a cloak! There’s only the one pattern, and it’s a wedding cake if anybody asks. It’s a letter A, on its side. And you can have what’s on the shelf. The shelf’s this basket.'],
    soon: 'Not yet. I nearly trust you. It’s going very well.',
    piece: ['Your masterpiece is one sheet, both sides, without a mistake in it. I’ve been at it four years. I’ve never made one. And I’d think I had, I’d swear to it, and three days later there it is on the mat.', 'Somebody buys one of everything we print. I don’t know who, I’ve never seen them do it. And it comes back under the door, with everything that’s wrong with it ringed in red. All of it. Commas. And now the Council’s put two hundred marks on finding the press. So whoever it is knows where the door is. Here, that’s the last one. Will you find them? Before I print anything else for them to be horrible about?'],
    pieceOpt: 'I want to make you a sheet with no mistakes in it.',
    waiting: 'Did you find them? Are they very tall? I’ve always thought tall.',
    master: (g) => (f(g, 'gmPressEnd') === 'reader' ? 'He’s down there now. He’s got a chair, and a lamp, and a pot of red, and he’s never been so happy, and I could kill him.' : f(g, 'gmPressEnd') === 'paid' ? 'Nothing on the mat again. Nothing for weeks. I should be glad of it. I sold an almanac yesterday, and I thought, well, I wonder.' : 'The new G’s in. It’s very smart. I don’t trust it. It looks like it belongs to somebody else.'),
    vote: 'They’re going to vote on us! At the Table! All the real ones! It’s two each way, and they’ve said they’ll hear one of ours, and I can’t do it, I’d go red. You do it. You’re our master. You’re our only one.',
    bye: 'Many happy returns. That’s birthdays. Congratulations!',
  },
};

const canPiece = (g: GameApi, id: GuildId) => rankIn(g, id) === 1 && Number(f(g, 'gw:' + id) ?? 0) >= MASTER_AT && !at(g, GUILD_BY_ID[id].quest);

/** A warden's whole conversation: who they are, joining, the day's three orders, the step up, and the guild's vote. */
function warden(id: GuildId, extra: { start?: (g: GameApi) => string | undefined; nodes?: Record<string, DNode> } = {}): DialogueTree {
  const w = WORDS[id], d = GUILD_BY_ID[id], mine = (g: GameApi) => guildOf(g) === id;
  const order = (i: number): DOption[] => [
    { text: `Hand over the order.`, cond: (g) => !orderDone(g, id, i) && g.has(ordersToday(id)[i].item, ordersToday(id)[i].n), effect: (g) => {
      const o = ordersToday(id)[i]; if (orderDone(g, id, i) || !g.has(o.item, o.n)) return;
      g.take(o.item, o.n); pay(g, id, i);
    }, next: 'paid' },
    { text: 'I’ll find it.', next: 'menu' },
  ];
  const orderOption = (i: number): DOption => ({ text: (g) => { const o = ordersToday(id)[i]; return `${o.n} ${o.name}${g.has(o.item, o.n) ? ': I’ve got them here.' : ''}`; }, cond: (g) => !orderDone(g, id, i), next: 'o' + i });
  const left = (g: GameApi) => [0, 1, 2].filter((i) => !orderDone(g, id, i)).length;
  return {
    start: (g) => extra.start?.(g) ?? (!mine(g) ? 'hi' : rankIn(g, id) === 0 && Number(f(g, 'gw:' + id) ?? 0) >= JOURNEYMAN_AT ? 'jm1' : 'menu'),
    nodes: {
      hi: { text: w.hi, options: [
        { text: 'What does the guild do?', next: 'about' },
        { text: 'I’ve my own guild already. Would you have me?', next: 'switch', cond: (g) => !!guildOf(g) && !mine(g) },
        { text: 'Another time.' },
      ] },
      about: { text: w.about, next: 'about2' },
      about2: { text: w.about2, options: [
        { text: 'I’d like to join.', next: 'join', cond: (g) => !guildOf(g) },
        { text: 'I’d have to leave the one I’m in.', next: 'switch', cond: (g) => !!guildOf(g) && !mine(g) },
        { text: 'I’ll think about it.' },
      ] },
      join: { text: w.join, effect: (g) => { g.setFlag('guildOf', id); if (typeof f(g, 'fac:guilds') !== 'number') g.setFlag('fac:guilds', rankIn(g, id)); }, options: [
        { text: 'What’s wanted today?', next: 'orders' }, { text: 'I’ll be back.' },
      ] },
      switch: { text: w.switch, options: [
        { text: 'Pay the three hundred marks.', cond: (g) => g.marks >= 300, effect: (g) => { if (g.marks >= 300) g.addMarks(-300); }, next: 'join' },
        { text: 'I’ll stay where I am.' },
      ] },
      menu: { text: (g) => w.menu(rankIn(g, id)), options: [
        { text: 'What’s wanted today?', next: 'orders' },
        { text: 'What’s on the shelf?', effect: (g) => g.openShop('guild_' + id) },
        { text: w.pieceOpt, next: 'pc1', cond: (g) => canPiece(g, id) },
        { text: 'About the printers.', next: 'v1', cond: (g) => rankIn(g, id) === 2 && !f(g, 'guildVote') },
        { text: 'How am I getting on?', next: 'how', cond: (g) => rankIn(g, id) < 2 },
        { text: 'How’s my masterpiece?', next: 'mst', cond: (g) => rankIn(g, id) === 2 },
        { text: 'Goodbye.', next: 'bye' },
      ] },
      bye: { text: w.bye },
      mst: { text: w.master },
      how: { text: (g) => (at(g, d.quest) && at(g, d.quest) !== 'done' ? w.waiting : canPiece(g, id) ? w.piece[0] : w.soon), next: 'menu' },
      orders: { text: (g) => (left(g) === 3 ? w.today : left(g) ? w.rest : w.none), options: [
        orderOption(0), orderOption(1), orderOption(2), { text: 'Not just now.', next: 'bye' },
      ] },
      o0: { text: () => ordersToday(id)[0].say, options: order(0) }, o1: { text: () => ordersToday(id)[1].say, options: order(1) }, o2: { text: () => ordersToday(id)[2].say, options: order(2) },
      paid: { text: (g) => { const n = Number(f(g, 'gw:' + id) ?? 0); return w.paid[n % w.paid.length]; }, options: [
        { text: 'What else is there?', next: 'orders' }, { text: 'Goodbye.', next: 'bye' },
      ] },
      jm1: { text: w.journey[0], next: 'jm2' },
      jm2: { text: w.journey[1], effect: (g) => {
        if (rankIn(g, id) > 0) return;
        g.setFlag('gwR:' + id, 1); if (Number(f(g, 'fac:guilds') ?? 0) < 1) g.setFlag('fac:guilds', 1);
        g.give('cape_' + d.cape); g.addMarks(150); g.addXp('melee', 2600);
      } },
      pc1: { text: w.piece[0], next: 'pc2' },
      pc2: { text: w.piece[1], options: [{ text: 'I’ll do it.', effect: (g) => g.setStage(d.quest, d.first) }, { text: 'Let me think about it.' }] },
      v1: { text: w.vote, options: [
        { text: 'Let them up out of the cellar. The more people who can read, the better.', effect: (g) => { g.setFlag('guildVote', 'yes'); g.addMarks(100); }, next: 'v2', moral: { id: 'guildVote:yes', a: 1, tr: { courage: 2 }, npc: { gp_katrijn: 20 } } },
        { text: 'No. It’ll put every scrivener in the city out of work.', effect: (g) => { g.setFlag('guildVote', 'no'); g.addMarks(100); }, next: 'v2', moral: { id: 'guildVote:no', a: 0, tr: { compassion: 1 }, npc: { gp_cobus: 15, gp_katrijn: -15 } } },
        { text: 'I’d like to sleep on it.' },
      ] },
      v2: { speaker: 'narrator', text: (g) => (f(g, 'guildVote') === 'yes' ? 'It goes to the Table, and it goes through, three to two. By evening somebody’s nailed a sign over a certain cellar door on the Far Bank. By morning somebody else has ringed a letter on it, in red.' : 'It goes to the Table, and it falls, two to three. Nobody’s pleased, including the ones who won. On the Far Bank a girl with a tray goes on selling wedding songs, rather loudly.') },
      ...(extra.nodes ?? {}),
    },
  };
}
/** The end of a masterpiece: you're a master of that guild. */
const mastered = (g: GameApi, id: GuildId, end: string): void => {
  const d = GUILD_BY_ID[id];
  g.setFlag(d.quest + 'End', end); g.setFlag('gwR:' + id, 2); g.setFlag('fac:guilds', 2);
  g.give('recipe_' + d.pattern); g.addMarks(300); g.addXp('melee', 6200); g.setStage(d.quest, 'done');
};

// ================================================================ The Dyers: A Very Good Yellow

const colour = (g: GameApi) => String(f(g, 'gdColour') ?? 'marmalade');
const pickColour = (c: string) => (g: GameApi) => { g.setFlag('gdColour', c); g.give('gd_swatch'); };
const thumbs = (g: GameApi) => ['brecht', 'ilke'].filter((k) => !!f(g, 'gdThumb:' + k)).length;
const dyersNodes: Record<string, DNode> = {
  pc2: { text: WORDS.dyers.piece[1], options: [
    { text: 'Orange. I’d call it Marmalade.', effect: (g) => { pickColour('marmalade')(g); g.setStage('gmDyers', 'thumbs'); }, next: 'pc3' },
    { text: 'Green. I’d call it Duckweed.', effect: (g) => { pickColour('duckweed')(g); g.setStage('gmDyers', 'thumbs'); }, next: 'pc3' },
    { text: 'Purple. I’d call it Bishop’s Nose.', effect: (g) => { pickColour('nose')(g); g.setStage('gmDyers', 'thumbs'); }, next: 'pc3' },
    { text: 'Let me think about it.' },
  ] },
  pc3: { speaker: 'narrator', text: (g) => `It takes you two days, three vats and most of a night. ${colour(g) === 'duckweed' ? 'Twice over Wendela’s wall, and nobody falls out with anybody.' : 'The first one comes out the colour of a bruise. So does the second.'} The third one, when you lift it, and the air gets to it, is right. You stand there and drip.`, next: 'pc4' },
  pc4: { text: (g) => (colour(g) === 'marmalade' ? 'Marmalade. Well, I never. I want toast.' : colour(g) === 'duckweed' ? 'Duckweed. That’s not a colour I’d have thought to want, and now I can’t stop looking.' : 'Bishop’s Nose. It is, too. It’s exactly him. We’ll have to say it’s after a different bishop.'), next: 'pc5' },
  pc5: { text: 'Off you go. Brecht at the Woad House, Ilke at the grain house, and Wout at the Weld House. One thumb each. You tell them the name last. They’ve to like it without.' },
  dend1: { text: 'Three thumbs? Let’s see. Brecht, that’s his, with the nick. Ilke. And that’s Wout’s.', next: 'dend2' },
  dend2: { text: 'What did Wout say it was? He usually has a good try.', options: [
    { text: 'He knows a lot about dyeing.', next: 'dk1' },
  ] },
  dk1: { speaker: 'narrator', text: 'She looks at you for quite a long time. She’s got one eyebrow that’s blue, and it goes up.', next: 'dk2' },
  dk2: { text: 'He does. Best nose on the Lisse. Nineteen years I’ve stood next to that man at the judging, and every time they hold one up I say, “Well, that’s a fine red, Wout,” nice and clear, and he says, “It is that, Oda.” I’ve never known why I do it. I’m chatty.', next: 'dk3' },
  dk3: { text: 'You’ll do. In it goes. Master.', effect: (g) => { g.take('gd_swatch'); g.give('dye_' + colour(g)); mastered(g, 'dyers', 'kept'); } },
  dt1: { speaker: 'narrator', text: 'Wout’s there before you. He’s taken his hat off and he’s holding it in front of him, like a man at a funeral. He says it all in one go. The apple, the clock, the smell, all nineteen years of it, and Oda goes on folding a cloth.', next: 'dt2' },
  dt2: { text: 'I know, love.', next: 'dt3' },
  dt3: { speaker: 'narrator', text: 'Wout says, “What do you mean, you know?”', next: 'dt4' },
  dt4: { text: 'You came to my sister’s wedding in one brown boot and one green one. You told me the custard was a lovely blue. Who d’you think it is says the colour first, every single judging? Did you think I just liked the sound of it?', next: 'dt5' },
  dt5: { speaker: 'narrator', text: 'Nobody says anything. Then Wout sits down on the edge of Tuesday’s wall, which is wet, and starts to laugh, and gets up again with a red behind that he can’t see, and neither of you tells him.', next: 'dt6' },
  dt6: { text: 'That’s three thumbs. In it goes. And from now on he can ask me out loud, and save us both the bother. Master.', effect: (g) => { g.take('gd_swatch'); g.give('dye_' + colour(g)); mastered(g, 'dyers', 'told'); } },
  dr1: { text: 'He what? No. Don’t say it again. Was that door open?', options: [
    { text: 'He can’t tell red from green. He’s put his thumb to forty-one cloths.', next: 'dr2' },
  ] },
  dr2: { text: 'Sit down. No, I will. I know he can’t. I’ve known since he told me the custard was blue. Who d’you suppose says the colour first, every single judging, so he can hear it?', next: 'dr3' },
  dr3: { text: 'I could know it, you see, as long as nobody’d told me. And now somebody’s told me, in my own office, with the door open and two of Brecht’s lads stood outside it. So I’ve got to know it.', next: 'dr4' },
  dr4: { speaker: 'narrator', text: 'He keeps the Weld House. They can’t take that off him, and nobody wants to. But he’s off the judging, and his thumb comes off your cloth. She does it herself, with a bit of lemon. It takes her a while.', next: 'dr5' },
  dr5: { text: 'It’s a good colour. Two thumbs is enough, it’s in the rules. Master.', effect: (g) => { g.take('gd_swatch'); g.give('dye_' + colour(g)); mastered(g, 'dyers', 'reported'); } },
};
const dyersStart = (g: GameApi) => { const s = at(g, 'gmDyers'); return s === 'kept' ? 'dend1' : s === 'told' ? 'dt1' : s === 'reported' ? 'dr1' : undefined; };

// ================================================================ The Goldsmiths: Eighteen Carat

const goldNodes: Record<string, DNode> = {
  gt1: { text: 'May I? On the stone. I wouldn’t normally put my hand in, but I saw your face.', next: 'gt2' },
  gt2: { speaker: 'narrator', text: 'She draws the ring across the black stone, once, and lets a drop fall on the streak. It fizzes. It goes a cheerful bright green. She looks inside the band with her glass, and she doesn’t put the glass down again.', next: 'gt3' },
  gt3: { text: 'Brass. It’s nice work. It’s gilded over, and not badly. And that’s our mark in it. That’s the fish. Somebody passed this.', options: [
    { text: 'Can you tell who?', next: 'gt4' },
  ] },
  gt4: { text: 'Every warden has their own punch, and they all have something a little wrong with them. This fish has got no eye. That’s Pieter Blom’s. He had the bridge before me.', next: 'gt5' },
  gt5: { text: 'He was my father. He bought me a pony that year. I’ve just remembered it. I always wondered how we ran to a pony.', next: 'gt6' },
  gt6: { text: 'So. There’s a rule. A false mark goes under the hammer, the owner’s told why, and the name goes up on the board where people can read it. I made two men a good deal poorer with that rule last spring, and I didn’t lose any sleep.', next: 'gt7' },
  gt7: { text: 'It’s your customer, though. You’ll want the size of her finger, whatever you do. She doesn’t come out much. They’re over on the Far Bank, by the Rope Walk. I think I’ll go and look at the river for a bit.', effect: (g) => { g.setStage('gmGold', 'betje'); } },
  ge1: { text: (g) => (f(g, 'gsPick') === 'gold' ? 'You’ve been at that bench since yesterday dinner time. Show me.' : f(g, 'gsPick') === 'paper' ? 'You’ve got a very odd look. What’s that you’re holding?' : 'You’ve got the hammer out.'), next: 'ge2' },
  ge2: { text: (g) => (f(g, 'gsPick') === 'gold'
    ? 'Eighteen carat. The same scratches. You’ve even done the dent. It’s a wicked thing you’ve made, you know. It’s a perfect forgery of a bad ring, in good gold. I couldn’t have done it. I’m not sure I’d have thought of it.'
    : f(g, 'gsPick') === 'paper' ? 'Let me see. “The Goldsmiths’ Bridge will at any time buy this ring for the price of eighteen carats, on account of the workmanship.” And you want my name on it. It’s the most dishonest honest thing I’ve ever been asked to sign.'
      : 'It’s the rule. I’d have thought less of you. No, I wouldn’t. I’d have been relieved. That’s how I know it’s the rule.'), next: 'ge3' },
  ge3: { text: (g) => (f(g, 'gsPick') === 'gold' ? 'It’s twice the weight, though. You couldn’t do anything about that. He’ll never notice. She’ll know before it’s over the knuckle. I’ll pay for the gold. It was my pony.'
    : f(g, 'gsPick') === 'paper' ? 'There. BLOM. It’ll cost us sixty marks one day, when some girl walks in with it, wanting to start a shop. I’ll put sixty marks in a pot today with a label on, so that nobody has to wonder what it’s for.'
      : 'I’ll do the board. I’ve got a steady hand for lettering, I had it from him. You go and tell Harmen Quist.'), effect: (g) => { g.setStage('gmGold', 'harmen'); } },
  gz1: { text: 'He’s been past. He stopped to tell me about you. Then he told me about the ring. I said I’d heard it was a very fine one.', options: [
    { text: 'You had. From an expert.', next: 'gz2', cond: (g) => f(g, 'gsPick') !== 'law' },
    { text: 'He was kind about it.', next: 'gz3', cond: (g) => f(g, 'gsPick') === 'law' },
  ] },
  gz2: { text: 'I’ve taken my father’s punch off the rail. I thought I might throw it in the river, and then I thought about the net, and some poor apprentice. So it’s in a drawer. You’ll need one of your own. You’ve got a choice of fish.', effect: (g) => mastered(g, 'goldsmiths', String(f(g, 'gsPick') ?? 'paper')) },
  gz3: { text: 'He would be. I’d have liked him to shout. Well. You did it properly, and you didn’t look away while he read it. I did. You’ll need a punch of your own. You’ve got a choice of fish.', effect: (g) => mastered(g, 'goldsmiths', 'law') },
};
const goldStart = (g: GameApi) => { const s = at(g, 'gmGold'); return s === 'touch' ? 'gt1' : s === 'bench' ? 'ge1' : s === 'back' ? 'gz1' : undefined; };

const harmen: DialogueTree = {
  start: (g) => { const s = at(g, 'gmGold'); return s === 'customer' ? 'h1' : s === 'harmen' ? (f(g, 'gsPick') === 'law' ? 'l1' : 'e1') : s === 'done' ? 'z1' : s ? 'w1' : 'hi'; },
  nodes: {
    hi: { text: 'I’m just looking. It’s a grand bridge, isn’t it? I bought a ring here once.' },
    h1: { text: 'Is it you I see? Oh, good, I’d thought it’d be one of the thin ones. Harmen Quist. It’s about a ring. It’s my wife’s. It’s got a bit tight. Well, she has. No. No, the ring has.', next: 'h2' },
    h2: { speaker: 'narrator', text: 'He unwraps a handkerchief, and then the handkerchief inside that one. It’s a plain band, worn nearly smooth, with a dent in it.', next: 'h3' },
    h3: { text: 'Eighteen carat, that is. Forty-four years ago, off this very bridge. I was on the coal barges. I did two years, winters and all, and I walked in here black as a boot, and I put it all down on the counter, and he counted it. And I said, I want a good one. And he said, sir, that’s a good one. He called me sir.', next: 'h4' },
    h4: { text: 'The dent’s from when she hit Dries Bakker. He’d said something about me.', options: [{ text: 'So you’d like it let out.', next: 'h5' }] },
    h5: { text: 'I would. And there’s another thing, while I’m stood here. I’d like it written down what it’s worth. Only we’ve a granddaughter, Saar, and she’s got it into her head she’ll have a cake shop. And when we’re gone, there’s that ring. It’s not much, but it’s eighteen carat. I’d like to know she’d get the shop out of it.', next: 'h6' },
    h6: { text: 'You take your time over it. I’m off to walk up and down. I do like the look of the place.', effect: (g) => { g.give('gs_ring'); g.setStage('gmGold', 'touch'); } },
    w1: { text: 'Take your time. It’s waited forty-four years, it’ll wait while you find your glasses.' },
    e1: { speaker: 'narrator', text: 'You give it back to him in both handkerchiefs. He opens them one at a time, there, on the bridge, with people going round him.', next: 'e2' },
    e2: { text: (g) => (f(g, 'gsPick') === 'gold' ? 'Look at that. You can’t see where you’ve been. And it’s come up lovely, you’ve got all the green off. And the weight of it!' : 'Look at that. You can’t see where you’ve been. And is that the paper? Read it us, would you? I’ve come out without my glasses.'), next: 'e3' },
    e3: { text: (g) => (f(g, 'gsPick') === 'gold' ? 'It feels like something, doesn’t it? In your hand? I always said so. And this is what it’s worth, is it? All that? I should think she’d get a shop with a window.' : 'At any time. The price of eighteen carats. On account of the workmanship. Would you read that bit again? The workmanship?'), next: 'e4' },
    e4: { text: 'I told her. I said to her at the time, it’s a good one. I said, he called me sir.', effect: (g) => { g.take('gs_ring'); g.setStage('gmGold', 'back'); } },
    l1: { speaker: 'narrator', text: 'You tell him in front of two witnesses, which is the rule. Then you give him what’s left. It’s about the size and shape of a leaf. You can see where the dent was.', next: 'l2' },
    l2: { text: 'Brass.', next: 'l3' },
    l3: { text: 'Well. He’ll have had his reasons. He’d a little lass, I remember. She was sat up on the counter, swinging her feet.', next: 'l4' },
    l4: { text: 'It was very good coal, you know. Nobody ever had to send any of it back.', next: 'l5' },
    l5: { text: 'Thank you for telling me to my face. I’ll have to think what to say to Betje. She’s always been so proud of it.', effect: (g) => { g.take('gs_ring'); g.setStage('gmGold', 'back'); } },
    z1: { text: (g) => (f(g, 'gmGoldEnd') === 'law' ? 'She’s got it on a bit of string, round her neck. I said, what do you want to keep that for? And she gave me such a look. I don’t know. Forty-four years, and I still couldn’t tell you what she’s thinking.' : f(g, 'gmGoldEnd') === 'gold' ? 'I’m just stood here. I come and stand here now. That’s my jeweller, I say to people. She fair jumped when I put it on her. I said, what is it, love? She said, nothing. She said, it’s heavier than I remember.' : 'I’ve had the paper framed. It’s up over the bed. Saar’s been to look at a shop. I’m not supposed to say. It’s got a window.') },
  },
};
const betje: DialogueTree = {
  start: (g) => { const s = at(g, 'gmGold'); return s === 'betje' ? 'b1' : s === 'done' ? 'z1' : 'hi'; },
  nodes: {
    hi: { text: 'If you’re selling, I’ve got one. If you’re collecting, I haven’t.' },
    b1: { text: 'You’re from the bridge. He’s sent you to do my finger. He’s been up since five, ironing a handkerchief. Come on, then, where do you want it?', next: 'b2' },
    b2: { speaker: 'narrator', text: 'She holds out her hand. There’s a groove where the ring goes, forty-four years deep. All the way round, faint, like the tide-line on a wall, it’s green.', next: 'b3' },
    b3: { text: 'You’ve gone quiet. You’ve had it on that stone, haven’t you?', options: [
      { text: 'You know.', next: 'b4' },
      { text: 'It just needs a clean.', next: 'b4' },
    ] },
    b4: { text: 'Since the first winter. My finger went the colour of a frog. I sat on the edge of the bed and I looked at it, and I could hear him downstairs, telling the coalman. Eighteen carat, he said.', next: 'b5' },
    b5: { text: 'He’d chilblains up to here, from those boats. He’d gone two years without a coat. So I went down, and I said, isn’t it warm, for January, and I got a lemon.', next: 'b6' },
    b6: { text: 'You do it with half a lemon, of a Friday night, when he’s at his club. It’s no trouble. I’ve had a good forty-four years out of that ring, and don’t you dare. Whatever they do to you up there. Don’t you dare tell him.', options: [
      { text: 'He’s asked for it in writing. What it’s worth, for Saar.', next: 'b7' },
    ] },
    b7: { text: 'Oh, that silly old man.', next: 'b8' },
    b8: { speaker: 'narrator', text: 'She thinks about it. She turns the green finger round and round in her other hand, where the ring would be.', next: 'b9' },
    b9: { text: 'She’ll take it to some counter, won’t she, when we’re dead. And some lad’ll put it on a stone. And then she’ll think he was a fool, or she’ll think he was a liar. And I shan’t be there to see to it with a lemon.', options: [
      { text: 'I could make it again, in real gold, with every scratch on it. He’d never know.', effect: (g) => { g.setFlag('gsPick', 'gold'); g.setStage('gmGold', 'bench'); }, next: 'bg', moral: { id: 'gmGold:gold', a: 1, tr: { compassion: 3, deception: 1 }, npc: { gs_betje: 10, gs_harmen: 15 } } },
      { text: 'What if the Bridge promised to buy it back, brass or not, for the price of gold?', effect: (g) => { g.setFlag('gsPick', 'paper'); g.setStage('gmGold', 'bench'); }, next: 'bp', moral: { id: 'gmGold:paper', a: 2, tr: { compassion: 3, honesty: 1 }, npc: { gs_betje: 25, gs_harmen: 10 } } },
      { text: 'I’m sorry. It’s got a false mark in it, and I have to break it, and tell him why.', effect: (g) => { g.setFlag('gsPick', 'law'); g.setStage('gmGold', 'bench'); }, next: 'bl', moral: { id: 'gmGold:law', a: 0, tr: { honesty: 3, compassion: -2 }, npc: { gs_betje: -25 } } },
    ] },
    bg: { text: 'With the dent? Would you do the dent?' , next: 'bg2' },
    bg2: { text: 'Well. I’d know. I’d have it on, and it’d be a real one, and it wouldn’t be the one he gave me. But I’d not say. I’ve had the practice.' },
    bp: { text: 'So it’d stay the same one. The very same.', next: 'bp2' },
    bp2: { text: 'You go and write that, before they stop you. I’ll go and see if we’ve got a lemon.' },
    bl: { text: 'No, I know. It’s your work. He’d say the same. He’d say, you can’t have false marks on things, where would you be?', next: 'bl2' },
    bl2: { text: 'Do me one kindness. When you’ve told him, don’t tell him I knew. I couldn’t stand for him to know about the lemons.' },
    z1: { text: (g) => (f(g, 'gmGoldEnd') === 'law' ? 'I’ve got it here on a string. It doesn’t half go green. I like it to.' : f(g, 'gmGoldEnd') === 'gold' ? 'It’s a beautiful ring. I went for the lemon on the Friday, from habit, and I stood there in the kitchen with it. I made a cake in the end.' : 'He’s told everybody in this street what it says on that paper. And it was a Friday, last night. I’d a lovely bit of lemon.') },
  },
};

// ================================================================ The Glass: A Good Likeness

const glassNodes: Record<string, DNode> = {
  ge1: { text: 'Well? What’s wrong with them? It’s the brown, isn’t it? I KNEW it was the brown.', options: [
    { text: 'There’s nothing wrong with them. This one’s brown, too. But he’s ready for it.', cond: (g) => f(g, 'glPick') === 'plain', next: 'gp1' },
    { text: 'I’ve made him one with a fish in it.', cond: (g) => f(g, 'glPick') === 'fish', next: 'gf1' },
    { text: 'He doesn’t want an eye. He never did.', cond: (g) => f(g, 'glPick') === 'none', next: 'gn1' },
  ] },
  gp1: { speaker: 'narrator', text: 'He takes it off you and rolls it on his palm, and it looks up at him. There’s a fleck in it, just off the middle, that isn’t in the other four. You put it there because it’s there in the real one.', next: 'gp2' },
  gp2: { text: 'You LOOKED at him. We’d all looked at his eye. Go on. Take it to him, before I drop it.', effect: (g) => { g.setStage('gmGlass', 'give'); } },
  gf1: { speaker: 'narrator', text: 'He takes it off you and holds it up to the light. It’s clear as water. In the middle there’s a small orange fish, with a surprised look. When you tip it, it swims.', next: 'gf2' },
  gf2: { text: 'What’s it DOING? How’ve you got it to do that? I’ve been a master for thirty years, and I don’t know how you’ve done that! Take it away! No, bring it back! Take it to him!', effect: (g) => { g.setStage('gmGlass', 'give'); } },
  gn1: { text: 'He doesn’t want one? We OWE him one. I’ve been lying awake. I see it going off. I was the one who said that batch was fine.', next: 'gn2' },
  gn2: { text: 'You don’t get to pay for it just because you’d like to have paid for it. Is that it? Well, that’s no good to me at all.', next: 'gn3' },
  gn3: { speaker: 'narrator', text: 'He turns your eye round in his fingers, the brown one, with the fleck in it. It’s better than his were, and he knows it. After a bit he puts it on the shelf over the furnace, facing out, where it can see the door. “For if he changes his mind,” he says, not very loud.', next: 'gn4' },
  gn4: { text: 'I’ll go and see him, then. I’ve never been. I’ve only sent things. What does he like? Does he like PIES?', effect: (g) => mastered(g, 'glass', 'none') },
  gz1: { text: 'He put it in? He KEPT it in? Tell me. Tell me what he did with his face.', next: 'gz2' },
  gz2: { text: 'I was the one who said that batch was fine. I’ve never told anybody that. I held one up to the light, and there was a seed in it, no bigger than a flea, and it was Friday, and I said they’ll do.', next: 'gz3' },
  gz3: { text: 'Well. You’re a MASTER. I’ll tell you what that means. It means you’re the one who says they’ll do. So don’t, on a Friday.', effect: (g) => mastered(g, 'glass', String(f(g, 'glPick') ?? 'plain')) },
};
const glassStart = (g: GameApi) => { const s = at(g, 'gmGlass'); return s === 'make' ? 'ge1' : s === 'back' ? 'gz1' : undefined; };

const lorens: DialogueTree = {
  start: (g) => { const s = at(g, 'gmGlass'); return s === 'look' ? 'l1' : s === 'child' ? 'w1' : s === 'truth' ? 't1' : s === 'give' ? 'e1' : s === 'done' ? 'z1' : s ? 'w1' : 'hi'; },
  nodes: {
    hi: { text: 'South Gate. In or out, it’s all the same to me. If you’re wondering about the eye, everybody does. It was a wolf.' },
    l1: { text: 'You’re wondering about the eye. Everybody does. Well, it was the winter before last, and there were three of them, smugglers, and the one had a knife as long as your arm.', next: 'l2' },
    l2: { speaker: 'narrator', text: 'He tells it very well. By the time the second smuggler’s in the moat there are nine people listening. A carter gives him a pie. He takes it without stopping, like a man who’s been handed a lot of pies.', next: 'l3' },
    l3: { speaker: 'narrator', text: 'Behind him there’s a small girl sitting on a mounting block, swinging her feet. She’s moving her lips. She’s doing it along with him, word for word, and when he gets to the end she says, “It was a bottle.”', next: 'l4' },
    l4: { text: 'That was another time. Anneke, go and count some carts. Oh, you’re from the glass, are you? I’ve had four. They’re very good. They’re just not right.', options: [
      { text: 'What’s not right about them?', next: 'l5' },
    ] },
    l5: { text: 'I couldn’t tell you. It’s the brown, I expect. Go on, have a look, if you need to. I’m told it’s a nice one.', next: 'l6' },
    l6: { speaker: 'narrator', text: 'You look. It’s brown, with a fleck of gold in it, off to one side. It’s also sliding about, a bit, trying to see who else is listening.', effect: (g) => { g.setStage('gmGlass', 'child'); } },
    w1: { text: 'Ask anybody. A knife as long as that. Have you met my Anneke? Don’t believe a word she says, she’s six.' },
    t1: { text: 'You’ve been talking to my daughter. I can tell, you’ve got the look. It was a bottle. All right? It was a bottle of plum cordial, it was my birthday, and I was stood in my own kitchen.', next: 't2' },
    t2: { text: 'Do you know what I did before? I did the South Gate. Fourteen years. In or out. There’s people I’d said good morning to every day of my life who couldn’t have told you if I’d a beard. Then I turn up with this on, and somebody says, “What happened to you?”', next: 't3' },
    t3: { text: 'And I opened my mouth to say “cordial”.', next: 't4' },
    t4: { text: 'They’re good eyes. I put the last one in, of an evening, with the door shut. And I looked in the glass, and there he was. The fellow that does the South Gate. I’d not missed him.', options: [
      { text: 'Anneke said you look at her with it, and it isn’t looking.', next: 't5' },
      { text: 'She said it doesn’t shut when you’re asleep.', next: 't5' },
    ] },
    t5: { text: 'Did she? She never said that to me. She just went off and got a box for it.', next: 't6' },
    t6: { text: 'She was four. She doesn’t remember me with two. So I’m not putting one back, am I, for her? I’m turning into some other man. What would you do?', options: [
      { text: 'Wear it. Tell them it was a bottle, and tell it as well as you tell the other one.', effect: (g) => { g.setFlag('glPick', 'plain'); g.setStage('gmGlass', 'make'); }, next: 'tp', moral: { id: 'gmGlass:plain', a: 1, tr: { honesty: 3 }, npc: { gl_lorens: 10 } } },
      { text: 'Anneke says if you’ve got to have one it should have a fish in it. I could do that.', effect: (g) => { g.setFlag('glPick', 'fish'); g.setStage('gmGlass', 'make'); }, next: 'tf', moral: { id: 'gmGlass:fish', a: 2, tr: { compassion: 2, courage: 1 }, npc: { gl_lorens: 20, gl_anneke: 30 } } },
      { text: 'Keep the patch. I’ll tell Bastiaan to stop sending them.', effect: (g) => { g.setFlag('glPick', 'none'); g.setStage('gmGlass', 'make'); }, next: 'tn', moral: { id: 'gmGlass:none', a: 1, tr: { compassion: 2 }, npc: { gl_lorens: 15 } } },
    ] },
    tp: { text: 'The cordial? There’s nothing to it. I was reaching up to the shelf. Well, no. There was the cat, first. There was the business with the cat. Hang on. You know, there might be something in it.' },
    tf: { text: 'A fish.', next: 'tf2' },
    tf2: { text: 'What sort of a fish? No, don’t tell me. A FISH. They’d say, “What happened to you?”, wouldn’t they? They’d have to.' },
    tn: { text: 'You’d do that? He’s a good old boy. He sends a boy with them, in a box, with a bit of velvet. I’d never the heart to say. Tell him it was a lovely bit of cordial, up to then.' },
    e1: { speaker: 'narrator', text: 'He turns his back to do it. Anneke’s got down off her block. He stays with his back turned for some time.', next: 'e2' },
    e2: { speaker: 'narrator', text: (g) => (f(g, 'glPick') === 'fish' ? 'He turns round. The fish looks at Anneke. He tips his head, and it swims across and looks at her from the other side. She doesn’t say a word. She puts her hand up, very slowly, and waves at it.' : 'He turns round. He gets down on one knee in the gateway, in front of three carts. “It was a bottle of cordial,” he tells her, “and I’d a hat on, and you were under the table.” Anneke looks from one eye to the other. “This one’s the glass one,” she says. “It’s nicer. It’s got a gold bit.” He says they’ve both got a gold bit. She checks.'), next: 'e3' },
    e3: { text: (g) => (f(g, 'glPick') === 'fish' ? 'There’s a carter over there who’s fallen off his cart. Tell old Kwast. No, don’t. I’ll go round and show him.' : 'In or out? Sorry, madam. What, this? No, no, it’s glass. Well, now, it’s a funny thing. Have you got a minute?'), effect: (g) => { g.setStage('gmGlass', 'back'); } },
    z1: { text: (g) => (f(g, 'gmGlassEnd') === 'fish' ? 'What happened? Well, I was in the moat. It was January. And I felt something get in, and I thought, I’ll leave it, it’s cold out. That’s Tuesday’s. Come back tomorrow, there’s one with a pike.' : f(g, 'gmGlassEnd') === 'plain' ? 'It takes ten minutes now, with the cat in it. I got two pies yesterday. One of them was off a woman who’d never got to the end of the smugglers.' : 'He came to see me. Old Kwast. He stood just there, and shouted, and cried, and he’d brought a pie. And I told him what happened, the real one. It’s the only time I ever have. He said it was the best he’d heard.') },
  },
};
const anneke: DialogueTree = {
  start: (g) => { const s = at(g, 'gmGlass'); return s === 'child' ? 'a1' : s === 'done' ? 'z1' : 'hi'; },
  nodes: {
    hi: { text: 'Forty-one carts. One had a pig. You’re not a cart.' },
    a1: { text: 'It was a bottle. I was under the table. He knows I was, I’ve got a mark.', options: [{ text: 'Did you see the eyes they made for him?', next: 'a2' }] },
    a2: { text: 'I’ve got one. It’s number three. It lives in a box, with a leaf on it so it can sleep. It can’t shut, you see. He had it in, and he was asleep in his chair, and it was looking at me.', next: 'a3' },
    a3: { text: 'It looks at you, but it isn’t looking. When it’s the patch, you know which one’s Dad.', options: [
      { text: 'If he had to have one, what should it be like?', next: 'a4' },
    ] },
    a4: { speaker: 'narrator', text: 'She thinks about this very hard. A cart goes by. She doesn’t count it.', next: 'a5' },
    a5: { text: 'It should have a fish in it. Then you’d know which one was Dad, and which one was a fish.', effect: (g) => { g.setStage('gmGlass', 'truth'); } },
    z1: { text: (g) => (f(g, 'gmGlassEnd') === 'fish' ? 'It’s called Bram. It doesn’t need a leaf. Fish sleep with their eyes open.' : f(g, 'gmGlassEnd') === 'plain' ? 'I gave him number three back, for a spare. He does the cat now. I’m in it. I’m under the table, and I’m very brave.' : 'It was a wolf today. I do the wolf’s bit. I’m allowed to growl.') },
  },
};

// ================================================================ The Builders: Nineteen Winters

const stoneNodes: Record<string, DNode> = {
  be1: { text: 'You’ve been talking to her for an hour. I had a pie, and I couldn’t finish it. What did she say?', options: [
    { text: 'She’s been waiting for you to come and get it. For nineteen years.', next: 'be2' },
  ] },
  be2: { text: 'She’s what?', next: 'be3' },
  be3: { text: 'I’ve took my hat off every time I went past her. Everybody has. The new lads get told, their first day, before they’re told where the privy is. We built a wall round. We moved the crane.', next: 'be4' },
  be4: { speaker: 'narrator', text: 'He puts down his cheese. It’s the first time you’ve seen him do it.', next: 'be5' },
  be5: { text: 'And she thought she was in our way. Oh, no. No, we’ve made a right mess of that, haven’t we? All of us. For years. What do we do now?', options: [
    { text: 'Lay it. Ruben’s stone, not mine. And take her up in the hoist to see it go in.', effect: (g) => { g.setFlag('gbPick', 'up'); g.setStage('gmStone', 'lay'); }, next: 'bu', moral: { id: 'gmStone:up', a: 2, tr: { compassion: 3, courage: 1 }, npc: { gb_neel: 30 } } },
    { text: 'Lay it. And I’ll cut another for down here, with a back to it, so she’s somewhere to sit of a Thursday.', effect: (g) => { g.setFlag('gbPick', 'seat'); g.setStage('gmStone', 'lay'); }, next: 'bs', moral: { id: 'gmStone:seat', a: 2, tr: { compassion: 3, generosity: 2 }, npc: { gb_neel: 30 } } },
    { text: 'I’ve cut my own. Lay that, and let her keep his.', effect: (g) => { g.setFlag('gbPick', 'left'); g.setStage('gmStone', 'lay'); }, next: 'bl', moral: { id: 'gmStone:left', a: 0, tr: { compassion: -1 }, npc: { gb_neel: -5 } } },
  ] },
  bu: { text: 'In the basket? It’s ninety foot! She’s got a hip!', next: 'bu2' },
  bu2: { text: 'I’ll put a cushion in it.' },
  bs: { text: 'With a back to it. Nobody ever thought of a back. Nineteen years on a flat stone in all weathers, and we all stood about with our hats off, and nobody fetched her a cushion.' },
  bl: { text: 'That’s one way. I suppose it is. We’ll go on as we are, then. I’ll tell the lads to keep walking round.' },
  bz1: { speaker: 'narrator', text: (g) => (f(g, 'gbPick') === 'up' ? 'It takes eleven men on the wheel to raise the stone, and one to raise Neel Huybert. She sits in the basket with a cushion under her and her dinner on her knee. The forty-one go round, and there’s one gap, on the east side, where the sun is. They swing his in. It doesn’t need touching. He cut it for that gap nineteen years ago, and it goes home with a sound like a door.'
    : f(g, 'gbPick') === 'seat' ? 'His goes up on the wheel, and in, on the east side, where the sun is, and it doesn’t need touching. Yours stays down in the yard. It’s got a back to it, and a dip worn in the seat before anybody’s sat there, because you spent a day putting one in. You’ve cut a hare on the arm, where her hand will go.'
      : 'Yours goes up on the wheel, and in, on the east side, where the sun is. It wants a bit of touching. It’s a good stone. Down in the yard a woman folds up her cloth, and moves over, to let the barrow past.'), next: 'bz2' },
  bz2: { text: (g) => (f(g, 'gbPick') === 'up' ? 'She put her hand flat on it, and she said, “There. That’s you done.” Then she had her dinner. She had it up there. We all just stood and held the rope.' : f(g, 'gbPick') === 'seat' ? 'She sat on it. She sat right back. And she shut her eyes, and she said, “Oh, that’s better,” and I had to go and look at some sand.' : 'Well. That’s forty-one. You’ve a stone in Saint Ilse’s, and there’s not many can say it.'), next: 'bz3' },
  bz3: { text: 'You’re a master mason of Ambry. That’s your mark up there, or it’s your doing, and it’ll be there when nobody knows what it stands for. Have the big pie.', effect: (g) => mastered(g, 'builders', String(f(g, 'gbPick') ?? 'left')) },
};
const stoneStart = (g: GameApi) => { const s = at(g, 'gmStone'); return s === 'tell' ? 'be1' : s === 'lay' ? 'bz1' : undefined; };

const neel: DialogueTree = {
  start: (g) => { const s = at(g, 'gmStone'); return s === 'widow' ? 'n1' : s === 'tell' || s === 'lay' ? 'w1' : s === 'done' ? 'z1' : 'hi'; },
  nodes: {
    hi: { text: 'I’m not stopping. Am I in your road? I’ll budge up.' },
    n1: { text: 'Am I in your road? I’ll budge up. There, you can get by now.', options: [
      { text: 'You’re not in the way. Could I sit down?', next: 'n2' },
    ] },
    n2: { text: 'It’s a free country, for the most part. Mind, it strikes cold. Do you want half an egg?', next: 'n3' },
    n3: { text: 'Neel Huybert. This is my husband’s. I don’t mean he’s here, he’s in Saint Wilk’s, by the wall. I mean he made it. He’d a nice hand. He couldn’t add up and he snored like a gate, but you could put a sheet of paper on one of his and not get a draught.', next: 'n4' },
    n4: { text: 'He did the last face of it on the Thursday morning. He went up after his dinner to look at where it’d go. So.', next: 'n5' },
    n5: { text: 'I sell buttons, up at the square. Thursday’s my half day. I thought, well, I’ll go and sit with it, till they want it. It didn’t seem right that nobody should be there when they came for it. I thought it’d be a week or two.', options: [
      { text: 'It’s been nineteen years.', next: 'n6' },
    ] },
    n6: { text: 'I know! I’ve not liked to say anything. They’re ever so polite. They all go quiet, and off come the hats. I thought, there’s something wrong with it, and they don’t like to tell me. He’s cut it short. He’s cut it short, and they’ve all known for years, and nobody’s had the heart.', options: [
      { text: 'There’s nothing wrong with it. They think it’s yours. They’re afraid to ask you for it.', next: 'n7' },
    ] },
    n7: { speaker: 'narrator', text: 'She stops with the egg halfway. She looks down at the stone, and then across the yard, where fourteen men have all at once found something to look at.', next: 'n8' },
    n8: { text: 'You mean to say I’ve been sat here. In the snow. With my hip. So that they could walk round me.', next: 'n9' },
    n9: { speaker: 'narrator', text: 'You’re not sure which way it’s going to go. Then her shoulders start. She has to put the egg down.', next: 'n10' },
    n10: { text: 'Oh, he’d have loved that. He’d have been sick. Oh, dear. Well, for heaven’s sake, go and tell them. It’s a stone. It’s for a church. He never meant it for a chair.', next: 'n11' },
    n11: { text: 'I don’t know what I’ll do Thursdays, mind.', effect: (g) => { g.setStage('gmStone', 'tell'); } },
    w1: { text: 'I’m only having my egg. You go on. I’d like to see him try and tell me about the weather today.' },
    z1: { text: (g) => (f(g, 'gmStoneEnd') === 'up' ? 'I go in and look at it now, Thursdays. You can sit down in a church. They’ve got benches. Nineteen years, and there’s been benches all that time.' : f(g, 'gmStoneEnd') === 'seat' ? 'Budge up? I will not. It’s got my name on. Well, it’s got a hare on it, and that was his mark, so it’s the same thing. You’ve done that dip just right.' : 'No, no, it’s very kind. They’ve said I can keep it. I didn’t like to say I’d sooner they had it. Am I in your road?') },
  },
};

// ================================================================ The Printers: The Broken G

const pressNodes: Record<string, DNode> = {
  pe1: { text: 'You found them. Is it the Council? Is it that one with the neck?', options: [
    { text: 'He’s a scrivener. He’s not from the Council. He can’t help it.', next: 'pe2' },
  ] },
  pe2: { text: (g) => (f(g, 'gpPick') === 'reader' ? 'You’ve WHAT? You’ve brought him HERE? He’s behind you! He’s got his own pen!' : f(g, 'gpPick') === 'paid' ? 'And you gave him three hundred marks, to stop? I’d have given him four. Oh, that’s a weight off. No more mat.' : 'So he’d have to tell them it was our G. And you’ve got a new one. Where did you get one? No, don’t tell me. Give me the old one. Oh, look at it. Poor thing. It’s only its ear.'), next: 'pe3' },
  pe3: { speaker: 'narrator', text: (g) => (f(g, 'gpPick') === 'reader' ? 'Nobody speaks. Cobus Ree looks at the press for the first time in his life. It isn’t a large machine. He walks round it, with his hands behind him, and when he gets to the front he takes them out, and touches the bar. “Forty-four years,” he says. “Does it make a noise?”' : 'So you set the sheet. It takes you all night. Both sides, every letter upside down and back to front, and then you read it. Then you read it again, from the end.'), next: 'pe4' },
  pe4: { text: (g) => (f(g, 'gpPick') === 'reader' ? 'He can have a stool. He’s not to touch. We’ll do your sheet, and I’ll stand here, and he can read it, and he’ll see. It’s perfect. I’ve been over it four times. There’s nothing on it for him to ring.' : 'It’s perfect. It’s PERFECT! I’ve been over it four times. There’s nobody in the city could find anything on that. There’s nobody left who’d look.'), next: 'pe5' },
  pe5: { speaker: 'narrator', text: (g) => (f(g, 'gpPick') === 'reader' ? 'He reads it. It takes him the time it takes to drink a cup of tea. Then he unscrews his ink, and at the very bottom, where it says who made it, he draws one small, neat, red ring. PRINTED BY K. LOSS.' : 'You keep one for yourself. It’s three days before you see it. It’s right at the bottom, where it says who made it. PRINTED BY K. LOSS.'), next: 'pe6' },
  pe6: { text: (g) => (f(g, 'gpPick') === 'reader' ? 'That’s my name. I’ve spelled my own name wrong. All right. He can have a chair.' : 'Did you see it? The bottom line? I only saw it when I’d sold the lot. I went and stood by the mat. I don’t know what I thought would happen.'), next: 'pe7' },
  pe7: { text: (g) => (f(g, 'gpPick') === 'reader' ? 'You did it, though. You made one with nothing wrong with it, once he’d finished. That’s the masterpiece. It’s him. You’re a master, and I’m putting it in the book, and he can check it.' : 'It’s still the best one we’ve ever done. One mistake. You’re a master. I’m putting it in the book, and I’m going to look at it twice.'), effect: (g) => { g.take('gp_sheet'); mastered(g, 'printers', String(f(g, 'gpPick') ?? 'paid')); } },
};
const pressStart = (g: GameApi) => (at(g, 'gmPress') === 'back' ? 'pe1' : undefined);

const cobus: DialogueTree = {
  start: (g) => { const s = at(g, 'gmPress'); return s === 'find' ? 'c1' : s === 'back' ? 'w1' : s === 'done' ? 'z1' : 'hi'; },
  nodes: {
    hi: { text: 'Letters written, contracts copied, love addressed at a small extra charge. Cobus Ree. A letter is four marks. You may cry, but not on the paper.' },
    c1: { speaker: 'narrator', text: 'You put the sheet down on his desk. The rings on it are red, and very round, and the pot by his hand is red. He looks at it. Then he takes up his pen, and leans over, and crosses a t he’d missed.', next: 'c2' },
    c2: { text: 'I had hoped it’d be the girl. You may sit. I’m not ashamed of it. They’d put two s’s in “bishop”.', options: [
      { text: 'Why do you do it?', next: 'c3' },
      { text: 'Are you working for the Council?', next: 'c3' },
    ] },
    c3: { text: 'I have copied books for forty-four years. The last one took me eleven months. It was the life of Saint Ilse, and there is one error in it, on the ninetieth leaf, and I know where it is now, tonight, in a house in Verrum.', next: 'c4' },
    c4: { text: 'They do two hundred in a morning. And every one of the two hundred is wrong, in the same place, and nobody minds. I bought the first one to see how long I had. I thought I’d go home and be frightened. And there was an “e” missing. So I just put it in.', next: 'c5' },
    c5: { text: 'Yesterday a gentleman came from the Council with six of their sheets in a folder. He said I had the best eye in the city, and could I tell him whether these were all off the one press. And of course they are. The G has a broken ear. It’s been broken since the almanac. A child could see it.', options: [
      { text: 'What did you tell him?', next: 'c6' },
    ] },
    c6: { text: 'That I’d need until Friday. If I say yes, they need only find the G, and then the door. Two hundred marks. No more presses. I could copy until I die, and these are not the hands I had, you know, they’ve started to shake, but nobody would ever have to find that out.', next: 'c7' },
    c7: { text: 'I sat here all last night with it. I could finish them by Friday. And do you know what I was thinking? That they’ve got the tides wrong for the whole of March. If I finish them, who’ll tell them? Somebody could drown.', options: [
      { text: 'Come and tell them yourself. They need a reader. You’d see every sheet before it’s printed.', effect: (g) => { g.setFlag('gpPick', 'reader'); g.setStage('gmPress', 'back'); }, next: 'cr', moral: { id: 'gmPress:reader', a: 2, tr: { compassion: 3, courage: 1 }, npc: { gp_cobus: 30, gp_katrijn: 5 } } },
      { text: 'Three hundred marks, to tell the Council you can’t be sure, and to leave the press alone.', cond: (g) => g.marks >= 300, effect: (g) => { g.addMarks(-300); g.setFlag('gpPick', 'paid'); g.setStage('gmPress', 'back'); }, next: 'cp', moral: { id: 'gmPress:paid', a: 0, tr: { deception: 2 }, npc: { gp_cobus: -10, gp_katrijn: 10 } } },
      { text: 'Tell them the truth. That G won’t be in the press by Friday.', effect: (g) => { g.setFlag('gpPick', 'type'); g.setStage('gmPress', 'back'); }, next: 'ct', moral: { id: 'gmPress:type', a: 1, tr: { honesty: 1, deception: 1 }, npc: { gp_cobus: 5, gp_katrijn: 15 } } },
    ] },
    cr: { text: 'Work for them.', next: 'cr2' },
    cr2: { speaker: 'narrator', text: 'He sits quite still. Then he starts to put things in a bag: two pens, a knife, the red. He takes the black out and looks at it, and leaves it on the desk.', next: 'cr3' },
    cr3: { text: 'I shall tell the gentleman on Friday that I’ve looked into it closely, and there’s a great deal wrong with them. That will be true. Is it far? I suppose I know it isn’t.' },
    cp: { text: 'You needn’t have. I’d nearly decided. Well, I had decided. But I’ve not sold a letter since Monday.', next: 'cp2' },
    cp2: { text: 'I’ll leave them alone, then. That’s what it’s for, isn’t it, the three hundred? I’m to stop reading them. Yes. I see. That’s quite reasonable.' },
    ct: { text: 'Then on Friday I’ll say, yes, one press, and it has a broken G. And they’ll go through every cellar on the Far Bank looking for a G with one ear, and there won’t be one. That’s very neat. It’s nearly honest.', next: 'ct2' },
    ct2: { text: 'I should like the old one, if she doesn’t want it. As a keepsake. I feel I’ve got to know it.' },
    w1: { text: 'I’m thinking about a comma.' },
    z1: { text: (g) => (f(g, 'gmPressEnd') === 'reader' ? 'I’m only here to fetch my cushion. Miss Loos says I may ring whatever I like, so long as I don’t sigh. We’ve corrected March.' : f(g, 'gmPressEnd') === 'paid' ? 'I haven’t bought one. I walked past the girl, and she had the new almanac out, and I could see from there that it was wrong. I went home. That’s what was agreed.' : 'It’s here, look. I keep it on the desk. They pulled out four wine-cellars and a chapel. I believe one of the gentlemen was bitten. I’ve sent Miss Loos back her almanac. There were nineteen.') },
  },
};

// ================================================================ The quests, the shelf, the people

const items: ItemDef[] = [
  { id: 'gd_swatch', name: 'Your masterpiece', kind: 'quest', rarity: 'rare', stack: false, value: 0, icon: { shape: 'pelt', a: '#e0822a', b: '#f0e8d8' }, desc: 'One yard of cloth in a colour nobody’s seen before. It’s still a bit damp. There’s room along the edge for three thumbs.' },
  { id: 'gs_ring', name: 'Betje Quist’s ring', kind: 'quest', rarity: 'rare', stack: false, value: 0, icon: { shape: 'ring', a: '#d8b04a', b: '#8a9a5a' }, desc: 'A plain band with a dent in it. The dent is from Dries Bakker.' },
  { id: 'gp_sheet', name: 'A sheet, with corrections', kind: 'quest', rarity: 'common', stack: false, value: 0, icon: { shape: 'letter', a: '#e8dcc0', b: '#a02a24' }, desc: 'THE TIDES AT AMBRY MOUTH FOR MARCH. There are thirty-four red rings on it. By the last few you can tell that whoever it was had stopped being angry and begun to worry.' },
  ...GUILDS.map((d): ItemDef => ({
    id: 'recipe_' + d.pattern, name: `Pattern: ${d.patternName}`, kind: 'collectible', rarity: 'epic', stack: false, value: 0, icon: { shape: 'letter', a: '#e8dcc0', b: d.colour }, teaches: d.pattern,
    desc: d.patternDesc, stats: `Use it to learn how to make the ${d.patternName.toLowerCase()} for good, at ${d.pattern.startsWith('s_') ? 'an anvil' : 'a joiner’s bench'}. Given to masters of ${d.name}.`,
  })),
  { id: 'dye_kramp', name: 'Tuesday’s wall dye', kind: 'collectible', rarity: 'rare', stack: false, value: 0, icon: { shape: 'gel', a: '#c84a2a' }, desc: 'It isn’t red, and it isn’t brown, and it won’t come off.', dye: { color: '#c84a2a', name: 'Tuesday’s wall' }, stats: 'Use it to add this colour to your wardrobe for good.' },
  { id: 'dye_marmalade', name: 'Marmalade dye', kind: 'collectible', rarity: 'rare', stack: false, value: 0, icon: { shape: 'gel', a: '#e0822a' }, desc: 'Makes people want toast.', dye: { color: '#e0822a', name: 'Marmalade' }, stats: 'Use it to add this colour to your wardrobe for good.' },
  { id: 'dye_duckweed', name: 'Duckweed dye', kind: 'collectible', rarity: 'rare', stack: false, value: 0, icon: { shape: 'gel', a: '#8ab03a' }, desc: 'Woad and then weld, and nobody fined.', dye: { color: '#8ab03a', name: 'Duckweed' }, stats: 'Use it to add this colour to your wardrobe for good.' },
  { id: 'dye_nose', name: 'Bishop’s Nose dye', kind: 'collectible', rarity: 'rare', stack: false, value: 0, icon: { shape: 'gel', a: '#7a3a6a' }, desc: 'Named after a different bishop.', dye: { color: '#7a3a6a', name: 'Bishop’s Nose' }, stats: 'Use it to add this colour to your wardrobe for good.' },
];

const walk = (id: GuildId): Record<string, string | number> => ({ guildOf: id, ['gw:' + id]: MASTER_AT, ['gwR:' + id]: 1, 'fac:guilds': 1 });
const end = (g: GameApi, q: string) => String(f(g, q + 'End') ?? '');
const quests: Record<string, QuestDef> = {
  gmDyers: {
    id: 'gmDyers', name: 'A Very Good Yellow', region: 'hill', depth: 'quest',
    notes: (g, s) => (s === 'thumbs' ? 'My masterpiece for the Dyers is one yard of cloth in a colour nobody’s seen. Three masters have to put an inked thumb to the edge of it: Brecht Aelst, Ilke Verlaan and Wout Verhulst.'
      : s === 'wout' ? 'Brecht and Ilke have put their thumbs to it. That leaves Wout, at the Weld House.'
        : s === 'kept' ? 'Wout Verhulst can’t tell one colour from another, and he’s put his thumb to nineteen years of other people’s. I said I’d keep it to myself. Back to Oda with the cloth.'
          : s === 'told' ? 'Wout’s going to tell Oda himself that he can’t tell colours. He asked me to stand next to him.' : s === 'reported' ? 'Wout has been judging colours for nineteen years, and he can’t see them. Oda Kramp ought to know.'
            : end(g, 'gmDyers') === 'told' ? 'Oda has known since the custard. Wout asks her out loud now.' : end(g, 'gmDyers') === 'kept' ? 'I said nothing, and Oda said nothing, and it turns out she’s been saying nothing for nineteen years.' : 'Oda could know about Wout as long as nobody told her. I told her. My cloth has two thumbs on it, and a gap.'),
    objectives: (g, s) => (s === 'thumbs' ? [{ text: 'Get Brecht Aelst’s thumb, at the Woad House', done: !!f(g, 'gdThumb:brecht'), marker: 'dy_brecht' }, { text: 'Get Ilke Verlaan’s thumb, at the grain house', done: !!f(g, 'gdThumb:ilke'), marker: 'dy_ilke' }]
      : s === 'wout' ? [{ text: 'Get Wout Verhulst’s thumb, at the Weld House', marker: 'dy_wout' }] : s !== 'done' ? [{ text: 'Go back to Oda Kramp', marker: 'gd_oda' }] : []),
    advance: (g, s) => (s === 'thumbs' && thumbs(g) === 2 ? 'wout' : null),
    marks: (g, s): Marks => (!s ? (guildOf(g) === 'dyers' && canPiece(g, 'dyers') ? { gd_oda: '!' } : {}) : s === 'thumbs' ? { ...(f(g, 'gdThumb:brecht') ? {} : { dy_brecht: '?' }), ...(f(g, 'gdThumb:ilke') ? {} : { dy_ilke: '?' }) } as Marks : s === 'wout' ? { dy_wout: '?' } : s === 'done' ? {} : { gd_oda: '?' }),
    walk: { cast: ['gd_oda', 'dy_brecht', 'dy_ilke', 'dy_wout'], from: { flags: walk('dyers') } },
  },
  gmGold: {
    id: 'gmGold', name: 'Eighteen Carat', region: 'hill', depth: 'quest',
    notes: (g, s) => (s === 'customer' ? 'My masterpiece for the Goldsmiths is the next customer, whoever they are. He’s been walking up and down the bridge since eight.'
      : s === 'touch' ? 'Harmen Quist wants his wife’s ring let out, and a paper to say what it’s worth, so their granddaughter can have a cake shop. It looks a bit green. Truitje’s seen my face.'
        : s === 'betje' ? 'It’s brass, with the guild’s own mark in it, put there by Truitje’s father. By the rule it goes under the hammer, and Harmen’s told. I need the size of his wife’s finger, whatever I do. They live by the Rope Walk.'
          : s === 'bench' ? (f(g, 'gsPick') === 'gold' ? 'Betje’s known since their first winter. She sees to the green with half a lemon. I’m going to make the ring again in real gold, scratches and all. I should show Truitje.' : f(g, 'gsPick') === 'paper' ? 'Betje’s known since their first winter. She sees to the green with half a lemon. I want the Bridge to promise, in writing, to buy that ring at the price of gold. Truitje has to sign it.' : 'Betje’s known since their first winter. She asked me not to tell Harmen that. But the mark’s false, and the ring goes under the hammer.')
            : s === 'harmen' ? 'It’s done. Harmen’s waiting at the end of the bridge.' : s === 'back' ? 'Back to Truitje Blom.'
              : end(g, 'gmGold') === 'gold' ? 'Harmen’s ring is eighteen carat now. Only two people know that it wasn’t. No, three. Betje knew before it was over the knuckle.' : end(g, 'gmGold') === 'paper' ? 'The ring’s still brass, and the Bridge will pay gold for it. Betje still needs her lemon.' : 'I broke the ring, and Truitje put her father’s name on the board. I didn’t tell Harmen about the lemons.'),
    objectives: (_g, s) => (s === 'customer' ? [{ text: 'See to the old man at the end of the Goldsmiths’ Bridge', marker: 'gs_harmen' }] : s === 'touch' ? [{ text: 'Show the ring to Truitje Blom', marker: 'gs_truitje' }]
      : s === 'betje' ? [{ text: 'Measure Betje Quist’s finger, by the Rope Walk on the Far Bank', marker: 'gs_betje' }] : s === 'bench' ? [{ text: 'Show Truitje Blom what you’ve decided', marker: 'gs_truitje' }]
        : s === 'harmen' ? [{ text: 'Go to Harmen Quist, on the bridge', marker: 'gs_harmen' }] : s === 'back' ? [{ text: 'Talk to Truitje Blom', marker: 'gs_truitje' }] : []),
    marks: (g, s): Marks => (!s ? (guildOf(g) === 'goldsmiths' && canPiece(g, 'goldsmiths') ? { gs_truitje: '!' } : {}) : s === 'customer' || s === 'harmen' ? { gs_harmen: '?' } : s === 'betje' ? { gs_betje: '?' } : s === 'done' ? {} : { gs_truitje: '?' }),
    walk: { cast: ['gs_truitje', 'gs_harmen', 'gs_betje'], from: { flags: walk('goldsmiths') } },
  },
  gmGlass: {
    id: 'gmGlass', name: 'A Good Likeness', region: 'hill', depth: 'quest',
    notes: (g, s) => (s === 'look' ? 'One of the glass guild’s bottles burst and cost Lorens Baak an eye. They’ve made him four to replace it, and he’s sent them all back. He’s on the South Gate. I’m to find out what’s not right about them.'
      : s === 'child' ? 'Lorens says it was smugglers. His daughter Anneke says it was a bottle. I think I’d like to talk to Anneke.'
        : s === 'truth' ? 'Anneke says the glass eyes look at you and aren’t looking. If her father’s got to have one, she thinks it should have a fish in it. Now I should ask Lorens again.'
          : s === 'make' ? 'Nobody ever noticed Lorens until he turned up with a patch. I know what I’m going to make, or not make. Bastiaan’s waiting.' : s === 'give' ? 'Lorens Baak, at the South Gate. I’ve got it in my pocket, wrapped up. It keeps looking at me.' : s === 'back' ? 'He kept it in. I should tell Bastiaan.'
            : end(g, 'gmGlass') === 'fish' ? 'Lorens Baak has a fish in his eye. It’s called Bram. There’s a new story every day about how it got there.' : end(g, 'gmGlass') === 'plain' ? 'Lorens tells it with a bottle in it now, and a cat. It’s better than the smugglers.' : 'Lorens kept his patch. Bastiaan went to see him, with a pie.'),
    objectives: (_g, s) => (s === 'look' || s === 'truth' ? [{ text: s === 'look' ? 'Look at Lorens Baak’s eye, at the South Gate' : 'Ask Lorens Baak what’s really wrong with the eyes', marker: 'gl_lorens' }] : s === 'child' ? [{ text: 'Talk to Anneke, on the mounting block', marker: 'gl_anneke' }]
      : s === 'make' || s === 'back' ? [{ text: 'Go back to Bastiaan Kwast, on Piazza Nova', marker: 'gl_bastiaan' }] : s === 'give' ? [{ text: 'Take the eye to Lorens Baak', marker: 'gl_lorens' }] : []),
    marks: (g, s): Marks => (!s ? (guildOf(g) === 'glass' && canPiece(g, 'glass') ? { gl_bastiaan: '!' } : {}) : s === 'child' ? { gl_anneke: '?' } : s === 'make' || s === 'back' ? { gl_bastiaan: '?' } : s === 'done' ? {} : { gl_lorens: '?' }),
    walk: { cast: ['gl_bastiaan', 'gl_lorens', 'gl_lorens2', 'gl_anneke'], from: { flags: walk('glass') } },
  },
  gmStone: {
    id: 'gmStone', name: 'Nineteen Winters', region: 'hill', depth: 'quest',
    notes: (g, s) => (s === 'stone' ? 'The dome’s next course is forty-one stones. Forty are cut, and the forty-first has been under a sheet at the top of the Builders’ Yard for nineteen years. Nobody will touch it. I’m to go and look at it.'
      : s === 'widow' ? 'Ruben Huybert finished that stone on a Thursday morning, and went up to see where it would go, and fell. His mark’s on it, a hare. There are eggshells all round it. His widow eats her dinner there.'
        : s === 'tell' ? 'Neel’s been sitting there so that somebody would be with it when they came. She thought they’d found something wrong with it and didn’t like to say. They thought it was hers. Somebody had better tell Geert.'
          : s === 'lay' ? 'It’s settled. They’re laying the course today. I should be there: Geert Pannekoek, in the Builders’ Yard.'
            : end(g, 'gmStone') === 'up' ? 'Ruben Huybert’s stone is in the dome, on the east side. Neel went up in the basket to see it go in. She took her dinner.' : end(g, 'gmStone') === 'seat' ? 'Ruben Huybert’s stone is in the dome. Mine’s in the yard, with a back to it, and a hare on the arm. It’s Neel’s, on Thursdays.' : 'My stone’s in the dome. Ruben’s is still in the yard. They’re still walking round her.'),
    objectives: (_g, s) => (s === 'stone' ? [{ text: 'Look at the stone under the sheet, in the Builders’ Yard', marker: 'gbStone' }] : s === 'widow' ? [{ text: 'Talk to the woman having her dinner by the stone', marker: 'gb_neel' }]
      : s === 'tell' || s === 'lay' ? [{ text: s === 'tell' ? 'Tell Geert Pannekoek what she said' : 'See the course laid, with Geert Pannekoek', marker: 'gb_geert' }] : []),
    marks: (g, s): Marks => (!s ? (guildOf(g) === 'builders' && canPiece(g, 'builders') ? { gb_geert: '!' } : {}) : s === 'widow' ? { gb_neel: '?' } : s === 'tell' || s === 'lay' ? { gb_geert: '?' } : {}),
    walk: { cast: ['gb_geert', 'gb_neel'], from: { flags: walk('builders') } },
  },
  gmPress: {
    id: 'gmPress', name: 'The Broken G', region: 'hill', depth: 'quest',
    notes: (g, s) => (s === 'find' ? 'Somebody buys one of everything Katrijn prints, and pushes it back under the door with the mistakes ringed in red. The Council’s offering two hundred marks for the press. The rings are very round. That’s somebody who’s used a pen all their life. There’s a scrivener by the market cross on the Far Bank.'
      : s === 'back' ? (f(g, 'gpPick') === 'reader' ? 'It was Cobus Ree, a scrivener. The press will finish him, and he couldn’t bear to leave the mistakes in. He’s going to read for them. I’d better warn Katrijn.' : f(g, 'gpPick') === 'paid' ? 'It was Cobus Ree, a scrivener. I’ve paid him to say nothing, and to stop. He looked as if I’d taken something off him.' : 'It was Cobus Ree, a scrivener. He’ll tell the Council it’s all one press, with a broken G. By then there won’t be a broken G.')
        : end(g, 'gmPress') === 'reader' ? 'Cobus Ree reads every sheet before it’s printed. He found one mistake in my masterpiece. It was Katrijn’s own name.' : end(g, 'gmPress') === 'paid' ? 'Nothing comes back under the door now. March is still wrong.' : 'The Council’s looking for a G with one ear. It’s on Cobus Ree’s desk, keeping his papers down.'),
    objectives: (_g, s) => (s === 'find' ? [{ text: 'Find whoever rings the mistakes: try the scrivener by the market cross, on the Far Bank', marker: 'gp_cobus' }] : s === 'back' ? [{ text: 'Go back to Katrijn Loos', marker: 'gp_katrijn' }] : []),
    marks: (g, s): Marks => (!s ? (guildOf(g) === 'printers' && canPiece(g, 'printers') ? { gp_katrijn: '!' } : {}) : s === 'find' ? { gp_cobus: '?' } : s === 'back' ? { gp_katrijn: '?' } : {}),
    walk: { cast: ['gp_katrijn', 'gp_cobus'], from: { flags: walk('printers') } },
  },
};

const pages: Record<string, Readable> = {
  gbSeat: { title: 'The lodge seat', body: 'White stone, with a back to it. It’s warm where the sun’s been on it, and there’s a hare on the arm, and the ears are nearly right. There’s already some eggshell.' },
  gbStone: {
    title: 'The forty-first stone',
    body: 'Somebody’s pegged a sheet over it, and somebody else comes and re-pegs it every autumn. You fold it back. It’s about as long as you are, curved a little, the way a slice of melon is. You run your thumb along an edge, and there’s nothing to feel. '
      + 'On the underside, where nobody would ever see it once it was laid, there’s a mason’s mark. It’s a hare, sitting up. It’s been done in eleven cuts. He must have done it hundreds of times, and he still took care over the ears. '
      + 'The top’s different. There’s a dip in it, very slight, about the width of a person. All round the foot of it, trodden into the dust, there’s eggshell. There’s an awful lot of eggshell.',
    effect: (g) => { if (at(g, 'gmStone') === 'stone') g.setStage('gmStone', 'widow'); },
  },
};

const laid = (g: GameApi) => f(g, 'gmStoneEnd') === 'up';
/** He's put it in, and he's kept it in. */
const unpatched = (g: GameApi) => { const s = at(g, 'gmGlass'); return s === 'back' || (s === 'done' && f(g, 'gmGlassEnd') !== 'none'); };

const people: NpcDef[] = [
  who('gd_oda', 'Oda Kramp', 'Warden of the Dyers', LOOK.oda, ODA, [ODA[0], ODA[1] - 4], ['Not on the wall!', 'Who’s had the blue jug?', 'It’s Wednesday somewhere.', 'I used to be able to smell this.']),
  who('gs_truitje', 'Truitje Blom', 'Warden of the Touch', LOOK.truitje, TRUITJE, [TRUITJE[0], TRUITJE[1] - 4], ['A grain under.', 'On the cloth, please.', 'That gentleman’s watch is plate.', 'Has anyone emptied the net?']),
  who('gl_bastiaan', 'Bastiaan Kwast', 'Warden of the Glass', LOOK.bastiaan, BASTIAAN, [BASTIAAN[0], BASTIAAN[1] - 4], ['WHAT?', 'It’s hotter than this at home!', 'Don’t touch that. Or that.', 'Who’s shouting? Oh, it’s me.']),
  who('gb_geert', 'Geert Pannekoek', 'Master of the lodge', LOOK.geert, GEERT, [GEERT[0], GEERT[1] - 4], ['Is that a pie?', 'Bend your KNEES.', 'Hundred and forty years. No rush.', 'My grandad’s hat’s in there.']),
  who('gp_katrijn', 'Katrijn Loos', 'Wedding songs', LOOK.katrijn, KATRIJN, [KATRIJN[0] + 4, KATRIJN[1]], ['Wedding songs! Halfpenny!', 'It isn’t ink. It’s jam.', 'Congratulations, madam!', 'Nobody’s got a press. Who said press?']),
  who('gs_harmen', 'Harmen Quist', 'Bought a ring here once', LOOK.harmen, HARMEN, [HARMEN[0], HARMEN[1] - 4], ['Grand bridge, this.', 'Eighteen carat, that was.', 'He called me sir.']),
  who('gs_betje', 'Betje Quist', 'On her step', LOOK.betje, BETJE, [BETJE[0], BETJE[1] - 4], ['Have you seen the price of lemons?', 'He’s up at that bridge again.', 'Isn’t it warm, for the time of year?']),
  // (he's got a patch on, until he hasn't)
  who('gl_lorens', 'Lorens Baak', 'South Gate', LOOK.lorens, LORENS, [LORENS[0], LORENS[1] - 4], ['In or out?', 'A knife as long as that.', 'Is that pie going spare?'], (g) => !unpatched(g)),
  who('gl_lorens2', 'Lorens Baak', 'South Gate', { ...LOOK.lorens, patch: false }, LORENS, [LORENS[0], LORENS[1] - 4], ['In or out?', 'So there was this cat.', 'What happened? Have you got a minute?'], unpatched),
  who('gl_anneke', 'Anneke Baak', 'Counts carts', LOOK.anneke, ANNEKE, [ANNEKE[0] - 4, ANNEKE[1]], ['Forty-two.', 'It was a bottle.', 'That one had a pig.']),
  { ...who('gb_neel', 'Neel Huybert', 'Having her dinner', LOOK.neel, NEEL, [NEEL[0], NEEL[1] + 4], ['Am I in your road?', 'I’ll budge up.', 'It’s only an egg.'], (g) => !laid(g)), schedule: [{ from: 0, to: 24, at: NEEL, face: [NEEL[0], NEEL[1] + 4], anim: 'seated', sitOn: 0.55 }] },
  // (once his stone's up there, she looks at it from the church)
  { ...who('gb_neel2', 'Neel Huybert', 'Looking up', LOOK.neel, NEEL_IN, [NEEL_IN[0] + 4, NEEL_IN[1]], ['There. East side.', 'You can’t get a sheet of paper in it.', 'Benches! All this time!'], laid), schedule: [{ from: 0, to: 24, at: NEEL_IN, y: 61, face: [NEEL_IN[0] + 4, NEEL_IN[1]], anim: 'idle' }] }, // (61: the cathedral's floor)
  who('gp_cobus', 'Cobus Ree', 'Letters written', LOOK.cobus, COBUS, [COBUS[0], COBUS[1] - 4], ['There’s no H in that.', 'Four marks. Five, if it rhymes.', 'I’m thinking about a comma.']),
];

const shops: Record<string, ShopDef> = Object.fromEntries(GUILDS.map((d) => ['guild_' + d.id, {
  id: 'guild_' + d.id, name: `The shelf: ${d.name}`, owner: d.warden, stock: d.shelf, buyRate: () => 0.5, footer: () => 'The guild’s price, for the guild’s own.',
} as unknown as ShopDef]));

export const AMBRY_GUILDS: RegionContent = {
  id: 'ambryGuilds', npcs: people, quests, items, shops, readables: pages,
  dialogue: {
    gd_oda: warden('dyers', { start: dyersStart, nodes: dyersNodes }), gs_truitje: warden('goldsmiths', { start: goldStart, nodes: goldNodes }), gl_bastiaan: warden('glass', { start: glassStart, nodes: glassNodes }),
    gb_geert: warden('builders', { start: stoneStart, nodes: stoneNodes }), gp_katrijn: warden('printers', { start: pressStart, nodes: { ...pressNodes, pc2: { text: WORDS.printers.piece[1], options: [{ text: 'I’ll find them.', effect: (g) => { g.give('gp_sheet'); g.setStage('gmPress', 'find'); } }, { text: 'Let me think about it.' }] } } }),
    gs_harmen: harmen, gs_betje: betje, gl_lorens: lorens, gl_lorens2: lorens, gl_anneke: anneke, gb_neel: neel, gb_neel2: neel, gp_cobus: cobus,
  },
  things: [{ land: 'serra', id: 'gbStone', x: RUBEN_STONE.x, z: RUBEN_STONE.z, label: 'Look under the sheet', radius: 2.8, read: 'gbStone', look: 'sheetstone', when: (g: GameApi) => at(g, 'gmStone') !== 'done' || f(g, 'gmStoneEnd') === 'left' } as WorldThing,
    { land: 'serra', id: 'gbSeat', x: RUBEN_STONE.x, z: RUBEN_STONE.z, label: 'Look at the lodge seat', radius: 2.8, read: 'gbSeat', look: 'lodgeseat', when: (g: GameApi) => f(g, 'gmStoneEnd') === 'seat' } as WorldThing],
  // The three masters whose thumbs go on the cloth are Madder Lane's own (content/ambryDyers.ts)
  hooks: (D) => {
    const has = (g: GameApi, k: string) => at(g, 'gmDyers') === 'thumbs' && !f(g, 'gdThumb:' + k);
    const thumb = (k: string) => (g: GameApi) => { g.setFlag('gdThumb:' + k, 1); };
    hook(D, 'dy_brecht', (g) => (has(g, 'brecht') ? 'gdb1' : undefined), {
      gdb1: { text: (g) => (colour(g) === 'duckweed' ? 'That’s green. That’s my blue, under there. I’d know it anywhere, it’s holding the other one up.' : colour(g) === 'nose' ? 'That’s purple. So it’s half mine, and the half that’s mine is very good.' : 'There’s no blue in that. There’s none at all. You’ve brought it to the Woad House, and there’s no blue in it.'), next: 'gdb2' },
      gdb2: { speaker: 'narrator', text: 'He walks round it. He rubs the edge between two fingers, and licks one of them. Then he sticks his thumb in the ink. “Don’t tell her I didn’t argue,” he says.', effect: thumb('brecht') },
    });
    hook(D, 'dy_ilke', (g) => (has(g, 'ilke') ? 'gdi1' : undefined), {
      gdi1: { text: (g) => (colour(g) === 'marmalade' ? 'I see what you’ve done. You’ve let the madder go off the boil. I’d have thrown it out, and I’d have been wrong. What’s it called? No. Don’t tell me.' : colour(g) === 'nose' ? 'Is it meant to be the bishop? It is, isn’t it? I’ve done his stockings for eleven years, I’d know that nose in the dark.' : 'I don’t like it. I don’t like it at all. I’ve been looking at it for a minute now, and I’d like to know why I’m still looking at it.'), next: 'gdi2' },
      gdi2: { speaker: 'narrator', text: 'Her thumb goes on dead straight, exactly a finger from the last one. “Wout next,” she says. “Mind you catch him before his dinner. He goes by his nose.”', effect: thumb('ilke') },
    });
    hook(D, 'dy_wout', (g) => (at(g, 'gmDyers') === 'wout' ? 'gdw1' : at(g, 'gmDyers') === 'told' ? 'gdwT' : undefined), {
      gdw1: { speaker: 'narrator', text: 'He’s pleased to see you. He holds the cloth up in front of the window, and puts his head on one side, and smiles at it.', next: 'gdw2' },
      gdw2: { text: (g) => (colour(g) === 'marmalade' ? 'Lovely. That’s a lovely clear yellow.' : colour(g) === 'duckweed' ? 'Lovely. That’s a good warm brown, that is.' : 'Lovely. That’s a proper blue, that.') + ' He’ll be cross he didn’t think of it, Brecht.', next: 'gdw3' },
      gdw3: { speaker: 'narrator', text: 'His thumb’s already on it. Then he sees your face. He takes his thumb off, very slowly, as if it might not have happened yet.', next: 'gdw4' },
      gdw4: { text: 'What did I say?', options: [
        { text: 'You said the wrong colour.', next: 'gdw5' },
        { text: 'Wout, what colour’s my coat?', next: 'gdw5' },
      ] },
      gdw5: { text: 'She usually says it first. Oda. At the judging. You came on your own.', next: 'gdw6' },
      gdw6: { text: 'My mother sent me out for a red apple when I was five, and I brought back what I brought back. I thought everybody was guessing. I was eleven before I found out you could all see it.', next: 'gdw7' },
      gdw7: { text: 'I do it by the clock, and the smell. Weld’s ready when it smells like a wet dog in a hayloft. Too soon, it’s like cabbage. Too long, and it’s pennies. I’ve had nineteen years of very good yellow, everybody says so. I’ve never seen one.', options: [
        { text: 'And the river, last spring? The Green Thursday?', next: 'gdwG', cond: (g) => at(g, 'dyGreen') === 'done' },
        { text: 'How many of these have you put your thumb to?', next: 'gdw8' },
      ] },
      gdwG: { text: 'How do you think a man doesn’t notice a river going green? I was stood on the bridge. Somebody screamed, and I thought a child had gone in. I was looking for the child.', next: 'gdw8' },
      gdw8: { text: 'Forty-one. Forty-one people, stood where you are, with their hearts going. And I said something nice. They’d all have to come out of the chest, wouldn’t they, and be done again? Go on. You’ve got to say what you’ve got to say.', options: [
        { text: 'You’ve signed it. That’s all I came for. I won’t say anything.', next: 'gdwK', moral: { id: 'gmDyers:kept', a: 1, tr: { compassion: 2 }, npc: { dy_wout: 15 } } },
        { text: 'Tell Oda yourself. I’ll stand next to you.', next: 'gdwS', moral: { id: 'gmDyers:told', a: 2, tr: { honesty: 2, compassion: 2 }, npc: { dy_wout: 25, gd_oda: 10 } } },
        { text: 'She’ll have to know. I’m sorry.', next: 'gdwR', moral: { id: 'gmDyers:reported', a: 0, tr: { honesty: 2, compassion: -2 }, npc: { dy_wout: -25 } } },
      ] },
      gdwK: { text: 'That’s good of you. Would you do one thing? Would you tell me what it looks like? Nobody ever does, you see. They think I know.', options: [
        { text: 'It’s warm. It’s like the smell of that hayloft, about an hour later.', effect: (g) => g.setStage('gmDyers', 'kept'), next: 'gdwK2' },
        { text: 'It’s cheeky. It’s like somebody laughing in church.', effect: (g) => g.setStage('gmDyers', 'kept'), next: 'gdwK2' },
      ] },
      gdwK2: { speaker: 'narrator', text: 'He holds it up to the window again. He looks at it for a good deal longer this time. “Oh,” he says. “Oh, that is nice.”' },
      gdwS: { text: 'Now? Today? I’ve got my old boots on.', next: 'gdwS2' },
      gdwS2: { text: 'No, you’re right. If I go home for the good ones I’ll never come out again. You go on ahead. I’ll bring my hat.', effect: (g) => g.setStage('gmDyers', 'told') },
      gdwT: { text: 'I’m coming. I’m just seeing to a vat. I’ve been seeing to it since you left.' },
      gdwR: { text: 'No. No, you’re quite right. It’s the rules. Take your cloth, love, it’ll crease.', effect: (g) => g.setStage('gmDyers', 'reported') },
    });
  },
};
