import type { DialogueTree, DNode, GameApi } from '../../game/api';
import type { Appearance } from '../../entities/humanoid';
import type { QuestDef } from '../quests';
import { at, compSays, film, hook, type Marks } from './kit';
import type { RegionContent } from './types';
import { ACT_X, N, alive, who } from './actTen';
import { LANTERN_ROAD } from '../cinematics/bigWater';
import { STONE_AT, stoneWords } from '../cinematics/closing';

// THE BOOK OF NAMES, second part (docs/STORY_PLAN.md, "Act X. The Book of Names, as built").
//
//   LXXXVII   The Big Water (storyBigWater). You ring, and nobody comes, and then sixty-three people do (the cinematic `bellRang`).
//             Maud has five jobs and there are five crews off the hill, and you're the only one who knows all of them: who goes
//             where is who you've been paying attention to. `bwGood` (how many were right), `bwLost`. Then sacks, and a place in the
//             line, next to a quick man in a hood who never drops one.
//   LXXXVIII  Pryce's Last Line (storyPryceLast). It's Aubrey Pryce. He's brought the old bell's bronze home, and a list of what
//             everything cost that hasn't any money in it. `pryceCol`, `stoneLine`, `pryceStays`.
//
// Next: LXXXIX, The Glass Kirk (storyGlassKirk, content/actTenC.ts).

const BW = 'storyBigWater', PL = 'storyPryceLast';
const bw = (g: GameApi) => at(g, BW), pl = (g: GameApi) => at(g, PL);
const F = (k: string) => (g: GameApi) => !!g.flag(k);

// ================================================================ LXXXVII. The Big Water

type Job = 'bank' | 'rope' | 'sluice' | 'agnes' | 'ewes';
type Crew = 'wat' | 'delyth' | 'tamar' | 'nessa' | 'prowse';
const JOBS: Job[] = ['bank', 'rope', 'sluice', 'agnes', 'ewes'];
const CREWS: Crew[] = ['wat', 'delyth', 'tamar', 'nessa', 'prowse'];
const RIGHT: Record<Job, Crew> = { bank: 'wat', rope: 'delyth', sluice: 'tamar', agnes: 'nessa', ewes: 'prowse' };
const LABEL: Record<Job, string> = {
  bank: 'The bank’s going, behind the mill.', rope: 'There are people over the river with no way back.', sluice: 'The mill sluice is jammed shut, under the water.',
  agnes: 'Agnes Pole won’t leave the inn.', ewes: 'There are forty ewes in the low field.',
};
const DONE: Record<Job, string> = { bank: 'the bank behind the mill', rope: 'the people over the river', sluice: 'the jammed sluice', agnes: 'Agnes Pole', ewes: 'the ewes' };
/** Where each job is, and where each crew waits to be told. */
const AT_JOB: Record<Job, [number, number]> = { bank: [159.5, 205.5], rope: [163.5, 197.5], sluice: [161.5, 208.5], agnes: [188.5, 184.6], ewes: [203.5, 212.5] };
const AT_ROAD: Record<Crew, [number, number]> = { wat: [180.6, 183.6], delyth: [182.6, 184.8], tamar: [184.6, 183.5], nessa: [186.6, 184.8], prowse: [188.4, 183.5] };
const jobOf = (g: GameApi, c: Crew): Job | undefined => JOBS.find((j) => g.flag('bwJ:' + j) === c);
const left = (g: GameApi) => JOBS.filter((j) => !g.flag('bwJ:' + j));
const ROPE_END: [number, number] = [171.5, 182.2];

