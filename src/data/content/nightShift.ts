import type { DialogueTree, DNode, GameApi } from '../../game/api';
import type { Appearance } from '../../entities/humanoid';
import { at, hook, type Marks } from './kit';
import type { RegionContent } from './types';
import type { QuestDef } from '../quests';
import type { NpcDef } from '../npcs';
import type { ItemDef } from '../items';
import type { WorldThing } from '../places_regional';
import { CREEK, OUTWORK } from '../morrowPeople';

// One for the Held and one for the Glades (OWED 6). Where everything stands is data/morrowPeople.ts; what shows is data/storyProps.ts.
//
// hdShift, THE NIGHT SHIFT (outside Northgate's gate, after Lie Still). Hobart Lisle's paid by the yard to finish the outwork, which stopped thirty strides
//   short three hundred years ago. He can't lay a stone. It gets done at night. Hugh Gell was building it when he died, out there, in the cold, and he's
//   got up and gone back to work. Now there's one stone to go and it's missing: Hobart's hidden it, because when it's in, Hugh'll stop.
//       look -> bet -> night -> hugh -> stone -> hobart -> choose (`hdShiftEnd` = 'last' | 'both' | 'on') -> done
//
// gdCough, ONE COUGH FOR LEFT (Reedwater, under the west walk). Enoch Wherry and Barnaby Teal are fighting a duel, on punts, in two foot of water. Enoch
//   wants a second to stand behind him and cough, once for left and twice for right. He can't see what he's looking at; he's been going blind for two
//   winters, and he takes nine children over the creek every morning. All Barnaby ever said was “Be careful.”
//       teal -> look -> enoch -> barn -> duel (`gdCoughEnd` = 'won' | 'lost' | 'said') -> done

const SH = 'hdShift', CO = 'gdCough';
const shEnd = (g: GameApi) => String(g.flag('hdShiftEnd') ?? ''), coEnd = (g: GameApi) => String(g.flag('gdCoughEnd') ?? '');
const finishS = (g: GameApi, e: 'last' | 'both' | 'on') => { g.setFlag('hdShiftEnd', e); g.setStage(SH, 'done'); g.addMarks(230); g.addXp('melee', 6200); g.give('hd_chip', 1); };
const finishC = (g: GameApi, e: 'won' | 'lost' | 'said') => { g.setFlag('gdCoughEnd', e); g.setStage(CO, 'done'); g.addMarks(200); g.addXp('melee', 5600); g.give('gd_spoon', 1); };

// ================================================================ The Night Shift

