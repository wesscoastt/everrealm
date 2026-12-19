import type { DialogueTree, DNode, GameApi } from '../../game/api';
import { addOption, at, type Marks } from './kit';
import type { RegionContent } from './types';
import type { QuestDef } from '../quests';
import type { NpcDef } from '../npcs';
import type { WorldThing } from '../places_regional';
import { TOWNS, WOLD_TREES } from '../../world/morrow';

// Three more of Branchley's own stories, in the Amberwold (owner 2026-10-24, "close to 1000 quests"; to the side-quest
// bar in docs/NARRATIVE_STYLE.md). Each grows out of one of Branchley's landmarks (data/monuments.ts, town 'branchley').
//
// bwTeeth, SOMEBODY'S TEETH (Hester Briar, Mags's grandmother, on the long seat): the wooden false teeth have gone off
// the finding post, the first thing ever taken from it. A billhook cut the string; the only hedger in the Wold is "Abe",
// lodging in the east tree's cabin, who is Abel Rook. He was to marry Hester fifty-two years ago, ran down the old road
// the night before, and lost his teeth running. He's come home to die and fetched them, and thinks she hung them up to
// shame him. Mags knows she hung them up to wait. Send him down to her on the long seat ('seat'), let him put them back
// and go ('back'), or tell Hester a peddler took them and leave the two of them a hundred yards apart ('gone').
//
// bwMark, TOM COTTER'S MARK (Martha Hobb, who keeps the marks on the west tree): a mark has been cut overnight, TOM
// COTTER at a nine-year-old's height, and there is no Tom Cotter. The letters are a peg-carver's: Will Cotter's gouge,
// borrowed by his wife Tess for the boy who came early nine years ago and never breathed, and so never stood against
// the tree. She measured every child born his year and cut him in the middle of them. Martha cuts it out ('cut'),
// leaves it and writes it in the book ('stay'), or, if Will has told you about the peg in his drawer, the Cotters plant
// his acorn on the old road like any Wold child's and the mark stands ('acorn').
//
// bwCider, THE FROST CIDER (Hester): the Wold's cider is judged on the long seat at the first frost by somebody from
// outside, and you're it. Sim Pruitt, last for forty years, has the best jug, and it tastes exactly like Mags's. His
// granddaughter Nell swapped it; Mags left the latch up on purpose. Crown Sim ('sim'), crown Mags ('mags'), or say
// what happened in front of everybody ('truth'). Sim knew all along.

const TEETH = 'bwTeeth', MARK = 'bwMark', CIDER = 'bwCider';
const T = TOWNS.branchley, PX = T.post[0], PZ = T.post[1];
const SEAT = { x: T.x - 17.5, z: T.z - 4.5 }, POST = { x: T.x - 4.5, z: T.z + 6.5 }, MARKS = { x: T.x - 21.02, z: T.z - 21.5 };
const EAST = WOLD_TREES[1];
const ABEL = { x: EAST.x + 6.5, z: EAST.z + 3.5 }, HESTER = { x: SEAT.x - 6.5, z: SEAT.z + 0.5 };
const SIM = { x: SEAT.x + 2.5, z: SEAT.z + 2.5 }, NELL = { x: SEAT.x + 4.5, z: SEAT.z + 3 };
const MARTHA = { x: MARKS.x - 2.5, z: MARKS.z + 3 }, WILL = { x: PX - 6, z: PZ - 6 }, TESS = { x: PX + 8, z: PZ + 6 };

const n = (text: DNode['text'], o: Partial<DNode> = {}): DNode => ({ text, ...o });
const narr = (text: DNode['text'], o: Partial<DNode> = {}): DNode => ({ speaker: 'narrator', text, ...o });
const finish = (q: string, marks: number) => (g: GameApi) => { g.addMarks(marks); g.setStage(q, 'done'); };

// ================================================================ Hester Briar: the teeth, and the frost cider