const OK: Record<Crew, string> = {
  wat: 'Dirt? Oh, that’s all right. I was worried that it’d be something clever. EBBA! IT’S DIRT!',
  delyth: 'How wide is it? Gethin says sixty feet. He says he’s hung a basket off worse than that in a gale, with me in it. Look at him! He’s smiling!',
  tamar: 'Stuck fast, in the dark, at the bottom of a river. That’s my whole working life, that is. Hold my boots.',
  nessa: 'I’ve had a great many people tell me they weren’t leaving a boat. You don’t tell them to come. You ask what they’d like carried. Leave her to me.',
  prowse: 'Sheep. I’ve led forty horse down the Turnpike with lances out. I have been decorated. Where are the sheep?',
};
const MEH: Record<Crew, string> = {
  wat: 'If you like. We’ll have a go. We mostly dig.', delyth: 'We can try! Gethin says that it isn’t really a rope job. He says he’ll bring a rope.',
  tamar: 'On dry land? I’ll do my best. I’ll be slower.', nessa: 'It isn’t what I’d have given me. But you’ve been here an hour longer than I have.', prowse: 'As you say. I’d have thought that it wanted somebody else, but I’m told that I always think that.',
};
const HELLO: Record<Crew, DNode['text']> = {
  wat: 'We heard the bell! Ebba had us up and out before I’d got my other boot. I’ve still not got it. Where d’you want us?',
  delyth: 'We could hear it from the tents. I said, that’s the bell, that’s THEIR bell, and everyone just got up. Nobody said anything. What can we do?',
  tamar: (g) => `I thought that it was Holmsey. I was halfway down the hill before I remembered where I was.${g.flag('parishEnd') === 'sink' ? ' You get used to going, when you hear a bell.' : ''} What’s wanted?`,
  nessa: 'I’ve nine with me who’ve worked a wreck. They’ll do what they’re told, and they won’t want it explaining. Where?',
  prowse: (g) => (alive(g, 'wenna') ? 'Hale. Good evening. We’ll talk about it after. Carrier, I’ve fourteen Riders, and they’re all wet. Use them.' : 'Carrier. I’ve fourteen Riders, and they’re all wet. Use them.'),
};
const crewTree = (c: Crew): DialogueTree => {
  const nodes: Record<string, DNode> = {
    a: {
      text: HELLO[c],
      options: [
        ...JOBS.map((j) => ({ text: LABEL[j], next: RIGHT[j] === c ? 'ok' : 'meh', cond: (g: GameApi) => bw(g) === 'crews' && !g.flag('bwJ:' + j), effect: (g: GameApi) => send(g, c, j) })),
        { text: 'Give me a moment.' },
      ],
    },
    ok: { text: OK[c] }, meh: { text: MEH[c] },
    w: { text: 'That old lady with the torch has got a list. Go and ask her. We’ll be here.' },
    z: { text: (g) => { const j = jobOf(g, c); return !j ? 'Where d’you want us?' : RIGHT[j] === c ? ({ wat: 'It’s holding! It’s good dirt, this. I’d not say so if it wasn’t.', delyth: 'That’s three over, and a dog. Gethin’s gone back for a chair that somebody liked.', tamar: 'It’s open. It was a boot. There’s always a boot.', nessa: 'She’s upstairs, with thirty plates and her father’s portrait, and she’s making my crew their tea.', prowse: 'Thirty-nine. Forty. That one bit me.' } as Record<Crew, string>)[c] : 'We’ll get it done. It’s only that we’re learning it as we go.'; } },
  };
  return { start: (g) => (jobOf(g, c) || bw(g) !== 'crews' ? 'z' : F('bwTold')(g) ? 'a' : 'w'), nodes };
};
function send(g: GameApi, c: Crew, j: Job): void {
  if (bw(g) !== 'crews' || g.flag('bwJ:' + j) || jobOf(g, c)) return;
  g.setFlag('bwJ:' + j, c);
  if (left(g).length) return;
  const good = JOBS.filter((x) => g.flag('bwJ:' + x) === RIGHT[x]).length;
  g.setFlag('bwGood', good); if (good < 4) g.setFlag('bwLost', 1);
  g.setStage(BW, 'sacks');
}

/** A crew's leader, who waits by the bridge, and goes where they're sent, and comes back for the last of it. */
const crewNpc = (c: Crew, like: string, name: string, title: string, side: [number, number] = [0, 0], id = 'a37_' + c) => {
  const def = who(id, like, name, title, [AT_ROAD[c][0] + side[0], AT_ROAD[c][1] + side[1]], [168, 184.5], (g) => {
    if (!bw(g) || ['night', 'done'].includes(String(bw(g)))) return false;
    const j = jobOf(g, c), p = j ? AT_JOB[j] : AT_ROAD[c];
    slot.at = [p[0] + side[0], p[1] + side[1]]; slot.face = j ? [p[0] + side[0] + 3, p[1] + side[1] + 1] : [168, 184.5];
    return true;
  });
  const slot = def.schedule[0] as { at: [number, number]; face: [number, number] };
  return def;
};

const maudB: Record<string, DNode> = {
  a37m1: { text: 'That’s sixty-three people, and I’ve got five things wrong, and I don’t know a single one of them. You do.', next: 'a37m2' },
  a37m2: { text: 'So you can do it. I’ll tell you what’s going under, and you tell them who’s going to it. I’ll do soup.', next: 'a37m3' },
  a37m3: { text: 'The bank’s washing out, behind the mill. That wants people who know earth. And the sluice by it’s jammed shut, six feet down, and somebody’s got to go in and feel for it.', next: 'a37m4' },
  a37m4: { text: 'There’s the Tulls and their lad on the far side of the river, on top of a cart, and the footbridge has gone to Ansbury. They want a line across.', next: 'a37m5' },
  a37m5: { text: 'Joss has got forty ewes in the low field, in the dark, and they want driving by somebody with a loud voice.', next: 'a37m5b' },
  a37m5b: { text: 'And Agnes Pole’s in her cellar with the plates. She says that her father opened that inn in low water, and she’s not shutting it for high.', next: 'a37m6' },
  a37m6: { text: 'I’ve told her. Joss has told her. She wants somebody who’s used to people like her. Go on!', effect: (g) => g.setFlag('bwTold', 1) },
  a37mz: { text: (g) => (bw(g) === 'crews' ? `I’ve still got ${left(g).map((j) => DONE[j]).join(', and ')}. Ask yourself what they do all day.` : bw(g) === 'sacks' ? 'Sacks! By the trough! They’re for the gap, they’re not for looking at!' : 'Get in the line. There’s a gap next to that fellow in the hood.') },
};
const quick: DialogueTree = {
  start: () => 'q1',
  nodes: {
    q1: N('He’s thin, and he’s soaked, and he’s got his hood down over his nose. He’s passing sacks as if he were counting them. He doesn’t look round. “There’s a place here,” he says.'),
  },
};