const hobart: DialogueTree = {
  start: (g) => { const s = at(g, SH); return !s ? 'h1' : s === 'hobart' ? 'k1' : s === 'choose' ? 'c1' : s === 'done' ? 'z' : s === 'stone' ? 'ws' : 'w'; },
  nodes: {
    h1: { speaker: 'narrator', text: 'A man in a very clean apron’s standing by a wall. He’s looking at the part of it that isn’t there.', next: 'h2' },
    h2: { text: 'Do you know anything about walls?', options: [{ text: 'Not much.', next: 'h3' }, { text: 'I know you start at the bottom.', next: 'h4' }] },
    h3: { text: 'Good. Nor does the Gatekeeper, and they’re coming to look at it on Thursday.', next: 'h5' },
    h4: { text: 'Do you? That’s more than they asked me.', next: 'h5' },
    h5: { text: 'It’s the outwork. They started it three hundred years ago, and they stopped thirty strides short. I said I’d have it done by the thaw. They pay me by the yard.', options: [{ text: 'It’s good work.', next: 'h6' }] },
    h6: { text: 'It is, isn’t it? It was going ever so well. And then on Monday it stopped.', options: [{ text: 'You stopped?', next: 'h7' }] },
    h7: { text: 'It stopped.', next: 'h8' },
    h8: { speaker: 'narrator', text: 'He looks at his hands. They’re very nice hands. There isn’t a mark on them.', next: 'h9' },
    h9: { text: 'I’d like you to find out why. I’d do it myself, only I’ve got a bad back.', options: [
      { text: 'I’ll have a look at it.', effect: (g) => g.setStage(SH, 'look') },
      { text: 'Your wall, your back.' },
    ] },
    w: { text: 'Is it going again? No. I’d have heard the tapping. You can hear it from your bed.' },
    ws: { text: 'What’ve you got the string for? I’d not go rooting in that cart. It’s only tools. I don’t know what they’re all called.' },

    k1: { text: 'Ah. You’ve been in the cart.', options: [{ text: 'It was under your coat.', next: 'k2' }] },
    k2: { text: 'I was keeping it warm.', next: 'k3' },
    k3: { text: 'He came the first night I was out here. I’d done four. He had them all out again, and he put them back in. He was ever so nice about it.', next: 'k4' },
    k4: { text: 'I thought, I’ll watch him, and I’ll learn it. But it gets cold, and you go to bed. And you get up, and there’s two yards done, and they pay by the yard.', next: 'k5' },
    k5: { text: 'I wrote and told my mother. She’s told the whole street.', options: [{ text: 'So why hide the last one?', next: 'k6' }] },
    k6: { text: 'Well, he’ll stop, won’t he? Once it’s in. He’ll go off wherever they go. And there’s me with a bad back.', next: 'k7' },
    k7: { speaker: 'narrator', text: 'He straightens the coat over the stone. It didn’t want straightening.', next: 'k8' },
    k8: { text: 'Nobody’s ever shown me a thing twice before. They show you the once, and then they do it themselves.', next: 'c1', effect: (g) => g.setStage(SH, 'choose') },

    c1: { text: 'What would you do with it?', options: [
      { text: 'It’s his wall. You take it to him.', next: 'b1', moral: { id: 'hdShift:both', a: 2, tr: { compassion: 2, honesty: 1 }, npc: { hd_hobart: 15, ng_bet: 10 }, note: 'Sent Hobart Lisle over to a dead man with the last stone of the wall.' }, effect: (g) => finishS(g, 'both') },
      { text: 'Keep it. There’s always more wall.', next: 'n1', moral: { id: 'hdShift:on', a: -2, tr: { greed: 2, cruelty: 1 }, npc: { hd_hobart: 5, ng_bet: -10 }, note: 'Kept the last stone back, so that a dead man would go on building.' }, effect: (g) => finishS(g, 'on') },
      { text: 'I’ll take it to him. Give it here.', next: 'g1' },
    ] },
    g1: { text: 'Mind your back with it. No, I mean it. I did mine.' },
    b1: { speaker: 'narrator', text: 'He waits till it’s dark, and then he carries it over himself. He puts it in the gap. It goes in crooked.', next: 'b2' },
    b2: { speaker: 'narrator', text: 'The dead man takes it out again. He turns it round, and he gives it back.', next: 'b3' },
    b3: { speaker: 'narrator', text: 'They do that five times. By then it’s nearly light.', next: 'b4' },
    b4: { speaker: 'narrator', text: 'The sixth time, he puts his hand flat on it, and he leaves it where it is. Then he walks along the whole of the wall, with his hand on it, from the one end to the other.', next: 'b5' },
    b5: { speaker: 'narrator', text: '“Was that all right?” says Hobart. But he’s lain down by then, at the foot of it, out of the wind.' },
    n1: { text: 'Always more wall. Yes. There is, isn’t there?', next: 'n2' },
    n2: { speaker: 'narrator', text: 'He paces out another ten yards and runs a string along the grass. He does that bit very well.', next: 'n3' },
    n3: { speaker: 'narrator', text: 'That night the dead man looks at the gap, and he looks at the string. He looks at the gap for a good deal longer. Then he goes and picks up a stone.' },

    z: { text: (g) => (shEnd(g) === 'both' ? 'I’ve started one of my own. It’s only low. Bet says it’d keep a sheep in, if the sheep was tired.'
      : shEnd(g) === 'last' ? 'I told the Gatekeeper I’d never laid a stone of it. They said they knew. I’d still got the ticket on the chisel.'
      : 'Forty yards by the thaw! They’re going to put my name on it. I don’t go out there at night now. He still looks at the gap, you know. Every night, before he starts.') },
  },
};

const betNodes: Record<string, DNode> = {
  nb1: { text: 'If that’s a rubbing you’ve got there, you’ve done it with a mitten on.', options: [{ text: 'It’s off Hobart Lisle’s wall. They’ve all got it on.', next: 'nb2' }] },
  nb2: { text: 'Hobart Lisle’s never built a wall. He built me a step, once. I’ve still got the limp.', options: [{ text: 'Look at the mark.', next: 'nb3' }] },
  nb3: { speaker: 'narrator', text: 'It’s three lines, like a bird’s foot. She puts her chisel down. You haven’t seen her do that before.', next: 'nb4' },
  nb4: { text: 'That’s one of ours. That’s Hugh Gell.', options: [{ text: 'Where would I find him?', next: 'nb5' }] },
  nb5: { text: 'He’d got thirty strides to go, and it was January. He said he’d just finish this bit. They found him in the morning, sat up against it. They’d to leave him out there till the ground went soft.', next: 'nb6' },
  nb6: { text: 'That’s three hundred years ago. That’s why there’s a gap.', next: 'nb7' },
  nb7: { text: 'So if there’s somebody cutting that mark, I’d like to know who it is. You go and sit up. And put something warm on. He didn’t.', effect: (g) => g.setStage(SH, 'night') },
  nbz: { text: (g) => (shEnd(g) === 'both' ? 'I’ve cut him a stone. It’s only got the mark on. He’d have said the rest was showing off. I’ve given Hobart a job, and all. He sweeps in courses.'
    : shEnd(g) === 'last' ? 'I’ve been out to look at it. It’s dead level. I’ve been doing this for forty years, and I came home and had another look at my front step.'
    : 'I went out there and told him he could stop. I said it three times. He’s my own family, and he looked at me like I was weather.'), effect: (g) => g.setFlag('hdShiftBet', 1) },
};

