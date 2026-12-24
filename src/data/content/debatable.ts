import type { DialogueTree, DNode, DOption, GameApi } from '../../game/api';
import type { Appearance } from '../../entities/humanoid';
import type { ItemDef } from '../items';
import type { NpcDef } from '../npcs';
import type { QuestDef } from '../quests';
import type { ShopDef } from '../shops';
import type { WorldThing } from '../places_regional';
import { CAMPS, HOLD, SIDE, SIDES, TIERS, TOWNS, type Side } from '../war';
import { SENTRY_IDS } from '../warFoes';
import { FACING } from '../../world/debatable';
import { at, type Marks } from './kit';
import type { Readable, RegionContent } from './types';

// THE DEBATABLE LAND'S PEOPLE (docs/DEBATABLE.md): the three marshals who'll sign you on, the three quartermasters who'll pay you, two
// carriers who'll take you there, and the Names, who live there and haven't been asked. Two stories:
//
//   dbBill, "The Bill". Nan Croser, who has the Fourth Side at Threap, has added up what the armies have knocked down in four hundred and six
//     years, and wants it handed to all three marshals. They take it three ways. There's a line at the bottom with no figure on it, and one of
//     them knows what it is. (`dbSign` = 'signed' | 'unsigned'; `dbDavy` = 'told' | 'kept')
//       serve -> back -> done
//   dbCow, "By Way of Duchess". Somebody's been tying string on Jinty Tait's cow. There's a three-handed game of merels going on by way of her
//     neck, between a quartermaster in each army, and they've never met. (`dbCowEnd` = 'collar' | 'meet' | 'marshals')
//       three -> choose -> done

const f = (g: GameApi, k: string) => g.flag(k);
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
const BILL = 'dbBill', COW = 'dbCow';

/** From a camp's or a town's own frame (world/debatable.ts) to the world. */
const put = (id: string, u: number, v: number): [number, number] => {
  const c = id.startsWith('camp') ? CAMPS[id[4] as Side] : TOWNS.find((t) => t.id === id)!, [gx, gz] = FACING[id];
  return [c.x + 0.5 + u * gx - v * gz, c.z + 0.5 + u * gz + v * gx];
};
const floorOf = (id: string) => (id.startsWith('camp') ? CAMPS[id[4] as Side].y : TOWNS.find((t) => t.id === id)!.y);
const stand = (id: string, u: number, v: number, tu: number, tv: number, anim: NpcDef['schedule'][number]['anim'] = 'idle'): NpcDef['schedule'] => [{ from: 0, to: 24, at: put(id, u, v), face: put(id, tu, tv), anim, y: floorOf(id) }];
/** Where Duchess stands about: outside Kinmouth's gate, by the wall. */
export const DUCHESS = (() => { const [x, z] = put('kinmouth', 40, 9); return { x, z, y: floorOf('kinmouth') }; })();

// ---------------------------------------------------------------- Signing on
/** Who you are to them. */
const mine = (g: GameApi) => g.war?.side() ?? null;
const boardOption: DOption = { text: 'How’s it going?', next: 'board' };
const BOARD: DNode = { text: (g) => { const w = g.war; if (!w) return 'Nobody’s told me yet.'; const sc = w.score(), m = mine(g), st = [...SIDES].sort((a, b) => sc[b] - sc[a]); return `${cap(SIDE[st[0]].name)}’s ahead, on ${sc[st[0]]}. ${cap(SIDE[st[1]].name)}’s got ${sc[st[1]]}, and ${SIDE[st[2]].name}’s got ${sc[st[2]]}. ${m ? `You’re on ${w.held(m).length} places out of the sixteen.` : 'It’s all on the board, if you want to know who’s got what.'}`; } };
const RULES: Record<string, DNode> = {
  board: BOARD,
  how: { text: 'It’s a fortnight at a time. There’s six keeps out there, and ten farms and mills and pits, and whoever’s got them gets the points for them, every hour, day and night. At the end the clerks at Threap add it up. Then we all go home for a wash, and start again on the Monday.', next: 'how2' },
  how2: { text: 'You see a farm that isn’t ours, walk in. Whoever’s there will object. See them off, stand under the flag till ours is up, and it’s ours. A keep’s the same, only it’s got a gate. You’ll want a ram for that. There’s a yard outside every one of them where you can knock one together, if you’ve brought four logs. Three bits of iron ore will get you a stone-thrower, further back. It’s slower, and nobody can empty a bucket on you.', next: 'how3' },
  how3: { text: 'And there’s the Seals. Every side’s got one, in its own best keep. Take that keep and you can walk off with it, if you can walk with it. Get it home to ours and it’s worth more than anywhere on the map, till they come and ask for it back.', next: 'how4' },
  how4: { text: 'Nobody fights in the towns, and nobody fights in the camps. Anywhere else, if you see somebody in another side’s colours, they may be a person like you and not a soldier, and they’ll hit you just the same. That’s everything. It’s not complicated. It’s only big.' },
};

interface Voice { hi: string; ask: string; sign: string; signed: string; other: (s: Side) => string; mine: string; bill: Record<string, DNode> }
const marshal = (s: Side, V: Voice): DialogueTree => ({
  start: (g) => { const m = mine(g); return m === s ? 'mine' : m ? 'other' : 'hi'; },
  nodes: {
    hi: { text: V.hi, options: [
      { text: 'What’s it about?', next: 'about' }, { text: 'How does it work?', next: 'how' }, boardOption,
      { text: `Sign on with ${SIDE[s].name}.`, next: 'sure' },
      { text: 'I’ve got something for you. It’s from Nan Croser.', cond: (g) => at(g, BILL) === 'serve' && !f(g, 'dbB:' + s), next: 'b1' },
      { text: 'Just looking.' },
    ] },
    about: { text: V.ask, next: 'hi2' },
    hi2: { text: 'Well?', options: [{ text: 'How does it work?', next: 'how' }, { text: `Sign on with ${SIDE[s].name}.`, next: 'sure' }, { text: 'Not today.' }] },
    ...RULES,
    sure: { text: V.sign, options: [
      { text: 'I’ll sign.', next: 'signed', effect: (g) => { g.war?.join(s); } },
      { text: 'I’ll think about it.' },
    ] },
    signed: { text: V.signed },
    mine: { text: V.mine, options: [
      boardOption, { text: 'How does it work again?', next: 'how' },
      { text: 'I’ve got something for you. It’s from Nan Croser.', cond: (g) => at(g, BILL) === 'serve' && !f(g, 'dbB:' + s), next: 'b1' },
      { text: 'I’ll get on.' },
    ] },
    other: { text: (g) => V.other(mine(g)!), options: [
      boardOption,
      { text: 'I’ve got something for you. It’s from Nan Croser.', cond: (g) => at(g, BILL) === 'serve' && !f(g, 'dbB:' + s), next: 'b1' },
      { text: 'I was only passing.' },
    ] },
    ...V.bill,
  },
});
const served = (s: Side) => (g: GameApi) => { g.setFlag('dbB:' + s, 1); if (SIDES.every((q) => q === s || f(g, 'dbB:' + q))) g.setStage(BILL, 'back'); };