/** One more sack in the gap. */
const SACKS = 5;
const sackN = (g: GameApi) => Number(g.flag('bwSacks') ?? 0);
const GAP = { x: 163.2, z: 189.5 }, PILE = { x: 154.5, z: 184.2 };
const LINE: [number, number] = [159.4, 188.6];
const DAWN = (g: GameApi) => bw(g) === 'line' && !!g.flag('bwDawn');
const flood = (g: GameApi) => ['ring', 'crews', 'sacks', 'line'].includes(String(bw(g))) || bw(g) === 'night';

// ================================================================ LXXXVIII. Pryce's Last Line

const PRYCE: Appearance = { skin: '#e8c4a4', hair: '#4a3a2a', hairStyle: 0, eyes: '#6a5a3a', tunic: '#5a4e42', trim: '#8a7c68', trousers: '#2a2a30', boots: '#1a1614', build: 0.9, height: 1.05, age: 0.5 };
const HOOD: Appearance = { ...PRYCE, hat: 'hood', hatColor: '#3a3630', cape: '#3a3630' };
const hid = (g: GameApi) => g.flag('bellChoice') === 'cover' || g.flag('bellChoice') === 'silent';
const towers = (g: GameApi) => String(g.flag('towerFall') ?? '');

const pryce: DialogueTree = {
  start: (g) => (pl(g) === 'pryce' ? (g.flag('pryceCol') ? 'c9' : 'p1') : pl(g) === 'cast' ? 'z1' : pl(g) === 'line' || pl(g) === 'stone' ? 'z2' : 'z3'),
  nodes: {
    p1: N('He’s on the step of the Moot Oak, in one of Maud’s blankets, with a bowl of soup. He’s holding it as you’d hold somebody else’s baby. There’s a wooden box beside him, and a sheet of paper under it, drying.', 'p2'),
    p2: {
      text: 'She gave me seconds. She knows precisely who I am, and she gave me seconds.',
      options: [{ text: 'What are you doing here?', next: 'p3' }, { text: 'You passed sacks for six hours.', next: 'p2b' }],
    },
    p2b: { text: 'Four hundred and eleven. I’m sorry. I can’t not.', next: 'p3' },
    p3: {
      text: (g) => ({
        back: 'I count shovels for Joan. I did. And Joan wrote to me, in the spring, and asked if I’d kept a list of every prop I ever sold to a pit.',
        sink: 'They let me out in the spring. They wanted the room. There was a letter waiting from Joan. She asked if I’d kept a list of every prop I ever sold to a pit.',
      } as Record<string, string>)[String(g.flag('tdEnd'))] ?? 'I’m rich, you know. Under licence. I was in a very good hotel in Ansbury, and there was a letter from Joan. She asked if I’d kept a list of every prop I ever sold to a pit.',
      next: 'p4',
    },
    p4: { text: 'It was the last one that she wrote to anybody, I think. So I’ve been going round them. I knock on each one, and I listen. I was at Sallow Pit yesterday. I’d got to the end of the top level when I heard that bell.', next: 'p5' },
    p5: {
      text: 'And I knew what it was. And I knew whose props they were. I ran. I don’t run.',
      options: [{ text: 'What’s in the box?', next: 'b1' }, { text: 'What’s on the paper?', next: 'l1' }],
    },
    l1: {
      text: (g) => (towers(g) === 'book' ? 'You put my book in a winch. Quite right. It turns out that I know it by heart. But there was only ever one column in it. What I’d paid. I’ve been doing the other one.' : 'You’ve got my book. Keep it. But there was only ever one column in it. What I’d paid. I’ve been doing the other one.'),
      next: 'l2',
    },
    l2: N('He picks the paper up by the corners. He reads it out the way he’d read out a delivery.', 'l3'),
    l3: { text: '“Three barrels of oil, surplus to Fleet Light. Thirty-three marks.” And then the other column. “The Gannet. Eleven.”', next: 'l4' },
    l4: { text: '“One count of crystal, from a lighthouse keeper whose sister was ill. Two hundred marks.” I’ve put, “Eleven years. Hers.” I wasn’t sure how to enter that.', next: 'l5' },
    l5: { text: '“Twelve diggers, for Hollow Fell. Half in advance.” Eleven. I never paid the other half. There wasn’t anyone to sign for it.', next: 'l6' },
    l6: {
      text: (g) => `“Oak props, green. Nine hundred.” I hadn’t put anything for that one. I’d written “None so far.” I had that in my pocket, on the hill, when the bell started.${towers(g) === 'tam' || towers(g) === 'clerks' ? ' I don’t count Callis. Pascall signed for that. I’ve looked at it every way there is, and I can’t make it not mine.' : ''}`,
      next: 'l7',
    },
    l7: { text: 'Twenty-two. That’s only the dead. It’s taken me since April to add up twenty-two.', next: 'l8' },
    l8: N((g) => compSays(g, {
      wenna: 'Wenna’s been standing behind you, with her arms folded. She unfolds them. “I’d have had you in irons,” she says. “I’d still have you in irons. Budge up.” And she sits down on the step.',
      tam: '“Hello, Aubrey,” says Tam. “I wrote to you every week for a year. You never said that you were lonely.” “No,” says Pryce. “I thought that it was indigestion.”',
      ottilie: '“You left out the trees,” says Ottilie. “Nine hundred props is a wood.” He looks at her, and then he finds his pencil, and he writes it down.',
      wend: '“In my ship they’d have put you out of a door,” says Wend. She thinks about it. “It was not a very good ship.”',
    }) || 'The hen gets up on the trough, and looks at him, and gets down again.', 'l9'),
    l9: { text: 'The first line’s the bell. It was the first thing that I ever bought in this valley. And I can’t do it. That’s the box.', next: 'b1' },
    b1: N('He takes the lid off. Inside, in green baize, each in its own hole, are seven bronze weights, from a pound down to something that you’d lose in a pocket.', 'b2'),
    b2: { text: '“One bell, cracked. Thirty-one marks. Sold for forty-five.” It went to a founder in Ansbury, and he cast the Weighhouse a set of weights. I’ve bought them back. They wanted a good deal more than forty-five.', next: 'b3' },
    b3: {
      text: 'So that’s your bell. All of it, but for the shavings. And I can do the one column. I’ve never been so sure of a figure. What do I put in the other?',
      options: [
        { text: '“Nine people, and no bell.”', effect: (g) => g.setFlag('pryceCol', 'nine'), next: 'c1' },
        { text: '“Put: brought back.”', effect: (g) => g.setFlag('pryceCol', 'back'), next: 'c2' },
        { text: '“Leave it empty. Then you’ll have to keep looking at it.”', effect: (g) => g.setFlag('pryceCol', 'empty'), next: 'c3' },
      ],
    },
    c1: { text: 'Nine people, and no bell, for a year and a day. Yes. It looks very small, written down. I expect that was how I managed it.', next: 'c9' },
    c2: N('He writes it. He looks at it for some time. “There’s no number in that,” he says. “No,” you say. “I see,” says Aubrey Pryce.', 'c9'),
    c3: { text: 'That’s unkind. No. It isn’t, is it? It’s exact.', next: 'c9' },
    c9: { text: 'Would you give them to the smith? I don’t think I can. I shook his hand, when I bought it, and I remember that I was thinking about lunch.', effect: (g) => { if (pl(g) !== 'pryce') return; if (!g.has('bell_weights')) g.give('bell_weights'); g.setStage(PL, 'cast'); } },
    z1: { text: 'He’s at his forge. I can hear him from here. He hits things very fairly.' },
    z2: { text: 'She’s asked me to hold a rope. That girl with the stone. She just handed it to me.' },
    z3: { text: (g) => (g.flag('pryceStays') === 'no' ? 'I’ll write for the bill. I’d like to see the whole of it, please. All the columns.' : 'I did nineteen this morning. Two of them sounded wrong. I told the foreman, and he didn’t argue. He just went and got an axe.') },
  },
};

