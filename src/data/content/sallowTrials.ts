import type { DialogueTree, DNode, GameApi } from '../../game/api';
import type { Appearance } from '../../entities/humanoid';
import { onFloor, tree } from '../../world/perch';
import { OAK } from '../../world/sallowOak';
import { LONG, TIMES } from '../canopyRun';
import type { NpcDef } from '../npcs';
import type { QuestDef } from '../quests';
import { addOption, at, type Marks } from './kit';
import type { Readable, RegionContent } from './types';

// THE SALLOW TRIALS (docs/CONTINENT3.md "Side activities"): keep your word, find the oldest tree, run the canopy road.
//
//   saThree, "Three Things". Everybody born in Perch does three things the year they're twelve, and Darnel sees that they do. The first is to keep
//     your word: she gives you a word, and you're not to say it till she asks for it back, and all of Perch is in on it. The second's to tie a
//     tag on the oldest tree in the wood, which isn't the one everybody thinks. The third's to run round the town by the boughs. When you've
//     done them you find out Darnel never has. Old Fescue gave her a word sixty-one years ago and drowned that winter, and nobody's asked her
//     for it since. (`saEnd` = 'asked' | 'kept' | 'given')
//       word -> tree -> run -> hers -> done
//   After: the High Road again, any time, against the clock (game/CanopyRun.ts), and it pays in full once a day.

const f = (g: GameApi, k: string) => g.flag(k);
const Q = 'saThree';
const E = (g: GameApi) => f(g, 'saEnd') as 'asked' | 'kept' | 'given' | undefined;
const AT = onFloor('stair', 284, 7.6);
const TRIED = ['teal', 'osier', 'linnet'];
const met = (g: GameApi) => TRIED.filter((k) => !!f(g, 'saW:' + k)).length;
const said = (g: GameApi) => TRIED.some((k) => f(g, 'saW:' + k) === 'said');
const testing = (g: GameApi, k: string) => at(g, Q) === 'word' && !f(g, 'saW:' + k);
const knows = (g: GameApi) => !!f(g, 'saT:oak') && !!f(g, 'saT:tansy');
/** The oldest tree in the wood: by the path into the carved oak's clearing, where everybody steps over it. */
export const LITTLE = { x: OAK.x + 6.5, z: OAK.z + 20.5, y: OAK.y };
const mark = (g: GameApi, k: string, how: 'kept' | 'said') => { g.setFlag('saW:' + k, how); };
const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

const DARNEL: Appearance = { race: 'elf', frame: 'f', skin: '#c8a898', hair: '#c8c4b4', hairStyle: 5, eyes: '#b8d0a0', tunic: '#5a3e34', trim: '#c8a848', trousers: '#2e3424', boots: '#3a2e22', cape: '#4a5638', lashes: true, build: 0.92, age: 0.8 } as Appearance;

