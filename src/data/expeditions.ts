import type { EnemyType } from './gameplay';
import type { Appearance } from '../entities/humanoid';
import type { RegionId } from '../world/terrain';

// Expeditions (docs/LIVING_WORLD.md: the brief's System 18). You go to Oake & Tripp, by the Waystation, and choose somewhere, and three people to take, and what to
// carry. Then you walk it: three legs over open country (the routes were found by looking for ground that can be walked, with a level clearing to camp in at the
// end of each: in the real world, trees and all), something happening on each of them, two nights out, and whatever it is at the end. Nobody's ever killed. If they lose heart, they go home.
// How it's run is game/Expeditions.ts. The table you plan it at is ui/expedition.ts. What there is at the end of each is data/content/oakeAndTripp.ts.

export type SupplyId = 'food' | 'rope' | 'oil' | 'bandage' | 'biscuits';
export const SUPPLIES: Record<SupplyId, { name: string; price: number; what: string }> = {
  food: { name: 'A day’s food', price: 5, what: 'You eat one each night, all of you. Two’s the least you’d want.' },
  rope: { name: 'Rope', price: 9, what: 'For getting over things, and for getting people back out of them.' },
  oil: { name: 'Lamp oil', price: 7, what: 'Fog, holes, and the middle of the night.' },
  bandage: { name: 'Bandages', price: 10, what: 'For feet, mostly.' },
  biscuits: { name: 'Good biscuits', price: 6, what: 'The ones with the sugar on. They’ll forgive you a lot.' },
};
/** What four people can carry, and how much heart they set off with and can have. */
export const LOAD = 8, HEART = 4, HEART_MOST = 6;
/** What a day's walk takes out of them, good company or not. */
export const TIRED = 1;

export type CrewId = 'cleeve' | 'gudge' | 'brimble' | 'anstey' | 'parrish' | 'tapper' | 'lovibond' | 'stannard';
export interface Crew { id: CrewId; name: string; short: string; trade: string; wage: number; good: string; bad: string; look: Partial<Appearance>; held?: string; /** What they say when they've something to show you. */ hold: string; /** Round the fire: the first time out with you, the second, and after that. */ fire: [string, string, string] }
const L = (skin: string, hair: string, hairStyle: number, tunic: string, trim: string, o: Partial<Appearance> = {}): Partial<Appearance> => ({ skin, hair, hairStyle, eyes: '#4a3a2a', tunic, trim, trousers: '#4a4034', boots: '#2e2218', build: 1, age: 0.4, ...o });