const bramB: Record<string, DNode> = {
  a38b1: N('You put the box on his bench, and take off the lid. Bram doesn’t touch them. He wipes his hands first. Then he picks up the pound weight, and holds it by his ear, and flicks it with a fingernail.', 'a38b2'),
  a38b2: { text: 'Hello, old girl.', next: 'a38b3' },
  a38b3: N((g) => (hid(g)
    ? '“What is it?” says Nance. Bram looks at you. He’s gone red, all the way down into his beard. “It’s the bell,” he says. “The old one. It was never stolen, Nance. I sold it. I sold it to him for thirty-one marks, and I let your gran shout at the tinkers.”'
    : '“Is that it?” says Nance. “Is that the bell that you sold?” “That’s it,” says Bram. “I thought that it’d be bigger,” says Nance. “It was,” says Bram.'), 'a38b4'),
  a38b4: N((g) => (hid(g)
    ? '“I know,” says Nance. “What?” says Bram. “I’ve always known. You put it in the ledger, Dad. I do the ledger.” She picks up the smallest one, and looks at it against the light. “I was waiting until you’d finished being sorry. What are we making?”'
    : 'She picks up the smallest one, and looks at it against the light. “What are we making?” she says.'), 'a38b5'),
  a38b5: {
    text: 'There isn’t enough for a bell. We’ve got a bell. Yours. It’s louder.',
    options: [{ text: 'Delyth’s got a stone with nothing on it.', next: 'a38b6' }],
  },
  a38b6: N('They look at each other. It’s the same look, one a good deal higher up than the other. “Letters,” says Nance. “Letters,” says Bram. “How many?” “It depends on what it says,” says Nance, and they both look at you.', 'a38b7'),
  a38b7: {
    text: 'It’ll say “Hollin Ford.” And it’ll say “The Big Water.” That’s how we do them. Then there’s a line for what happened.',
    options: [
      { text: '“Sixty-three lanterns.”', effect: (g) => g.setFlag('stoneLine', 'lanterns'), next: 'a38b8' },
      { text: '“They came.”', effect: (g) => g.setFlag('stoneLine', 'came'), next: 'a38b8' },
      { text: '“The bell rang all night.”', effect: (g) => g.setFlag('stoneLine', 'bell'), next: 'a38b8' },
    ],
  },
  a38b8: N((g) => `Nance counts on her fingers. “We’ve got enough,” she says. “${({ lanterns: 'We’ll be three short on the N’s, but I can turn a Z', came: 'We could do it in capitals. We could do it in BIG capitals', bell: 'We can do it if we make the L’s thin' } as Record<string, string>)[String(g.flag('stoneLine'))] ?? 'We can do it'}.” She’s already got her gloves on.`, 'a38b9'),
  a38b9: { text: 'You’d better hold the mould. You were here for the last one.', effect: (g) => { if (pl(g) !== 'cast') return; if (g.has('bell_weights')) g.take('bell_weights'); g.hear?.('anvil'); g.setStage(PL, 'line'); } },
  a38bz: { text: 'Don’t touch them. They’re still cross.' },
};