const ada = marshal('c', {
  hi: 'If you’re the farrier, it’s the grey. If you’re not, I’m Ada Thorley, and this is what the Charter’s got instead of a plan.',
  ask: 'That moor out there. Two hundred years back somebody drew a line across a map to say where the Counties stopped, and the pen skipped. That’s it. That’s all it is. I’ve taken Tarras forty-one times, for a skip in a line.',
  sign: 'Before you do. It’s for the fortnight, and there’s no changing your mind in the middle of it, because the last time we let people do that nobody knew who to feed. Still want to?',
  signed: 'Good. There’s your sash. See Winnie Stott about boots, and about being paid. And eat something before you go out. You’d be surprised how many don’t.',
  mine: 'You’re back. Good. I count everybody in, and I don’t like it when I’ve got a number over.',
  other: (s) => `You’re wearing ${SIDE[s].name}’s sash. That’s all right, nobody’ll touch you in here. Mind the tent ropes. Have you eaten?`,
  bill: {
    b1: { speaker: 'narrator', text: 'She takes the bill, and doesn’t laugh. She reads all of it, standing up. It takes a good while. A man comes with a message and she holds up a finger and he waits.', next: 'b2' },
    b2: { text: 'Four hundred and six years. She’s put the bridge down as ours, and it was. She’s put the church down twice, and it was twice. I can’t pay this. There isn’t this much. If you put the whole of the Counties up for sale you’d be short.', next: 'b3' },
    b3: { text: 'There’s a line at the bottom. It just says “Davy”. There’s no figure on it.', options: [
      { text: 'I noticed that.', next: 'b4' },
      { text: 'Do you know what it means?', next: 'b4' },
    ] },
    b4: { speaker: 'narrator', text: 'She folds the bill along the creases it came with. She has trouble with the last one.', next: 'b5' },
    b5: { text: 'Davy Croser. He’d brought us eggs. It’s thirty-one years in March. We were at Nowt Field, I was a corporal, and he’d come out from Threap with a basket of eggs because we’d paid for them, and he’d got as far as the middle.', next: 'b6' },
    b6: { text: 'I’ve never known if she knew any of it. Nobody went and told her. I was going to. You tell her it was noon. He wasn’t on his own. I had hold of his hand, and he was cross about the eggs, and then he wasn’t. If you think she’d want that. If you don’t, then don’t. You’ve met her, and I’ve only ever sent people.', effect: served('c') },
  },
});

const remy = marshal('a', {
  hi: 'You are not on my list. That is not a complaint. My list was drawn up by a committee. Remy Vautrin, for the Assembly.',
  ask: 'There are nine roads into Serra, and eight of them have somebody standing on them asking for money. This would be the ninth. The Assembly voted for it by two hundred and six to two hundred and four. One of the four is my mother.',
  sign: 'It is until the end of the campaign, and it is not transferable. I am required to ask whether anybody has made you do this.',
  signed: 'Thank you. Idris Valle will issue you with a sash. You will be told there are no boots. There are boots. Ask him twice.',
  mine: 'Good. I have written you down as present. It goes in the minutes, and somebody in Callis reads the minutes, I’m told.',
  other: (s) => `That is ${SIDE[s].name}’s sash. You are on truce ground, and I am at my lunch, so we shall say no more about it.`,
  bill: {
    b1: { text: 'A bill. One moment. Is it itemised?', next: 'b2' },
    b2: { speaker: 'narrator', text: 'He sits down with it, and takes out a pencil. He ticks things. Now and then he makes a small noise, like a man finding his own name.', next: 'b3' },
    b3: { text: 'Item eighty-eight, a bridge, is the Charter’s. The rest of ours is right. Item two hundred and three is right to the shilling. It’s a cow shed. I remember thinking at the time that nobody would ever know who’d done it.', next: 'b4' },
    b4: { text: 'I can’t pay it. I can propose it. It’ll go to a committee, and the committee will ask for receipts, and she’ll be dead by then, and so shall I. But it will have been proposed, and it will be in the minutes, and they can’t take things out of the minutes. Will she think that’s nothing?', options: [
      { text: 'I think she’ll take it.', next: 'b5' },
      { text: 'Yes. Probably.', next: 'b6' },
    ] },
    b5: { text: 'Then here is a numbered slip. She’s number one. I’ve never given anybody number one before.', effect: served('a') },
    b6: { text: 'So do I. Here is a numbered slip anyway. She’s number one. Tell her I ticked it.', effect: served('a') },
  },
});

const orsa = marshal('l', {
  hi: 'Come in, come in, wipe nothing, it’s a tent! Orsa Belfiore. I’ve got the League’s contract out here, which makes me the only person on this moor who’s doing it for the money, and I sleep beautifully.',
  ask: 'It’s Serra. Look at it! It’s stuck to Serra! The other two came by boat. But the Bassa of Ostra won’t pay for Verrum’s soldiers, and Verrum won’t stand next to Ostra’s, and so they hired me. I’ve worked for all three sides, you know. The Charter does the best breakfast.',
  sign: 'Lovely. It’s for the fortnight, and it’s binding, and I’ll be hurt if you go off with somebody else, but only till the Monday. Shall I put you down?',
  signed: 'There! Lello Bruni’s got your sash, and he’s got the money as well, so be nice to him. You’re paid in advance for being brave and in arrears for being clever.',
  mine: 'My favourite! I say that to everyone. Off you go and take something off somebody.',
  other: (s) => `Oh, you’re with ${SIDE[s].name}. No, sit down, I’ve worked for them. Is the food still like that?`,
  bill: {
    b1: { text: 'For me? Oh, it’s a bill. Oh, it’s a good one. Look at the hand on that! Who’s this Nan Croser, and does she want a job?', next: 'b2' },
    b2: { speaker: 'narrator', text: 'She reads the first page quickly, and the second one slowly, and doesn’t turn to the third.', next: 'b3' },
    b3: { text: 'All right. I’ve got a thing here called a contingency. It’s four thousand marks. It’s for if I have to run away. I’ll give her that, in her hand, today, and all I need’s her name on a bit of paper saying the League’s settled up and there won’t be another one of these. That’s the League’s lawyers, it isn’t me. I’d have left that bit off.', options: [
      { text: 'Four thousand isn’t what it says at the bottom.', next: 'b4' },
      { text: 'I’ll take it to her.', next: 'b5' },
    ] },
    b4: { text: 'No, love. It’s about one part in three thousand. But it’s this year’s roofs, and it’s real, and I’ve been in this trade thirty years and I never once saw anybody get the other thing.', next: 'b5' },
    b5: { text: 'Here’s the paper. If she signs it, she shows it to Lello and he counts it out. If she tears it up, bring me a bit, will you? I’d like to have it.', effect: served('l') },
  },
});

