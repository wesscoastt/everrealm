import type { DialogueTree, GameApi } from '../../game/api';
import type { Appearance } from '../../entities/humanoid';
import type { ItemDef } from '../items';
import type { NpcDef } from '../npcs';
import type { QuestDef } from '../quests';
import { at, hook, type Marks } from './kit';
import type { Readable, RegionContent } from './types';

// NOBODY TURNS THE HEN (owner's approved list, 2026-10-24: "a card-collector side story for Quarters").
//
// Lambert Cheal sits in the Charter Arms with a flat case of old Quarters tiles, all by one hand. Whose, he says, nobody knows. There's
// one he hasn't got: a hen, one on every side, which couldn't beat a jelly. It's of no value, and he'll pay four hundred marks for it.
//
// The hand was his mother's. Hannah Cheal painted tiles at the kitchen table at Cotter's End for a ha'penny each, and she painted the
// hen for him, when he was six and lost every game: nobody turns the hen, so he'd have one left at the end. He walked out at
// fourteen over nothing much, and paid the Ansbury toll with it. She died before he went back. He's bought everything she ever
// painted, and he's never told a soul why, because then somebody would be sorry for him.
//
//   fry (Clement Fry has the toll in his father's ledger) -> drove (Hester Vowles: it went round the drove road for years)
//   -> tib (Tib Corran, at Cragsby, has never heard of it, and it's on the wall) -> slate -> own -> jess (seven; she loses every game
//   she plays, but never the hen: play her) -> back (what's painted on the back) -> ask -> cheal -> done
//   `qtHenEnd` = 'given' (Jess sends it back to him) | 'left' (he's told where it is, and goes to it) | 'lost' (you say you couldn't
//   find it; he can still be told). The hen for your own box is one he paints himself, and it's a very bad hen.

const Q = 'qtHen';
const f = (g: GameApi, k: string) => g.flag(k);
const end = (g: GameApi) => f(g, 'qtHenEnd') as string | undefined;
const played = (g: GameApi) => Number(f(g, 'qtPlayed:jess_corran') ?? 0) > 0;
const wonIt = (g: GameApi) => Number(f(g, 'qtWon:jess_corran') ?? 0) > 0;

/** The hen into your box (data/cards.ts): it's the one tile nobody can turn. */
function henTile(g: GameApi): void {
  const t = { ...((g.flag('qTiles') as Record<string, number> | undefined) ?? {}) };
  t.hen = 1;
  g.setFlag('qTiles', t);
  g.toast('A Quarters tile: the Hen. Nobody turns the hen.');
}
function finish(g: GameApi, marks: number): void {
  g.addMarks(marks);
  g.addXp('melee', 700);
  henTile(g);
  g.setStage(Q, 'done');
}

const CHEAL: Appearance = { skin: '#dcb090', hair: '#c8c4bc', hairStyle: 1, facial: 2, eyes: '#5a6a7a', tunic: '#4a4a3a', trim: '#8a7a5a', trousers: '#34302c', boots: '#1e1a16', cape: '#3a3a34', build: 0.9, age: 0.72 } as Appearance;
const JESS: Appearance = { frame: 'f', skin: '#e2b894', hair: '#8a5a2a', hairStyle: 2, eyes: '#4a5a6a', tunic: '#a8543a', trim: '#e8dcc0', trousers: '#3a4a5a', boots: '#2a1e14', freckles: true, lashes: true, build: 0.58, height: 0.68, age: 0.03 } as Appearance;
/** Outside the Kittiwake: Jess on the step, and where Lambert sits when he's come. */
export const JESS_AT: [number, number] = [244.5, -1006.5];
const CRAG_AT: [number, number] = [244.5, -1004.3];
export const SLATE_AT = { x: 238.6, z: -1007.6 };

// ================================================================ Lambert Cheal