const delythB: DialogueTree = {
  start: (g) => (pl(g) === 'line' ? 'd1' : pl(g) === 'stone' ? 'z' : pl(g) === 'done' ? 'z2' : 'w'),
  nodes: {
    w: { text: 'I’ve been round everybody, and I’ve got all the names. All sixty-three! And the nine. And you. Nobody’s even got a cold, except for the sheep.' },
    d1: N('You tip the letters out of the sack on to the grass. They’re still warm. Delyth gets down on her knees, and puts them in order, and she doesn’t say anything for so long that Gethin comes over to see what’s the matter.', 'd2'),
    d2: { text: 'I had a whole speech.', next: 'd3' },
    d3: { text: 'On the isle they only cut a stroke. One for every year, and the number. I always thought, but who WERE you? So I was going to put everybody’s name on this one. I was going to go all the way round the back.', next: 'd4' },
    d4: {
      text: 'But it isn’t that sort, is it? Nobody’s dead. This is just a stone for when something happened and everyone was all right.',
      options: [{ text: 'You could put the names somewhere else.', next: 'd5' }, { text: 'You counted sixty-three.', next: 'd6' }],
    },
    d5: { text: 'In a book? I’ve got a book. Oh! There’s a place, isn’t there? That’s where you’re going. Can I come?', next: 'd7' },
    d6: { text: 'I did! That’s what the isle had, in its best year. The very most it ever was.', next: 'd6a' },
    d6a: { text: 'I’d got that number in my head for a year, and I was standing on that bridge in the dark, and I got to the end, and it was the same. Then he said, “Did you count me?”', next: 'd6b' },
    d6b: N('She looks over at the Moot Oak, and the man in the blanket.', 'd6c'),
    d6c: { text: 'So it’s sixty-four. I think that’s better. It’s one more than they ever had.', next: 'd7' },
    d7: { text: 'Everybody get hold of a rope! Not you, Gethin, you’re in charge. Everybody else!', effect: (g) => { if (pl(g) === 'line') g.setStage(PL, 'stone'); } },
    z: { text: 'There’s a rope for you! It’s the one at the front!' },
    z2: { text: 'I keep going and reading it. I know what it says. I was there.' },
  },
};