// ---------------------------------------------------------------- Being paid
const player = (g: GameApi) => at(g, COW) === 'three' && !!f(g, 'dbC:note');
interface Purser { hi: string; paid: string; none: string; shared: string; cow: Record<string, DNode>; after: Record<string, string> }
const purser = (s: Side, V: Purser, shop: string): DialogueTree => ({
  start: (g) => (at(g, COW) === 'done' && f(g, 'dbCowEnd') && !f(g, 'dbCA:' + s) ? 'cz' : 'hi'),
  nodes: {
    hi: { text: V.hi, options: [
      { text: 'I’ve come for my pay.', cond: (g) => mine(g) === s && (g.war?.owed() ?? -1) >= 0, effect: (g) => { g.toast(g.war!.pay()); }, next: 'paid' },
      { text: 'What have the farms and mills sent in?', cond: (g) => mine(g) === s && !!g.war?.shareReady(), effect: (g) => { g.toast('Your share: ' + g.war!.share()); }, next: 'shared' },
      { text: 'What do I have to do to be paid?', cond: (g) => mine(g) === s && (g.war?.owed() ?? -1) < 0, next: 'none' },
      { text: 'What are you selling?', effect: (g) => g.openShop(shop) },
      { text: 'Do you know a cow called Duchess?', cond: (g) => player(g) && !f(g, 'dbC:' + s), next: 'c1' },
      { text: 'Nothing, thanks.' },
    ] },
    paid: { text: V.paid },
    shared: { text: V.shared },
    none: { text: (g) => { const m = g.war?.merit() ?? 0, t = TIERS.find((q) => q.merit > m); return V.none + (t ? ` You’ve got ${m} to your name. The next pay’s at ${t.merit}. Taking a farm’s worth up to three, a keep up to six, holding one three, and a Seal’s worth ten.` : ' You’ve had all there is this time. There’ll be more on the Monday.'); } },
    ...V.cow,
    cz: { text: (g) => V.after[String(f(g, 'dbCowEnd'))], effect: (g) => { g.setFlag('dbCA:' + s, 1); } },
  },
});
const told = (s: Side) => (g: GameApi) => { g.setFlag('dbC:' + s, 1); if (SIDES.every((q) => q === s || f(g, 'dbC:' + q))) g.setStage(COW, 'choose'); };

const winnie = purser('c', {
  hi: 'Boots, beans, bandages. In that order. Winnie Stott. What are you short of?',
  paid: 'Count it. I always say count it. Nobody ever does, and I could have been robbing you all for years.',
  shared: 'That’s your share. It came in on a cart this morning, and it’ll go out on you.',
  none: 'You go out there and get something for us, and I hear about it, and I write it down.',
  cow: {
    c1: { text: 'No.', next: 'c2' },
    c2: { speaker: 'narrator', text: 'She carries on folding a blanket. She folds it into half, and quarters, and eighths, and then there isn’t anything left to fold.', next: 'c3' },
    c3: { text: 'Is she all right? She’s not been hurt?', options: [{ text: 'She’s fine. The string’s rubbing.', next: 'c4' }, { text: 'It’s you, then.', next: 'c4' }] },
    c4: { text: 'Four years. I found it under her neck when I was looking for ticks. It said “Black to 9. Does anybody want a game?” I’d not had a game since my dad. So I put Green to 14. I thought it’d be some lad. I don’t know who they are. I know one of them’s got a bad foot and the other one cheats.', next: 'c5' },
    c5: { text: 'I know what it is. It’s writing to the enemy. There’s a rope for that. But I’m only telling them where I’m putting a pebble.', effect: told('c') },
  },
  after: {
    collar: 'Jinty’s put a proper collar on her. There’s a purse on it, with a flap. I had a move on Tuesday and it was bone dry. I don’t know what you did. Don’t tell me, I can’t be made to say it, then.',
    meet: 'Well, I met them. Sunday, at the Fourth Side. He’s about nineteen stone, the one with the foot! I’d got him down as thin. We didn’t say what side anybody was. We didn’t get the board out till gone ten.',
    marshals: 'The marshal had me in. She wasn’t angry. She said she’d got to be seen to stop it, and she stopped it. Then she asked me whose go it was.',
  },
}, 'db_shopc');

const idris = purser('a', {
  hi: 'We have no boots. If you ask me again, we have boots. It’s so I know who wants them. Idris Valle, stores.',
  paid: 'Sign there. And there. That one’s for the pen.',
  shared: 'This is what our farms and mills have sent. I’ve divided it by everybody. It didn’t go, so you’ve got the remainder.',
  none: 'You take something, or keep something, and the corporal tells me, and I move a bead along.',
  cow: {
    c1: { text: 'That’s a very particular question.', options: [{ text: 'It’s a very particular cow.', next: 'c2' }] },
    c2: { text: 'I see. Sit down. Not there, that’s paid for. I started it. I had a bad foot, and I was laid up in a shed at Winterhope with nobody to talk to for eleven days, and she kept coming in out of the rain. I’d a bit of paper. I didn’t think anyone’d answer. I got two answers! In different hands!', next: 'c3' },
    c3: { text: 'I’ve won thirty-one games. I’m told one of them says I cheat. I don’t cheat. I’ve got nothing else to do, and I think about it a great deal, and I expect that’s what it looks like.', next: 'c4' },
    c4: { text: 'I order for four hundred people. I know to the ounce what they eat. I couldn’t tell you what one of them laughs at. I know what Green laughs at. If you’re going to report it, would you wait till Thursday? I’m two moves off.', effect: told('a') },
  },
  after: {
    collar: 'There’s a purse on her now, with a button. Very well made. I’ve started writing longer.',
    meet: 'I went. I nearly didn’t, I got as far as the well and went back twice. They’d kept me a seat with a stool for the foot. I lost. I’ve never been so happy to lose anything in my life, and I’ve lost a fort.',
    marshals: 'It was in the minutes. “Item nine, a cow.” The colonel read it out himself, and didn’t look at anyone. I’ve still got the board set up. It’s Blue’s move. It’ll always be Blue’s move.',
  },
}, 'db_shopa');