const hugh: DialogueTree = {
  start: (g) => { const s = at(g, SH); return s === 'hugh' ? 'u1' : s === 'choose' ? 'q1' : s === 'done' ? 'on' : 'w'; },
  nodes: {
    u1: { speaker: 'narrator', text: 'There’s a man at the gap. He’s white with frost all up the one side, and he’s holding out his hands, about that far apart.', next: 'u2' },
    u2: { speaker: 'narrator', text: 'You say good evening. He’s been dead for three hundred years, and he doesn’t say anything.', options: [{ text: 'Hold your own hands out.', next: 'u3' }] },
    u3: { speaker: 'narrator', text: 'He has a look at them. He takes hold of your wrists and moves them in, about an inch. His hands are very cold, and he’s very polite about it.', next: 'u4' },
    u4: { speaker: 'narrator', text: 'That’s how wide it is. There’s one stone to go. He waits, to see if you’ve got it, and you cut a bit of string that long. Then he goes back to holding his out.', effect: (g) => g.setStage(SH, 'stone') },
    w: { speaker: 'narrator', text: 'He’s still got his hands out. He looks at yours, to see if there’s anything in them.' },
    q1: { speaker: 'narrator', text: 'He looks at your hands. This time there’s something in them.', options: [
      { text: 'Give him the stone.', next: 'q2', moral: { id: 'hdShift:last', a: 2, tr: { compassion: 3 }, npc: { ng_bet: 15, hd_hobart: -5 }, note: 'Gave Hugh Gell the last stone of his wall.' }, effect: (g) => finishS(g, 'last') },
      { text: 'Not yet.' },
    ] },
    q2: { speaker: 'narrator', text: 'He weighs it. He turns it over once, and he puts it in, and he gives it one tap with the side of his fist. You couldn’t get a knife round it.', next: 'q3' },
    q3: { speaker: 'narrator', text: 'Then he looks at his hands. There’s nothing in between them.', next: 'q4' },
    q4: { speaker: 'narrator', text: 'He puts them in his pockets. You don’t suppose he’s done that for three hundred years. He lies down along the foot of the wall, out of the wind, like anybody would who’d been up all night.' },
    on: { speaker: 'narrator', text: 'He’s setting a stone. You hold your hands out, that far apart. He looks at them, and he looks along at the gap. Then he goes back to work.' },
  },
};

// ================================================================ One Cough for Left