const QUESTS: Record<string, QuestDef> = {
  [BW]: {
    id: BW, name: 'The Big Water', story: { chapter: 87, title: 'The Big Water', act: ACT_X }, next: [PL, 'pryce'],
    notes: (g, s) => (s === 'night' ? 'The slip’s going to go, and there are nine people in Hollin Ford. For water, you don’t stop ringing.'
      : s === 'crews' ? 'The slip went, and the river’s in the village. And sixty-three people have come down the hill in the dark, because they heard the bell. I know all of them, and nobody else here does. Maud’s got five things going wrong. I have to decide who goes to what.'
        : s === 'sacks' ? 'Everybody’s gone where I sent them. There’s a gap in the wall by the landing, and a heap of sacks by the trough.'
          : s === 'line' ? 'The gap’s stopped. There’s a line across the square, passing sacks, and there’s a place in it.'
            : `The bell rang all night, and sixty-three people came down the hill with lanterns. ${g.flag('bwLost') ? 'I didn’t send all of them to the right place, and we lost eleven ewes and the end of the mill shed.' : 'I knew where to send them. We lost a shed.'} Nobody drowned. When it got light, the man next to me in the line was Aubrey Pryce.`),
    objectives: (g, s) => (s === 'night' ? [{ text: 'Keep ringing the Ford Bell', marker: 'a37Ring' }]
      : s === 'crews' ? (g.flag('bwTold') ? JOBS.map((j) => ({ text: `Send somebody to see to ${DONE[j]}`, done: !!g.flag('bwJ:' + j), ...(g.flag('bwJ:' + j) ? {} : { marker: 'a37_' + (CREWS.find((c) => !jobOf(g, c)) ?? 'wat') }) })) : [{ text: 'Ask Maud what’s going wrong', marker: 'maud' }])
        : s === 'sacks' ? [{ text: `Stop the gap by the landing (${sackN(g)}/${SACKS})`, marker: g.flag('bwCarry') ? 'a37Gap' : 'a37Pile' }]
          : s === 'line' ? [{ text: 'Take your place in the line', marker: 'a37Line' }] : []),
    marks: (g, s): Marks => (s === 'crews' ? (g.flag('bwTold') ? Object.fromEntries(CREWS.filter((c) => !jobOf(g, c)).map((c) => ['a37_' + c, '?' as const])) : { maud: '?' }) : {}),
    advance: (g, s) => (s === 'sacks' && sackN(g) >= SACKS ? 'line' : s === 'line' && g.flag('scene:a37Dawn') ? 'done' : null),
    walk: {
      cast: ['maud', ...CREWS.map((c) => 'a37_' + c)], auto: { line: 'done' },
      // (two crews sent already each time: every way of sending all five is fifteen hundred of them)
      from: { quests: { storyCamp9: 'done', storyPacketHome: 'done', storyHollinFord: 'done', fordBell: 'done', [BW]: 'night' }, flags: {}, each: [{ parishEnd: 'sink', 'bwJ:agnes': 'nessa', 'bwJ:ewes': 'prowse' }, { 'bwJ:bank': 'wat', 'bwJ:rope': 'delyth', 'comp:wenna:joined': 1 }, { 'bwJ:bank': 'tamar', 'bwJ:sluice': 'wat' }] },
    },
  },
  [PL]: {
    id: PL, name: 'Pryce’s Last Line', story: { chapter: 88, title: 'Pryce’s Last Line', act: ACT_X }, next: ['storyGlassKirk', 'sela'],
    notes: (g, s) => (s === 'pryce' ? 'The water’s gone down. Aubrey Pryce is sitting under the Moot Oak in a blanket, and Maud’s given him soup.'
      : s === 'cast' ? 'Pryce has brought back the old Ford Bell. It’s seven bronze weights in a box now. He’d like me to give them to Bram.'
        : s === 'line' ? 'Bram and Nance have cast the old bell into letters, for Delyth’s stone.'
          : s === 'stone' ? 'Everybody’s got hold of a rope. There’s one for me.'
            : `There’s a stone by the Ford Bell. It says: ${stoneWords(g).join('. ')}. The letters are the old bell.${g.flag('pryceStays') === 'no' ? ' Pryce went, and told them where to send the bill.' : ' Pryce is staying, to knock on every prop in Sallow Pit.'}`),
    objectives: (_g, s) => (s === 'pryce' ? [{ text: 'Talk to Aubrey Pryce, under the Moot Oak', marker: 'a38_pryce' }] : s === 'cast' ? [{ text: 'Take the bronze to Bram Tolley', marker: 'bram' }] : s === 'line' ? [{ text: 'Take the letters to Delyth, by the bell', marker: 'a38_delyth' }] : s === 'stone' ? [{ text: 'Help put up the stone', marker: 'a38Rope' }] : []),
    marks: (_g, s): Marks => (s === 'pryce' ? { a38_pryce: '?' } : s === 'cast' ? { bram: '?' } : s === 'line' ? { a38_delyth: '?' } : {}),
    advance: (g, s) => (s === 'stone' && g.flag('scene:a38Stone') && g.flag('pryceStays') ? 'done' : null),
    walk: {
      cast: ['a38_pryce', 'bram', 'a38_delyth', 'maud'], auto: { stone: 'done' },
      from: { quests: { storyCamp9: 'done', storyPacketHome: 'done', storyHollinFord: 'done', fordBell: 'done', [BW]: 'done', [PL]: 'pryce' }, flags: {}, each: [{ tdEnd: 'back', bellChoice: 'cover', towerFall: 'book' }, { tdEnd: 'hold', bellChoice: 'confess', towerFall: 'tam' }, { tdEnd: 'sink', bellChoice: 'report' }] },
    },
  },
};

const after = (g: GameApi) => !!pl(g);
/** What's said of Pryce, once the stone's up. */
const maudC: Record<string, DNode> = {
  a38m1: { text: 'He says that he’ll go round every prop in that pit, and knock on it. Every day. He says that he’d like to. What do you think?', options: [
    { text: 'Let him. He’ll be good at it.', effect: (g) => g.setFlag('pryceStays', 'yes'), next: 'a38m2' },
    { text: 'Send him the bill, and send him home.', effect: (g) => g.setFlag('pryceStays', 'no'), next: 'a38m3' },
  ] },
  a38m2: { text: 'He can have the room over the mill. It’s damp. He can knock on that and all.' },
  a38m3: { text: 'I thought that you might. I’ll give him something for the road. I’m not a savage.' },
};