const lello = purser('l', {
  hi: 'Lello Bruni, paymaster! Everybody’s friend on the first of the month. What’ll it be?',
  paid: 'There you are, warm from the box. Don’t spend it in Kinmouth, there’s nothing in Kinmouth.',
  shared: 'Fresh off the farm! Well, off somebody’s farm. It’s ours today.',
  none: 'You do something splendid, somebody runs and tells me, and I open the box. I love opening the box.',
  cow: {
    c1: { text: 'Duchess? Big black girl, white sock, walks like she’s late? Never heard of her.', options: [{ text: 'You’re Blue.', next: 'c2' }] },
    c2: { text: 'Shh! Yes. Blue. Isn’t it marvellous? Did they tell you I cheat? I do cheat! I move two at once and see if anyone writes back about it. Black always does. Green lets me off. That’s how I know she’s a woman, or he’s a very nice man.', next: 'c3' },
    c3: { text: 'I’ve been in seven armies. I’ve got a hundred friends in every town from here to Verrum, and I’ve never had a letter from one of them. Then a cow comes up and there’s one for me. “Blue, is your chest any better?” I’d forgotten I’d said!', next: 'c4' },
    c4: { text: 'They’d dock me the year if they knew. I’d still do it. But she’s an old cow, and I’ve seen her neck, and I haven’t liked myself this week.', effect: told('l') },
  },
  after: {
    collar: 'A purse! On a cow! She looks like a banker. I sent the other two a biscuit each, and Green sent back a drawing of it being eaten.',
    meet: 'We met! At the Fourth Side! Green IS a woman, and she’s terrifying, and Black’s a great big shy man who’d put on a clean shirt. I didn’t cheat all night. I couldn’t, with them looking at me.',
    marshals: 'The captain-general laughed till she had to sit down, and then she docked me the year. She had to, it’d gone round. I’ve moved my pebble anyway. I’ve got to tell somebody. Blue to 6.',
  },
}, 'db_shopl');

// ---------------------------------------------------------------- Getting there
const carrier = (hi: string, talk: string): DialogueTree => ({
  start: () => 'hi',
  nodes: {
    hi: { text: hi, options: [
      { text: 'What’s the Debatable Land?', next: 'what' },
      ...SIDES.map((s) => ({ text: `Take me to ${SIDE[s].camp}. (${cap(SIDE[s].name)})`, next: 'go' + s })),
      { text: 'Not today.' },
    ] },
    what: { text: talk, next: 'what2' },
    what2: { text: 'Nobody’s any stronger for having been, and you don’t need to go for any reason but wanting to. I’d not go under about fifty. You can look round without signing anything, and nobody’ll lay a hand on you till you’ve picked a side. After that they will.', next: 'hi2' },
    hi2: { text: 'So. Which lot?', options: [...SIDES.map((s) => ({ text: `${SIDE[s].camp}. (${cap(SIDE[s].name)})`, next: 'go' + s })), { text: 'None of them, today.' }] },
    ...Object.fromEntries(SIDES.map((s) => ['go' + s, { text: 'Two days. Hold on to something that isn’t me.', options: [{ text: '(Get up on the cart.)', effect: (g: GameApi) => { g.warCamp?.(s); } }, { text: 'I’ve changed my mind.' }] }])),
  } as Record<string, DNode>,
});
const dunstan = carrier('If it’s post, it’s Tuesdays. If it’s you, it’s now. I do the run out to the war.',
  'It’s that bit of moor off the top corner, past the Sallow Wood. The Counties want it, and Morrow wants it, and Serra’s stuck to it. They’ve got six castles and a windmill, and they swap them about. I left a foot there. I’m not bitter. I go past it twice a week.');
const nella = carrier('Cart for the Debatable Land! Room for one more, there’s always room for one more, that’s what’s wrong with it!',
  'A war, but a tidy one. Three armies, six keeps, and a clerk who adds it up every fortnight. My gran sold them pies. My mother sold them pies. I said I’d do something else with my life, so now I take people to where the pies are.');