const darnel: DialogueTree = {
  start: (g) => { const s = at(g, Q); return !s ? 'hi' : s === 'word' ? (met(g) === 3 ? 'wq' : 'ww') : s === 'tree' ? 'tw' : s === 'run' ? 'rw' : s === 'hers' ? 'h1' : 'z1'; },
  nodes: {
    hi: { text: 'You’re not twelve.', options: [
      { text: 'No.', next: 'h' },
      { text: 'I feel it, some days.', next: 'h' },
    ] },
    h: { text: 'Everybody here does three things the year they’re twelve, and I see that they’ve done them. It’s not a test. It’s so you know what you’re like. There’s been two or three who came to us grown, and I’ve let them have a go. They made a lot more noise.', options: [
      { text: 'What are the three things?', next: 'i' },
      { text: 'I know what I’m like.', next: 'n' },
    ] },
    n: { text: 'Do you? That’s quick.' },
    i: { text: 'Keep your word. Find the oldest tree. Run the High Road. In that order, because the first one’s hardest and you may as well be fresh.', options: [
      { text: 'All right. What’s the first?', next: 'w1' },
      { text: 'Another day.' },
    ] },
    w1: { text: 'Keep your word. This is it. Come here, I’m not going to shout it.', next: 'w2' },
    w2: { speaker: 'narrator', text: 'She cups her hand round your ear, and says, “Heron.”', next: 'w3' },
    w3: { text: 'That’s your word. Keep it. You’re not to say it to anybody till I ask for it back. Now go and talk to Teal, and Osier, and Linnet up at the Horn. They’ll want to say hello. They’re all very friendly.', effect: (g) => { g.setStage(Q, 'word'); } },
    ww: { text: (g) => `You’ve still to see ${[!f(g, 'saW:teal') && 'Teal', !f(g, 'saW:osier') && 'Osier', !f(g, 'saW:linnet') && 'Linnet'].filter(Boolean).join(' and ')}. Don’t tell me how it’s going. I’ll see it on you.` },
    wq: { text: 'Well? Did you keep it?', options: [
      { text: 'I kept it.', cond: (g) => !said(g), next: 'wy' },
      { text: 'No. I said it.', cond: said, next: 'wn', moral: { id: 'saThree:own', a: 1, tr: { honesty: 2 }, npc: { sa_darnel: 10 } } },
      { text: 'I kept it.', cond: said, next: 'wl', moral: { id: 'saThree:lie', a: -1, tr: { deception: 2 }, npc: { sa_darnel: -5 } } },
    ] },
    wy: { text: 'You did, too. I’d Osier up here earlier, nearly crying. He’s caught every child in Perch with that soup since before I’d grey hair. Go on, then. I’m asking for it.', options: [{ text: 'Heron.', next: 't1' }] },
    wn: { text: 'I know. He came up two flights specially. But I didn’t ask if you’d said it. I asked if you’d kept your word, and I’ve just had a true one off you. That’s what it’s for. The bird’s only so there’s something to drop.', next: 't1' },
    wl: { text: 'Hm. No. Osier’s been up. He was so pleased with himself he had to have a sit down.', next: 'wl2' },
    wl2: { text: 'You can do that one again. It’s the same word. It isn’t worn out.', effect: (g) => { for (const k of TRIED) g.setFlag('saW:' + k, undefined); g.setFlag('saLied', 1); } },
    t1: { text: 'Second thing. This is a tag. There’s one on every tree in the Seed House, and this one’s got nothing on it. Go and tie it on the oldest tree in the wood.', options: [
      { text: 'How will I know which it is?', next: 't2' },
      { text: 'That’ll be the carved oak.', next: 't3' },
    ] },
    t2: { text: 'You could ask it. Or ask Tansy, she’s had more to do with trees. Everybody goes and looks at the carved oak first. You may as well get it over with.', effect: (g) => { g.setStage(Q, 'tree'); } },
    t3: { text: 'It’s very old, isn’t it? It’s got writing on it and everything. Go and have a look. Ask Tansy, too, she’s had more to do with trees.', effect: (g) => { g.setStage(Q, 'tree'); } },
    tw: { text: (g) => (knows(g) ? 'You’ve looked at it, and you’ve asked. Now go and look where you’ve been putting your feet.' : 'The carved oak’s off the west road, a bit past the Door Trees. Tansy’s in the Seed House, talking to something in a pot. You’ve got legs. Use them on both.') },
    rw: { text: () => `You found it, then. Everybody’s stepped over it. I stepped over it for nine years. Third thing’s easy, it’s only running. It’s the lights, one after another, right round and back here. Twelve-year-olds do it in ${clock(TIMES.bronze)}. If you fall off, you’ve stopped.`, options: [
      { text: 'I’m ready.', effect: (g) => { if (g.canopyRun) g.canopyRun(); else g.setStage(Q, 'hers'); } },
      { text: 'Give me a minute.' },
    ] },
    h1: { text: 'That’s it. That’s three. There isn’t a cup. You just go down and have your dinner, and nobody says anything, and Osier gives you the end of the loaf.', options: [
      { text: 'How long did it take you, the first one?', next: 'h2' },
    ] },
    h2: { text: 'I’ve not finished.', next: 'h3' },
    h3: { text: 'Old Fescue did this before me. He gave me my word, down on the landing, and I was that pleased. I got past Teal’s great-gran, and I got past the cook. And that was the week the river came up, and they never found him.', next: 'h4' },
    h4: { text: 'You’re not to say it till you’re asked for it. He never asked. I did think somebody would. Then I was thirty, and I thought, well, it’d look silly now.', options: [{ text: 'How long have you kept it?', next: 'h5' }] },
    h5: { text: 'Sixty-one years. It’s not even a hard one. It comes up ALL the time.', options: [
      { text: '“I’m asking. What’s your word?”', next: 'a1', moral: { id: 'saThree:asked', a: 2, tr: { compassion: 2 }, npc: { sa_darnel: 20 } } },
      { text: '“I’d keep it. He’d be proud of you.”', next: 'k1', moral: { id: 'saThree:kept', a: 1, tr: { loyalty: 2 }, npc: { sa_darnel: 15 } } },
      { text: '“Give it to me. I’ll look after it.”', next: 'g1', moral: { id: 'saThree:given', a: 2, tr: { compassion: 1, loyalty: 1 }, npc: { sa_darnel: 20 } } },
    ] },
    a1: { speaker: 'narrator', text: 'She opens her mouth, and shuts it. She looks over the rail at the river for a bit. Then she says, quite loudly, “Butter.”', next: 'a2' },
    a2: { text: 'Butter. BUTTER. Oh, that’s horrible, it’s been in there since I was twelve. Do you know what I’ve been calling it? I’ve been calling it “the yellow”. They all think it’s a thing I do.', effect: (g) => finish(g, 'asked') },
    k1: { text: 'He’d have forgotten he gave it me. He forgot his boots.', next: 'k2' },
    k2: { speaker: 'narrator', text: 'She thinks about it, though. She sits up a bit straighter.', next: 'k3' },
    k3: { text: 'Sixty-two in the spring, then. I don’t suppose there’s anybody’s kept one longer. I don’t suppose there’s anybody who’d want to.', effect: (g) => finish(g, 'kept') },
    g1: { text: 'Can you do that? I don’t know that you can do that.', next: 'g2' },
    g2: { speaker: 'narrator', text: 'She looks round to see who’s about, and cups her hand to your ear, and gives it to you. It’s a very ordinary word. You’ll have a job getting through breakfast.', next: 'g3' },
    g3: { text: 'There. That’s yours now. I feel about a stone lighter. Don’t you say it, mind, not till somebody asks you. And don’t you go and drown.', effect: (g) => finish(g, 'given') },
    z1: { text: (g) => (E(g) === 'asked' ? 'I had some this morning. I asked for it. By its NAME. Osier dropped a spoon.' : E(g) === 'kept' ? 'Still got it. Osier had a try at me on Tuesday, with a crumpet. A crumpet! He’s getting desperate.' : 'I said it to Osier. I just said it, out loud, over the bread. He went white. Have you still got yours? No, don’t tell me.'), options: [
      { text: 'I’d like to run the High Road.', cond: (g) => !!g.canopyRun, effect: (g) => g.canopyRun!() },
      { text: 'What’s the quickest anybody’s done it?', next: 'zb' },
      { text: 'Good day, Darnel.' },
    ] },
    zb: { text: (g) => { const b = Number(f(g, 'hrBest') ?? 0); return `Anybody? ${clock(TIMES.gold)}, about. That was a girl called Pim, and she’d a wasp after her. ${b ? `You’ve done it in ${clock(b)}.` : 'You’ve not been timed.'} It’s ${Math.round(LONG)} strides, and I pay in full once a day. It’s out of a jar. I’m not the Corvo.`; }, next: 'z1' },
  },
};