export const ACT_TEN_B: RegionContent = {
  id: 'actTenB',
  items: [
    { id: 'bell_weights', name: 'The old Ford Bell', kind: 'quest', rarity: 'rare', stack: false, value: 0, icon: { shape: 'bar', a: '#b8873a' }, desc: 'Seven bronze weights, in green baize. They’ve been weighing other people’s wool for two years. If you flick one, it still knows what it was.' },
  ],
  npcs: [
    crewNpc('wat', 'wat_aske', 'Wat Aske', 'Digger'), crewNpc('wat', 'ebba_thorne', 'Ebba Platt', 'Digger from Kingsbarrow', [-1.3, 0.9], 'a37_ebba'),
    crewNpc('delyth', 'delyth', 'Delyth Morgan', 'Keeper of the stones'), crewNpc('delyth', 'gethin', 'Gethin Vane', 'Hoist foreman', [-1.2, 0.5], 'a37_gethin'),
    crewNpc('tamar', 'tamar', 'Tamar Sweet', 'Salvage diver'), crewNpc('nessa', 'nessa', 'Nessa Crane', 'Harbourmaster'), crewNpc('prowse', 'prowse', 'Elis Prowse', 'Captain of the Toll Riders'),
    who('a37_quick', 'pryce', 'The man next to you', 'In a hood', [LINE[0] + 1.3, LINE[1]], [LINE[0], LINE[1] - 4], (g) => bw(g) === 'line' && !g.flag('bwDawn'), { look: HOOD }),
    who('a37_pryce', 'pryce', 'Aubrey Pryce', 'The man next to you', [LINE[0] + 1.3, LINE[1]], [LINE[0], LINE[1] - 4], DAWN, { look: PRYCE }),
    who('a38_pryce', 'pryce', 'Aubrey Pryce', 'In a borrowed blanket', [147.2, 177.4], [151, 181], after, { look: PRYCE, barks: ['Four hundred and eleven.'] }),
    who('a38_delyth', 'delyth', 'Delyth Morgan', 'Keeper of the stones', [160.4, 183.8], [161.9, 180.3], (g) => after(g) && !['done'].includes(String(at(g, 'storyGlassKirk'))), { barks: ['Sixty-four.'] }),
    who('a38_gethin', 'gethin', 'Gethin Vane', 'Hoist foreman', [163.4, 184.6], [161.9, 180.3], (g) => !!pl(g) && pl(g) !== 'done', { barks: ['It’s the wind.'] }),
  ],
  dialogue: {
    ...Object.fromEntries(CREWS.map((c) => ['a37_' + c, crewTree(c)])), a37_quick: quick, a38_pryce: pryce, a38_delyth: delythB,
    a37_ebba: { start: () => 'e', nodes: { e: { text: (g) => (jobOf(g, 'wat') ? 'They’re good lads. Don’t tell them, they’ll stop.' : 'Nineteen of us got in at Northgate, because somebody stood in the road until we had. I don’t forget that. I’ve brought my own shovel.') } } },
    a37_gethin: { start: () => 'e', nodes: { e: { text: 'I’ve brought two hundred feet of best three-strand. I wasn’t going to. I said, “What would I want that for, at a party?”' } } },
    a38_gethin: { start: () => 'e', nodes: { e: { text: 'That’s the last thing I’m ever putting up. I’ve said so to her. I said it about the last one.' } } },
  },
  hooks: (D) => {
    hook(D, 'maud', (g) => (bw(g) === 'crews' ? (g.flag('bwTold') ? 'a37mz' : 'a37m1') : bw(g) === 'sacks' || bw(g) === 'line' ? 'a37mz' : pl(g) === 'stone' && g.flag('scene:a38Stone') && !g.flag('pryceStays') ? 'a38m1' : undefined), { ...maudB, ...maudC });
    hook(D, 'bram', (g) => (pl(g) === 'cast' ? 'a38b1' : pl(g) === 'line' ? 'a38bz' : undefined), bramB);
  },
  quests: QUESTS,
  things: [
    {
      id: 'a37Ring', x: ROPE_END[0], z: ROPE_END[1], y: 19, label: 'Keep ringing', radius: 3, when: (g) => bw(g) === 'night',
      use: (g) => film(g, 'bellRang', () => { if (bw(g) === 'night') g.setStage(BW, 'crews'); g.storyTheme('ruins', 240); }),
    },
    { id: 'a37Pile', x: PILE.x, z: PILE.z, label: 'Pick up a sack', radius: 2.6, when: (g) => bw(g) === 'sacks' && !g.flag('bwCarry'), use: (g) => { g.setFlag('bwCarry', 1); g.hear?.('pickup'); g.toast('A sack of wet sand. It weighs what a person does'); } },
    {
      id: 'a37Gap', x: GAP.x - 1.2, z: GAP.z, label: 'Put it in the gap', radius: 3, when: (g) => bw(g) === 'sacks' && !!g.flag('bwCarry'),
      use: (g) => { g.setFlag('bwCarry', null); g.setFlag('bwSacks', sackN(g) + 1); g.hear?.('splash'); const n = sackN(g); if (n < SACKS) g.toast(['It went straight through', 'That one held', 'It’s slowing down', 'One more'][n - 1] ?? 'One more'); },
    },
    {
      id: 'a37Line', x: LINE[0], z: LINE[1], label: 'Take your place in the line', radius: 2.6, when: (g) => bw(g) === 'line' && !g.flag('bwDawn'),
      use: (g) => { g.setFlag('bwDawn', 1); g.storyTheme('wonder', 120); g.toast('You pass sacks till it gets light'); },
    },
    { id: 'a38Words', x: STONE_AT.x, z: 182, y: 19, label: 'Read the stone', radius: 2.4, read: 'a38StoneR', when: (g) => pl(g) === 'done' },
    {
      id: 'a38Rope', x: STONE_AT.x + 0.4, z: 182.8, y: 19, label: 'Take hold of the rope', radius: 3, when: (g) => pl(g) === 'stone' && !g.flag('a38Up'),
      use: (g) => { g.setFlag('a38Up', 1); g.quake(0.25); g.hear?.('treeFall'); g.storyTheme('wonder', 90); },
    },
  ],
  readables: {
    a38StoneR: { title: 'The stone by the bell', body: (g) => `${stoneWords(g).join('\n')}\n\nThe letters are bronze. They don't quite match. Some of them are a little thin, and there's an N that used to be a Z. If you flick one with your fingernail, it rings.` },
  },
  pieces: [
    { id: 'a37Water', kind: 'bigwater', x: 180, z: 208, y: 0, ry: 0, when: flood, level: (g) => (DAWN(g) ? 16.9 : bw(g) === 'night' ? 17.4 : bw(g) === 'crews' ? 18.7 : 19.12) },
    { id: 'a37Lanterns', kind: 'lanterns', x: 200, z: 186, y: 0, ry: 0, pts: LANTERN_ROAD, n: 40, when: (g) => bw(g) === 'crews' },
    { id: 'a37Sacks', kind: 'sacks', x: GAP.x, z: GAP.z, y: 19, ry: Math.PI / 2, len: 5, when: (g) => bw(g) === 'line' || (bw(g) === 'sacks' && sackN(g) > 2) || ['pryce', 'cast'].includes(String(pl(g))) },
    { id: 'a37Heap', kind: 'sacks', x: PILE.x - 1.2, z: PILE.z - 0.6, y: 19, ry: 0.3, len: 2.4, when: (g) => bw(g) === 'sacks' || bw(g) === 'line' },
    { id: 'a38StoneP', kind: 'namestone', x: STONE_AT.x, z: STONE_AT.z, y: 19, ry: 0, wordsOf: stoneWords, when: (g) => pl(g) === 'done' || !!g.flag('a38Up') },
    { id: 'a38Cart', kind: 'wagon', x: 155.6, z: 185.4, y: 19, ry: Math.PI / 2, when: (g) => ['pryce', 'cast', 'line'].includes(String(pl(g))) || (pl(g) === 'stone' && !g.flag('a38Up')) },
  ],
  skies: [
    { at: [175, 190], r: 420, when: (g) => !!bw(g) && bw(g) !== 'done' && !g.flag('bwDawn'), hour: 22.6, rain: 0.95, name: 'The Big Water' },
    { at: [175, 190], r: 420, when: DAWN, hour: 6.3, rain: 0, name: 'After the rain' },
  ],
  scenes: [
    {
      // It gets light, and it's stopped, and there's somebody next to you
      id: 'a37Dawn', at: [160, 188], r: 14, when: DAWN, shots: true,
      beats: [
        { who: 'pell', to: [163.4, 192.6], face: [168, 196], anim: 'idle', wait: 2.5, say: 'It’s turned. Look at the stake. It’s TURNED!', shot: 'wide' },
        { who: 'maud', to: [157.4, 186.4], face: 'you', anim: 'talk', say: 'You can stop now. Somebody stop that child ringing.', shot: 'close' },
        { who: 'bram', to: [161.4, 186.8], face: 'a37_pryce', anim: 'talk', say: 'Who’s this? He’s been handing me sacks since midnight. He’s never dropped one.', with: 'a37_pryce', shot: 'over' },
        { who: 'a37_pryce', face: 'you', anim: 'idle', say: 'Good morning. I’d take my hat off, but it’s in the river.', shot: 'close' },
        { who: 'maud', face: 'a37_pryce', anim: 'talk', say: 'I know you. You’re that Pryce.', with: 'a37_pryce', shot: 'over' },
        { who: 'a37_pryce', face: 'maud', anim: 'idle', say: 'Yes.', with: 'maud', shot: 'close' },
        { who: 'a37_delyth', to: [156.6, 189.8], face: 'you', anim: 'talk', say: 'Sixty-three! I’ve been round twice! That’s everybody! Everybody’s here!', shot: 'close' },
        { who: 'a37_pryce', face: 'a37_delyth', anim: 'talk', say: 'Did you count me?', with: 'a37_delyth', shot: 'over' },
        { who: 'maud', face: 'a37_pryce', anim: 'talk', say: 'You’d better have some soup.', with: 'a37_pryce', shot: 'over' },
      ],
      done: (g) => { if (bw(g) === 'line') { g.addMarks(900); g.setStage(BW, 'done'); } },
    },
    {
      id: 'a38Stone', at: [161.5, 184], r: 12, when: (g) => pl(g) === 'stone' && !!g.flag('a38Up'), shots: true,
      beats: [
        { who: 'a38_gethin', face: [161.9, 180.3], anim: 'talk', say: 'Hold her. Hold her. And DOWN.', shot: 'wide' },
        { who: 'wren', to: [162.9, 182.6], face: [161.9, 180.3], anim: 'idle', say: 'The N’s upside down.', shot: 'close' },
        { who: 'bram', to: [164.4, 183.4], face: 'wren', anim: 'talk', say: 'It’s a Z. Nobody’ll notice.', with: 'wren', shot: 'over' },
        { who: 'pell', to: [159.4, 182.6], face: [161.9, 180.3], anim: 'talk', say: 'The N’s upside down.', shot: 'close' },
        { who: 'dilly', to: [161.4, 183.4], face: 'you', anim: 'idle', say: 'It doesn’t say who rang it.', shot: 'close' },
        { who: 'maud', to: [158.6, 184.6], face: 'you', anim: 'talk', say: 'Everybody knows who rang it.', with: 'dilly', shot: 'over' },
      ],
      done: (g) => { g.addMarks(900); },
    },
  ],
};