const enoch: DialogueTree = {
  start: (g) => { const s = at(g, CO); return !s ? 'e1' : s === 'enoch' ? 'f1' : s === 'duel' ? 'd1' : s === 'done' ? 'z' : 'w'; },
  nodes: {
    e1: { speaker: 'narrator', text: 'There’s an old man on the landing, having a word with a post.', next: 'e2' },
    e2: { text: 'I heard you. You’ve got new boots. Would you like to be a second?', options: [{ text: 'A second what?', next: 'e3' }] },
    e3: { text: 'In a duel. I’m fighting Barnaby Teal. It’s poles, on punts, when it gets light.', options: [{ text: 'What’s he done?', next: 'e4' }, { text: 'What does a second do?', next: 'e5' }] },
    e4: { text: 'He knows what he said.', options: [{ text: 'What does a second do?', next: 'e5' }] },
    e5: { text: 'You stand behind me, and you cough.', next: 'e6' },
    e6: { text: 'It’s once for left, and twice for right.', options: [{ text: 'Why would I do that?', next: 'e7' }] },
    e7: { text: 'It’s traditional.', options: [
      { text: 'All right. I can cough.', next: 'e8' },
      { text: 'Find somebody with a cold.' },
    ] },
    e8: { text: 'Good. Go across and tell Barnaby it’s on. He’ll want to have an argument about the punts.', effect: (g) => g.setStage(CO, 'teal') },
    w: { speaker: 'narrator', text: '“Once for left,” he tells the post. “Don’t forget.”' },

    f1: { text: 'You’ve been along my string. I heard the spoon go.', options: [{ text: 'How long have you not been able to see?', next: 'f2' }] },
    f2: { speaker: 'narrator', text: 'He goes on looking at the post. Then he tells it.', next: 'f3' },
    f3: { text: 'It’s two winters. It’s only the middle that’s gone. I can see all round the edges. If I look at that post, I can see you.', next: 'f4' },
    f4: { text: 'I take nine of them over to their lessons, and I bring nine of them back. I’ve not got one of them wet. It’s forty-one pushes, and then you can hear the oak.', options: [{ text: 'You’ve hit the corner post.', next: 'f5' }] },
    f5: { text: 'I’ve hit it every morning for two winters. That’s how I know where I am.', next: 'f6' },
    f6: { text: 'If I’m not on that punt, I’m a man in a chair. So I’ve to hit him, you see. I’ve to hit him with everybody looking.', next: 'f7' },
    f7: { text: 'Once for left.', effect: (g) => g.setStage(CO, 'barn') },

    d1: { text: 'Is it light?', options: [{ text: 'It’s light.', next: 'd2' }, { text: 'Not yet.' }] },
    d2: { speaker: 'narrator', text: 'They’ve pushed off. It’s two foot deep, and they’re both hanging on to their poles. There’s people up on the walks. You can hear them not saying anything.', next: 'd3' },
    d3: { speaker: 'narrator', text: 'Enoch’s looking straight at Barnaby, so he can’t see him. Barnaby’s on his left. He’s got his eyes shut.', options: [
      { text: 'Cough once.', next: 'v1', moral: { id: 'gdCough:won', tr: { loyalty: 2, deception: 1 }, npc: { gd_enoch: 20, gd_barnaby: 5 }, note: 'Coughed once, and Enoch Wherry won his duel.', fame: 'was second to both sides in a duel', spread: 'local' }, effect: (g) => finishC(g, 'won') },
      { text: 'Cough twice.', next: 'l1', moral: { id: 'gdCough:lost', tr: { deception: 2, compassion: 1 }, npc: { gd_enoch: -5, gd_barnaby: 10 }, note: 'Coughed twice, on purpose, and Enoch Wherry fell in the creek.', fame: 'was second to both sides in a duel', spread: 'local' }, effect: (g) => finishC(g, 'lost') },
      { text: '“He can’t see you, Barnaby!”', next: 's1', moral: { id: 'gdCough:said', a: 1, tr: { honesty: 3, courage: 1 }, npc: { gd_enoch: -10, gd_barnaby: 5 }, note: 'Stopped a duel at Reedwater by saying what it was about.', fame: 'stopped a duel by shouting', spread: 'local' }, effect: (g) => finishC(g, 'said') },
    ] },
    v1: { speaker: 'narrator', text: 'He goes left. It’s a lovely shot. Barnaby goes in backwards with his arms out. Then he stands up, and it comes to his knees.', next: 'v2' },
    v2: { text: 'Was that him?', options: [{ text: 'That was him.', next: 'v3' }] },
    v3: { speaker: 'narrator', text: '“Well, I’ve lost,” says Barnaby. “So I’ve to do the bailing. Every morning. It’s traditional.”', next: 'v4' },
    v4: { text: 'I’ve never heard of that.', next: 'v5' },
    v5: { speaker: 'narrator', text: '“I’ll sit up at the front,” says Barnaby. “And I’ll very likely cough.”' },
    l1: { speaker: 'narrator', text: 'He goes right, as hard as he can, and there’s nobody there. He goes all the way round, and sits down in the creek. It comes up to his chest.', next: 'l2' },
    l2: { text: 'That was twice.', options: [{ text: 'Yes.', next: 'l3' }] },
    l3: { speaker: 'narrator', text: 'He sits there and thinks about it. There’s nobody laughing. He’d been ready for laughing.', next: 'l4' },
    l4: { text: 'Somebody had better have this, then.', next: 'l5' },
    l5: { speaker: 'narrator', text: 'He’s holding the pole out, a bit to one side of where Barnaby is. Barnaby moves over, so that it’s right.' },
    s1: { speaker: 'narrator', text: 'It goes a long way, over water. There’s nobody on the walks says anything at all.', next: 's2' },
    s2: { speaker: 'narrator', text: '“Which bit of me can’t you see?” says Barnaby.', next: 's3' },
    s3: { text: 'The middle.', next: 's4' },
    s4: { speaker: 'narrator', text: '“That’s the worst bit,” says Barnaby. “You’ve not missed anything.”', next: 's5' },
    s5: { speaker: 'narrator', text: 'Then there’s a woman’s voice, from up on the walk. “Is that what the string’s for?” she says. “I’ve been using that since Easter.”' },

    z: { text: (g) => (coEnd(g) === 'won' ? 'He coughs all the way over. Left, right, left. I don’t need it, you know. It’s nice to have the company.'
      : coEnd(g) === 'lost' ? 'He’s doing it in forty-four. I’ve told him. I can hear it from here. Forty-four! You’d think he was carrying eggs.'
      : 'I’m putting one up along every walk. That’s three of us want it, and there’s one of them’s only forty. She’d never said. I told her, nobody does.') },
  },
};