const hester: DialogueTree = {
  start: (g) => {
    const t = at(g, TEETH);
    if (at(g, CIDER) === 'judge') return 'cj1';
    if (t && t !== 'done') return 'hW';
    return 'h0';
  },
  nodes: {
    h0: n('Hester Briar. Mags is my granddaughter. Sit, if you can find room. It’s a long seat, but it’s a long village.', {
      options: [
        { text: 'Something’s troubling you.', cond: (g) => !at(g, TEETH), next: 't1' },
        { text: 'What’s the frost cider?', cond: (g) => !at(g, CIDER), next: 'c1' },
        { text: 'About the teeth on the post.', cond: (g) => at(g, TEETH) === 'done', next: 'tAfter' },
        { text: 'About the frost cider.', cond: (g) => at(g, CIDER) === 'done', next: 'cAfter' },
        { text: 'Bye.' },
      ],
    }),
    t1: narr('A very old woman in a grey shawl, sitting very straight at the end of the long seat, facing the crossing.', { next: 't2' }),
    t2: n('The teeth are gone off the finding post. Somebody cut the string in the night.', { next: 't3' }),
    t3: n('They’ve hung there fifty-two years. Every year somebody says take them down. Every year I say he might come back for them.', { next: 't4' }),
    t4: n('Nothing comes off that post that isn’t yours. Find out who took them. Bring me a name. I don’t want the teeth.', {
      options: [{ text: 'I’ll find out.', effect: (g) => g.setStage(TEETH, 'post') }, { text: 'Not now.' }],
    }),
    hW: n('The post’s by the crossing. Somebody in this village knows something. Somebody always does.'),
    tAfter: n((g) => {
      const f = g.flag(TEETH);
      if (f === 'seat') return 'He snores. Fifty-two years I waited, and he snores. He has his supper with us and climbs back up his tree after.';
      if (f === 'back') return 'They’re back on their hook. Somebody put them back in the night. Well. He might still come.';
      return 'A peddler. Well. I’m too old to wait on a peddler. I’ll sit indoors this winter. Tell Mags.';
    }),
    c1: n('At the first frost the Wold judges the year’s cider, here on the long seat.', { next: 'c2' }),
    c2: n('The judge comes from outside the Wold, so nobody judges a cousin. Everybody in the Wold is a cousin.', { next: 'c3' }),
    c3: n('I’d do it, but Mags is my girl’s girl. I’d have to give it her, and she’d never forgive me.', {
      options: [{ text: 'I’ll judge it.', effect: (g) => g.setStage(CIDER, 'taste') }, { text: 'Not now.' }],
    }),
    cj1: narr('By dusk the whole of Branchley is on the long seat or standing behind it, waiting for the judge.', { next: 'cj2' }),
    cj2: n('Well, judge? Whose is it?', {
      options: [
        {
          text: 'Sim Pruitt’s.',
          moral: { id: 'bwCider:sim', tr: { generosity: 2, deception: 1 }, npc: { bw_sim: 20, bw_nell: 20, mags_briar: 10 }, note: 'Gave the Wold’s frost cider to the man who had come last for forty years, knowing whose cider was in his jug.' },
          effect: (g) => g.setFlag(CIDER, 'sim'), next: 'js1',
        },
        {
          text: 'Mags Briar’s.',
          moral: { id: 'bwCider:mags', tr: { honesty: 1 }, npc: { mags_briar: 5, bw_nell: -10 } },
          effect: (g) => g.setFlag(CIDER, 'mags'), next: 'jm1',
        },
        {
          text: 'Sim’s jug is Mags’s cider. Nell swapped them.',
          moral: { id: 'bwCider:truth', tr: { honesty: 2, cruelty: 1 }, npc: { bw_nell: -20, bw_sim: -15, mags_briar: -5 }, note: 'Told the whole of Branchley that the winning frost cider had been swapped by a child for her grandfather.' },
          effect: (g) => g.setFlag(CIDER, 'truth'), next: 'jt1',
        },
      ],
    }),
    js1: narr('For a moment nobody believes it. Then Mags Briar starts clapping, loudly, and the rest of the Wold has to follow.', { next: 'js2' }),
    js2: n('Forty years. I’ll never get the apples that right again.', { as: 'bw_sim', next: 'js3' }),
    js3: n('No, Sim. You won’t.', { effect: finish(CIDER, 60) }),
    jm1: narr('Mags takes the frost cup for the twelfth time and looks at it as if it were somebody else’s.', { next: 'jm2' }),
    jm2: n('Last again! Forty-one years. Nobody’ll ever catch me now.', { as: 'bw_sim', next: 'jm3' }),
    jm3: narr('Next morning Mags takes Nell on at the oven. She says the girl has a thief’s hands, and they’re wasted on cider.', { effect: finish(CIDER, 60) }),
    jt1: narr('The whole long seat turns to look at Nell. Then at Sim.', { next: 'jt2' }),
    jt2: n('I knew. I’ve drunk her cider forty years. I thought, just the once.', { as: 'bw_sim', next: 'jt3' }),
    jt3: narr('He picks up his jug and walks home. Nobody stops him. The long seat has room to spare that night.', { effect: finish(CIDER, 60) }),
    cAfter: n((g) => {
      const f = g.flag(CIDER);
      const abel = g.flag(TEETH) === 'seat' ? ' Abel sat with me for it. He hasn’t the teeth for apples, so he gave me his.' : '';
      if (f === 'sim') return `Sim Pruitt, frost cider. I’ll be dead before it happens twice, and so will everybody.${abel}`;
      if (f === 'mags') return `My girl’s girl, twelve times. She’s a good baker. She was always a better loser.${abel}`;
      return `You’re honest. I’ll give you that. I’ll not give you anything else.${abel}`;
    }),
  },
};