export const CREW: Crew[] = [
  { id: 'cleeve', name: 'Dr Prudence Cleeve', short: 'Dr Cleeve', trade: 'Physician', wage: 40, good: 'Puts people right. You’re mended at every camp.', bad: 'Will tell you what’s wrong with your feet, whether you ask or not.', look: L('#c89472', '#3a2a22', 2, '#3a4a5a', '#e8e0d0', { lashes: true, age: 0.5, hat: 'wide', hatColor: '#3a3a44' }), hold: 'Stop. Somebody’s limping, and it isn’t me.',
    fire: ['I was at the hospital in Ansbury for twenty years. Nobody ever walked anywhere. They lay there and told me about it.', 'You’re the first person I’ve travelled with who’s still got all their toenails. I’ve mentioned it in a letter.', 'I’ve had an offer from the hospital. I’ve said that I’m out. I find I am, mostly.'] },
  { id: 'gudge', name: 'Gudge', short: 'Gudge', trade: 'Digs', wage: 25, good: 'If it’s in the ground, it won’t be. Digs something up at every camp.', bad: 'Can’t abide birds.', look: L('#d09a70', '#8a5a34', 0, '#6a5a3a', '#a8844a', { beard: true, build: 1.22, height: 1.04, age: 0.45 }), held: 'pick', hold: 'There’s a thing. It’s in the way. I could make it not be.',
    fire: ['I did wells. You go down, and it’s quiet, and then there’s water, and they pull you up and it’s all noise again.', 'A goose got me when I was six. I don’t want to go into it. It was the whole afternoon.', 'I saw a wren this morning, and I thought, well, you’re only small. I said good morning to it. That’s because of you lot.'] },
  { id: 'brimble', name: 'Mr Septimus Brimble', short: 'Mr Brimble', trade: 'Naturalist', wage: 20, good: 'Knows what it is, and if it bites. Fewer things will jump out at you.', bad: 'Has to stop and look at it.', look: L('#e8c8a8', '#b8a890', 3, '#5a6a42', '#c8b070', { age: 0.6, build: 0.88, height: 1.04, hat: 'straw' }), hold: 'Oh! Nobody move. Oh, do come and see!',
    fire: ['I’ve found eleven kinds of beetle that nobody had found before. Ten of them, nobody’s found since. It’s rather a worry.', 'I named one after my wife. It eats its own legs, when it’s cross. She’s never asked.', 'I’ve one here with no name. It walks a long way, for no reason that I can see, and it seems to enjoy it. I thought of yours.'] },
  { id: 'anstey', name: 'Cook Anstey', short: 'Anstey', trade: 'Cook', wage: 30, good: 'Makes one day’s food do for two nights.', bad: 'Sings.', look: L('#b87a54', '#2a1e18', 4, '#8a4a3a', '#f0e4c8', { apron: true, build: 1.16, age: 0.4, hat: 'kerchief', hatColor: '#e8dcc0', lashes: true }), hold: 'Can you smell that? Somebody’s got an onion.',
    fire: ['I’ve cooked on two ships, and for a bishop. The bishop was worse. He’d come down and lift the lids.', 'There’s nothing in this but turnip, and a boot-lace for the salt. Don’t look at me like that. You’ve had seconds.', 'I don’t sing at home. I’ve been told. It’s only out here, where you’re all too polite.'] },
  { id: 'parrish', name: 'Parrish', short: 'Parrish', trade: 'Opens things', wage: 35, good: 'There’s no lock that Parrish can’t be on the other side of.', bad: 'Things go missing. They come back, as a rule.', look: L('#d8b090', '#2a2420', 1, '#3a3a44', '#6a6a72', { build: 0.86, age: 0.35, hat: 'cap', hatColor: '#2e2e36' }), hold: 'Don’t look now. There’s a box, and there’s nobody with it.',
    fire: ['It’s all above board. I’ve a paper that says so. I’ve several. I’ve one that says I’m a dean.', 'That’s your knife. I’d only borrowed it. I like to know where everything is, and then I’ve got it, and then I know.', 'I had your purse all day yesterday, and I put it back. I’d added a mark. I don’t know what’s the matter with me.'] },
  { id: 'tapper', name: 'Old Tapper', short: 'Tapper', trade: 'Guide', wage: 45, good: 'Been everywhere. Everybody sets off in better heart.', bad: 'Been lost in most of it.', look: L('#a87850', '#d8d0c0', 5, '#5a4a3a', '#8a7a5a', { facial: 3, age: 0.85, hat: 'hood', hatColor: '#4a4a3a' }), held: 'staff', hold: 'I know this bit. I’ve been lost here.',
    fire: ['People say that I’ve no sense of direction. I’ve got one. It’s just that it’s not always the same one.', 'I’ve never told anybody this. I don’t know the way home. I go out, and I come back, and somebody always says, ‘There you are.’', 'I drew it all out once, on a wall, everywhere I’d been. It was the shape of a duck. I’ve thought about that.'] },
  { id: 'lovibond', name: 'Miss Hester Lovibond', short: 'Miss Lovibond', trade: 'Draws maps', wage: 30, good: 'Sees what other people walk past. You’re paid a quarter more, for the map.', bad: 'Is always right about it.', look: L('#f0cfb0', '#a8502a', 2, '#7a4a6a', '#e0c890', { lashes: true, build: 0.92, age: 0.3, hat: 'beret', hatColor: '#5a3a52' }), hold: 'That hill’s wrong.',
    fire: ['I’ve corrected every map in the Reading Room at Ansbury. In pencil. They’ve asked me to stop. They’ve asked me in ink.', 'You walk in a curve, did you know? It’s to the left. I’ve put it on the map, so that people will understand the road.', 'There’s a hill that I’d like to put your name on. It isn’t a good one. But I’ve looked at it from every side, and it’s always there.'] },
  { id: 'stannard', name: 'Corporal Stannard', short: 'Stannard', trade: 'Retired', wage: 50, good: 'Hits what jumps out at you.', bad: 'Counts everybody, all the time, out loud.', look: L('#9a6a4a', '#4a4440', 0, '#4a5a6a', '#b8a878', { shoulderPads: '#6a6a72', build: 1.12, height: 1.03, age: 0.6, lashes: true }), held: 'sword', hold: 'Halt. Three, four. Halt.',
    fire: ['Thirty years in the Muster, and I never lost one. I lost a drum. I still think about the drum.', 'You sleep on your back with your mouth open. I’m not complaining. It makes you easy to find.', 'I woke up last night, and I didn’t count. I just lay there. I knew you were all here. I didn’t like it at first.'] },
];
export const CREW_BY: Record<string, Crew> = Object.fromEntries(CREW.map((c) => [c.id, c]));