const barnaby: DialogueTree = {
  start: (g) => { const s = at(g, CO); return s === 'teal' ? 't1' : s === 'barn' ? 'b1' : s === 'done' ? 'z' : s ? 'w' : 'hi'; },
  nodes: {
    hi: { text: 'If it’s about the glove, he missed me. He got Hessie Fenn.' },
    t1: { text: 'Is it on, then? Oh dear. I was going to ask you to be my second.', options: [{ text: 'I’m Enoch’s.', next: 't2' }] },
    t2: { text: 'You can do us both. There’s nobody else gets up that early.', options: [{ text: 'What did you say to him?', next: 't3' }] },
    t3: { text: '“Be careful.”', options: [{ text: 'And?', next: 't4' }] },
    t4: { text: 'That’s all it was! He’d got his foot on the punt, and I said, “Be careful.” And he hit me with a glove. He hit Hessie Fenn with a glove.', next: 't5' },
    t5: { speaker: 'narrator', text: 'He looks over the water at the school punt. He looks at it until you do.', next: 't6' },
    t6: { text: 'I’m not telling you anything. But you might have a walk round over there. I’d look at the left-hand side.', effect: (g) => g.setStage(CO, 'look') },
    w: { text: 'I’ve not said a word to anybody. I’d only said the two.' },

    b1: { text: 'He’s told you.', options: [{ text: 'He’s told me.', next: 'b2' }, { text: 'You could just let him win.', next: 'b2' }] },
    b2: { text: 'I was going to let him win. I was going to fall in. I’ve been practising, on the bed.', next: 'b3' },
    b3: { text: 'But then he’s won, hasn’t he? They’ll all have seen it. And he’s back on that punt on Monday with nine children in it. And one of them’s my Tilly.', options: [{ text: 'Then don’t fall in.', next: 'b4' }] },
    b4: { text: 'Then he’s a man in a chair. I’ve known him for sixty years. He taught me to do that.', next: 'b5' },
    b5: { speaker: 'narrator', text: 'He nods at the creek. You’re not sure which bit of it he means.', next: 'b6' },
    b6: { text: 'You’re the one with the cough. I’m going to shut my eyes.', effect: (g) => g.setStage(CO, 'duel') },

    z: { text: (g) => (coEnd(g) === 'won' ? 'I never knew there was so much to bump into. I don’t know how he did it. I’ve got my eyes open, and I’m frightened to death.'
      : coEnd(g) === 'lost' ? 'He sits there and he counts. Out loud! And I go and hit that post every single morning, and he says, “There you are.”'
      : 'I do the pole, and he does the counting. Tilly says he’s let her have a go with her eyes shut. I’ve said she’s to be careful. I said it very quietly.') },
  },
};

// ================================================================ Quests

