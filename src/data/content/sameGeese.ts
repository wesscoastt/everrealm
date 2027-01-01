import type { Appearance } from '../../entities/humanoid';
import type { DialogueTree, GameApi } from '../../game/api';
import { GOOSE as H } from '../farSteads';
import type { NpcDef } from '../npcs';
import type { WorldThing } from '../places_regional';
import type { QuestDef } from '../quests';
import type { ShopDef } from '../shops';
import { at, type Marks } from './kit';
import type { RegionContent } from './types';

// THE WRATH: "The Same Geese" (the Goose House, world/farSteads.ts).
//
// Barty Hone sells a hundred and forty geese at market, and they walk home. He thinks they're clever. He thinks it's the one in
// front, who's called the Councillor. He's sold them nineteen times. Hepsy Corker lets him think it: she raised every one of them
// from the egg, and the night after a sale she goes out with a bucket of corn and fetches them back.
//
//   gsGeese (Hepsy, at the trough, with a goose under each arm):
//   'shoe'    Through the tar, and then the sand, and that's a goose shod for the road. Three geese. (gsStep 0 to 6)
//   'feet'    There's old tar under the new. Nine coats, on the one foot.
//   'barty'   Well, they come home! It's the Councillor. He's never had to do a thing.
//   'ephraim' A soap-boiler with an empty crate. Forty geese, for his daughter's wedding. He can't see far.
//   'trail'   Corn, all the way up the drove, and a bucket with a hole in it, and boots wet to the knee.
//   'hepsy'   It's her.
//   'choose'  gsEnd = 'let' (let them out by the week) | 'company' (only ever the Company's kitchens) | 'sold' (he gets his forty).
//   'tell'    Barty.

const Q = 'gsGeese';
type End = 'let' | 'company' | 'sold';
const how = (g: GameApi) => String(g.flag('gsHow') ?? '') as End | '';
const gsEnd = (g: GameApi): End | '' => (at(g, Q) === 'done' ? how(g) : '');
const step = (g: GameApi) => Number(g.flag('gsStep') ?? 0);
const CLUES = ['gsCorn', 'gsBucket'];
const seen = (g: GameApi) => CLUES.filter((f) => g.flag(f)).length;
const here = (g: GameApi) => ['ephraim', 'trail', 'hepsy', 'choose'].includes(String(at(g, Q)));
const finish = (g: GameApi) => { g.setStage(Q, 'done'); g.addMarks(190); g.addXp('farming', 3200); };