const cheal: DialogueTree = {
  start: (g) => {
    const s = at(g, Q);
    if (!s) return 'a';
    if (s === 'done') return end(g) === 'given' ? 'zG' : end(g) === 'left' ? 'zL' : 'zN';
    return s === 'cheal' ? 'r' : 'wait';
  },
  nodes: {
    a: { text: 'Mind the case, if you would. Not the drink. The drink I can replace.', options: [
      { text: 'What’s in the case?', next: 'a1' },
      { text: 'Sorry. Good day.' },
    ] },
    a1: { speaker: 'narrator', text: 'He opens it as far as his thumb. Quarters tiles, in green cloth, each in a slot cut to fit it. The paint’s old and the edges are worn round.', next: 'a2' },
    a2: { text: 'Two hundred and six. All one hand. Look at the boar: there’s a man who’s been looked at by a boar. Nobody knows who painted them. Nobody’s ever thought to ask but me.', next: 'a3' },
    a3: { text: 'Wolf, wolf, eel. She did these the same day. You can see it was raining, the blue’s bloomed. This was a Sunday. She’d more time.', options: [
      { text: 'She?', next: 'a4' },
      { text: 'Is it worth much?', next: 'a5' },
    ] },
    a4: { text: 'Did I say she? One gets fanciful. The hand’s small, that’s all. Hand unknown. It says so on all the labels.', next: 'a5' },
    a5: { text: 'There’s one I haven’t got. It’s a hen, with a one on every side. It wouldn’t beat a jelly. It’s of no value to anybody, and I’ll give four hundred marks for it.', options: [
      { text: 'Four hundred, for something worthless?', next: 'a6' },
      { text: 'Where was it last seen?', next: 'a7' },
      { text: 'I’m not much of a one for hens.' },
    ] },
    a6: { text: 'For completeness. If you’d a comb with a tooth out you’d know what I mean.', next: 'a7' },
    a7: { text: 'Here. It came through the town gate, forty-one years ago last March. After that, I couldn’t say. I’ve asked dealers. You can’t ask dealers. They only hear the four hundred.', options: [
      { text: 'I’ll ask somebody else, then.', effect: (g) => { g.setStage(Q, 'fry'); }, next: 'a8' },
      { text: 'Not today.' },
    ] },
    a8: { text: 'You might try Mr Fry, across the room. His father kept the gate book before him. I’ve sat ten feet from that man for years and I’ve never liked to ask.' },
    wait: { text: (g) => (at(g, Q) === 'fry' ? 'Mr Fry’s the one looking at his drink as if it owes him something.' : at(g, Q) === 'drove' ? 'With the drovers? Well. It’ll have seen more of the country than I have.' : 'Cragsby. That’s a long way for a hen. I don’t go about much. I never got the habit back.') },

    // Back again
    r: { text: 'You’ve been a while. I’d put you down as somebody who’d thought better of it. Well? Was there a hen?', options: [
      { text: 'Give him the hen. “She said you could have it back.”', cond: (g) => g.count('hen_tile') > 0, next: 'g1', moral: { id: 'qtHen:given', a: 1, tr: { honesty: 1, compassion: 2 }, npc: { cheal: 15 } } },
      { text: '“It’s at Cragsby. A girl of seven has it, and she’s never lost it. I know whose it was.”', cond: (g) => !g.count('hen_tile'), next: 'l1', moral: { id: 'qtHen:left', a: 1, tr: { honesty: 3 }, npc: { cheal: 10, jess_corran: 10 } } },
      { text: '“No. I couldn’t find it.”', cond: (g) => !g.count('hen_tile'), next: 'n1', moral: { id: 'qtHen:lost', a: 0, tr: { deception: 2, compassion: 1 } } },
    ] },
    // Given
    g1: { speaker: 'narrator', text: 'He puts his glass down on the far side of the table first. Then he takes the tile, and he doesn’t look at the hen at all. He turns it over.', effect: (g) => { g.take('hen_tile', 1); }, next: 'g2' },
    g2: { text: 'Yes. That’s it.', options: [
      { text: 'Say nothing.', next: 'g3' },
      { text: '“What was she like?”', next: 'g3' },
    ] },
    g3: { text: 'Hannah Cheal. She did them at the kitchen table, at a ha’penny each, and we weren’t to jog it. I lost every game I ever played. I used to go under the table and cry. So she did me a hen.', next: 'g4' },
    g4: { text: 'I was fourteen, and I’d been told to fetch the coal in. That was all it was. I got as far as the gate here and they wanted a penny, and I’d a hen.', next: 'g5' },
    g5: { text: 'I meant to go back at the harvest. Then I meant to go back at the spring. It’s surprising how long you can mean to.', next: 'g6' },
    g6: { text: 'Who had it?', options: [
      { text: '“A girl called Jess, at Cragsby. She loses every game as well.”', next: 'g7' },
    ] },
    g7: { speaker: 'narrator', text: 'He looks at the hen now.', next: 'g8' },
    g8: { text: 'Then what’s she got left at the end?', next: 'p1' },
    // He paints one
    p1: { speaker: 'narrator', text: 'Under the cloth in the case there’s a little tray. Four brushes, chewed at the ends, and not by him. He asks Nan for a saucer of water. It takes him an hour and a half, and he does two.', next: 'p2' },
    p2: { text: 'It looks like a boot.', options: [
      { text: '“It’s a good boot.”', next: 'p3' },
      { text: '“It’s got something of the hen about it.”', next: 'p3' },
    ] },
    p3: { text: 'I’ve looked at two hundred and six of hers for forty years, and that’s what I’ve learned. Send that one up to the girl. And you have the other. Don’t let anybody turn it.', options: [
      { text: '“Nobody turns the hen.”', effect: (g) => { g.setFlag('qtHenEnd', 'given'); finish(g, 400); }, next: 'p4' },
    ] },
    p4: { text: 'No. That’s right. That was the rule.' },
    // Told where it is
    l1: { text: 'Whose it was. I see. Did it say?', options: [
      { text: '“On the back.”', next: 'l2' },
    ] },
    l2: { text: 'I’d forgotten there was anything on the back. No, that’s not so. I’ve never forgotten it. I’d hoped I’d made it up. What does she want for it, the girl? I could go to a thousand. I could go to two.', options: [
      { text: '“It isn’t for sale. She only wins it because of the hen.”', next: 'l3' },
      { text: '“You could ask her yourself.”', next: 'l4' },
    ] },
    l3: { text: 'No. It wouldn’t be. I’d have bitten anybody who asked me.', next: 'l4' },
    l4: { speaker: 'narrator', text: 'He shuts the case. He does up both the catches, and then he undoes them again, and does them up.', next: 'l5' },
    l5: { text: 'I haven’t been out of that gate since I came in at it. It’s only a gate. There’s a Post goes, isn’t there? Does one sit inside, or on the top?', options: [
      { text: '“Inside. Mind the step.”', next: 'l6' },
    ] },
    l6: { text: 'Then I’ll see you there. Or I won’t, and I’ll have been very silly, and you’ll be kind enough not to mention it.', options: [
      { text: '“I’ll see you there.”', effect: (g) => { g.setFlag('qtHenEnd', 'left'); g.setStage(Q, 'cragsby'); } },
    ] },
    // Not told
    n1: { text: 'No. Well. It was of no value.', next: 'n2' },
    n2: { speaker: 'narrator', text: 'He turns the case round so that you can’t see the slot with nothing in it.', next: 'n3' },
    n3: { text: 'You’ve been to some trouble, and I said I’d pay. A hundred and fifty, for the walk. I’d sooner you took it.', options: [
      { text: 'Take it.', effect: (g) => { g.setFlag('qtHenEnd', 'lost'); g.addMarks(150); g.addXp('melee', 300); g.setStage(Q, 'done'); } },
      { text: '“Wait. That isn’t true. I did find it.”', next: 'l1', moral: { id: 'qtHen:left', a: 1, tr: { honesty: 3 }, npc: { cheal: 10, jess_corran: 10 } } },
    ] },
    // After
    zG: { text: 'I’ve taken the labels off. They said “hand unknown”, and they don’t now. I had a letter from Cragsby. It says, “Thank you for the boot.”', options: [
      { text: 'Good day, Lambert.' },
    ] },
    zN: { text: 'Two hundred and six. It’s a good number. It’s an even one.', options: [
      { text: '“I did find your hen. I should have said so. It’s at Cragsby.”', next: 'l1', effect: (g) => { g.setStage(Q, 'cheal'); }, moral: { id: 'qtHen:late', a: 1, tr: { honesty: 2 }, npc: { cheal: 5 } } },
      { text: 'Good day.' },
    ] },
    zL: { text: 'I’m only here for my other hat.' },
  },
};