// ---------------------------------------------------------------- The Names
const nan: DialogueTree = {
  start: (g) => { const s = at(g, BILL); return !s ? 'hi' : s === 'serve' ? 'w' : s === 'back' ? 'e1' : 'z'; },
  nodes: {
    hi: { text: 'Sashes off, or turned inside out. I don’t mind which. There’s three sides to that war, and this is the fourth one, and it’s got pies.', options: [
      { text: 'What’s that you’re writing?', next: 'q1' },
      { text: 'Who lives out here?', next: 'who' },
      { text: 'I’ll have a pie.', effect: (g) => g.openShop('db_nan') },
      { text: 'I’ll sit by the fire.' },
    ] },
    who: { text: 'The Names. Croser, Elwand, Tait, Routledge. We were here before there was a line for it to be the wrong side of. They call it the Debatable Land. We’ve never been in the debate.' },
    q1: { text: 'A bill. My gran started it. I’ve just finished. It’s everything they’ve knocked down since the first lot came, and who did it, and what it’d cost to put back. Two hundred and twelve barns. Thirty-one mills. The church, twice.', next: 'q2' },
    q2: { text: 'I want it given to them. Not sent, they lose things. I want somebody to walk up to each of those three marshals and put it in their hand. I’d go myself, but I’d say something.', options: [
      { text: 'I’ll take it to them.', next: 'q3', effect: (g) => { g.setStage(BILL, 'serve'); } },
      { text: 'They’ll never pay it.', next: 'q4' },
      { text: 'Not me.', next: 'n' },
    ] },
    q4: { text: 'No, I know that. I’m not simple. I want them to have had it.', options: [
      { text: 'I’ll take it to them.', next: 'q3', effect: (g) => { g.setStage(BILL, 'serve'); } },
      { text: 'Not me.', next: 'n' },
    ] },
    n: { text: 'No. Well. Have a pie, then.' },
    q3: { text: 'There’s three copies, I did them all by hand. Thorley’s at Quarrel Green, Vautrin’s at the Long Lines, and the loud one’s at Lodestar Field. Give it to them and watch their faces. That’s the bit I want. I want to know what their faces did.' },
    w: { text: (g) => { const n = SIDES.filter((s) => f(g, 'dbB:' + s)).length; return n ? `That’s ${n === 1 ? 'one' : 'two'}. No, don’t tell me yet. I want it all at once, and I want to be sat down.` : 'You’ve still got all three under your arm. I can see them.'; }, options: [
      { text: 'What’s the last line? It just says “Davy”.', next: 'wd' }, { text: 'I’ll have a pie.', effect: (g) => g.openShop('db_nan') }, { text: 'I’ll get on.' },
    ] },
    wd: { text: 'You can read, then. It doesn’t want a figure. They’ll know what it is or they won’t.' },
    // Back with it
    e1: { speaker: 'narrator', text: 'She sees you come in with nothing under your arm. She wipes the counter down from one end to the other, hangs up the cloth, and sits.', next: 'e2' },
    e2: { text: 'Go on, then. What did their faces do?', options: [{ text: '(Tell her about Vautrin, and give her the slip.)', next: 'e3' }] },
    e3: { text: 'He ticked it? Every one? And he remembered the cow shed. Number one. Hm. I’ll put that in the frame, I think. I never thought I’d be number one of anything they had.', options: [{ text: '(Tell her about Belfiore, and give her the paper.)', next: 'e4' }] },
    e4: { text: 'Four thousand. That’s the Elwands’ roof and the school, and there’d be a bit over. And I’d never be able to send them another. What would you do? No, I’m asking. You’ve seen her and I haven’t.', options: [
      { text: 'Sign it. It’s this winter’s roofs.', next: 'e5s', moral: { id: 'dbBill:sign', a: 0, tr: { compassion: 1 }, npc: { db_nan: 5 } }, effect: (g) => { g.setFlag('dbSign', 'signed'); } },
      { text: 'Don’t. It’s the only thing you’ve got that they haven’t taken.', next: 'e5n', moral: { id: 'dbBill:tear', a: 0, tr: { courage: 1 }, npc: { db_nan: 5 } }, effect: (g) => { g.setFlag('dbSign', 'unsigned'); } },
    ] },
    e5s: { speaker: 'narrator', text: 'She signs it. She has a lovely hand. She looks at her name for a bit, as though it might do something.', next: 'e6' },
    e5n: { speaker: 'narrator', text: 'She tears it across, and across again, and gives you a piece. “She asked for a bit, didn’t she? You’ve got the look of someone who’s been asked for a bit.”', next: 'e6' },
    e6: { text: 'And Thorley? What did she do?', options: [
      { text: 'She read all of it. She was there, Nan. She was with Davy.', next: 'd1', moral: { id: 'dbBill:told', a: 1, tr: { honesty: 2 }, npc: { db_nan: 15, db_ada: 10 } }, effect: (g) => { g.setFlag('dbDavy', 'told'); } },
      { text: 'She read all of it, standing up. She said it was right.', next: 'k1', moral: { id: 'dbBill:kept', a: 0, tr: { compassion: 1, deception: 1 } }, effect: (g) => { g.setFlag('dbDavy', 'kept'); } },
    ] },
    d1: { speaker: 'narrator', text: 'You tell her. Noon, and the eggs, and whose hand it was. She doesn’t say anything until you’ve got to the end, and then for some time after.', next: 'd2' },
    d2: { text: 'Noon.', next: 'd3' },
    d3: { text: 'I’d always had it as the morning. I was hanging washing out, and I’ve thought about that washing every day for thirty-one years. Whether I’d have heard, if I’d not been singing. And it was noon. I was at my sister’s at noon. We’d got the window open. We were laughing at something.', next: 'd4' },
    d4: { text: 'He would be cross about the eggs.', next: 'd5', effect: (g) => finishBill(g) },
    d5: { text: 'You tell her there’s a pie here. She needn’t take the sash off.' },
    k1: { text: 'Standing up. Well, that’s something. She didn’t say anything about the bottom line?', options: [
      { text: 'She folded it up. She had trouble with the last fold.', next: 'k2' },
      { text: 'No.', next: 'k3' },
    ] },
    k2: { speaker: 'narrator', text: 'Nan looks at you for a good while. Then she gets up, and puts a pie in front of you, and doesn’t ask you anything else. You think she might be giving you time.', next: 'k4', effect: (g) => finishBill(g) },
    k3: { text: 'No. They don’t know, then. I thought one of them might.', next: 'k4', effect: (g) => finishBill(g) },
    k4: { text: 'Thank you for walking it round. It’s been in this house a hundred years, and it’s nice to have the table back.' },
    z: { text: (g) => (f(g, 'dbDavy') === 'told' ? 'She came in, you know. Thorley. On her own, by the back. She had the pie. We didn’t say much. She did the washing-up.'
      : f(g, 'dbSign') === 'signed' ? 'The Elwands’ roof’s on. You can see it from the well. It’s a bit red, for me.' : 'I’ve started on the next one. Page one. It’s only got a hen house on it so far, but it’s early.'), options: [
      { text: 'There’s something I didn’t tell you. About Davy.', cond: (g) => f(g, 'dbDavy') === 'kept', next: 'd1', moral: { id: 'dbBill:told', a: 1, tr: { honesty: 2 }, npc: { db_nan: 10, db_ada: 10 } }, effect: (g) => { g.setFlag('dbDavy', 'told'); } },
      { text: 'I’ll have a pie.', effect: (g) => g.openShop('db_nan') }, { text: 'Goodnight, Nan.' },
    ] },
  },
};
function finishBill(g: GameApi): void { if (at(g, BILL) === 'done') return; g.addMarks(520); g.addXp('melee', 8200); g.give('furn_thebill'); g.setStage(BILL, 'done'); }

const jinty: DialogueTree = {
  start: (g) => { const s = at(g, COW); return !s ? 'hi' : s === 'three' ? 'w' : s === 'choose' ? 'c0' : 'z'; },
  nodes: {
    hi: { text: 'Don’t stand behind her. That’s Duchess. She’s been stolen a hundred and nine times. All three of them have had her. She has her dinner, and has a look round, and walks home.', options: [
      { text: 'What’s that round her neck?', next: 'q1' },
      { text: 'Doesn’t anybody stop her?', next: 'st' },
      { text: 'I’ll go round the front.' },
    ] },
    st: { text: 'Would you?' },
    q1: { text: 'String! And it’s not mine! It’s every time now. Somebody’s tying something under there and it’s rubbed her raw, look. I took one off and there was a bit of paper in it that said “Black to 21, how’s the foot.” Is that spying? I don’t want her hung.', options: [
      { text: 'I’ll have a look at it.', next: 'q2', effect: (g) => { g.setStage(COW, 'three'); } },
      { text: 'It’s probably nothing.', next: 'n' },
    ] },
    n: { text: 'It’s not nothing to her.' },
    q2: { text: 'Go on, then, she likes her ears done first. If it’s soldiers, it’ll be somebody that stops in camp. The ones that go out don’t have string.' },
    w: { text: (g) => (f(g, 'dbC:note') ? 'So there’s three of them? One in each? Well, find out who, and tell them it’s sore.' : 'It’s under her chin. Do her ears first.'), options: [{ text: 'What sort of person has string?', next: 'w2' }, { text: 'I’ll find them.' }] },
    w2: { text: 'Whoever does the stores. My brother did the stores. He’d string in every pocket.' },
    c0: { text: 'You’ve got a face on. Who is it?', options: [{ text: '(Tell her.)', next: 'c1' }] },
    c1: { text: 'A game? All that’s for a game? Four years, she’s been going over that moor in the dark with bolts going off, for pebbles!', next: 'c2' },
    c2: { speaker: 'narrator', text: 'She looks at the cow. The cow looks back at her in a way that suggests it’s known all along.', next: 'c3' },
    c3: { text: 'Well, she can’t go on with string. What’s to be done with them?', options: [
      { text: 'Make her a proper collar, with a purse on it. Say nothing.', next: 'x1', moral: { id: 'dbCow:collar', a: 1, tr: { loyalty: 1, compassion: 1 }, npc: { db_jinty: 10 } }, effect: (g) => { g.setFlag('dbCowEnd', 'collar'); } },
      { text: 'It’s time they met. Threap’s truce ground, and Nan’s got a table.', next: 'x2', moral: { id: 'dbCow:meet', a: 1, tr: { courage: 1, generosity: 1 }, npc: { db_jinty: 10, db_nan: 5 } }, effect: (g) => { g.setFlag('dbCowEnd', 'meet'); } },
      { text: 'Their marshals ought to know. One day it won’t be pebbles.', next: 'x3', moral: { id: 'dbCow:marshals', a: 0, tr: { honesty: 1, loyalty: 1 }, npc: { db_winnie: -10, db_idris: -10, db_lello: -10 } }, effect: (g) => { g.setFlag('dbCowEnd', 'marshals'); } },
    ] },
    x1: { text: 'With a flap, so it doesn’t get wet. I’ve a bit of harness would do. And I’ll put her name on it, so they know it’s her they’ve to thank.', next: 'x9' },
    x2: { text: 'All in one room? With no cow? They won’t know what to say to each other. I’d best send her along as well.', next: 'x9' },
    x3: { text: 'I suppose they ought. I suppose you’re right. I wish it’d been spying, now. I’d have felt better about it.', next: 'x9' },
    x9: { text: 'Here. She found this out on the moor and brought it home. It’s got three corners. I never knew what it was for.', effect: (g) => { if (at(g, COW) === 'done') return; g.addMarks(480); g.addXp('melee', 7600); g.give('furn_threeboard'); g.setStage(COW, 'done'); } },
    z: { text: (g) => (f(g, 'dbCowEnd') === 'collar' ? 'She’s got a purse now. She’s very grand. She was stolen again on Friday, and whoever it was had done the buckle up a hole looser. That’s manners, that is.'
      : f(g, 'dbCowEnd') === 'meet' ? 'Every Sunday, they’re at it. She walks over with them of her own accord and stands with her head in the window. Nan’s started charging her.'
        : 'No string on her since. It’s healed up lovely. She still walks round by all three camps. She stands about a bit in each. Then she comes home.') },
  },
};