/** Two who're better together, or worse, said round the second night's fire. */
export const PAIRS: { a: CrewId; b: CrewId; heart: number; say: [who: CrewId, line: string][] }[] = [
  { a: 'tapper', b: 'lovibond', heart: 1, say: [['lovibond', 'We’ve come four miles north.'], ['tapper', 'We’ve come four miles that way.'], ['lovibond', 'That’s south.'], ['tapper', 'Then it’s a good job that we turned round, isn’t it? Pass the salt.']] },
  { a: 'gudge', b: 'brimble', heart: 1, say: [['brimble', 'There’s a tawny owl in that tree, Gudge. She’s been watching you for an hour.'], ['gudge', 'Why would you tell me that?'], ['brimble', 'She brought you a mouse. It’s by your foot. I think that she’s worried you’re not eating.'], ['gudge', 'Is she? Oh. Nobody’s ever brought me a mouse.']] },
  { a: 'parrish', b: 'stannard', heart: 1, say: [['stannard', 'One, two, three, four. And I’d six buttons on this coat.'], ['parrish', 'It’s five. It was always five.'], ['stannard', 'Six.'], ['parrish', 'Would you look at that? It was in my hand. I’ll sew it on for you. I’m good with a needle. Don’t ask.']] },
  { a: 'anstey', b: 'cleeve', heart: 1, say: [['cleeve', 'How much salt’s in this?'], ['anstey', 'How much would you like there to be?'], ['cleeve', 'None.'], ['anstey', 'Then there’s none. Eat up.'], ['cleeve', 'It’s very good. I’m going to have to write you up.']] },
  { a: 'anstey', b: 'stannard', heart: -1, say: [['stannard', 'That song’s got nineteen verses. I counted.'], ['anstey', 'There’s twenty. You’ll have dropped off.'], ['stannard', 'I never drop off.'], ['anstey', 'Then I’ll do it again, shall I, and you can show me where?']] },
  { a: 'lovibond', b: 'brimble', heart: 1, say: [['brimble', 'Might one put a beetle on a map?'], ['lovibond', 'Is it always there?'], ['brimble', 'On Firstdays.'], ['lovibond', 'Then it’s a good deal more reliable than the bridge. Tell me where.']] },
];

/** What happens on the way. An option with `who` wants somebody with you; one with `use` uses something up; `h` is heart, and the rest is what it sounds like. */
export interface Choice { say: string; who?: CrewId; use?: SupplyId; then: string; h?: number; food?: number; marks?: number; /** Nothing will jump out at you, this leg; or something will, now. */ quiet?: boolean; foes?: boolean }
export interface Happening { id: string; text: string; /** Who'd notice it first, if they're with you. */ first?: CrewId; picks: Choice[] }