const hepsy: DialogueTree = {
  start: (g) => { const s = at(g, Q); return !s ? 'a1' : s === 'shoe' ? 'aw' : s === 'feet' ? 'b1' : s === 'hepsy' ? 'c1' : s === 'choose' ? 'd0' : s === 'done' ? 'z1' : 'w1'; },
  nodes: {
    a1: { speaker: 'narrator', text: 'She’s got a goose under each arm, and a third one by the neck. None of the four of them looks surprised.', next: 'a2' },
    a2: { text: 'Hold this.', options: [{ text: 'Hold the goose.', next: 'a3' }, { text: 'No.', next: 'an' }] },
    an: { text: 'No, they all say that, and then they’re back. Mind, he’s behind you.' },
    a3: { text: 'They’ve a market Thursday. It’s eleven miles and they’ll not do it barefoot. So it’s through the tar, then through the sand, and that’s them shod.', next: 'a4' },
    a4: { text: 'You do three, and I’ll give you your dinner. Don’t look them in the eye. They take it up with you.', options: [
      { text: 'Tar, and then sand.', effect: (g) => g.setStage(Q, 'shoe') }, { text: 'I’d sooner not.' },
    ] },
    aw: { text: (g) => (step(g) % 2 ? 'Now the sand! Quick, or he’ll set, and then you’ve a goose on a board.' : 'Tar first. Then the sand. There’s some have tried it the other way about.') },
    b1: { text: 'There. That’s a good neat foot. You’ve done this before.', options: [{ text: 'So have they.', next: 'b2' }, { text: 'I haven’t, no.', next: 'b3' }] },
    b2: { text: 'What do you mean?', options: [{ text: 'There’s tar under the tar. I counted nine coats.', next: 'b4' }] },
    b3: { text: 'Well, it’s a gift.', options: [{ text: 'There’s tar under the tar. I counted nine coats.', next: 'b4' }] },
    b4: { speaker: 'narrator', text: 'She puts down a goose. She picks up a different one, and looks at its foot for longer than you’d think it needed.', next: 'b5' },
    b5: { text: 'You’d best ask Barty. He’s the one who sells them. I only see to the feet.', effect: (g) => g.setStage(Q, 'barty') },
    w1: { text: 'You want Barty. He’ll be counting. He’s no need to, it’s always the same.' },

    c1: { text: 'Did you ask him? Did he tell you about the Councillor?', options: [{ text: 'I found your bucket.', next: 'c2' }, { text: 'I followed the corn.', next: 'c2' }] },
    c2: { speaker: 'narrator', text: 'She doesn’t say that it isn’t hers.', next: 'c3' },
    c3: { text: 'It’s only got the one hole. I thought I’d stopped it.', next: 'c4' },
    c4: { text: 'I sit on them, you know, if it’s a cold spring and she won’t. I’ve hatched a hundred and forty out of the one shawl.', next: 'c5' },
    c5: { text: 'The first time, I only went to say goodbye. I walked to Ansbury. They were in a yard. And they all stood up.', next: 'c6' },
    c6: { text: 'So I walked home, and I didn’t look round. I thought, if nobody’s behind me, then that’s that.', options: [{ text: 'And were they?', next: 'c7' }] },
    c7: { text: 'In a line. All the way back to the turnpike.', next: 'c8' },
    c8: { text: 'Barty came out in his nightshirt. He said, “Hepsy, they’ve come home by themselves!” He was that proud of them. What could I say?', next: 'c9' },
    c9: { text: 'That’s nineteen times. I’m sixty-one. It’s eleven miles each way, and it always rains.', effect: (g) => g.setStage(Q, 'choose'), next: 'd1' },
    d0: { text: 'Well? He’s still down there by the gate. He’s telling a goose about his daughter.', next: 'd1' },
    d1: { text: 'Is that the soap man, at the gate? He’d the grey ones. What does he want?', options: [{ text: 'They were for his daughter’s wedding. He can’t afford forty more.', next: 'd2' }] },
    d2: { text: 'They never say, do they? You only see the money. You don’t see a girl in a good frock with nothing on the table.', options: [
      { text: 'Don’t sell them. Let them out by the week, to eat people’s weeds. They walk home after.', next: 'l1', moral: { id: 'gsGeese:let', a: 2, tr: { honesty: 2, compassion: 1 }, npc: { gs_hepsy: 15, gs_barty: 5, gs_ephraim: 10 }, note: 'Talked the Goose House into letting its geese out by the week, and giving the last man his money back.' } },
      { text: 'Pay him back. And after this, only sell to people who won’t miss them.', next: 'k1', moral: { id: 'gsGeese:company', a: -1, tr: { deception: 2, compassion: 1 }, npc: { gs_hepsy: 10, gs_barty: 15, gs_ephraim: 10 }, note: 'Advised the Goose House to go on selling the same geese, but only to the Lamp Company.' } },
      { text: 'He paid for forty geese. He ought to have forty geese.', next: 's1', moral: { id: 'gsGeese:sold', tr: { honesty: 3 }, npc: { gs_hepsy: -10, gs_ephraim: 15 }, note: 'Saw to it that Ephraim Scrase got the forty geese he’d paid for.' } },
      { text: 'Let me think about it.' },
    ] },
    l1: { text: 'Let them out?', options: [{ text: 'To orchards. To anybody with slugs.', next: 'l2' }] },
    l2: { speaker: 'narrator', text: 'You can see her trying to find what’s wrong with it. She goes all the way round it, twice.', next: 'l3' },
    l3: { text: 'And they’d come home Saturday, and it’d be because they were meant to.', next: 'l4' },
    l4: { text: 'I’ll give him his money. It’s in the tea. But you tell Barty. I don’t want to be there when he finds out they can’t do it.', effect: (g) => { g.setFlag('gsHow', 'let'); g.setStage(Q, 'tell'); } },
    k1: { text: 'Who won’t miss a hundred and forty geese?', options: [{ text: 'The Lamp Company.', next: 'k2' }] },
    k2: { text: 'They did have them once, at midsummer. For the kitchens at Harrowgate. They wrote to say how good they were.', options: [{ text: 'How good what was?', next: 'k3' }] },
    k3: { text: 'I don’t know. I had the geese.', next: 'k4' },
    k4: { text: 'It’s only six miles, Harrowgate way, by the moor. I’d be home by two. You’d better tell Barty it’s to be the Company from now on. Say it’s the price.', effect: (g) => { g.setFlag('gsHow', 'company'); g.setStage(Q, 'tell'); } },
    s1: { text: 'Yes.', next: 's2' },
    s2: { speaker: 'narrator', text: 'She goes into the pen and she picks out forty. It takes a good while. She’s got a word for each of them.', next: 's3' },
    s3: { text: 'That’s them. I’ve not put the Councillor in. He’s tough as a boot, and it’s a wedding.', next: 's4' },
    s4: { text: 'You take the bucket. Go on. If it’s in the house I’ll only look at it.', effect: (g) => { g.setFlag('gsHow', 'sold'); g.setStage(Q, 'tell'); } },

    z1: { text: (g) => (gsEnd(g) === 'let' ? 'There’s sixty out at Ketley in the apples, and twenty doing a vicar. I don’t have to go and fetch one of them. I lie there. I can’t sleep for it.'
      : gsEnd(g) === 'company' ? 'They bought them again! The same man! He said to me, “These are a better size than the last lot.”'
      : 'There was a letter. It was a lovely wedding. She’d a goose-feather fan.'), next: 'z2' },
    z2: { text: (g) => (gsEnd(g) === 'let' ? 'So Saturday I went down the lane to meet them. Just to the corner. Without the bucket.'
      : gsEnd(g) === 'company' ? 'I’ve stopped the hole. That’s the trouble with you, you notice things. They don’t.'
      : 'The Councillor walked off on the Wednesday. I thought, well, he’s old. And on Thursday he came back up the drove on his own, and I’d never left my chair.'), next: 'z3' },
    z3: { text: (g) => (gsEnd(g) === 'sold' ? 'So Barty was right. There was always the one.' : 'Do you want any eggs?'), options: [
      { text: 'What have you got?', effect: (g) => g.openShop('gs_eggs') }, { text: 'Not today.' },
    ] },
  },
};