const abel: DialogueTree = {
  start: (g) => {
    const s = at(g, TEETH);
    if (s === 'abe') return 'a1';
    if (s === 'why') return 'aW';
    if (s === 'choose') return 'k1';
    if (s === 'done') return 'after';
    return 'a0';
  },
  nodes: {
    a0: n('Abe. I hedge. Mind the edge, it’s a long way down.'),
    a1: narr('A thin old man on the platform outside the east cabin, gumming a crust of acorn bread soaked in soup.', { next: 'a2' }),
    a2: n('Abe. I hedge. What do you want?', { options: [{ text: 'You took the teeth off the finding post.', next: 'a3' }] }),
    a3: narr('He stops chewing. He takes something from his coat and sets it on the boards between you: a set of wooden teeth.', { next: 'a4' }),
    a4: n('Mine. Abel Rook. Born at the foot of this tree. A stag kicked my front teeth out at nine. My father carved me these.', { next: 'a5' }),
    a5: n('Fifty-two years ago I was to marry Hester. She wasn’t a Briar then. The night before, I ran.', { next: 'a6' }),
    a6: n('Down the old road in the dark. Twenty, and frightened of everything. I lost these running, and I never went back for them.', { next: 'a7' }),
    a7: n('I came home to die where I was born. You can’t eat acorn bread on gums. So I fetched my teeth.', { next: 'a8' }),
    a8: n('Don’t tell Hester. She hung them up to shame me, and kept them up so the Wold could laugh. Let her have won.', {
      options: [{ text: 'I won’t tell her yet.', effect: (g) => g.setStage(TEETH, 'why') }],
    }),
    aW: n('Still here? She’s on the long seat. She’s always on the long seat. I can see her from up here.'),
    k1: n('You’ve been asking about me. I can tell. The whole tree can tell.', {
      options: [
        {
          text: 'She hung them up herself, to wait. She’s sat facing the road fifty-two years. Go down to her.',
          moral: { id: 'bwTeeth:seat', a: 4, tr: { compassion: 2, honesty: 1, courage: 1 }, npc: { bw_abel: 20, bw_hester: 20, mags_briar: 10 }, note: 'Sent a man who ran from his wedding fifty-two years ago down to the woman still waiting for him on Branchley’s long seat.' },
          effect: (g) => g.setFlag(TEETH, 'seat'), next: 'ks1',
        },
        {
          text: 'Put them back on the post, and go. She doesn’t have to know.',
          moral: { id: 'bwTeeth:back', tr: { loyalty: 1 }, npc: { bw_abel: 5 } },
          effect: (g) => g.setFlag(TEETH, 'back'), next: 'kb1',
        },
        {
          text: 'Keep them. I’ll tell her a peddler took them.',
          moral: { id: 'bwTeeth:gone', tr: { deception: 2 }, npc: { bw_abel: 10, bw_hester: -10 }, note: 'Told an old woman in Branchley that a peddler had taken what she had kept fifty-two years.' },
          effect: (g) => g.setFlag(TEETH, 'gone'), next: 'kg1',
        },
      ],
    }),
    ks1: narr('For a long time he says nothing. Then he puts the teeth in, carefully, and goes down the stair one step at a time.', { next: 'ks2' }),
    ks2: narr('Hester doesn’t look round when he sits at the far end of the long seat. Nobody in the village breathes.', { next: 'ks3' }),
    ks3: n('You took your time.', { as: 'bw_hester', next: 'ks4' }),
    ks4: n('I lost my teeth.', { next: 'ks5' }),
    ks5: n('You lost your nerve. Your teeth were on a hook by the crossing the whole time.', { as: 'bw_hester', next: 'ks6' }),
    ks6: n('I know. I saw them, coming in. I couldn’t ask.', { next: 'ks7' }),
    ks7: narr('Hester shifts along the seat. Only a hand’s width. At her age, and from her, it’s a mile.', { next: 'ks8' }),
    ks8: narr('By dark the whole of Branchley has found a reason to walk past the long seat. Neither of them sends anybody away.', { effect: finish(TEETH, 70) }),
    kb1: narr('He looks at the teeth for a long time, then wraps them in a rag.', { next: 'kb2' }),
    kb2: n('Tonight, then. Back on the hook, and I’m on the road by morning. I’ve done it before. I’m good at it.', { effect: finish(TEETH, 70) }),
    kg1: n('A peddler. Yes. She’ll believe that. She always thought the world was full of thieves.', { next: 'kg2' }),
    kg2: narr('Abel stays up the east tree. Every evening Hester sits facing the road, and he watches her from a hundred yards above.', { effect: finish(TEETH, 70) }),
    after: n((g) => (g.flag(TEETH) === 'seat'
      ? 'Supper at the Briars’, then up my tree. It’s the climbing keeps me alive. She says it’s spite.'
      : 'She’s stopped sitting out. I keep looking down for her. It’s a long way down.')),
  },
};