function finish(g: GameApi, how: 'asked' | 'kept' | 'given'): void { g.setFlag('saEnd', how); g.addMarks(480); g.addXp('melee', 7600); g.give('furn_yourtree'); g.setStage(Q, 'done'); }

/** The three of them, being friendly. */
const TEAL: Record<string, DNode> = {
  sa1: { text: 'Hello! It’s nothing. I was only looking over the rail. There’s a bird down there in the reeds, a big grey one, stood on the one leg. I can’t think what it is. Can you?', options: [
    { text: 'That’s a heron.', next: 'saS', effect: (g) => mark(g, 'teal', 'said') },
    { text: 'It’s a tall pigeon.', next: 'saK', effect: (g) => mark(g, 'teal', 'kept') },
    { text: 'I’ve never seen a bird before.', next: 'saK2', effect: (g) => mark(g, 'teal', 'kept') },
  ] },
  saS: { text: 'It IS! Oh, I’m sorry. I am sorry. I got it off my dad when I was twelve, and I cried. Don’t tell Darnel I was nice about it.' },
  saK: { speaker: 'narrator', text: 'Teal puts her hand over her mouth. It takes her a while to come back out from behind it. “A tall pigeon,” she says.' },
  saK2: { text: 'Never? What, not one? What did you think was making the noise?' },
};
const OSIER: Record<string, DNode> = {
  sa1: { text: 'You’re just in time, I’m doing the board. I’m a cook, I can’t spell. What’s this soup? It’s H, and it’s E, and it’s R, and I’ve got a beak here, look. What would you say that was?', options: [
    { text: 'Heron soup.', next: 'saS', effect: (g) => mark(g, 'osier', 'said') },
    { text: 'O, N.', next: 'saO', effect: (g) => mark(g, 'osier', 'kept') },
    { text: 'Herbs.', next: 'saK', effect: (g) => mark(g, 'osier', 'kept') },
  ] },
  saS: { speaker: 'narrator', text: 'Osier puts down the chalk. He goes all the way round the table and shakes hands with everybody at it. “It’s dace,” he tells you, when he gets back. “It’s always dace.”' },
  saO: { text: 'You’re not allowed to. Is that allowed? You’ve not SAID it. You’ve said all the bits of it. Oh, that’s clever. I hate that. I’m going to have to ask Darnel.' },
  saK: { text: 'Herbs. With a BEAK.', next: 'saK2' },
  saK2: { text: 'Fair enough. It’s herbs. I’ll write that up. There’s going to be people asking me now.' },
};
const LINNET: Record<string, DNode> = {
  sa1: { text: 'Shh. There’s something calling, down by the ford. There. What’s that, with a voice like a gate? My ears aren’t what they were.', options: [
    { text: 'It’s a heron.', next: 'saS', effect: (g) => mark(g, 'linnet', 'said') },
    { text: 'It’s a gate.', next: 'saK', effect: (g) => mark(g, 'linnet', 'kept') },
    { text: '(Do the noise back.)', next: 'saN', effect: (g) => mark(g, 'linnet', 'kept') },
  ] },
  saS: { text: 'Is it? Thank you, dear. I’d never have got it. I’ll write that down, shall I, with the time?' },
  saK: { text: 'There’s no gates in the wood. Hm. There might be one. I’ll put “gate”. That’ll give them something to think about in a hundred years.' },
  saN: { speaker: 'narrator', text: 'You do the noise. It’s a terrible noise. Linnet listens to it with her head on one side, all the way to the end. Down by the ford, something answers.' },
};
const TANSY: Record<string, DNode> = {
  saT: { text: 'Older than these? Everything up here’s a cutting. A bit off a bit off a bit, right back. If you want the oldest, you don’t want a big one. Big ones fall over. You want one that’s been eaten down every winter and hasn’t noticed.', next: 'saT2' },
  saT2: { text: 'The first keepers took them all off the one tree. They’d have had it handy. You wouldn’t walk far, would you, with your hands full?', effect: (g) => { g.setFlag('saT:tansy', 1); } },
};