const barty: DialogueTree = {
  start: (g) => { const s = at(g, Q); return s === 'barty' ? 'b1' : s === 'tell' ? (how(g) === 'let' ? 'l1' : how(g) === 'company' ? 'k1' : 's1') : gsEnd(g) ? 'z' : here(g) ? 'bw' : 'b0'; },
  nodes: {
    b0: { text: 'A hundred and thirty-eight, a hundred and thirty-nine. No, that’s a bucket.' },
    bw: { text: 'Who’s that at the gate? Is he buying? Tell him they’re the best walkers in the Counties!' },
    b1: { text: 'A hundred and forty! There. It’s always a hundred and forty. I sold a hundred and forty on Thursday.', options: [{ text: 'These hundred and forty?', next: 'b2' }] },
    b2: { speaker: 'narrator', text: 'He looks over both his shoulders. There’s nobody there but geese. He’s so pleased that he’s gone up on his toes.', next: 'b3' },
    b3: { text: 'They come home.', options: [{ text: 'By themselves?', next: 'b4' }] },
    b4: { text: 'By themselves! It’s the Councillor, down by the water, with his chest out. He leads them. I’ve sold him nineteen times.', options: [
      { text: 'And the people who bought them?', next: 'b5' }, { text: 'Have you ever seen him do it?', next: 'b6' },
    ] },
    b5: { text: 'Well, they’ve had geese. They’ve had a whole night of them. And it’s not as if I go and fetch them.', options: [{ text: 'Have you ever seen him do it?', next: 'b6' }] },
    b6: { text: 'I’m a heavy sleeper. But it’s always been the morning after, and there they all are, and Hepsy’s got the kettle on. She’s always up before me, market days.', next: 'b7' },
    b7: { speaker: 'narrator', text: 'Somebody’s calling, down at the drove gate. It’s a thin, polite sort of voice. It wants to know whether anybody’s seen some geese.', effect: (g) => g.setStage(Q, 'ephraim') },

    l1: { text: 'Hepsy says you’ve had an idea. She’s sent me out here to hear it. She’s shut the door.', options: [
      { text: 'Let them out by the week. They eat the weeds, and they walk home.', next: 'l2' }, { text: 'It was Hepsy who fetched them. Every time.', next: 'l3' },
    ] },
    l2: { text: 'And nobody minds that they’ve come back? They’d be pleased? I could put it on a board!', next: 'l4' },
    l3: { speaker: 'narrator', text: 'He looks at the Councillor. The Councillor looks at the pond.', next: 'l3b' },
    l3b: { text: 'Nineteen times. In that wet. And she let me go on about a goose.', next: 'l4' },
    l4: { text: 'I’ll do the board tonight. And I’ll do the door, it sticks. She’s always saying that it wakes me up.', effect: finish },
    k1: { text: 'The Company? They’re tight as a drum. What’s wrong with Ansbury?', options: [{ text: 'They’ve got more money, and fewer daughters.', next: 'k2' }] },
    k2: { text: 'That’s true. And you’d never get a clerk to say he’d lost a goose. He’d have to put it in a column.', next: 'k3' },
    k3: { text: 'Do you think the Councillor knows the way from Harrowgate?', options: [{ text: 'I think he’ll manage.', effect: finish }] },
    s1: { text: 'A hundred. I’ve counted it three times. I’ve never had a hundred before.', next: 's2' },
    s2: { text: 'They’ll be back by the morning. You’ll see. I’ll leave the gate up.', options: [
      { text: 'Not this time, Barty.', next: 's3' }, { text: 'Leave it up, then.', next: 's4' },
    ] },
    s3: { text: 'No. Hepsy’s gone to bed. She never goes to bed, market days.', next: 's4' },
    s4: { speaker: 'narrator', text: 'He props the gate with a stone, and he tries it. It stays open. He stands there a bit longer, looking down the drove.', effect: finish },
    z: { text: (g) => (gsEnd(g) === 'let' ? 'Everybody wants them! There’s a man at Scarrow who’s only got a window box.' : gsEnd(g) === 'company' ? 'Twenty-two times, now. I’ve half a mind to have him painted.' : 'A hundred and one. He came back! I told you. I always said it was him.') },
  },
};