const quests: Record<string, QuestDef> = {
  [SH]: {
    id: SH, name: 'The Night Shift', region: 'held', depth: 'quest',
    notes: (g, s) => ({
      look: 'Hobart Lisle’s building the last of the outwork, outside Northgate’s gate. It was going ever so well, he says, and then on Monday it stopped. I don’t think it was him that was doing it.',
      bet: 'You couldn’t get a knife in between those stones. They’ve all got a mark cut in them, like a bird’s foot, and Hobart’s chisel’s still got the shop’s ticket on. Bet Gell knows every mark in Northgate. She’ll be by the keepers’ stones, in the daytime.',
      night: 'It’s Hugh Gell’s mark. He died out there three hundred years ago, with thirty strides to go. Bet wants to know who’s cutting it. I’m to sit up by the wall, and put something warm on.',
      hugh: 'There’s somebody at the gap.',
      stone: 'Hugh Gell’s got up and gone back to work. There’s one stone to go, and it isn’t there. I’ve got a bit of string as long as the gap. It ought to fit something.',
      hobart: 'The last stone was in Hobart’s cart, under his coat.',
      choose: 'Hobart’s hidden the last stone, because when it’s in, Hugh’ll stop. He can hang on to it, or he can take it over himself. Or I can.',
      done: shEnd(g) === 'last' ? 'I gave Hugh Gell the last stone. He put it in, and he put his hands in his pockets, and he lay down.' : shEnd(g) === 'both' ? 'Hobart laid the last stone himself, at the sixth go. Hugh left it where it was.' : 'Hobart’s kept the stone. Hugh Gell’s still building. He looks at the gap every night before he starts.',
    } as Record<string, string>)[s ?? ''] ?? '',
    objectives: (_g, s) => (s === 'look' ? [{ text: 'Look at the new stones', marker: 'hdWall' }] : s === 'bet' ? [{ text: 'Ask Bet Gell about the mark', marker: 'ng_bet' }] : s === 'night' ? [{ text: 'Sit up by the wall', marker: 'hdSit' }] : s === 'hugh' ? [{ text: 'Go over to the man at the gap', marker: 'hd_hugh' }]
      : s === 'stone' ? [{ text: 'Find a stone as long as the string', marker: 'hdCart' }] : s === 'hobart' ? [{ text: 'Ask Hobart about the stone in his cart', marker: 'hd_hobart' }] : s === 'choose' ? [{ text: 'Give Hugh the stone', marker: 'hd_hugh' }, { text: 'Or leave it with Hobart', marker: 'hd_hobart' }] : []),
    marks: (g, s): Marks => (!s ? (at(g, 'tdHeld') === 'done' ? { hd_hobart: '!' } : {}) : s === 'bet' ? { ng_bet: '?' } : s === 'hugh' ? { hd_hugh: '?' } : s === 'hobart' ? { hd_hobart: '?' } : s === 'choose' ? { hd_hugh: '?', hd_hobart: '?' } : {}),
    walk: { cast: ['hd_hobart', 'ng_bet', 'hd_hugh'], from: { quests: { tdHeld: 'done' } } },
  },
  [CO]: {
    id: CO, name: 'One Cough for Left', region: 'glades', depth: 'quest',
    notes: (g, s) => ({
      teal: 'Enoch Wherry’s fighting a duel, with poles, on punts, when it gets light. I’m his second. I’ve to stand behind him and cough, once for left and twice for right. It’s traditional. I’ve to go over the creek and tell Barnaby Teal it’s on.',
      look: 'All Barnaby said to him was “Be careful.” He won’t tell me any more than that. He says to have a walk round on Enoch’s side, and to look at the left.',
      enoch: 'There’s a dent in the school punt for every morning. There’s a string along the bank with a spoon on it, and a cork, and a bell. He’s finding his way by it. Enoch can’t see.',
      barn: 'It’s only the middle that’s gone, he says. He’s done it for two winters, and he’s never got one of them wet. If he wins with everybody looking, he keeps the punt. Barnaby ought to know that I know.',
      duel: 'Barnaby was going to fall in on purpose. But then Enoch’s back on the punt on Monday with nine children in it. He’s left it to me. I’m the one with the cough.',
      done: coEnd(g) === 'won' ? 'I coughed once, and Enoch won. Barnaby sits up at the front of the school punt now, and coughs.' : coEnd(g) === 'lost' ? 'I coughed twice, and Enoch fell in. He’s given the pole to Barnaby. He counts for him, from the bank.' : 'I said it out loud. It turns out there are three people in Reedwater who’ve been using that string.',
    } as Record<string, string>)[s ?? ''] ?? '',
    objectives: (g, s) => (s === 'teal' ? [{ text: 'Tell Barnaby Teal it’s on', marker: 'gd_barnaby' }] : s === 'look' ? SIGNS.map(([id, text]) => ({ text, marker: id, done: !!g.flag(id) })) : s === 'enoch' ? [{ text: 'Talk to Enoch', marker: 'gd_enoch' }] : s === 'barn' ? [{ text: 'Talk to Barnaby', marker: 'gd_barnaby' }]
      : s === 'duel' ? [{ text: 'Go and stand behind Enoch', marker: 'gd_enoch_d' }] : []),
    marks: (_g, s): Marks => (!s ? { gd_enoch: '!' } : s === 'teal' || s === 'barn' ? { gd_barnaby: '?' } : s === 'enoch' ? { gd_enoch: '?' } : s === 'duel' ? { gd_enoch_d: '?' } : {}),
    walk: { cast: ['gd_enoch', 'gd_barnaby'] },
  },
};
const SIGNS: [string, string, string, string, { x: number; y: number; z: number }][] = [
  ['gdPunt', 'Look at the school punt', 'Look at the school punt', 'It’s all down the left-hand side. There’s a dent for every morning, in the same place, one on top of another. The other side’s as good as new.', CREEK.bow],
  ['gdPost', 'Look at the post at the corner', 'Look at the corner post', 'It’s got the school punt’s paint on it, about an inch thick. Somebody’s tied a bit of sacking round it, for the noise.', CREEK.corner],
  ['gdString', 'Look at the string along the bank', 'Look at the string', 'It runs from post to post at the height of your hand. There’s a spoon tied on it, and then a cork, and a bell, and a thimble. You shut your eyes and try it. After the thimble there’s a hole.', { ...CREEK.string, z: CREEK.string.z + 0.7 }],
];