const tam: DialogueTree = {
  start: () => 'hi',
  nodes: {
    hi: { text: 'Shh. Seven, and two is nine. Yes? Tam Elwand. I do the score. They all three wanted to do it themselves, and they all three got different answers, so now it’s me.', options: [
      boardOption, { text: 'Why you?', next: 'why' }, { text: 'Who’s going to win?', next: 'win' }, { text: 'I’ll let you count.' },
    ] },
    board: BOARD,
    why: { text: 'Because I don’t care who wins. I’ve never met anyone who believes me. I like it when it comes out even.' },
    win: { text: 'Whoever’s ahead at midnight on the second Sunday. My dad did it before me, and it was all to play for every time, and he did it for forty years. He said the secret was it never mattered who. Then he’d say, don’t tell them that.' },
  },
};
const hob: DialogueTree = {
  start: () => 'hi',
  nodes: {
    hi: { text: 'Logs, ore, bread. We’ve nothing left, mind, it’s all been taken. That’s five marks.', options: [
      { text: 'What have you got?', effect: (g) => g.openShop('db_hob') },
      { text: 'I thought you’d nothing left.', next: 'l' },
      { text: 'Good luck to you.' },
    ] },
    l: { text: 'That’s what’s on the sign. You put “we’ve nothing left” on a sign and they ride straight past. We’ve had it up since my grandad’s day. We’ve got two cellars and a smokehouse! Don’t you dare.' },
  },
};

// ---------------------------------------------------------------- On watch
const SENTRY_SAYS: Record<Side, { friend: string[]; other: string[]; none: string[] }> = {
  c: { friend: ['All quiet. I don’t like it. I like it better than the other thing.', 'If you’re stopping, there’s a kettle on. If you’re not, there’s still a kettle on.', 'The serjeant says stand up straight in case somebody’s painting us.'],
    other: ['You’re not one of ours. I’m going to look over there for a bit, and then I’m going to shout.'], none: ['Not signed with anybody? Very wise. Mind the ditch.', 'You can have a look round. Don’t touch the flag, it’s a whole business.'] },
  a: { friend: ['Present and correct. I’ve been correct since four this morning.', 'There was a vote on whether to have a night watch. I wasn’t there. I was on watch.', 'Nothing’s moved but a cow, and she had right of way.'],
    other: ['I’m to ask you for the password. You haven’t got it. That’s awkward, isn’t it?'], none: ['Civilian? You may proceed. It’s in the regulations. I’ve read them, there’s nothing else to do.', 'It’s warmer round the back, if you’re only visiting.'] },
  l: { friend: ['Lovely spot, isn’t it? I’m getting paid for this!', 'Tell the captain-general I’m being very brave. I’m not, but tell her.', 'Third time we’ve had this place. I’ve left my pipe here twice.'],
    other: ['Oh, you’re on the other lot. Give me a moment, I’ve put my helmet down somewhere.'], none: ['Just looking? Everybody’s just looking till the Monday.', 'Have a wander. Nobody hits a guest.'] },
};
const holdOf = (id: string) => HOLD[id.split('-')[2]];
const sentry = (id: string): DialogueTree => ({ start: () => 'hi', nodes: { hi: { text: (g) => {
  const h = holdOf(id), own = g.war?.owner(h.id) ?? h.start, m = mine(g), i = Number(id.split('-')[3]), S = SENTRY_SAYS[own], list = m === own ? S.friend : m ? S.other : S.none; return list[i % list.length];
}, options: [{ text: 'What is this place?', next: 'what' }, { text: 'I’ll leave you to it.' }] }, what: { text: `${holdOf(id).name}. ${holdOf(id).about}` } } });

// ---------------------------------------------------------------- What there is to read
const readables: Record<string, Readable> = {
  dbBoard: { title: 'The War Board', body: (g) => g.war?.board().body ?? 'It’s been rubbed out, and nobody’s come to do it again.' },
  dbTheBill: { title: 'Nan Croser’s bill', body: [
    'To: whoever’s in charge. Three copies. It’s in three hands. The first one’s been dead ninety years, and pressed very hard.',
    'Item 1. A barn (burned). Item 2. The same barn. Item 3. A barn, put up on the other side of the yard to be out of the way (burned).',
    'Item 41. Church roof. Item 42. Church. Item 88. Kinmouth bridge, by the Charter, who’d built it. Item 116. A field of barley, walked on. Item 117. The same, next year. Item 118. The same.',
    'Item 203. Cow shed. They will say this was the wind.',
    'It goes on for eleven pages. Every line has a figure at the end of it, down to the farthing, and they’ve all been checked in a different ink. At the bottom of the last page there’s one that hasn’t. It says “Davy”, and then there’s the line ruled ready, and nothing on it.',
  ].join('\n\n') },
  dbNote: { title: 'What was under the string', body: [
    'It’s a twist of paper the size of your thumb, gone soft with being next to a cow. There are three hands on it, one under another.',
    '“Black to 21. How is the chest, Blue? We had snow. I have found a very good stone and shall be using it for a pebble from now on so please do not think I have started again.”',
    '“Green to 3. That’s a mill, so I’m having one of yours, Blue, sorry. Chest is his, foot is yours, I’ve got nothing wrong with me and I’m feeling left out.”',
    '“Blue to 8 and also to 15!! Chest much better thank you. They have made us move camp eleven yards. What is everybody having for dinner?”',
    'There’s room left at the bottom for whoever’s next.',
  ].join('\n\n'), effect: (g) => { if (at(g, COW) === 'three') g.setFlag('dbC:note', 1); } },
};