const ephraim: DialogueTree = {
  start: (g) => { const s = at(g, Q); return s === 'ephraim' ? 'e1' : s === 'tell' ? 'et' : 'ew'; },
  nodes: {
    ew: { text: 'Is that one? No. That’s a gatepost. I do beg its pardon.' },
    e1: { speaker: 'narrator', text: 'There’s a thin man at the gate with a very large empty crate. There are geese all round his knees. He’s leaning over them to look up the lane.', next: 'e2' },
    e2: { text: 'Good morning! I’m looking for forty geese. I don’t suppose that you’ve passed any? They’d be white. Some of them would be grey.', options: [{ text: 'You’re standing in them.', next: 'e3' }, { text: 'How did you lose forty geese?', next: 'e4' }] },
    e3: { text: 'Am I? I did think there was something. I boil soap, you see, and it gets in the eyes. I can tell you it’s morning.', next: 'e4' },
    e4: { text: 'I bought them Thursday. I put them in the yard, and I said goodnight. On Friday there was a feather.', next: 'e5' },
    e5: { text: 'My Annot’s being married, Saturday week. It was the whole of the soap money. She thinks I’ve gone to see about the chairs.', options: [{ text: 'Did you hear anything, in the night?', next: 'e6' }] },
    e6: { text: 'Only somebody singing. It was quite late, and raining. A woman’s voice. She’d got to the bit about the lamb.', next: 'e7' },
    e7: { text: 'And I trod on corn, all the way up your lane. I may not see well, but I know when I’ve trodden on corn.', effect: (g) => g.setStage(Q, 'trail') },
    et: { text: (g) => (how(g) === 'sold' ? 'All forty? Are they? I’ll count them when I’m home. I’ll do it with my hands.' : 'Somebody’s given me my money. It smells of tea. And she’s put a goose-egg in each of my pockets, so I’ve got to walk like this.') },
  },
};