export const WAY: Happening[] = [
  { id: 'beck', first: 'tapper', text: 'There’s a beck across the way, a big one, and it’s had the bridge. You can see some of the bridge. It’s going past.', picks: [
    { say: 'Tapper, is there a ford?', who: 'tapper', then: 'There is. It’s forty yards down, and it’s only up to your knees. He knows it well. He’s fallen in it twice, and he shows you where.', h: 1 },
    { say: 'Get the rope across.', use: 'rope', then: 'It takes an hour, and nobody goes in above the waist. You have to leave the rope. It looks as if it’s waiting for somebody.' },
    { say: 'We’ll wade it.', then: 'You all get over. So does the food, but not at the same place, and some of it doesn’t stop.', h: -1, food: -1 } ] },
  { id: 'nest', first: 'brimble', text: 'There’s a bird sitting in the middle of the path, on four eggs. She’s about as big as a hat. She isn’t going to move, and she’d like you to know it.', picks: [
    { say: 'Mr Brimble, what does she want?', who: 'brimble', then: 'He gets down on his stomach, and has a look at her. It takes forty minutes. They seem to understand each other. Then she gets up, lets you by, and sits down again.', h: 1 },
    { say: 'Give her a biscuit.', use: 'biscuits', then: 'She eats the biscuit. She eats the bag. She moves over, by about a foot, and you go past one at a time with your hands in your pockets.', h: 1 },
    { say: 'Go round.', then: 'It’s a bog, round. You find out how deep it is, one after another.', h: -1 } ] },
  { id: 'box', first: 'parrish', text: 'A cart’s gone over in the ditch. It was a long time ago. There’s a tree growing up through it. There’s an iron box under the seat, and it’s still locked.', picks: [
    { say: 'Parrish?', who: 'parrish', then: 'You hear it click before Parrish has got down off the wheel. There’s a good deal of old money in it, and a letter that says sorry for the delay.', marks: 60 },
    { say: 'Gudge, can you open that?', who: 'gudge', then: 'Gudge can. It takes one go. Some of what’s in it goes up in the air, and you find most of it.', marks: 35 },
    { say: 'Leave it. It’s not ours.', then: 'You leave it. Everybody thinks about it for the next two miles. Nobody says so, but it makes them walk a bit straighter.', h: 1 } ] },
  { id: 'foot', first: 'cleeve', text: 'Somebody’s been walking on the side of their foot since breakfast, and telling everyone that it’s fine. It’s not fine. It’s squelching.', picks: [
    { say: 'Dr Cleeve, have a look at that.', who: 'cleeve', then: 'She has a look. She shows everybody. It’s the best she’s seen this year. Ten minutes later it’s bandaged, and the boot goes on like a glove.', h: 1 },
    { say: 'Bandage it up.', use: 'bandage', then: 'You do your best. It’s a very large bandage. But it’s dry, and nobody’s pretending any more.' },
    { say: 'It’ll wear off.', then: 'It doesn’t wear off. It goes on for the rest of the day, and so does the noise.', h: -1 } ] },
  { id: 'sign', first: 'lovibond', text: 'There’s a signpost, with two arms. They both say THIS WAY. They point in opposite directions, and they’ve both been painted by somebody who was sure.', picks: [
    { say: 'Miss Lovibond, which is it?', who: 'lovibond', then: 'She looks at the sun, and at the moss, and at the signpost. ‘Neither,’ she says. She’s right. She waits until you’re there before she says so again.', h: 1, marks: 20 },
    { say: 'Tapper, which is it?', who: 'tapper', then: 'He spits on his thumb, turns round twice, and sets off. It’s the right way. ‘I always go the other one,’ he says. ‘So I went the other one.’', h: 1 },
    { say: 'Left.', then: 'An hour later, you’re at a signpost with two arms. They both say THIS WAY.', h: -1 } ] },
  { id: 'maps', text: 'There’s a man standing on his own in the middle of nowhere, with a tray round his neck. ‘Maps!’ he shouts, when he sees you. ‘Find out where you are!’', picks: [
    { say: 'Buy one. Ten marks.', then: 'It’s a picture of a man with a tray, and there’s a cross on it. It’s quite accurate. Everybody has a look, and it cheers them all up no end.', h: 1, marks: -10 },
    { say: 'Miss Lovibond would like to see one.', who: 'lovibond', then: 'She’s got her pencil out before he can stop her. By the time she’s finished, he’s paying her. He goes off in a different direction, looking much happier.', marks: 30 },
    { say: 'How did you get here?', then: 'He thinks about it. ‘I’ve no idea,’ he says. ‘I’ve only got the one map.’ You give him something to eat, and point him at the road.', food: -1, h: 2 } ] },
  { id: 'smoke', first: 'anstey', text: 'There’s smoke coming up out of the trees, and it smells of dinner. Three charcoal burners are sitting round a pot. They’ve not seen anybody since the spring, and they’ve gone shy.', picks: [
    { say: 'Anstey, have a word with them.', who: 'anstey', then: 'She lifts the lid. There’s a silence. She asks for an onion, and she’s given one. You leave there with a whole ham, and a proposal.', food: 2, h: 1 },
    { say: 'Share the biscuits.', use: 'biscuits', then: 'They take one each, and hold it. One of them puts his in his pocket, for later. They give you a sack of potatoes, and won’t be told that it’s too many.', food: 2 },
    { say: 'Wave, and go on.', then: 'You wave. They wave. They’re still waving when you look back from the top of the hill.' } ] },
  { id: 'fog', first: 'stannard', text: 'The fog comes down so fast that you can’t see who’s talking. Somebody says, ‘I’m here.’ Somebody else says, ‘So am I.’ Then nobody says anything, and it’s worse.', picks: [
    { say: 'Stannard, count us.', who: 'stannard', then: '‘One, two, three, four, five,’ says the Corporal. There are four of you. You all hold on to each other’s coats, and go quite quickly, and when it lifts there are four again. Nobody brings it up.', quiet: true },
    { say: 'Light the lamps.', use: 'oil', then: 'You each carry one. You can’t see the path any better. But you can see each other, and that turns out to be the part that matters.', h: 1 },
    { say: 'Keep walking.', then: 'You walk into a tree. You apologise to it. It’s a while before you’re sure.', h: -1 } ] },
  { id: 'tracks', first: 'brimble', text: 'There are tracks on the path, and they’re fresh. Whatever made them was going the same way as you. It’s stopped every so often, to look back.', picks: [
    { say: 'Mr Brimble, what is it?', who: 'brimble', then: 'He’s delighted. He tells you how it hunts, and how many teeth it has. Then he tells you that it can’t smell you from the other side of the hill, and you all go and walk there.', quiet: true, h: 1 },
    { say: 'Stannard, go in front.', who: 'stannard', then: 'The Corporal goes in front. She sings something from the Muster, very loud. Whatever it was, it’s heard it before.', quiet: true },
    { say: 'Let it know we’re here.', then: 'It knows.', foes: true } ] },
  { id: 'well', first: 'gudge', text: 'There’s an old well, with no village. It’s got a good lid on it. Somebody’s scratched NOT YET on the lid, and by the look of it they’ve been back to do it again.', picks: [
    { say: 'Gudge, you know about wells.', who: 'gudge', then: 'Gudge puts an ear to the lid for a long time, and then shakes his head. ‘It’s right,’ he says. ‘It isn’t ready.’ He won’t say any more about it, but he walks at the back until dark.', h: 1 },
    { say: 'Let a lamp down.', use: 'oil', then: 'The lamp goes down for a long time. There’s a shelf, and on the shelf there’s a bucket with somebody’s savings in it. There’s a note. It says, ‘Well, all right.’', marks: 55 },
    { say: 'Put the lid back.', then: 'You put the lid back. Somebody adds a date.' } ] },
];