// Lambert at Cragsby, when he's gone to it
const chealCrag: DialogueTree = {
  start: (g) => (at(g, Q) === 'done' ? 'z' : 'c1'),
  nodes: {
    c1: { text: 'I sat on the top. I shouldn’t have. I’d do it again tomorrow. Do you know you can see the sea from the last six miles of it?', next: 'c2' },
    c2: { speaker: 'narrator', text: 'There’s a board scratched on the bench between him and Jess. He’s got one tile on it that’s his. She’s got eight.', next: 'c3' },
    c3: { text: 'I haven’t played in forty-one years. I collect. I always told people that: I collect, I don’t play. She’s beaten me eleven times since breakfast. She’s never beaten anybody before. She’s insufferable.', next: 'c4' },
    c4: { text: 'She let me hold it. I didn’t ask for it. I want you to know I didn’t ask.', options: [
      { text: '“Did you tell her?”', next: 'c5' },
      { text: '“You could have.”', next: 'c5' },
    ] },
    c5: { text: 'I read her the back. I said I knew the boy. She said, “Was he any good?” I said no. She said, “That’s all right, then.”', next: 'c6' },
    c6: { text: 'I’ve been painting. My mother’s brushes, they were in the case. This is meant to be a hen. You’d better have it. If it’s in your box I won’t have to look at it.', options: [
      { text: '“Nobody turns the hen.”', effect: (g) => { finish(g, 250); }, next: 'c7' },
    ] },
    c7: { text: 'No. They don’t. Now, sit where I can’t see your face, I’m about to lay an eel.' },
    z: { text: 'Fourteen today. I’ve not won one. I thought I’d mind.', options: [
      { text: 'Good day, Lambert.' },
    ] },
  },
};