const quests: Record<string, QuestDef> = {
  [Q]: {
    id: Q, name: 'The Same Geese', region: 'wrath', depth: 'quest',
    notes: (g, s) => (({
      shoe: 'Hepsy Corker’s geese have eleven miles to walk to market. They’re shod for it: through the warm tar, and then through the sand. I’m doing three.',
      feet: 'There’s old tar under the new, nine coats of it. Somebody ought to tell Hepsy. She may know.',
      barty: 'Nine coats of tar on a goose that’s only now going to market. Barty Hone sells them. He’s over by the pens, counting.',
      ephraim: 'Barty’s sold the same geese nineteen times. They come home by themselves, he says. There’s a man at the drove gate who’s lost forty.',
      trail: 'Ephraim Scrase spent the soap money on forty geese for his daughter’s wedding. He heard a woman singing in the rain, and he trod on corn all the way here. I’ll look down the drove, and round by the house door.',
      hepsy: 'There’s a line of corn up the drove, and by the door there’s a bucket with a hole in it. Barty’s never fetched those geese home. I’ll talk to Hepsy.',
      choose: 'Hepsy raised every one of them. She walks to market the night after, and they walk home behind her. Ephraim’s still at the gate with his crate.',
      tell: how(g) === 'let' ? 'The geese are to be let out by the week. I’m to tell Barty.' : how(g) === 'company' ? 'From now on they’re only to be sold to the Company. I’m to tell Barty that it’s the price.' : 'Ephraim’s got his forty. I’ll see how Barty is.',
      done: how(g) === 'let' ? 'The Goose House lets its geese by the week, to eat weeds, and they walk home. It’s on a board.' : how(g) === 'company' ? 'The Lamp Company keeps buying the same hundred and forty geese. It hasn’t noticed.' : 'Ephraim Scrase’s daughter was married with forty geese on the table. Only one goose has come home since, and nobody fetched him.',
    } as Record<string, string>)[s ?? ''] ?? ''),
    objectives: (g, s) => (s === 'shoe' ? [{ text: `Walk three geese through the tar, then the sand (${Math.floor(step(g) / 2)}/3)`, marker: step(g) % 2 ? 'gsSand' : 'gsTar' }]
      : s === 'feet' ? [{ text: 'Talk to Hepsy Corker about their feet', marker: 'gs_hepsy' }]
      : s === 'barty' ? [{ text: 'Talk to Barty Hone, by the pens', marker: 'gs_barty' }]
      : s === 'ephraim' ? [{ text: 'See who’s at the drove gate', marker: 'gs_ephraim' }]
      : s === 'trail' ? [{ text: 'Look at the corn on the drove', marker: 'gsCorn', done: !!g.flag('gsCorn') }, { text: 'Look by the house door', marker: 'gsBucket', done: !!g.flag('gsBucket') }]
      : s === 'hepsy' || s === 'choose' ? [{ text: s === 'hepsy' ? 'Talk to Hepsy Corker' : 'Settle it with Hepsy Corker', marker: 'gs_hepsy' }]
      : s === 'tell' ? [{ text: 'Tell Barty Hone', marker: 'gs_barty' }] : []),
    marks: (_g, s): Marks => (!s ? { gs_hepsy: '!' } : s === 'feet' || s === 'hepsy' || s === 'choose' ? { gs_hepsy: '?' } : s === 'barty' || s === 'tell' ? { gs_barty: '?' } : s === 'ephraim' ? { gs_ephraim: '?' } : {}),
    walk: { cast: ['gs_hepsy', 'gs_barty', 'gs_ephraim'] },
  },
};