export const NIGHT: Happening[] = [
  { id: 'rain', text: 'It comes on to rain at about two in the morning. It’s raining inside the tent more than outside. Somebody’s put it up the wrong way round.', picks: [
    { say: 'Tie it down with the rope.', use: 'rope', then: 'It takes four of you, in your nightshirts. By the end, it’s a better tent than it’s ever been. You all stand back, in the rain, and admire it.', h: 1 },
    { say: 'Everybody into mine.', then: 'There’s room for two. It’s very warm. Nobody gets any sleep, but somebody starts laughing at about three, and it goes round.', h: 1 },
    { say: 'Go back to sleep.', then: 'You lie there, and listen to it get deeper.', h: -1 } ] },
  { id: 'thief', text: 'Something’s in the food. You can hear it eating. It isn’t trying to be quiet, and it’s got to the good part.', picks: [
    { say: 'Mr Brimble, that’s one for you.', who: 'brimble', then: 'It’s a badger. He talks to it. It goes off with one sausage, and looks back at him from the trees. He says that they’ve come to an arrangement.', h: 1 },
    { say: 'Parrish? Is that you?', who: 'parrish', then: 'There’s a pause. ‘No,’ says Parrish, with a mouth full. In the morning there’s a pheasant where the cheese was, plucked, and nobody asks.', h: 1, food: 1 },
    { say: 'Light a lamp.', use: 'oil', then: 'It’s the biggest badger that you’ve ever seen. It looks at you, and at the lamp, and it takes the lamp.' },
    { say: 'Shout at it.', then: 'It takes the bag with it. You can hear it, a long way off, being pleased with itself.', food: -1 } ] },
  { id: 'story', text: 'Nobody wants to be the first to go to bed. The fire’s low, and there’s a noise, out there, that’s probably a branch. ‘Somebody tell a story,’ says somebody.', picks: [
    { say: 'Tell the one about the lamp on the hill.', then: 'You tell it well. Too well. Nobody will go and fetch the water. But they all move in a bit closer, and they stay there.', h: 1, food: 0 },
    { say: 'Pass round the biscuits instead.', use: 'biscuits', then: 'You have a whole packet, in the dark. Everybody tells you what they’d be doing now, if they were at home. It’s mostly nothing. They all sound glad to be out of it.', h: 2 },
    { say: 'Bed. All of you.', then: 'They go to bed. You hear the branch again. It’s coughing.', h: -1 } ] },
  { id: 'home', text: 'One of them’s sitting a little way from the fire with their back to it. They’ve had a letter since Firstday, and haven’t said. It’s their mother’s birthday, and they forgot.', picks: [
    { say: 'Write to her now. I’ll see that it’s posted.', then: 'They write two sides. They read you some of it, and there’s a lot in it about you. You come out of it rather well. You’re taller.', h: 1 },
    { say: 'Dr Cleeve’s good with this.', who: 'cleeve', then: 'The doctor sits down next to them. She doesn’t say anything medical. After a while you hear her say, ‘Mine was a terror,’ and then they’re both laughing.', h: 2 },
    { say: 'Leave them be.', then: 'You leave them be. They come back by themselves, in the end, and say that it was the smoke.' } ] },
  { id: 'cold', text: 'It’s too cold to sleep. You can hear everybody’s teeth, and they’re not in time.', picks: [
    { say: 'Burn the oil.', use: 'oil', then: 'It goes up like a haystack. You’re warm for an hour, right down to your boots, and everyone falls asleep where they’re sitting.', h: 1 },
    { say: 'Anstey, is there anything hot?', who: 'anstey', then: 'There’s always something hot. You don’t ask what it is. It’s brown, and you can feel it go all the way down, and it’s got a cherry in it.', h: 1 },
    { say: 'Walk about until morning.', then: 'You walk about until morning. You do about six miles, and you’re in the same place.', h: -1 } ] },
];