// ================================================================ Jess Corran, seven

const jess: DialogueTree = {
  start: (g) => {
    const s = at(g, Q);
    if (s === 'jess') return played(g) ? 'w1' : 'j1';
    if (s === 'back') return 'b0';
    if (s === 'ask') return 'k1';
    if (s === 'cheal') return g.count('hen_tile') > 0 ? 'kg3' : 'kl2';
    if (s === 'done' && end(g) === 'given') return 'zG';
    if (at(g, Q) === 'cragsby' || (s === 'done' && end(g) === 'left')) return 'zL';
    return 'hello';
  },
  nodes: {
    hello: { text: 'I’m Jess. I’m seven. I’ve played four hundred and nine games of Quarters and I’ve lost four hundred and nine.', options: [
      { text: 'A game of Quarters?', effect: (g) => g.playQuarters('jess_corran') },
      { text: 'Better luck with the next one.' },
    ] },
    j1: { text: 'Grandad says you’re asking about the hen. I haven’t got a hen. If I had got one you couldn’t have it.', options: [
      { text: 'I only want to look at the back of it.', next: 'j2' },
      { text: 'What’s so good about a hen?', next: 'j3' },
    ] },
    j2: { text: 'Why? There’s only writing on the back. I can’t read joined up. Grandad says it’s a shopping list.', next: 'j4' },
    j3: { text: 'You can’t turn her. It’s the rule, it’s on the wall. You can put a BEAR next to her. She just sits there. I lose all the others and she’s still mine.', next: 'j4' },
    j4: { text: 'You can look if you play me. A proper game. Not letting me win. The Post man lets me win and I can tell.', options: [
      { text: 'A proper game, then.', effect: (g) => g.playQuarters('jess_corran') },
      { text: 'In a minute.' },
    ] },
    w1: { text: (g) => (wonIt(g) ? 'Four hundred and ten. But LOOK. She’s still mine. Everything else is yours and she’s sat in the middle of it. You didn’t let me win. Go on, then, you can look.' : 'I WON. Four hundred and nine and then one. You didn’t let me, did you? You didn’t. I was watching your face. You can look at the back as long as you like.'), options: [
      { text: 'Turn the hen over.', effect: (g) => { g.setStage(Q, 'back'); }, next: 'b0' },
      { text: 'Another game first.', effect: (g) => g.playQuarters('jess_corran') },
    ] },
    b0: { speaker: 'narrator', text: 'The front’s a brown hen, sitting down, with a one on every side. She looks as if she’s been told to move and has decided not to. The back’s bare wood, and there’s writing on it, very small.', next: 'b1' },
    b1: { speaker: 'narrator', text: '“For Lam, so he has one left at the end. Nobody turns the hen. Mam.” Under it there’s a thumbprint, in the same brown.', effect: (g) => { if (at(g, Q) === 'back') g.setStage(Q, 'ask'); }, next: 'k1' },
    k1: { text: 'Is it a shopping list?', options: [
      { text: '“It’s from somebody’s mother. I think I know who he is. He’s old now, and he’s been looking for it.”', next: 'kg1' },
      { text: '“It says nobody turns the hen.” Give it back to her.', next: 'kl1' },
      { text: 'Think about it.' },
    ] },
    kg1: { text: 'Did he lose it?', options: [{ text: '“He gave it away. He was fourteen.”', next: 'kg2' }, { text: '“I think he was in a temper.”', next: 'kg2' }] },
    kg2: { speaker: 'narrator', text: 'She holds on to it for a bit. She rubs the hen’s back with her thumb, where the paint’s gone, and you can see that it’s her thumb that’s done it.', next: 'kg2b' },
    kg2b: { text: 'He can have it back. It’s got his name on. If I had a thing with my name on I’d want it. You have to tell him the rule, though. In case he’s forgotten.', options: [
      { text: 'Take the hen.', effect: (g) => { g.give('hen_tile', 1); g.setStage(Q, 'cheal'); }, next: 'kg3', moral: { id: 'qtHen:asked', a: 0, tr: { compassion: 1 }, npc: { jess_corran: 5 } } },
      { text: '“No. You keep her. I’ll tell him where she is.”', next: 'kl1' },
    ] },
    kg3: { text: 'I’m all right. I can still play. I’ll just lose all five.' },
    kl1: { text: 'I KNOW. It’s on the wall.', effect: (g) => { g.setStage(Q, 'cheal'); }, next: 'kl2' },
    kl2: { text: 'You can play me again if you want. I’m on four hundred and something.', options: [
      { text: 'A game of Quarters?', effect: (g) => g.playQuarters('jess_corran') },
      { text: 'Good day, Jess.' },
    ] },
    zG: { text: 'The old man sent me one he did himself. It isn’t the same one. I know it isn’t. I said thank you. We had to change the wall.', options: [
      { text: 'A game of Quarters?', effect: (g) => g.playQuarters('jess_corran') },
      { text: 'Good day, Jess.' },
    ] },
    zL: { text: 'He’s ever so bad at it. He does a face when he’s going to lay the eel. I let him have the hen on Sundays.', options: [
      { text: 'A game of Quarters?', effect: (g) => g.playQuarters('jess_corran') },
      { text: 'Good day, Jess.' },
    ] },
  },
};