const magsNodes: Record<string, DNode> = {
  mt1: n('A billhook? Nobody hedges in the Wold. The trees won’t have it.', { next: 'mt2' }),
  mt2: n('There’s the hedger Ivo let the east cabin to, last month. Abe. Kelderby way. Quiet. Pays ahead. Eats a lot of soup.', { effect: (g) => g.setStage(TEETH, 'abe') }),
  my1: n('Gran hung them there herself, the morning after he ran. Abel Rook. She found them on the road.', { next: 'my2' }),
  my2: n('Every year somebody says take them down, and she says he might come back for them. Everybody laughs. She doesn’t.', { next: 'my3' }),
  my3: n('She married my grandad the next spring. A good man, Tom Briar. She sat on the long seat every evening, facing the road.', { next: 'my4' }),
  my4: n('Why? Who took them?', { options: [{ text: 'I’ll tell you when I can.', effect: (g) => g.setStage(TEETH, 'choose') }] }),
  mc1: n('Was it? I left the latch up. Course I did.', { next: 'mc2' }),
  mc2: n('That girl’s been staring at my store all week like a fox at a henhouse. I’ve won the frost eleven times.', { next: 'mc3' }),
  mc3: n('Forty years Sim’s come last. Let him have one. Judge how you like. I’ll not say a word either way.', { effect: (g) => g.setStage(CIDER, 'judge') }),
};

// ================================================================ Tom Cotter's Mark

const martha: DialogueTree = {
  start: (g) => {
    const s = at(g, MARK);
    if (!s) return 'm1';
    if (s === 'martha') return 'ch1';
    if (s === 'done') return 'after';
    return 'mW';
  },
  nodes: {
    m1: narr('A stout woman with a ledger bound in bark, standing at the foot of the west tree and glaring at the trunk.', { next: 'm2' }),
    m2: n('Martha Hobb. I keep the marks. Every Wold child stands against this tree at midsummer. I cut the mark and book it.', { next: 'm3' }),
    m3: n('Somebody cut a mark last night. TOM COTTER, this year, at a nine-year-old’s height. There’s no Tom Cotter in the Wold.', { next: 'm4' }),
    m4: n('Nobody cuts the marks but me. Find out who did, before I have to take a knife to it in front of everybody.', {
      options: [{ text: 'I’ll find out.', effect: (g) => g.setStage(MARK, 'tree') }, { text: 'Not now.' }],
    }),
    mW: n('Well? I’ve a book to keep and a name in my tree that isn’t in it.'),
    ch1: n('Well? Who was it?', { options: [{ text: 'Tess Cotter. Nine years ago she had a boy who never breathed.', next: 'ch2' }] }),
    ch2: narr('Martha shuts the book on her thumb.', { next: 'ch3' }),
    ch3: n('Tom. I remember. I sat with her. And now I’m to choose between her and every grandmother in the Wold.', { next: 'ch4' }),
    ch4: n('You found it. You say.', {
      options: [
        {
          text: 'The tree is for children who stood. Cut it out.',
          moral: { id: 'bwMark:cut', tr: { loyalty: 1 }, npc: { bw_tess: -20, bw_will: -10, bw_martha: 5 } },
          effect: (g) => g.setFlag(MARK, 'cut'), next: 'cc1',
        },
        {
          text: 'Leave it. Let the Wold argue about it.',
          moral: { id: 'bwMark:stay', tr: { compassion: 1, courage: 1 }, npc: { bw_tess: 15, bw_martha: -5 } },
          effect: (g) => g.setFlag(MARK, 'stay'), next: 'cs1',
        },
        {
          text: 'Will cut him a peg nine years ago. Plant his acorn, and let the mark stand.',
          cond: (g) => !!g.flag('bwMarkPeg'),
          moral: { id: 'bwMark:acorn', a: 4, tr: { compassion: 3 }, npc: { bw_tess: 25, bw_will: 25, bw_martha: 10 }, note: 'Had a stillborn child’s acorn planted on the Wold’s old road, nine years late, and his mark left on Branchley’s west tree.' },
          effect: (g) => g.setFlag(MARK, 'acorn'), next: 'ca1',
        },
      ],
    }),
    cc1: narr('At midsummer Martha pares the name off the bark with a knife, in front of everybody, as gently as cutting bread.', { next: 'cc2' }),
    cc2: n('Tess didn’t come. Will did. He stood at the back, said nothing, and went home before the children were marked.', { effect: finish(MARK, 70) }),
    cs1: n('It stays, and I’ll book it with no height beside it. Half the grandmothers won’t speak to me. I’ve heard worse.', { effect: finish(MARK, 70) }),
    ca1: n('A peg and an acorn. Then he’s on the old road with the others, and the tree can’t argue with the road.', { next: 'ca2' }),
    ca2: narr('That evening the Cotters plant an acorn on the old road, between Linnet Larch’s oak and the Pruitt boy’s. Will drives the peg in.', { next: 'ca3' }),
    ca3: narr('Martha books it herself: Tom Cotter, a height, and the year. Half the village stands round to watch her write.', { effect: finish(MARK, 70) }),
    after: n((g) => {
      const f = g.flag(MARK);
      if (f === 'cut') return 'The bark’s healed where his name was. You can still find it, if you know where to put your hand.';
      if (f === 'stay') return 'The grandmothers have mostly forgiven me. Mostly. Tess brings me bread now. She never used to.';
      return 'His oak’s up, knee high. Will measures it every midsummer, with the children, and nobody says a word.';
    }),
  },
};