const dark = (g: GameApi) => { const h = g.hour?.() ?? 23; return h >= 20 || h < 5; };
const things: WorldThing[] = [
  { land: 'morrow', id: 'hdWall', x: OUTWORK.wall.x - 2.5, y: 40, z: OUTWORK.wall.z - 0.9, label: 'Look at the new stones', radius: 2.8, look: 'none', when: (g) => at(g, SH) === 'look',
    use: (g) => { g.setStage(SH, 'bet'); g.toast('You couldn’t get a knife in between them. They’ve each got a little mark cut in, like a bird’s foot, and you take a rubbing of one. Hobart’s chisel’s lying on the grass. It’s still got the ticket on.'); } },
  { land: 'morrow', id: 'hdSit', x: OUTWORK.sit.x, y: 40, z: OUTWORK.sit.z, label: 'Sit down and wait', radius: 2.8, look: 'none', when: (g) => at(g, SH) === 'night',
    use: (g) => { g.setStage(SH, 'hugh'); g.toast(dark(g) ? 'You sit down with your back to the wall. It’s very cold. After a while you notice there’s somebody else there. He’s been there all the time.' : 'You sit down with your back to the wall. It gets dark, and it gets cold, and you drop off. When you wake up it’s light, and there’s somebody stood at the gap. He hasn’t gone home.'); } },
  { land: 'morrow', id: 'hdHeap', x: OUTWORK.heap.x, y: 40, z: OUTWORK.heap.z - 0.6, label: 'Try the string on the heap', radius: 2.4, look: 'none', when: (g) => at(g, SH) === 'stone' && !g.flag('hdHeap'),
    use: (g) => { g.setFlag('hdHeap', 1); g.toast('They’re all too long. Somebody’s been through them already, and laid them out in order.'); } },
  { land: 'morrow', id: 'hdCart', x: OUTWORK.cart.x, y: 40, z: OUTWORK.cart.z - 0.9, label: 'Look in the cart', radius: 2.2, look: 'none', when: (g) => at(g, SH) === 'stone',
    use: (g) => { g.setStage(SH, 'hobart'); g.toast('There’s a coat in the cart, and there’s a stone under it. It’s dressed on all six sides, with a bird’s foot on the end. The string fits it exactly.'); } },
  ...SIGNS.map(([id, , label, tell, p]): WorldThing => ({
    land: 'morrow', id, x: p.x, y: p.y, z: p.z, label, radius: 2.2, look: 'none', when: (g) => at(g, CO) === 'look' && !g.flag(id),
    use: (g) => { g.setFlag(id, 1); g.toast(tell); if (SIGNS.every(([k]) => g.flag(k))) g.setStage(CO, 'enoch'); },
  })),
];

// ================================================================ People

const HOBART: Appearance = { skin: '#e8c4aa', hair: '#b08a5a', hairStyle: 0, facial: 0, eyes: '#5a7a8a', tunic: '#7a8a96', trim: '#d8d0bc', shirt: '#f2eee2', trousers: '#4a463e', boots: '#2a221c', apron: true, hat: 'cap', hatColor: '#6a5a46', age: 0.35, build: 1.05 };
const HUGH: Appearance = { skin: '#9fb0b0', hair: '#e4eaea', hairStyle: 1, facial: 2, eyes: '#dfeef0', tunic: '#6e746e', trim: '#8f9994', shirt: '#a8b0aa', trousers: '#4e524e', boots: '#3a3c3a', age: 0.85, build: 1.2 };
const ENOCH: Appearance = { skin: '#c89878', hair: '#eae6dc', hairStyle: 0, facial: 2, eyes: '#a8b8bc', tunic: '#4a6a5a', trim: '#b8a468', shirt: '#dcd2b8', trousers: '#4e4636', boots: '#2e261c', hat: 'wide', hatColor: '#b89a5e', age: 0.95, build: 0.92 };
const BARNABY: Appearance = { skin: '#d8a88a', hair: '#9a948a', hairStyle: 3, facial: 3, eyes: '#4a5a4a', tunic: '#8a5a3a', trim: '#d8c48a', shirt: '#eee4cc', trousers: '#46505a', boots: '#2e261c', age: 0.9, build: 1.28 };
type Spot = { x: number; y: number; z: number };
const who = (id: string, name: string, title: string, look: Appearance, p: Spot, face: { x: number; z: number }, when: ((g: GameApi) => boolean) | undefined, barks: string[], anim: NpcDef['schedule'][number]['anim'] = 'idle', held?: NpcDef['schedule'][number]['held']): NpcDef =>
  ({ land: 'morrow', id, name, title, look, schedule: [{ from: 0, to: 24, at: [p.x, p.z], face: [face.x, face.z], anim, held, sitOn: anim === 'seated' ? 0.51 : undefined, y: p.y, deck: p.y === 16.07 ? p.y : undefined }], when, barks }) as NpcDef;