const readables: Record<string, Readable> = {
  saOak: { title: 'The carved oak', body: [
    'It’s the biggest thing you’ve ever stood next to that wasn’t a hill. There’s a thousand years of writing going round the inside of it.',
    'Somebody’s been here before you. There are seventy or eighty tags tied on the low twigs by the way in, some of them so old there’s nothing left but the knot. Somebody else has nailed up a bit of board, and written on it, quite kindly, NO.',
    'Under that, in a child’s writing: “It has got to be OLDER than the first person who could WRITE. And they had to put the BOAT somewhere.”',
  ].join('\n\n'), effect: (g) => { if (at(g, Q) === 'tree') g.setFlag('saT:oak', 1); } },
  saLittle: { title: 'The little willow', body: (g) => [
    'It comes up to your knee. It’s been bitten off flat by deer, every winter there’s ever been, and it’s come up again round the edges. You’ve walked past it. There’s a dip worn in the path on either side, where everybody’s picked their feet up.',
    'The stump it’s growing out of is as wide as a cartwheel, and most of it’s under the moss. There’s a groove worn round it, right the way round, the kind you’d get if you tied up something very heavy and it pulled.',
    ...(at(g, Q) === 'tree' ? ['You tie your tag on. There isn’t another one on it. You look closer, and there is: they’re all underneath, tucked in out of the wind, hundreds of them. Nobody wants to spoil it for the next one.'] : at(g, Q) === 'done' || at(g, Q) === 'run' || at(g, Q) === 'hers' ? ['Your tag’s still there, underneath, with the others.'] : []),
  ].join('\n\n'), effect: (g) => { if (at(g, Q) === 'tree') g.setStage(Q, 'run'); } },
};