const TAR = ['It goes in like a lady getting into the sea. It comes out with black boots on.', 'This one sits down in it. You have to lift it. It’s heavier than it was.', 'This one’s done it before. It walks through without being asked, and it looks back to see what’s keeping you.'];
const SAND = ['It stamps. That’s one.', 'That’s two. It’s left you a print on your trousers, a very clear one.', 'That’s three. You turn up the last foot, to see how you’ve done. There’s tar under your tar. There’s tar under that.'];
const shoe = (g: GameApi): void => {
  const n = step(g), i = Math.floor(n / 2); g.setFlag('gsStep', n + 1); g.toast(n % 2 ? SAND[i] : TAR[i]);
  if (n + 1 >= 6) g.setStage(Q, 'feet');
};
const clue = (f: string, text: string) => (g: GameApi): void => { g.setFlag(f, 1); g.toast(text); if (seen(g) === 2) g.setStage(Q, 'hepsy'); };
const things: WorldThing[] = [
  { id: 'gsTar', x: H.tar.x, z: H.tar.z, label: 'Walk a goose through the tar', radius: 2.4, look: 'none', when: (g) => at(g, Q) === 'shoe' && step(g) % 2 === 0, use: shoe },
  { id: 'gsSand', x: H.sand.x, z: H.sand.z, label: 'Walk it through the sand', radius: 2.4, look: 'none', when: (g) => at(g, Q) === 'shoe' && step(g) % 2 === 1, use: shoe },
  { id: 'gsCorn', x: H.corn.x, z: H.corn.z, label: 'Look at the corn', radius: 2.4, when: (g) => at(g, Q) === 'trail' && !g.flag('gsCorn'), use: clue('gsCorn', 'It’s a thin line of it, a grain at a time, up the middle of the drove. It’s what you’d get if you’d a bucket on your arm and didn’t know that it leaked.') },
  { id: 'gsBucket', x: H.bucket.x, z: H.bucket.z + 0.7, label: 'Look behind the bench', radius: 2.2, look: 'none', when: (g) => at(g, Q) === 'trail' && !g.flag('gsBucket'), use: clue('gsBucket', 'A bucket with a hole in it, and some corn left in the bottom. Next to it there’s a pair of boots, wet to the knee. They’re about a size four.') },
];

const HEPSY: Appearance = { frame: 'f', skin: '#dcae8c', hair: '#b8b0a4', hairStyle: 2, eyes: '#5a6a4a', tunic: '#6a7a8a', trim: '#e8dcc4', shirt: '#efe6d4', trousers: '#4a4438', boots: '#2e261e', apron: true, build: 1.1, height: 0.92, age: 0.64 } as Appearance;
const BARTY: Appearance = { skin: '#d89a78', hair: '#a88a5a', hairStyle: 0, facial: 2, eyes: '#4a6a8a', tunic: '#8a5a34', trim: '#d8b45a', shirt: '#e8dcc4', trousers: '#5a5040', boots: '#3a2c20', hat: 'straw', hatColor: '#d0b070', build: 1.24, height: 0.98, age: 0.6 } as Appearance;
const EPHRAIM: Appearance = { skin: '#ecd0b8', hair: '#8a8078', hairStyle: 0, eyes: '#a0a8ac', tunic: '#7a7466', trim: '#b8b09c', shirt: '#f0ece0', trousers: '#5c564a', boots: '#3a342c', build: 0.84, height: 1.06, age: 0.56 } as Appearance;
const who = (id: string, name: string, title: string, look: Appearance, p: { x: number; z: number }, face: { x: number; z: number }, barks: string[], when?: (g: GameApi) => boolean, wander?: number): NpcDef =>
  ({ id, name, title, look, schedule: [{ from: 0, to: 24, at: [p.x, p.z], face: [face.x, face.z], anim: 'idle' }], barks, when, wander }) as NpcDef;
const npcs: NpcDef[] = [
  who('gs_hepsy', 'Hepsy Corker', 'Keeps the Goose House', HEPSY, H.hepsy, H.trough, ['Mind, he’s behind you.', 'Don’t look them in the eye.', 'Hold this.']),
  who('gs_barty', 'Barty Hone', 'Goose drover', BARTY, H.barty, { x: H.barty.x, z: H.barty.z - 4 }, ['A hundred and thirty-nine.', 'Best walkers in the Counties!']),
  who('gs_ephraim', 'Ephraim Scrase', 'Soap-boiler', EPHRAIM, H.ephraim, { x: H.ephraim.x - 6, z: H.ephraim.z + 2 }, ['Here, goosey. Is it goosey?', 'I do beg your pardon. You’re a bush.'], (g) => here(g) || at(g, Q) === 'tell'),
];

export const SAME_GEESE: RegionContent = {
  id: 'sameGeese', npcs, quests, things, dialogue: { gs_hepsy: hepsy, gs_barty: barty, gs_ephraim: ephraim },
  shops: { gs_eggs: { id: 'gs_eggs', name: 'The Goose House', owner: 'gs_hepsy', stock: [{ item: 'egg', price: 6 }, { item: 'bread_cheese', price: 4 }, { item: 'leek_pie', price: 9 }, { item: 'hollin_cider', price: 4 }], buyRate: () => 0.35, footer: () => 'The eggs are large' } as ShopDef },
};