const risen = (g: GameApi) => at(g, 'tdHeld') === 'done', duelling = (g: GameApi) => at(g, CO) === 'duel';
const npcs: NpcDef[] = [
  who('hd_hobart', 'Hobart Lisle', 'Mason, he says', HOBART, OUTWORK.hobart, OUTWORK.road, (g) => risen(g) && shEnd(g) !== 'both', ['It’ll be done by the thaw.', 'Mind the wall. I don’t know if it’s dry.']),
  who('hd_hobart_b', 'Hobart Lisle', 'Learning', HOBART, { ...OUTWORK.own, z: OUTWORK.own.z - 1.1 }, OUTWORK.own, (g) => shEnd(g) === 'both', ['That one’s nearly straight.', 'Turn it round. Turn it round again.']),
  who('hd_hugh', 'Hugh Gell', 'Mason', HUGH, OUTWORK.gap, OUTWORK.wall, (g) => ['hugh', 'stone', 'hobart', 'choose'].includes(at(g, SH) ?? ''), [], 'idle', 'span'),
  who('hd_hugh_n', 'Hugh Gell', 'Mason', HUGH, OUTWORK.next, { x: OUTWORK.next.x, z: OUTWORK.more.z }, (g) => shEnd(g) === 'on' && dark(g), [], 'hammer'),
  who('gd_enoch', 'Enoch Wherry', 'Poles the school punt', ENOCH, CREEK.enoch, CREEK.post, (g) => !duelling(g) && !coEnd(g), ['Forty-one pushes.', 'New boots, those.'], 'idle', 'pole'),
  who('gd_enoch_d', 'Enoch Wherry', 'The challenger', ENOCH, { x: CREEK.puntE.x + 0.55, y: 16.07, z: CREEK.puntE.z + 0.4 }, { x: CREEK.puntB.x - 1, z: CREEK.puntB.z + 3.5 }, duelling, ['Is it light?'], 'idle', 'pole'),
  who('gd_enoch_w', 'Enoch Wherry', 'Poles the school punt', ENOCH, CREEK.punter, CREEK.ahead, (g) => coEnd(g) === 'won', ['Left. I know it’s left.', 'Forty-one.'], 'idle', 'pole'),
  who('gd_enoch_l', 'Enoch Wherry', 'Counts for the school punt', ENOCH, CREEK.chair, { x: CREEK.school.x, z: CREEK.school.z }, (g) => coEnd(g) === 'lost', ['Thirty-eight. Thirty-nine.', 'Too slow.'], 'seated'),
  who('gd_enoch_s', 'Enoch Wherry', 'Puts up string', ENOCH, { ...CREEK.string, x: CREEK.string.x + 1.3, z: CREEK.string.z + 0.8 }, { x: CREEK.string.x + 1.3, z: CREEK.string.z }, (g) => coEnd(g) === 'said', ['Spoon. Cork. Bell.', 'Have you got a button?']),
  who('gd_barnaby', 'Barnaby Teal', 'Eels, Reedwater', BARNABY, CREEK.barnaby, { x: CREEK.school.x, z: CREEK.school.z }, (g) => !duelling(g) && !coEnd(g), ['I only said two words.', 'I’ve been practising.']),
  who('gd_barnaby_d', 'Barnaby Teal', 'The challenged', BARNABY, { ...CREEK.puntB, y: 16.07 }, CREEK.puntE, duelling, ['I’m not looking.'], 'idle', 'pole'),
  who('gd_barnaby_w', 'Barnaby Teal', 'Does the bailing', BARNABY, CREEK.front, CREEK.ahead, (g) => coEnd(g) === 'won', ['Ahem.', 'Ahem. Ahem.'], 'seated'),
  who('gd_barnaby_l', 'Barnaby Teal', 'Poles the school punt', BARNABY, CREEK.punter, CREEK.ahead, (g) => coEnd(g) === 'lost' || coEnd(g) === 'said', ['I’m being careful.', 'Mind your fingers.'], 'idle', 'pole'),
];

const items: ItemDef[] = [
  { id: 'hd_chip', name: 'A chip off Hugh Gell’s wall', kind: 'collectible', rarity: 'rare', stack: false, value: 0, icon: { shape: 'ore', a: '#c4cac8', b: '#7a8482' }, desc: 'It’s the size of your thumb. He’d have picked it up himself, only he was busy. It’s always a bit colder than your pocket.' },
  { id: 'gd_spoon', name: 'A spoon off a string', kind: 'collectible', rarity: 'rare', stack: false, value: 0, icon: { shape: 'key', a: '#c8ccd0', b: '#7a6a4a' }, desc: 'It means there’s a step down. He’s put a fork there now. He says you can’t mistake a fork.' },
];

export const NIGHT_SHIFT: RegionContent = {
  id: 'nightShift', items, npcs, quests, things,
  dialogue: {
    hd_hobart: hobart, hd_hobart_b: hobart, hd_hugh: hugh, hd_hugh_n: hugh, gd_enoch: enoch, gd_enoch_d: enoch, gd_enoch_w: enoch, gd_enoch_l: enoch, gd_enoch_s: enoch,
    gd_barnaby: barnaby, gd_barnaby_d: barnaby, gd_barnaby_w: barnaby, gd_barnaby_l: barnaby,
  },
  hooks: (D) => { hook(D, 'ng_bet', (g) => (at(g, SH) === 'bet' ? 'nb1' : shEnd(g) && !g.flag('hdShiftBet') ? 'nbz' : undefined), betNodes); },
};