const will: DialogueTree = {
  start: (g) => {
    const s = at(g, MARK);
    if (s === 'will') return 'w1';
    if (s === 'done') return 'after';
    return 'w0';
  },
  nodes: {
    w0: n('Will Cotter. Pegs for the acorns, boards for the doors. If it needs a name on it, I cut it.'),
    w1: narr('A quiet man at a bench under his eaves, cutting a name into an oak peg with a little V-gouge.', { next: 'w2' }),
    w2: n('My gouge? It’s been on this bench all week. Somebody had it last night and put it back wet.', {
      options: [{ text: 'Somebody cut TOM COTTER into the west tree.', next: 'w3' }],
    }),
    w3: narr('He puts the peg down.', { next: 'w4' }),
    w4: n('Nine years ago we had a boy. He came early, in the winter, and he never breathed.', { next: 'w5' }),
    w5: n('The Wold plants no acorn and cuts no mark for a child who never stood. That’s the custom. I’ve always kept it.', { next: 'w6' }),
    w6: n('Tess went out last night with my gouge. I heard her. I didn’t stop her. I didn’t go with her either.', {
      options: [
        { text: 'Did you ever cut his name yourself?', next: 'w7' },
        { text: 'I’ll talk to Tess.', effect: (g) => g.setStage(MARK, 'tess') },
      ],
    }),
    w7: narr('He opens the drawer under the bench and takes out an oak peg, dark with handling. TOM COTTER.', { next: 'w8' }),
    w8: n('The week he came. I never planted it. I take it out when Tess is asleep.', { effect: (g) => { g.setFlag('bwMarkPeg', 1); g.setStage(MARK, 'tess'); } }),
    after: n((g) => {
      const f = g.flag(MARK);
      if (f === 'acorn') return 'Tess goes and talks to the oak. She thinks I don’t know. I go when she’s at the bread.';
      if (f === 'cut') return 'It’s the custom. I’ve always kept it. I find I don’t like it as much as I did.';
      return 'Every morning I walk the long way round, past the west tree. I don’t know why. Yes, I do.';
    }),
  },
};

const tess: DialogueTree = {
  start: (g) => {
    const s = at(g, MARK);
    if (s === 'tess') return 't1';
    if (s === 'done') return 'after';
    return 't0';
  },
  nodes: {
    t0: n('Tess Cotter. Will’s at his bench, if you want a peg cut.'),
    t1: narr('A woman in her thirties on her doorstep, with oak shavings still caught in the wool of her sleeve.', { next: 't2' }),
    t2: n('Martha sent you. Or Will. It doesn’t matter. Yes, I cut it.', { next: 't3' }),
    t3: n('Every child born the year he was, I measured. Linnet Larch, the Pruitt boy, both the Hobb twins.', { next: 't4' }),
    t4: n('Against my door frame, when they came for bread. I cut him in the middle of them. That’s where he’d be.', { next: 't5' }),
    t5: n('Martha will cut it out. Let her. I’ll cut it again next year, and the year after.', { effect: (g) => g.setStage(MARK, 'martha') }),
    after: n((g) => {
      const f = g.flag(MARK);
      if (f === 'cut') return 'It’s gone. I said I’d cut it again. I find I haven’t the heart twice.';
      if (f === 'stay') return 'Every morning I walk past the west tree. He’s there. He’s about as tall as Linnet Larch.';
      return 'He’s on the road with the others. Will thinks I don’t go and talk to the oak. I go when he’s at his bench.';
    }),
  },
};

// ================================================================ The Frost Cider