const quests: Record<string, QuestDef> = {
  [Q]: {
    id: Q, name: 'Three Things', region: 'sallow', depth: 'quest',
    notes: (g, s) => (s === 'word' ? 'Darnel’s given me a word to keep. It’s “heron”. I’m not to say it to anybody till she asks for it back, and she wants me to go and say hello to three people who all know what it is.'
      : s === 'tree' ? 'I’m to tie a blank tag on the oldest tree in the Sallow Wood. Everybody thinks it’s the carved oak. Darnel looked very innocent when I said so.'
        : s === 'run' ? 'The oldest tree in the wood comes up to my knee. The third thing is to run right round Perch by the boughs, from light to light, and not touch the ground.'
          : s === 'hers' ? 'That’s all three. Darnel’s waiting for me by the Stair Tree’s rail.'
            : E(g) === 'asked' ? 'I asked Darnel for her word, after sixty-one years. It was “butter”.' : E(g) === 'kept' ? 'Darnel’s still keeping the word she was given when she was twelve. It’ll be sixty-two years in the spring.' : 'I’m looking after Darnel’s word for her. I’m not going to write it down.'),
    objectives: (g, s) => (s === 'word' ? (met(g) === 3 ? [{ text: 'Go back to Darnel', marker: 'sa_darnel' }] : [{ text: 'Say hello to Teal, at the Lampwrights', done: !!f(g, 'saW:teal'), marker: 'pr_teal' }, { text: 'Say hello to Osier, at the Long Table', done: !!f(g, 'saW:osier'), marker: 'pr_osier' }, { text: 'Say hello to Linnet, at the Horn', done: !!f(g, 'saW:linnet'), marker: 'pr_linnet' }])
      : s === 'tree' ? [{ text: 'Look at the carved oak, north of the west road', done: !!f(g, 'saT:oak'), marker: 'saOakLook' }, { text: 'Ask Tansy, in the Seed House', done: !!f(g, 'saT:tansy'), marker: 'pr_tansy' }, ...(knows(g) ? [{ text: 'Tie your tag on the oldest tree', marker: 'saLittleT' }] : [])]
        : s === 'run' ? [{ text: 'Tell Darnel you’re ready, and run the High Road', marker: 'sa_darnel' }] : s === 'hers' ? [{ text: 'Talk to Darnel', marker: 'sa_darnel' }] : []),
    marks: (g, s): Marks => (!s ? { sa_darnel: '!' } : s === 'word' ? (met(g) === 3 ? { sa_darnel: '?' } : Object.fromEntries(TRIED.filter((k) => !f(g, 'saW:' + k)).map((k) => ['pr_' + k, '?'])) as Marks) : s === 'tree' ? (f(g, 'saT:tansy') ? {} : { pr_tansy: '?' }) : s === 'run' || s === 'hers' ? { sa_darnel: '?' } : {}),
    walk: { cast: ['sa_darnel', 'pr_teal', 'pr_osier', 'pr_linnet', 'pr_tansy'] },
  },
};

export const SALLOW_TRIALS: RegionContent = {
  id: 'sallowTrials', quests, readables,
  npcs: [{ land: 'serra', id: 'sa_darnel', name: 'Darnel', title: 'Sees that they’ve done them', look: DARNEL, schedule: [{ from: 0, to: 24, at: [AT.x, AT.z], face: [AT.x * 2 - tree('stair').x - 0.5, AT.z * 2 - tree('stair').z - 0.5], anim: 'idle', y: AT.y }], barks: ['Don’t tell me. I’ll see it on you.', 'Pass the yellow. No? Please yourself.', 'You’ve stepped over it. Everybody has.'] } as NpcDef],
  dialogue: { sa_darnel: darnel },
  things: [
    { land: 'serra', id: 'saOakLook', x: OAK.x + 3.2, z: OAK.z + 13.5, y: OAK.y, label: 'Look at the tags on the carved oak', radius: 2.6, read: 'saOak', look: 'tags', when: (g) => at(g, Q) === 'tree' },
    { land: 'serra', id: 'saLittleT', x: LITTLE.x, z: LITTLE.z, y: LITTLE.y, label: 'Look at the little willow', radius: 2.2, read: 'saLittle', look: 'none' },
  ],
  pieces: [{ id: 'saLittleTree', kind: 'littlewillow', x: LITTLE.x, z: LITTLE.z, y: LITTLE.y, ry: 0.6, when: () => true }],
  hooks: (D) => {
    for (const [id, k, add] of [['pr_teal', 'teal', TEAL], ['pr_osier', 'osier', OSIER], ['pr_linnet', 'linnet', LINNET]] as const) {
      const start = D[id].start; Object.assign(D[id].nodes, add); D[id].start = (g) => (testing(g, k) ? 'sa1' : start(g));
    }
    Object.assign(D.pr_tansy.nodes, TANSY); const start = D.pr_tansy.start;
    D.pr_tansy.nodes.saT0 = { text: 'You’ve got one of Darnel’s tags. I can see the string. Go on, ask me, they all do.', options: [{ text: 'What’s the oldest tree in the wood?', next: 'saT' }] };
    D.pr_tansy.start = (g) => (at(g, Q) === 'tree' && !f(g, 'saT:tansy') ? 'saT0' : start(g));
    addOption(D, 'pr_osier', 'hi', { text: 'Who’s Darnel?', cond: (g) => !at(g, Q), next: 'saW' });
    D.pr_osier.nodes.saW = { text: 'By the rail, on the Stair Tree. She does the children, when they’re twelve. She’s a funny one. She won’t say what she wants on her bread. She points.' };
  },
};