const [NX, NZ] = put('threap', 30, 15.8);
const camps = ['campc', 'campa', 'campl'];
const things: WorldThing[] = [
  ...[...camps, 'threap'].map((id): WorldThing => { const [x, z] = put(id, id === 'threap' ? 4 : -4, id === 'threap' ? 0 : -6); return { land: 'serra', id: 'dbBoard-' + id, x, z, y: floorOf(id), label: 'Read the war board', radius: 2.4, read: 'dbBoard', look: 'none' } as WorldThing; }),
  { land: 'serra', id: 'dbBillT', x: NX, z: NZ, y: floorOf('threap'), label: 'Look at what she’s been writing', radius: 2, read: 'dbTheBill', look: 'none', when: (g: GameApi) => at(g, BILL) !== 'done' } as WorldThing,
  { land: 'serra', id: 'dbCowT', x: DUCHESS.x, z: DUCHESS.z, y: DUCHESS.y, label: 'Do Duchess’s ears, and look under her chin', radius: 2.6, read: 'dbNote', look: 'none', when: (g: GameApi) => at(g, COW) === 'three' } as WorldThing,
];

// ---------------------------------------------------------------- Quests
const NAMES: Record<Side, [string, string]> = { c: ['db_ada', 'db_winnie'], a: ['db_remy', 'db_idris'], l: ['db_orsa', 'db_lello'] };
const quests: Record<string, QuestDef> = {
  [BILL]: {
    id: BILL, name: 'The Bill', region: 'debatable', depth: 'quest',
    notes: (g, s) => (s === 'serve' ? 'Nan Croser’s added up everything the armies have knocked down in four hundred and six years. She wants it put into the hand of all three marshals, and she wants to know what their faces do.'
      : s === 'back' ? 'All three of them have had it. I’ve got a numbered slip, an offer of four thousand marks, and something Marshal Thorley told me about the last line. Nan’s waiting at the Fourth Side, in Threap.'
        : `${f(g, 'dbSign') === 'signed' ? 'Nan signed the League’s paper, and there’ll be roofs on before winter.' : 'Nan tore up the League’s paper. She’s started the next bill.'} ${f(g, 'dbDavy') === 'told' ? 'It was noon. She was at her sister’s, and they had the window open.' : 'I didn’t tell her what Thorley said.'}`),
    objectives: (g, s) => (s === 'serve' ? SIDES.map((q) => ({ text: `Give the bill to ${SIDE[q].marshal}, at ${SIDE[q].camp}`, done: !!f(g, 'dbB:' + q), marker: NAMES[q][0] })) : s === 'back' ? [{ text: 'Go back to Nan, at the Fourth Side in Threap', marker: 'db_nan' }] : []),
    marks: (g, s): Marks => (!s ? { db_nan: '!' } : s === 'serve' ? Object.fromEntries(SIDES.filter((q) => !f(g, 'dbB:' + q)).map((q) => [NAMES[q][0], '?'])) as Marks : s === 'back' ? { db_nan: '?' } : {}),
    walk: { cast: ['db_nan', 'db_ada', 'db_remy', 'db_orsa'] },
  },
  [COW]: {
    id: COW, name: 'By Way of Duchess', region: 'debatable', depth: 'quest',
    notes: (g, s) => (s === 'three' ? (f(g, 'dbC:note') ? 'There’s a three-handed game of merels going on by way of Jinty Tait’s cow. Black’s got a bad foot, Blue’s got a bad chest, and Green’s got nothing wrong with her. Jinty says to look for whoever does the stores, in all three camps.' : 'Somebody keeps tying string on Jinty Tait’s cow, and it’s rubbing her neck. There’s something under it.')
      : s === 'choose' ? 'It’s the three quartermasters. They’ve been playing for four years and never met. If anybody in charge finds out, there’s a rope for it. Jinty ought to have a say, it’s her cow.'
        : f(g, 'dbCowEnd') === 'collar' ? 'Duchess has got a proper collar, with a purse on it.' : f(g, 'dbCowEnd') === 'meet' ? 'Black, Green and Blue play on Sundays now, at the Fourth Side, and Duchess watches through the window.' : 'The marshals put a stop to it. It’s Blue’s move.'),
    objectives: (g, s) => (s === 'three' ? [{ text: 'See what’s under Duchess’s chin, outside Kinmouth', done: !!f(g, 'dbC:note'), marker: 'dbCowT' }, ...SIDES.map((q) => ({ text: `Ask whoever does the stores at ${SIDE[q].camp} about a cow`, done: !!f(g, 'dbC:' + q), marker: NAMES[q][1] }))] : s === 'choose' ? [{ text: 'Tell Jinty, at Kinmouth', marker: 'db_jinty' }] : []),
    marks: (g, s): Marks => (!s ? { db_jinty: '!' } : s === 'three' ? Object.fromEntries(SIDES.filter((q) => !f(g, 'dbC:' + q)).map((q) => [NAMES[q][1], '?'])) as Marks : s === 'choose' ? { db_jinty: '?' } : {}),
    walk: { cast: ['db_jinty', 'db_winnie', 'db_idris', 'db_lello'] },
  },
};