const sim: DialogueTree = {
  start: (g) => {
    const s = at(g, CIDER);
    if (s === 'sim') return 's1';
    if (s === 'done') return 'after';
    return 's0';
  },
  nodes: {
    s0: n('Sim Pruitt. Cider. Forty years last at the frost. It’s a record. Nobody else wants it.'),
    s1: narr('A bald old man in a cider-stained smock, beaming at the jugs on the long seat.', { next: 's2' }),
    s2: n('Tasted mine? Forty years I’ve been at it. This year I got the apples right. Russets, a frost on them, and patience.', {
      options: [{ text: 'It tastes a lot like Mags Briar’s.', next: 's3' }],
    }),
    s3: n('Does it? Well, hers is good. I always said so. Mine was due.', { next: 's4' }),
    s4: narr('Behind him, his granddaughter goes the colour of a russet and looks hard at her boots.', { effect: (g) => g.setStage(CIDER, 'nell') }),
    after: n((g) => {
      const f = g.flag(CIDER);
      if (f === 'sim') return 'I know what was in that jug. I’m old, not daft. It was nice, though. Being first.';
      if (f === 'mags') return 'Last again. Forty-one years. Next year I’m trying pears.';
      return 'I’ll not enter again. Tell Nell I’m not angry. I’m not anything much.';
    }),
  },
};

const nell: DialogueTree = {
  start: (g) => {
    const s = at(g, CIDER);
    if (s === 'nell') return 'l1';
    if (s === 'done') return 'after';
    return 'l0';
  },
  nodes: {
    l0: n('I’m Nell. I’m helping Grandad. I’m not allowed the cider.'),
    l1: n('Don’t tell him. Please. I swapped it. Mags’s store was open, and I took a jug and poured his in the pig trough.', { next: 'l2' }),
    l2: n('He’s come last forty years. Everybody laughs, and he laughs too, and then he goes home and doesn’t talk all evening.', { next: 'l3' }),
    l3: n('The pig liked his, if that helps.', { effect: (g) => g.setStage(CIDER, 'mags') }),
    after: n((g) => {
      const f = g.flag(CIDER);
      if (f === 'sim') return 'Grandad sings when he thinks nobody’s listening now. He’s terrible. Don’t tell him.';
      if (f === 'mags') return 'I work at Mags’s oven now. She says I knead like I’m angry. I am, a bit.';
      return 'Grandad’s talking to me again. Mostly about pears.';
    }),
  },
};

// ================================================================ The quests