const readables: Record<string, Readable> = {
  qtSlate: {
    title: 'A slate by the door of the Kittiwake',
    body: (g) => `QUARTERS\n\n1. No tiles off the floor.\n2. Loser buys.\n3. No sulking, Ewan.\n4. ${at(g, Q) === 'done' && end(g) === 'given' ? 'NOBODY TURNS THE HEN.\n    (It is a hen.)' : 'NOBODY TURNS THE HEN.'}\n\nThe last one’s been gone over in chalk so many times that it stands up off the slate.`,
    effect: (g) => { if (at(g, Q) === 'slate') { g.setStage(Q, 'own'); g.toast('Tib Corran’s never heard of any hen. It’s on Tib Corran’s wall.'); } },
  },
};

const items: ItemDef[] = [
  { id: 'hen_tile', name: 'The hen', kind: 'quest', stack: false, value: 0, icon: { shape: 'letter', a: '#c89a5a', b: '#6a3a1e' }, desc: 'A Quarters tile, a brown hen sitting down, one on every side. On the back: “For Lam, so he has one left at the end. Nobody turns the hen. Mam.”' } as unknown as ItemDef,
];

const quests: Record<string, QuestDef> = {
  [Q]: {
    id: Q, name: 'Nobody Turns the Hen', region: 'crownroad', depth: 'quest',
    notes: (g, s) => (s === 'fry' ? 'Lambert Cheal collects Quarters tiles, all by one painter. He says nobody knows who. He’ll pay four hundred marks for one that’s worth nothing: a hen. It came in at Ansbury’s gate forty-one years ago, and Clement Fry has the gate books.'
      : s === 'drove' ? 'A boy off the carrier’s cart paid the Ansbury toll with a hen. The clerk put his own penny in, and gave the tile to a drover. Hester Vowles drinks at the Waystation, and drovers remember things.'
        : s === 'tib' ? 'The hen went round the drove road for years, and nobody could turn it. The last drover who had it lost it at Cragsby, to Tib Corran at the Kittiwake.'
          : s === 'slate' ? 'Tib Corran has never seen a hen, never heard of a hen, and wants to know who’s asking. There’s a slate by the door that Tib was standing in front of.'
            : s === 'own' ? 'It’s on the wall of the Kittiwake, in chalk, in capitals. Tib might like to think again.'
              : s === 'jess' ? 'The hen belongs to Tib’s granddaughter, Jess, who’s seven and loses every game she plays. I can look at the back if I play her. Properly.'
                : s === 'back' || s === 'ask' ? '“For Lam, so he has one left at the end. Nobody turns the hen. Mam.” Lam. Lambert. Jess thinks it’s a shopping list.'
                  : s === 'cheal' ? (g.count('hen_tile') ? 'Jess gave up the hen, because it had somebody else’s name on it. It ought to go to Lambert Cheal, in the Charter Arms.' : 'Jess still has the hen. Lambert Cheal’s in the Charter Arms, waiting to hear if I found it.')
                    : s === 'cragsby' ? 'Lambert Cheal hasn’t been out of Ansbury’s gate in forty-one years. He’s taken the Post to Cragsby.'
                      : end(g) === 'given' ? 'Lambert has his mother’s hen back. Jess has one he painted himself. It looks like a boot. So does mine.'
                        : end(g) === 'left' ? 'Lambert plays Quarters with Jess Corran outside the Kittiwake. He’s lost every game. He’s allowed the hen on Sundays.'
                          : 'I told Lambert Cheal I couldn’t find his hen. He said it was of no value, and he turned the case round.'),
    objectives: (g, s) => (s === 'fry' ? [{ text: 'Ask Clement Fry about the gate book, at the Charter Arms', marker: 'clement' }]
      : s === 'drove' ? [{ text: 'Ask Hester Vowles at the Waystation', marker: 'ruthv' }]
        : s === 'tib' ? [{ text: 'Ask Tib Corran at the Kittiwake, in Cragsby', marker: 'corran' }]
          : s === 'slate' ? [{ text: 'Read the slate by the Kittiwake’s door', marker: 'qtSlate' }]
            : s === 'own' ? [{ text: 'Try Tib Corran again', marker: 'corran' }]
              : s === 'jess' ? [{ text: 'Play Jess at Quarters. Win or lose, she’ll let you look', done: played(g), marker: 'jess_corran' }]
                : s === 'back' || s === 'ask' ? [{ text: 'Decide about the hen, with Jess', marker: 'jess_corran' }]
                  : s === 'cheal' ? [{ text: 'Go back to Lambert Cheal in the Charter Arms', marker: 'cheal' }]
                    : s === 'cragsby' ? [{ text: 'See how Lambert got on, at Cragsby', marker: 'cheal_crag' }] : []),
    marks: (g, s): Marks => (!s ? { cheal: '!' } : s === 'fry' ? { clement: '?' } : s === 'drove' ? { ruthv: '?' } : s === 'tib' || s === 'own' ? { corran: '?' }
      : s === 'jess' || s === 'back' || s === 'ask' ? { jess_corran: '?' } : s === 'cheal' ? { cheal: '?' } : s === 'cragsby' ? { cheal_crag: '?' } : {}),
    walk: { cast: ['cheal', 'clement', 'ruthv', 'corran', 'jess_corran', 'cheal_crag'], from: { flags: { 'qtPlayed:jess_corran': 1 } } },
  },
};