// ---------------------------------------------------------------- Who they are
const L = (o: Record<string, unknown>) => o as unknown as Appearance;
const N = (id: string, name: string, title: string, look: Appearance, schedule: NpcDef['schedule'], barks: string[]): NpcDef => ({ land: 'serra', id, name, title, look, schedule, barks }) as NpcDef;
const npcs: NpcDef[] = [
  N('db_ada', 'Marshal Ada Thorley', 'Has the Charter’s army', L({ frame: 'f', skin: '#d8a88a', hair: '#b0aaa0', hairStyle: 5, eyes: '#5a6a5a', tunic: '#3e5a3a', trim: '#c8b070', trousers: '#4a4236', boots: '#241e1a', cape: '#2c4a30', shoulderPads: '#8a8a84', build: 1.05, age: 0.75, lashes: true }), stand('campc', -7, 6.4, -7, 4), ['Has everyone eaten?', 'Forty-one times.']),
  N('db_remy', 'Colonel Remy Vautrin', 'Has the Assembly’s army', L({ skin: '#8a5a3c', hair: '#2a2420', hairStyle: 1, eyes: '#3a2a1e', tunic: '#7a3228', trim: '#e0c890', trousers: '#2e2a30', boots: '#16130f', cape: '#5a241c', shoulderPads: '#e0c890', facial: 3, build: 0.95, age: 0.5 }), stand('campa', -7, 6.4, -7, 4), ['It’s in the minutes.', 'Has that been voted on?']),
  N('db_orsa', 'Captain-General Orsa Belfiore', 'Has the League’s contract', L({ frame: 'f', skin: '#c89a78', hair: '#6a2a1e', hairStyle: 5, eyes: '#4a6a4a', tunic: '#33527e', trim: '#d8b850', trousers: '#3a4250', boots: '#2a2018', cape: '#b8902a', shoulderPads: '#b8902a', build: 1.12, age: 0.55, lashes: true }), stand('campl', -7, 6.4, -7, 4), ['Lovely! Do it again!', 'In advance, darling. Always in advance.']),
  N('db_winnie', 'Winnie Stott', 'Quartermaster, Quarrel Green', L({ frame: 'f', skin: '#e0b494', hair: '#8a5a34', hairStyle: 4, eyes: '#5a4a3a', tunic: '#5a6a4a', trim: '#8a7a5a', trousers: '#4a4236', boots: '#2a2018', apron: '#b8a888', build: 1.1, age: 0.5, lashes: true }), stand('campc', 11, 6.6, 11, 0), ['Count it.', 'Who’s had my string?']),
  N('db_idris', 'Idris Valle', 'Stores, the Long Lines', L({ skin: '#6e4630', hair: '#1e1a18', hairStyle: 0, eyes: '#2e2018', tunic: '#8a4a38', trim: '#c8b088', trousers: '#2e2a30', boots: '#1e1a16', facial: 4, build: 1.32, age: 0.45 }), stand('campa', 14, -8.6, 14, 0), ['We have no boots.', 'Mind the foot.']),
  N('db_lello', 'Lello Bruni', 'Paymaster, Lodestar Field', L({ skin: '#d8ac84', hair: '#4a3a2a', hairStyle: 1, eyes: '#6a4a2a', tunic: '#3f6aa8', trim: '#e0c860', trousers: '#4a4a5a', boots: '#3a2a1c', hat: 'cap', hatColor: '#b8342a', facial: 1, build: 0.88, age: 0.35 }), stand('campl', 13, 7.6, 13, 0), ['First of the month!', 'I love opening the box.']),
  N('db_dunstan', 'Dunstan Pike', 'Carrier to the war', L({ skin: '#d8a888', hair: '#a8a298', hairStyle: 0, eyes: '#4a5a6a', tunic: '#6a5a44', trim: '#8a7a5a', trousers: '#4a4236', boots: '#2a2018', hat: 'cap', hatColor: '#4a5a40', facial: 5, build: 1.05, age: 0.7 }), [{ from: 0, to: 24, at: [747.5, 4944.5], face: [739, 4940], anim: 'idle' }], ['One more for the war?', 'Tuesdays, post. Any day, you.']),
  N('db_nella', 'Nella Fosco', 'Carrier to the war', L({ frame: 'f', skin: '#c08a66', hair: '#2e2018', hairStyle: 5, eyes: '#4a3420', tunic: '#a8562a', trim: '#e0c890', trousers: '#4a3a34', boots: '#2e2018', build: 0.95, age: 0.3, lashes: true }), [{ from: 0, to: 24, at: [907.5, 7046.5], face: [914, 7050], anim: 'idle' }], ['Room for one more!', 'Pies not included!']),
  N('db_nan', 'Nan Croser', 'Has the Fourth Side', L({ frame: 'f', skin: '#d8a88a', hair: '#8a8278', hairStyle: 2, eyes: '#5a6a7a', tunic: '#6a3a34', trim: '#c8b088', trousers: '#4a3a34', boots: '#2a2018', apron: '#d8d0bc', build: 1.0, age: 0.72, lashes: true }), stand('threap', 35.4, 15.6, 30, 15.6), ['Sashes off.', 'It’s got pies.']),
  N('db_tam', 'Tam Elwand', 'Keeps the score', L({ skin: '#e0b494', hair: '#a8783a', hairStyle: 1, eyes: '#4a6a5a', tunic: '#5a5a6a', trim: '#8a8a94', trousers: '#3a3a44', boots: '#2a2018', build: 0.85, age: 0.25 }), stand('threap', 4.4, 2.4, 9, 2.4), ['And two is nine.', 'Shh.']),
  N('db_hob', 'Hob Routledge', 'Has nothing left', L({ skin: '#c89070', hair: '#6a5a4a', hairStyle: 0, eyes: '#4a4a3a', tunic: '#5a6a6a', trim: '#7a7a6a', trousers: '#4a4236', boots: '#2a2018', hat: 'cap', hatColor: '#3a4a5a', facial: 6, build: 1.15, age: 0.6 }), stand('langrigg', -8, 4.9, -8, 0), ['Nothing left!', 'It’s all been taken.']),
  N('db_jinty', 'Jinty Tait', 'It’s her cow', L({ frame: 'f', skin: '#e0b090', hair: '#b8743a', hairStyle: 3, eyes: '#4a7a5a', tunic: '#4a6a7a', trim: '#a8b0a0', trousers: '#5a4a3a', boots: '#3a2a1c', build: 1.0, age: 0.4, lashes: true }), stand('kinmouth', 38, 6, 40, 9), ['Don’t stand behind her.', 'A hundred and nine.']),
];

const items: ItemDef[] = [
  { id: 'db_pie', name: 'Threap pie', kind: 'food', rarity: 'common', stack: true, value: 24, icon: { shape: 'bread', a: '#b8803a', b: '#7a4a2a' }, desc: 'Mutton, mostly. It’s been sold to three armies, and it’s the only thing they’ve ever agreed about.', heal: 260, stats: 'Restores 260 health over a few seconds.' } as unknown as ItemDef,
];
const stores = (id: string, owner: string, name: string): ShopDef => ({ id, name, owner, stock: [{ item: 'oak_logs', price: 9 }, { item: 'iron_ore', price: 18 }, { item: 'bread', price: 6 }, { item: 'db_pie', price: 26 }], buyRate: () => 0.4, footer: () => 'Four logs for a ram. Three ore for a stone-thrower.' }) as ShopDef;

export const DEBATABLE: RegionContent = {
  id: 'debatable', quests, readables, npcs, items, things,
  dialogue: { db_ada: ada, db_remy: remy, db_orsa: orsa, db_winnie: winnie, db_idris: idris, db_lello: lello, db_dunstan: dunstan, db_nella: nella, db_nan: nan, db_tam: tam, db_hob: hob, db_jinty: jinty, ...Object.fromEntries(SENTRY_IDS.map((id) => [id, sentry(id)])) },
  shops: {
    db_shopc: stores('db_shopc', 'db_winnie', 'Stores, Quarrel Green'), db_shopa: stores('db_shopa', 'db_idris', 'Stores, the Long Lines'), db_shopl: stores('db_shopl', 'db_lello', 'Stores, Lodestar Field'), db_hob: stores('db_hob', 'db_hob', 'Nothing Left'),
    db_nan: { id: 'db_nan', name: 'The Fourth Side', owner: 'db_nan', stock: [{ item: 'db_pie', price: 22 }, { item: 'bread', price: 5 }], buyRate: () => 0.4, footer: () => 'Same price to all three.' } as ShopDef,
  },
};