const quests: Record<string, QuestDef> = {
  [TEETH]: {
    id: TEETH, name: 'Somebody’s Teeth', region: 'amberwold', depth: 'quest',
    notes: (g, s) => {
      if (s === 'post') return 'Somebody has cut the wooden false teeth off Branchley’s finding post, the first thing ever taken from it. Hester Briar wants a name. Look at the post.';
      if (s === 'who') return 'A billhook cut the string. Nobody hedges in the Wold. Ask Mags Briar who in Branchley carries one.';
      if (s === 'abe') return 'A hedger called Abe lodges in the east tree’s cabin. Climb the stair and talk to him.';
      if (s === 'why') return 'Abe is Abel Rook, who ran from his wedding to Hester fifty-two years ago and lost his teeth on the road. He thinks she kept them up to shame him. Mags Briar would know.';
      if (s === 'choose') return 'Hester hung the teeth up herself, and has sat facing the road every evening since. Go back to Abel.';
      const f = g.flag(TEETH);
      return f === 'seat' ? 'Abel went down to the long seat. Hester took her time, and then moved along.'
        : f === 'back' ? 'Abel put the teeth back on the post and went down the old road again. Hester still waits.'
        : 'I told Hester a peddler took them. She sits indoors now. Abel watches the empty seat from his tree.';
    },
    objectives: (_g, s) => (s === 'post' ? [{ text: 'Look at the finding post by the crossing', marker: 'bwTeethPost' }]
      : s === 'who' ? [{ text: 'Ask Mags Briar who carries a billhook', marker: 'mags_briar' }]
      : s === 'abe' ? [{ text: 'Find Abe in the east tree’s cabin', marker: 'bw_abel' }]
      : s === 'why' ? [{ text: 'Ask Mags Briar why the teeth stayed on the post', marker: 'mags_briar' }]
      : s === 'choose' ? [{ text: 'Go back to Abel Rook', marker: 'bw_abel' }] : []),
    marks: (_g, s): Marks => (!s ? { bw_hester: '!' } : s === 'who' || s === 'why' ? { mags_briar: '?' } : s === 'abe' || s === 'choose' ? { bw_abel: '?' } : {}),
    walk: { cast: ['bw_hester', 'bw_abel', 'mags_briar'] },
  },
  [MARK]: {
    id: MARK, name: 'Tom Cotter’s Mark', region: 'amberwold', depth: 'quest',
    notes: (g, s) => {
      if (s === 'tree') return 'Somebody cut a new mark on Branchley’s west tree overnight: TOM COTTER, at a nine-year-old’s height. There is no Tom Cotter. Martha Hobb wants to know who. Look at the mark.';
      if (s === 'will') return 'The mark was cut with a carver’s gouge, in the same long-tailed letters as the acorn pegs on the old road. Will Cotter carves those.';
      if (s === 'tess') return 'Nine years ago the Cotters had a boy who never breathed. The Wold cuts no mark for a child who never stood. Will heard Tess go out last night.';
      if (s === 'martha') return 'Tess Cotter cut her son’s mark among the children born his year. Go back to Martha Hobb.';
      const f = g.flag(MARK);
      return f === 'acorn' ? 'The Cotters planted Tom’s acorn on the old road, with the peg Will cut nine years ago. The mark stands, and Martha booked it.'
        : f === 'stay' ? 'Tom Cotter’s mark stays on the west tree. Martha booked it with no height beside it.'
        : 'Martha cut Tom Cotter’s name off the west tree at midsummer.';
    },
    objectives: (_g, s) => (s === 'tree' ? [{ text: 'Look at the new mark on the west tree', marker: 'bwMarkTree' }]
      : s === 'will' ? [{ text: 'Talk to Will Cotter, who carves the name pegs', marker: 'bw_will' }]
      : s === 'tess' ? [{ text: 'Talk to Tess Cotter', marker: 'bw_tess' }]
      : s === 'martha' ? [{ text: 'Go back to Martha Hobb at the west tree', marker: 'bw_martha' }] : []),
    marks: (_g, s): Marks => (!s ? { bw_martha: '!' } : s === 'will' ? { bw_will: '?' } : s === 'tess' ? { bw_tess: '?' } : s === 'martha' ? { bw_martha: '?' } : {}),
    walk: { cast: ['bw_martha', 'bw_will', 'bw_tess'] },
  },
  [CIDER]: {
    id: CIDER, name: 'The Frost Cider', region: 'amberwold', depth: 'quest',
    notes: (g, s) => {
      if (s === 'taste') return 'At the first frost Branchley judges its cider on the long seat, and the judge has to come from outside the Wold. Hester Briar asked me. Taste the jugs.';
      if (s === 'sim') return 'Sim Pruitt’s jug is the best of the three, and tastes exactly like Mags Briar’s. Sim has come last for forty years.';
      if (s === 'nell') return 'When I said so, Sim’s granddaughter Nell went red. Talk to her.';
      if (s === 'mags') return 'Nell took a jug from Mags Briar’s store and swapped it for her grandfather’s. Mags’s store was open.';
      if (s === 'judge') return 'Mags left the latch up on purpose. Give Hester Briar the verdict at the long seat.';
      const f = g.flag(CIDER);
      return f === 'sim' ? 'I gave the frost cider to Sim Pruitt. Mags clapped first.'
        : f === 'mags' ? 'I gave the frost cider to Mags Briar, for the twelfth time. Sim came last, cheerfully.'
        : 'I told the long seat what Nell did. Sim walked home with his jug.';
    },
    objectives: (_g, s) => (s === 'taste' ? [{ text: 'Taste the three jugs on the long seat', marker: 'bwJugs' }]
      : s === 'sim' ? [{ text: 'Talk to Sim Pruitt', marker: 'bw_sim' }]
      : s === 'nell' ? [{ text: 'Talk to Nell Pruitt', marker: 'bw_nell' }]
      : s === 'mags' ? [{ text: 'Ask Mags Briar about her store', marker: 'mags_briar' }]
      : s === 'judge' ? [{ text: 'Give your verdict to Hester Briar', marker: 'bw_hester' }] : []),
    marks: (_g, s): Marks => (!s ? { bw_hester: '!' } : s === 'sim' ? { bw_sim: '?' } : s === 'nell' ? { bw_nell: '?' } : s === 'mags' ? { mags_briar: '?' } : s === 'judge' ? { bw_hester: '?' } : {}),
    walk: { cast: ['bw_hester', 'bw_sim', 'bw_nell', 'mags_briar'] },
  },
};

const things: WorldThing[] = [
  { land: 'morrow', id: 'bwTeethPost', x: POST.x, z: POST.z - 1, label: 'Look at the finding post', radius: 2.4, look: 'none',
    when: (g) => at(g, TEETH) === 'post',
    use: (g) => { g.setStage(TEETH, 'who'); g.toast('An empty hook. Above it, a fresh nick in the oak, where a billhook reached up and cut the string. Hedgers carry billhooks.'); } },
  { land: 'morrow', id: 'bwMarkTree', x: MARKS.x - 1.2, z: MARKS.z, label: 'Look at the new mark', radius: 2.4, look: 'none',
    when: (g) => at(g, MARK) === 'tree',
    use: (g) => { g.setStage(MARK, 'will'); g.toast('Cut with a carver’s gouge, not a knife, in long-tailed letters, like the acorn pegs on the old road. Will Cotter carves those.'); } },
  { land: 'morrow', id: 'bwJugs', x: SEAT.x, z: SEAT.z + 2, label: 'Taste the frost cider', radius: 2.4, look: 'basket',
    when: (g) => at(g, CIDER) === 'taste',
    use: (g) => { g.setStage(CIDER, 'sim'); g.toast('Three jugs. Mags Briar’s, sharp and clean. Ivo Larch’s, faintly of lamp oil. Sim Pruitt’s, the best, and exactly like Mags’s.'); } },
];