const npcs: NpcDef[] = [
  { id: 'jess_corran', name: 'Jess Corran', title: 'Seven, Cragsby', look: JESS, schedule: [{ from: 0, to: 24, at: JESS_AT, face: [244.5, -1002], anim: 'idle' }], barks: ['Do you play Quarters? I do.', 'I’ve lost four hundred and nine.'] },
  { id: 'cheal_crag', name: 'Lambert Cheal', title: 'Plays Quarters', look: CHEAL, schedule: [{ from: 0, to: 24, at: CRAG_AT, face: JESS_AT, anim: 'idle' }], when: (g) => end(g) === 'left', barks: ['Not the eel. She’ll be expecting the eel.', 'I’ve nearly got the hang of losing.'] },
];
export const CHEAL_LOOK = CHEAL;

export const HEN_TILE: RegionContent = {
  id: 'henTile', items, quests, readables, npcs,
  dialogue: { jess_corran: jess, cheal_crag: chealCrag },
  things: [{ id: 'qtSlate', x: SLATE_AT.x, z: SLATE_AT.z, label: 'Read the slate', radius: 2.4, read: 'qtSlate' }],
  hooks: (D) => {
    // (he sits in the Charter Arms as one of its regulars, data/content/taverns.ts; this is what he says)
    D.cheal = cheal;
    hook(D, 'clement', (g) => (at(g, Q) === 'fry' ? 'hen1' : undefined), {
      hen1: { text: 'My father’s books? They’re under the stairs. What year? What sort of a toll? A HEN? Sit there.', next: 'hen2' },
      hen2: { speaker: 'narrator', text: 'He’s gone a quarter of an hour. He comes back with cobweb on his sleeve and his finger in a page.', next: 'hen3' },
      hen3: { text: '“Boy, alone, off the carrier’s cart. No coin. Offers a painted hen. Not legal tender. Paid, one penny.” That’s my father’s hand. And that’s my father’s penny. He’s initialled it.', next: 'hen4' },
      hen4: { text: 'He never told us he’d done that. He told us about every other penny. “Hen to R. Vowles, drover, for luck.” There’s a Hester Vowles at the Waystation. It’ll be her grandfather.', options: [
        { text: 'Was there a name for the boy?', next: 'hen5' },
        { text: 'Thank you, Clement.', effect: (g) => { g.setStage(Q, 'drove'); } },
      ] },
      hen5: { text: '“Won’t give it.” Then he’s put, “Has been crying, says not.” You’re not supposed to write that sort of thing in a toll book.', effect: (g) => { g.setStage(Q, 'drove'); } },
    });
    hook(D, 'ruthv', (g) => (at(g, Q) === 'drove' ? 'hen1' : undefined), {
      hen1: { text: 'The hen? Where did you hear about the hen? My grandad had her nineteen years. You’d be sat there with a bear and two wolves, and he’d put that hen down, and you’d hear people breathe in.', next: 'hen2' },
      hen2: { text: 'Nobody turns the hen. I don’t know who says so. It was on her when he got her. He said it was the only rule on the drove road everybody kept.', next: 'hen3' },
      hen3: { text: 'He staked her in the end, against a dog. It was a very good dog. He lost her to Tib Corran, up at Cragsby, and he never got over it. We did get the dog. Tib felt bad.', options: [
        { text: 'Cragsby, then.', effect: (g) => { g.setStage(Q, 'tib'); } },
      ] },
    });
    hook(D, 'corran', (g) => (at(g, Q) === 'tib' ? 'hen1' : at(g, Q) === 'slate' ? 'henW' : at(g, Q) === 'own' ? 'hen4' : undefined), {
      hen1: { text: 'A hen. No. Never seen one. I mean, I’ve seen a hen. Eggs, fish or bread?', options: [
        { text: 'Hester Vowles says you won it off her grandfather.', next: 'hen2' },
      ] },
      hen2: { text: 'Hester Vowles would say anything. She’s a drover. Four hundred marks? For a tile? Who’s asking? No, don’t tell me. There’s no hen.', next: 'hen3' },
      hen3: { speaker: 'narrator', text: 'Tib moves half a step to the left, in front of a slate on the wall.', effect: (g) => { g.setStage(Q, 'slate'); } },
      henW: { text: 'It’s only the price of eggs. You don’t want to read that.' },
      hen4: { text: 'You’ve read it. All right. It isn’t mine to sell, that’s all. It’s Jess’s. She’s my granddaughter, she’s seven, and she can’t play Quarters to save her life.', next: 'hen5' },
      hen5: { text: 'But she’ll play anybody. Fowlers, carters, that surveyor. And they beat her, and there’s always the hen left, sitting there, and she looks at it like it’s the whole board. I’d not take four hundred for that.', options: [
        { text: 'I only want to know where it came from.', effect: (g) => { g.setStage(Q, 'jess'); }, next: 'hen6' },
      ] },
      hen6: { text: 'Then ask her. She’s on the step. And don’t let her win. She can tell.' },
    });
  },
};