export interface Expedition {
  id: string; name: string; land: RegionId; where: string; level: number;
  /** Where they wait for you, two camps, and the end of it. */
  route: [[number, number], [number, number], [number, number], [number, number]];
  /** What Mrs Tripp says about it. */ brief: string; /** What's there, before and after you've been. */ find: string;
  foes: [EnemyType, number][]; marks: number; xp: number; item: string; prop: string;
}
export const EXPEDITIONS: Expedition[] = [
  { id: 'nought', name: 'The Nought Stone', land: 'brambledeep', where: 'Hagworm Wood', level: 10, route: [[431, 581], [461, 718], [624, 842], [678, 994]],
    brief: 'The milestones on the Turnpike all count from somewhere, and it isn’t Ansbury. Mr Oake thought he’d go and see where it was.', find: 'The first milestone',
    foes: [['thornwolf', 3], ['sporejelly', 3]], marks: 180, xp: 1100, item: 'furn_ex_nought', prop: 'sv_ex_nought' },
  { id: 'bell', name: 'The Deaf Bell', land: 'starfall', where: 'The Scarth Highlands', level: 25, route: [[183, 1534], [467, 1583], [684, 1648], [1024, 1708]],
    brief: 'There’s a bell up on the Scarth that nobody’s ever heard. Shepherds tell you about it. They say it’s beautiful, and then they can’t say how they know.', find: 'A bell with nothing in it',
    foes: [['frostwolf', 3], ['whitebear', 1]], marks: 320, xp: 2600, item: 'furn_ex_bell', prop: 'sv_ex_bell' },
  { id: 'table', name: 'Breakfast for Twelve', land: 'amberwold', where: 'The Amberwold', level: 52, route: [[7146, 1582], [7284, 1583], [7457, 1529], [7588, 1756]],
    brief: 'An old king sent out for breakfast in the Amberwold, two hundred years ago, and it was never served. Mr Oake always said that somebody ought to go and see if it was still there.', find: 'A table, laid',
    foes: [['amberlynx', 3], ['amberbear', 1]], marks: 560, xp: 6200, item: 'furn_ex_egg', prop: 'sv_ex_table' },
  { id: 'post', name: 'The Last Collection', land: 'greywaste', where: 'The Greywaste', level: 78, route: [[6814, -1172], [7091, -1176], [7381, -1175], [7681, -1158]],
    brief: 'The Charter Post has a list of all its boxes. There’s one in the Greywaste. They’ve never had a letter out of it, and they’ve never liked to ask.', find: 'A post box',
    foes: [['wastehound', 4], ['risen', 3]], marks: 800, xp: 11000, item: 'furn_ex_post', prop: 'sv_ex_post' },
  { id: 'oake', name: 'Mr Oake', land: 'burnt', where: 'The Burnt Reach', level: 98, route: [[282, 10331], [48, 10190], [-247, 10165], [-541, 10108]],
    brief: 'He’s in the Burnt Reach. It’s in his last note. It’s as far as there is. I’m not worried. I’d just like to know what’s the matter with the door.', find: 'Mr Oake',
    foes: [['lavalizard', 3], ['firebeetle', 3]], marks: 1100, xp: 16000, item: '', prop: 'sv_ex_oakecamp' },
];
export const EXPEDITION_BY: Record<string, Expedition> = Object.fromEntries(EXPEDITIONS.map((e) => [e.id, e]));
/** Where Oake & Tripp is: on the grass behind the Waystation. It's a door, so far. It faces north, and what's north of it is outside. */
export const OFFICE = { x: 746, y: 20, z: 632 };
/** Where they sit when nobody's hired them: on logs, either side of the way up to the door. */
export const BENCH: Record<CrewId, [number, number]> = { cleeve: [741.4, 627], lovibond: [741.4, 625.7], brimble: [741.4, 622.9], stannard: [742.6, 620.4], anstey: [750.6, 627], gudge: [750.6, 625.7], parrish: [750.6, 622.9], tapper: [750.6, 621.6] };