const L = { skin: '#d8a880', eyes: '#3a2a1e', boots: '#3a2a1e' };
const spot = (p: { x: number; z: number }, face: [number, number], y?: number) => [{ from: 0, to: 24, at: [p.x, p.z] as [number, number], face, y, anim: 'idle' as const }];
const NPCS: NpcDef[] = [
  { land: 'morrow', id: 'bw_hester', name: 'Hester Briar', title: 'On the long seat', look: { ...L, frame: 'f', hair: '#e8e4dc', hairStyle: 2, tunic: '#6a6a62', trim: '#8a8a80', trousers: '#4a4a44', lashes: true, build: 0.8, height: 0.9, age: 0.95 },
    schedule: spot(HESTER, [HESTER.x + 2, HESTER.z + 3]), barks: ['Mind the seat.', 'He might still come.'] },
  { land: 'morrow', id: 'bw_abel', name: 'Abel Rook', title: 'Hedger', look: { ...L, hair: '#d8d4cc', hairStyle: 3, facial: 3, tunic: '#5a6a3a', trim: '#3a4a22', trousers: '#4a3a2a', build: 0.85, age: 0.85 },
    when: (g) => g.flag(TEETH) !== 'back',
    schedule: spot(ABEL, [ABEL.x, ABEL.z + 3], EAST.stand), barks: ['Long way down.', 'Soup again.'] },
  { land: 'morrow', id: 'bw_martha', name: 'Martha Hobb', title: 'Keeps the marks', look: { ...L, frame: 'f', hair: '#6a4a32', hairStyle: 4, tunic: '#7a5a3a', trim: '#c8a060', trousers: '#3a2e26', apron: true, lashes: true, build: 1.25, age: 0.6 },
    schedule: spot(MARTHA, [MARKS.x, MARKS.z]), barks: ['One mark each.', 'Not on my tree.'] },
  { land: 'morrow', id: 'bw_will', name: 'Will Cotter', title: 'Carves the name pegs', look: { ...L, hair: '#4a3a2a', hairStyle: 1, facial: 1, tunic: '#4a5a6a', trim: '#2a3a4a', trousers: '#3a3a3a', apron: true, build: 1, age: 0.4 },
    schedule: spot(WILL, [WILL.x + 2, WILL.z + 2]), barks: ['If it needs a name, I cut it.'] },
  { land: 'morrow', id: 'bw_tess', name: 'Tess Cotter', title: 'Branchley', look: { ...L, frame: 'f', hair: '#8a5a32', hairStyle: 2, tunic: '#7a6a5a', trim: '#5a4a3a', trousers: '#3a3a3a', lashes: true, build: 0.9, age: 0.35 },
    schedule: spot(TESS, [TESS.x - 2, TESS.z - 2]), barks: ['Good day.'] },
  { land: 'morrow', id: 'bw_sim', name: 'Sim Pruitt', title: 'Cider, forty years last', look: { ...L, hair: '#c8c4bc', hairStyle: 0, facial: 2, tunic: '#8a7a4a', trim: '#5a4a2a', trousers: '#4a3a2a', apron: true, build: 1.15, age: 0.8 },
    schedule: spot(SIM, [SEAT.x, SEAT.z]), barks: ['Russets, and patience.', 'Mine was due.'] },
  { land: 'morrow', id: 'bw_nell', name: 'Nell Pruitt', title: 'Sim’s granddaughter', look: { ...L, frame: 'f', hair: '#a86a3a', hairStyle: 2, tunic: '#8a4a3a', trim: '#e8d8b0', trousers: '#4a3a2a', lashes: true, build: 0.7, height: 0.78, age: 0.1 },
    schedule: spot(NELL, [SIM.x, SIM.z]), barks: ['I’m helping Grandad.'] },
];

export const WOLD_MORE: RegionContent = {
  id: 'woldMore',
  npcs: NPCS,
  dialogue: { bw_hester: hester, bw_abel: abel, bw_martha: martha, bw_will: will, bw_tess: tess, bw_sim: sim, bw_nell: nell },
  quests,
  things,
  hooks: (D) => {
    if (D['mags_briar']) Object.assign(D['mags_briar'].nodes, magsNodes);
    addOption(D, 'mags_briar', 'a', { text: 'Who in Branchley carries a billhook?', cond: (g) => at(g, TEETH) === 'who', next: 'mt1' });
    addOption(D, 'mags_briar', 'a', { text: 'Why have the teeth stayed on the finding post so long?', cond: (g) => at(g, TEETH) === 'why', next: 'my1' });
    addOption(D, 'mags_briar', 'a', { text: 'Your store was open the night before the frost cider.', cond: (g) => at(g, CIDER) === 'mags', next: 'mc1' });
  },
};