/** How one's going (the flag 'exRun'). */
export interface Run {
  id: string; crew: CrewId[]; sup: Record<SupplyId, number>; heart: number;
  /** Which leg you're on, 0 to 2, and how far through it: walking, what happened happened, camped; or waiting for you at the start; or there. */
  leg: number; at: 'meet' | 'walk' | 'there';
  met: boolean; sprung: boolean; quiet: boolean; seen: string[]; log: string[]; marks: number; again?: boolean;
}
export const runOf = (g: { flag(k: string): unknown }): Run | null => { const r = g.flag('exRun') as Run | 0 | null | undefined; return r && typeof r === 'object' && EXPEDITION_BY[r.id] ? r : null; };
/** What you did with it, once you've been. */
export const went = (g: { flag(k: string): unknown }, id: string): string => String(g.flag('exp:' + id) ?? '');
/** Where you're making for now. */
export const nextStop = (r: Run): [number, number] => EXPEDITION_BY[r.id].route[r.at === 'meet' ? 0 : r.at === 'there' ? 3 : r.leg + 1];
/** The next one you could go on: the first you haven't been on. */
export const openTo = (g: { flag(k: string): unknown }, e: Expedition, level: number): 'ok' | 'level' | 'before' => { const i = EXPEDITIONS.indexOf(e); return i > 0 && !went(g, EXPEDITIONS[i - 1].id) ? 'before' : level < e.level ? 'level' : 'ok'; };
export const wages = (crew: CrewId[], sup: Record<SupplyId, number>): number => crew.reduce((a, c) => a + CREW_BY[c].wage, 0) + (Object.keys(sup) as SupplyId[]).reduce((a, s) => a + sup[s] * SUPPLIES[s].price, 0);
