import type { DialogueTree, GameApi } from '../../game/api';
import type { Appearance } from '../../entities/humanoid';
import type { QuestDef } from '../quests';
import { COMPANIONS } from '../companions';
import { at, compSays, type Marks } from './kit';
import type { RegionContent } from './types';
import { doorstep, DROP, dropAt, lipAt } from '../../world/cellarRow';
import { MOUTHPIECE, SEAM } from '../../world/greenSeam';
import { DELIA_LOOK } from './actSixB';
import { AMMET } from './actSevenB';
import { LIVIA_LOOK } from './actSevenD';
import { ROOK } from './actSevenE';
import { HILDA } from './actSevenG';
import { NERINA } from './actEight';
import { CORNELIS } from './actEightC';
import { ACT_IX, DONE_IX, FROM_IX, npc, S, TRUDA, type Pt, type Way } from './actNine';
import { EACH_WAY } from './actNineC';

// THE HILL, the main story's ninth act, fourth part (docs/STORY_PLAN.md, "Act IX. The Hill, as built"):
//
//   LXXXI  Hilda's Last Cut (storyLastCut). Joan's valve can be opened again by anyone with a long enough bar, so Hilda has
//          brought a saw. She owns the pipe, and she's going to take a yard out of it. Forty years of steam is standing in the leg above
//          the valve. `hildaCut` = 'bled' (you ask her what Joan would check, and they let the steam off first), 'both' (you
//          take the other end of the saw) or 'alone' (you hold the lamp, and her right hand will never hold a pencil again).
//          Then she rules a line through the Hill's debt, all of it.
//   LXXXII The Old Mother (storyOldMother). Two roads to the same end, `hillRoad`: 'deep' (through the iron door to her own bed:
//          the raid gd-underhill, with a group or henchmen) or 'lip' (Benno Renzi has never shut an engine down without a chit, so
//          Hilda writes him one, and you read it down the tube). What happens then is what the city chose. `hillEnd` =
//          `hillWay`, and she's gone from Cellar Row. In the Corvo's way it costs men: none by the deep road, because you've
//          gone in their place, and four by the lip, with old Cornelis the fifth (`cornelisEnd`).
//
// Next: LXXXIII, The Ambry Accord (storyAccord, content/actNineE.ts).

const LC = 'storyLastCut', OM = 'storyOldMother';
const lc = (g: GameApi) => at(g, LC), om = (g: GameApi) => at(g, OM);
const way = (g: GameApi): Way => (g.flag('hillWay') as Way) ?? 'sallow';
const by = <T,>(g: GameApi, o: Record<Way, T>): T => o[way(g)] ?? o.sallow;
const cut = (g: GameApi) => g.flag('hildaCut') as 'bled' | 'both' | 'alone' | undefined;
const OTT = COMPANIONS.ottilie.look as Appearance, DELIA = DELIA_LOOK as Appearance;
const RAID = 'gdClears:gd-underhill';
const clears = (g: GameApi) => Number(g.flag(RAID) ?? 0);

const WARD = doorstep('lodging');
const PIPE: Pt = { x: SEAM.x + 0.5, z: SEAM.z + 0.5, y: SEAM.y }, SAW: Pt = { x: SEAM.x + 3.6, z: SEAM.z + 1.4, y: SEAM.y }, LAMP: Pt = { x: SEAM.x + 5, z: SEAM.z + 3, y: SEAM.y };
const TUBE: Pt = { x: MOUTHPIECE.x, z: MOUTHPIECE.z, y: SEAM.y };
const round = (a: number, r: number): Pt => dropAt(a, lipAt(a) + r);
/** By her face, on the lane; and by her elbow, where the glass is. */
const EYE = S(-4.9, 5.6), ELBOW = round(2.5, 4.4), GLASS = round(2.5, 2.4);

// ================================================================ LXXXI. Hilda's last cut

const hilda: DialogueTree = {
  start: (g) => (lc(g) === 'hilda' ? 'h1' : lc(g) === 'seam' ? 's1' : lc(g) === 'cut' ? 's9' : lc(g) === 'after' ? 't1' : om(g) === 'chit' ? 'c1' : 'z'),
  nodes: {
    h1: { text: 'Renzi. He\'s in the book. "Sundries, deep", four thousand a year. I passed it every quarter, and thought it was sand.', next: 'h2' },
    h2: { speaker: 'narrator', text: (g) => (g.flag('renziWord') === 'coat' ? 'You tell her about the coat, and the lamp, and the name in chalk. She listens to it with her head down. "Whose coat?" she says. "I want to know his name. I want to buy him the best coat in Ambry."' : 'You tell her about the coat, and the lamp. She listens to it with her head down. "And then he went back to work," she says. "Yes. So would I have. That\'s what\'s the matter with it."'), next: 'h3' },
    h3: { text: 'I\'ve been thinking about that valve. She turned it forty times. And anybody who can find a six-foot bar can turn it back. Next year, or in thirty years. There\'ll be a cold winter, and there\'ll be somebody very reasonable.', next: 'h4' },
    h4: {
      text: 'I know, because it\'d be me.',
      options: [
        { text: 'What do you want to do?', next: 'h5' },
        { text: 'What\'s in the bag?', next: 'h5' },
      ],
    },
    h5: { speaker: 'narrator', text: 'She opens the bag. It\'s a saw. It\'s a good one, five feet long with a grip at each end, and there\'s still a price on it.', next: 'h6' },
    h6: { text: 'It\'s my pipe. I\'ve got the paper. I\'m going to go down there and take a yard out of it, and I\'m going to throw the yard in the harbour. Will you come? I\'ve not been down. I don\'t like to say it, but I don\'t know the way.', effect: (g) => { if (lc(g) === 'hilda') g.setStage(LC, 'seam'); } },

    s1: { speaker: 'narrator', text: (g) => (g.flag('emptyWarn') === 'bells' ? 'She\'s got herself down the whole length of the hollow on a stick and one good leg. ' : '') + 'She\'s standing on the moss by the pipe in her good shoes. She\'s looking at the props. They were pine poles once, and she\'ll have paid for them by the hundred, and every one of them is in leaf.', next: 's2' },
    s2: { text: 'Nobody told me it was beautiful. It isn\'t in any of the reports. "Some vegetable matter."', next: 's3' },
    s3: { speaker: 'narrator', text: 'Then she looks across at the drift, and the iron door at the end of it. She looks for as long as it takes to count to about forty.', next: 's4' },
    s4: { text: 'Right. It wants cutting here, above the valve. I\'ve drawn a line on it with chalk. I drew it twice. It\'s been a very straight sort of a life, and I couldn\'t get it straight.', next: 's5' },
    s5: {
      as: 'a31_ottilie', text: 'Miss Harrowgate, it\'s shut at the bottom, and it\'s shut at the top. There\'s everything that was in it still in it.',
      next: 's6',
    },
    s6: {
      text: 'I know. I thought of that. It\'ll go when it goes. That\'s why I said I\'d do it.',
      options: [
        { text: 'What would Joan check?', effect: (g) => { g.setFlag('hildaCut', 'bled'); if (lc(g) === 'seam') g.setStage(LC, 'cut'); }, next: 'b1' },
        { text: 'Give me the other end of the saw.', effect: (g) => { g.setFlag('hildaCut', 'both'); if (lc(g) === 'seam') g.setStage(LC, 'cut'); }, next: 'd1' },
        { text: 'It\'s yours to do. I\'ll hold the lamp.', effect: (g) => { g.setFlag('hildaCut', 'alone'); if (lc(g) === 'seam') g.setStage(LC, 'cut'); }, next: 'e1' },
      ],
    },
    b1: { text: (g) => (g.flag('hildaJoan') === 'check' ? 'You said that before. "She\'d check the sum, and then she\'d check who wrote it." I wrote it. Oh, for heaven\'s sake.' : 'What would she check. She\'d check what was in it. She\'d say, "How much, how hot, and where does it go?" And I\'d say, "Joan, I\'m busy."'), next: 'b2' },
    b2: { speaker: 'narrator', text: 'She puts the saw down on the moss. She takes the pencil from behind her ear, and she and Ottilie do it together on the back of the price ticket. It takes them ten minutes, and it comes out at enough to take the roof off.', next: 'b3' },
    b3: { text: 'There\'s a cock on the far side, down low. We let it off through that, a quarter-turn at a time, till your glass says it\'s safe. It\'ll take an hour. I was going to do this in five minutes, and be dead.', next: 'b4' },
    b4: { text: 'I\'ve just heard what I said. Don\'t tell Delia.' },
    d1: { text: 'No. It could—', next: 'd2' },
    d2: { speaker: 'narrator', text: 'You\'ve already got hold of it. She looks at your hand on the grip, and she looks at the chalk line, and at you.', next: 'd3' },
    d3: { text: 'I\'ve never known what to do about people like you. There isn\'t a column. On three, then. And when I say let go, let go. I\'m still the owner.' },
    e1: { text: 'Thank you. Everybody else would have argued.', next: 'e2' },
    e2: { speaker: 'narrator', text: 'She rolls her sleeves up, two turns each, and makes them match. She ties her hair back with a bit of red tape. Then she sets the teeth of the saw on the chalk.' },
    s9: { text: (g) => (cut(g) === 'bled' ? 'You do the cock. A quarter-turn, and wait. Ottilie will shout.' : cut(g) === 'both' ? 'On three. I\'m a great believer in three.' : 'Hold it a bit higher. There. That\'s lovely.') },

    t1: { speaker: 'narrator', text: (g) => (cut(g) === 'bled' ? 'The yard of pipe is lying on the moss between you. It doesn\'t look like much. Hilda is sitting on a prop with her shoes off. She\'s black from the hair down, and there isn\'t a mark on her.' : cut(g) === 'both' ? 'The yard of pipe is lying on the moss between you. You\'ve both got wet cloths round your hands, and Ottilie is telling you off, one after the other. Your palms will be pink for a month. So will hers.' : 'The yard of pipe is lying on the moss. Hilda is sitting next to it with her right arm in the cold spring up to the elbow. She hasn\'t made a sound. Ottilie has, and is still making it.'), next: 't2' },
    t2: { text: (g) => (cut(g) === 'alone' ? 'It\'s only the one. I did the sum on the way down, and I had it at both, and my face. I\'m up on the day.' : 'It went, then. I heard it go all the way up. There\'ll be a palace full of people looking at their floors.'), next: 't3' },
    t3: { text: 'Now the other thing. It\'s in my coat. Would you get it out? It\'s the big one, not the black one.', next: 't4' },
    t4: { speaker: 'narrator', text: 'It\'s the ledger of the Hill. Forty years of what Ambry owed the Corvo for its own heat, and then, since the spring, what it owed Harrowgate & Daughters. The last figure goes right across the page.', next: 't5' },
    t5: {
      text: (g) => (cut(g) === 'alone' ? 'I can\'t hold the pen. Isn\'t that silly? Put it in my left. No, that\'s no good. You do it. Just a line, corner to corner.' : 'Hold it flat for me. I\'ve never done one of these. You\'re supposed to initial it.'),
      options: [
        { text: 'Are you sure? That\'s the firm.', next: 't6' },
        { text: (g: GameApi) => (cut(g) === 'alone' ? 'Draw the line.' : 'Hold the book.'), next: 't7' },
      ] as DialogueTree['nodes'][string]['options'],
    },
    t6: { text: 'It is. It\'s every penny of it. I shall have to go home and sell the lamps. Father started with a borrowed shovel, so I know it can be done. Go on.', next: 't7' },
    t7: { speaker: 'narrator', text: 'It\'s one line. It goes from the top corner, through forty years, to the bottom. It isn\'t very straight.', next: 't8' },
    t8: { speaker: 'narrator', text: (g) => compSays(g, {
      wenna: '“Well, now I don’t know what to do,” says Wenna quietly. “I’ve been so good at hating her.”',
      tam: 'Tam has watched her cross out more money than he’ll ever see, and he’s taken his hat off to it, the way you would to a hearse.',
      ottilie: 'Ottilie blows on the ink, because somebody ought to.',
      wend: '“She means it,” says Wend. “All the way down. I’ve never heard anybody mean anything that much.”',
    }), next: 't9' },
    t9: { text: 'She\'d say "Hm," wouldn\'t she? I can very nearly hear it.', next: 't10' },
    t10: { text: 'I\'ll sit here for a bit. You go on up. I\'d like to tell her about the bread.', effect: (g) => { if (lc(g) === 'after') { g.storyTheme('lament', 60); g.compRapport('ottilie', 3); g.setStage(LC, 'done'); } } },

    c1: { text: 'A chit. He wants a chit?', next: 'c2' },
    c2: { speaker: 'narrator', text: 'Something\'s happening to Hilda\'s face. It takes you a moment to see that she\'s laughing. She\'s out of practice, and it hurts her side.', next: 'c3' },
    c3: { text: 'I\'ve written forty thousand of the things. I\'ve written them for string. Nobody thought to write the man a chit!', next: 'c4' },
    c4: { speaker: 'narrator', text: (g) => (cut(g) === 'alone' ? 'She can\'t hold the pencil. Delia holds it for her, with her tongue between her teeth, and Hilda tells her what to put, and how to spell "discontinue".' : 'She writes it on her knee. She presses hard, so that it\'ll go through to the copy, and then she remembers there doesn\'t need to be a copy.'), next: 'c5' },
    c5: { text: 'There. You\'ll have to read it to him, it won\'t go down the tube. Read all of it. He\'ll want the number.', effect: (g) => { if (om(g) === 'chit') g.setStage(OM, 'tube'); } },
    z: { text: (g) => (cut(g) === 'alone' ? 'Delia\'s doing my writing. She puts little faces in the O\'s. I\'m going to let her.' : 'I\'ve got nothing on this afternoon. I\'ve looked twice.') },
  },
};

const ottDown: DialogueTree = {
  start: (g) => (lc(g) === 'cut' ? 'a' : 'z'),
  nodes: {
    a: { text: (g) => (cut(g) === 'bled' ? 'It\'s at ninety. Quarter-turn. Then wait till I say. I\'ll say it loudly.' : 'I\'m standing back here. I\'ve counted how many steps it is. I\'ve got the wet cloths ready. I don\'t like this at all.') },
    z: { text: 'Joan would have used a wider kerf. I\'m only saying it because somebody should.' },
  },
};

// ================================================================ LXXXII. The Old Mother

const ottilie: DialogueTree = {
  start: (g) => (om(g) === 'ottilie' ? 'o1' : 'z'),
  nodes: {
    o1: { text: 'Nineteen. It\'s tonight. If we leave it till the morning it\'ll be twelve, and I think she\'ll have woken up.', next: 'o2' },
    o2: { text: 'I put my hand on her this morning. She\'s cold along the top now. It\'s only underneath that she\'s warm. She\'s got her feet tucked up.', next: 'o3' },
    o3: { text: 'Truda\'s got everybody ready. She said to send you over, and she said not to run, because then they\'d all run.', effect: (g) => { if (om(g) === 'ottilie') g.setStage(OM, 'choose'); } },
    z: { text: (g) => (om(g) === 'done' || g.flag('hillEnd') ? 'I\'ve left the stick in. It says four, and it\'s going to say four for years. I just like to look.' : 'Eighteen and a half. I\'m not rounding it.') },
  },
};

const choice = (g: GameApi) => om(g) === 'choose' || om(g) === 'deep';
const truda: DialogueTree = {
  start: (g) => (om(g) === 'choose' ? 't1' : om(g) === 'deep' ? 'r1' : om(g) === 'chit' || om(g) === 'tube' ? 'k' : om(g) === 'vigil' ? 'v' : 'z'),
  nodes: {
    t1: { text: 'There\'s still that engine. While he\'s got his fires in down there, nothing that we do up here is going to take. The girl\'s explained it to me with a bucket.', next: 't2' },
    t2: { text: (g) => by(g, {
      corvo: 'And I\'ve nine men stood on the lip who\'ve written letters home. I\'ve got the letters. I\'m sat here with nine letters in my apron.',
      sallow: 'And the green won\'t come up under her if he\'s burning it off from below. Rook says it\'s like trying to grow cress on a stove.',
      bassa: 'And it won\'t draw south if he\'s pulling it north. She\'d get up, and she\'d not know which way to go.',
      heart: 'And we can put that thing beside her, but it\'s no good warming her front while he\'s robbing her back.',
    }), next: 't3' },
    t3: { text: 'So there\'s two ways about it. You can go through that iron door, down to the bed she used to sleep in, and put his fires out yourself. She\'ll feel it. She\'ll go down after the last of it, and you\'ll be there when she comes. You\'d want nine others with you, or people you\'ve paid.', next: 't4' },
    t4: {
      text: 'Or somebody thinks of a way to get a man to stop who\'s been told to by the whole city and says he hasn\'t got the paperwork.',
      options: [
        { text: 'I\'ll go down through the iron door, to her own bed.', effect: (g) => { if (choice(g)) { g.setFlag('hillRoad', 'deep'); g.setFlag('a32From', clears(g)); g.setStage(OM, 'deep'); } }, next: 't5' },
        { text: 'He said he\'d never shut an engine down without a chit. Has anyone written him one?', effect: (g) => { if (choice(g)) { g.setFlag('hillRoad', 'lip'); g.setStage(OM, 'chit'); } }, next: 't6' },
      ],
    },
    t5: { text: 'I thought you\'d say that. I\'ve got rope. I\'ve got four hundred fathoms, and I\'m not charging you for it, and I want that known.', next: 't5b' },
    t5b: { text: 'The door\'s at the end of the drift, past the green. If you get down there and think better of it, come back and tell me. I\'ll not say a word.' },
    t6: { speaker: 'narrator', text: 'Truda Haverkamp opens her mouth. She shuts it again. She looks at the four people round the soup table, and not one of them will look at her.', next: 't7' },
    t7: { text: 'Has anyone. No. No, we sent him a proclamation. Go and find Hilda Harrowgate. It\'s her engine.' },
    r1: {
      text: 'You\'re back. Is it done?',
      options: [
        { text: 'Not yet. I\'m going down again.', next: 'r2' },
        { text: 'I\'d sooner we did it from up here. Has anybody written that man a chit?', effect: (g) => { if (choice(g)) { g.setFlag('hillRoad', 'lip'); g.setStage(OM, 'chit'); } }, next: 't6' },
      ],
    },
    r2: { text: 'Take a sandwich.' },
    k: { text: 'Forty years I\'ve lived in this city. A chit.' },
    v: { text: 'They\'re all on the roofs. Nobody\'s said a word for an hour. There\'s a thing you don\'t hear often, nine thousand people keeping quiet for somebody. Go on over to her.' },
    z: { text: (g) => by(g, { corvo: 'I\'ve given the letters back. The ones I could.', sallow: 'I went down and stood on it. It\'s soft. I took my shoes off, I don\'t mind saying.', bassa: 'I keep looking south. I sell rope. I\'ve no business looking south.', heart: 'I\'ve got a family of six from the ship in my loft. They think the pigeons are marvellous.' }) },
  },
};

const LAST: Record<Way, [string, string, string, Appearance]> = {
  corvo: ['a32_cornelis', 'Cornelis Corvo', 'Of the Corvo bank', CORNELIS], sallow: ['a32_rook', 'Rook', 'Head of the ring', ROOK],
  bassa: ['a32_livia', 'Livia Kroes', 'Warden of Saint Ilse', LIVIA_LOOK], heart: ['a32_ammet', 'Elder Ammet', 'Keeper of the Crossing Roll', AMMET],
};
const deep = (g: GameApi) => g.flag('hillRoad') === 'deep';
const watch = (from: string, t: DialogueTree['nodes']): DialogueTree => ({ start: (g) => (om(g) === 'vigil' ? 'a' : om(g) === 'done' || g.flag('hillEnd') ? from : 'w'), nodes: { w: { text: 'Not yet. Ssh.' }, ...t } });
const readIt = (g: GameApi) => { if (om(g) === 'vigil') g.setFlag('a32Ready', 1); };

const cornelis = watch('z', {
  a: { text: (g) => (deep(g) ? 'They tell me you went down in their place. Those nine. They\'re over there with nothing to do with their hands.' : 'He signed for it, did he? A chit. I\'ve been in banking for sixty years, and I had them send a proclamation.'), next: 'b' },
  b: { text: (g) => (deep(g) ? 'You did it in her own bed. I\'m glad of that. I shouldn\'t have liked her to be somewhere strange. And they\'ve brought her up? Yes. I can see they have.' : 'I\'d like to stay in the chair, if nobody minds. She\'s got used to me. I\'ve been reading her the shipping news.'), next: 'c' },
  c: { text: (g) => (deep(g) ? 'It\'s very warm. Do you feel it? It\'s exactly as warm as they said.' : 'You\'d better give them the word. I can\'t seem to do it.'), effect: readIt },
  z: { text: 'I\'ve had them brick up the grate in the kitchen. I find I don\'t want it.' },
});
const rook = watch('z', {
  a: { text: (g) => (deep(g) ? 'You look dreadful. Is she down there? Is she lying right?' : 'It\'s stopped. That thumping. Did you feel it go? Everybody put their hands on the ground at the same time, ours and yours.'), next: 'b' },
  b: { text: 'I said I\'d know the words. If the chimneys went out, and people sang.', next: 'c' },
  c: { text: 'I do know them. It\'s a thing for getting babies off. It\'s the only song we\'ve got that\'s about her. I\'d forgotten it was that.', effect: readIt },
  z: { text: 'There\'s a man wants to know if we\'ll come back in the spring and show him how to prune. I said it isn\'t that sort of a tree. He said, "All right, but will you come?"' },
});
const livia = watch('z', {
  a: { text: (g) => (deep(g) ? 'She\'s gone from here, and I thought she\'d gone altogether, and then I felt her turn round. Three times. Like a dog.' : 'The ground\'s let go of her. She\'s got her head up. She\'s listening to something a long way south.'), next: 'b' },
  b: { text: 'I\'ve got boots. Look. They were a miller\'s. The glassblowers are giving me a lift on the salt cart, and I\'ve got the book of offices, and a cheese.', next: 'c' },
  c: { text: 'It says "keep the sleeper". It never says where. Will you stand with me while she goes? I\'d like someone to have seen it who knew her.', effect: readIt },
  z: { text: 'The cart goes at noon. I\'ve never been further than the vegetable market.' },
});
const ammet = watch('z', {
  a: { text: (g) => (deep(g) ? 'You\'ve seen it, down there, beside her. Is it still humming? They won\'t ask you. They want to know.' : 'They\'ve let it down to her on Mistress Haverkamp\'s rope. She says it\'s her best. Listen. No, under that.'), next: 'b' },
  b: { text: 'We had a word for the first night anybody slept by it. It doesn\'t go into your tongue. It\'s the word for being put down gently.', next: 'c' },
  c: { text: 'There\'s a baby. She came on Tuesday, over the cooper\'s. She\'s the first of us to be born under a roof with a chimney. I said that she should hear it once. Come and stand here with her.', effect: readIt },
  z: { text: 'I took my name off the door of the bow hall. I\'ve a room over a cheese shop. I\'m told that it will grow on me. I hope that\'s an expression.' },
});

const THE_END = (g: GameApi): string => {
  const d = deep(g), four = !d;
  return by(g, {
    corvo: d
      ? `They've drawn her up out of the ground on the river chains, forty yoke of oxen and half the city on the rope. She's lying along Cellar Row as she was yesterday. You were there when she stopped, in the dark, on the floor of her own bed. Nobody else was. You keep nearly telling somebody.

The nine men come and stand in front of you. None of them has thought what to say. One puts out his hand for his ring, and you find it in your glove.

They lay the pipes round her in the morning. By noon there's steam in the bakehouses, and by night it's forty degrees less cold in the big ward, and Hilda Harrowgate wheels ninety-four beds back up the hill. People come down to look, and then they don't stay. It's a very good heat. Everybody says so. Nobody in Ambry holds their hands out to it.`
      : `Livia Kroes says the old words. Then the windlasses go round.

It takes as long as it takes to say a psalm. She wakes in the middle. She doesn't roar. She gets her head up, and all nine of the men on the lip hold on, and four of them are still holding on when the chain goes. Griet Maes knows all four of their names. She says them out loud, there and then, to the whole street.

When it's over they go to help old Cornelis up. He's in his kitchen chair with the paper on his knee and one bare hand laid flat along her nose. She's quite warm. He isn't. They have to look twice to be certain which of them went first.

They lay the pipes round her in the morning. It's a very good heat. Everybody says so. Nobody in Ambry holds their hands out to it.`,
    sallow: `${four ? 'She\'s asleep on the lane with her chin on the cobbles, and somebody\'s cat asleep on her chin.' : 'You left her in her own bed with the green coming up through the floor, and when you\'ve climbed out you can feel it coming up through the street.'} Rook starts it, very low, and he's no singer. One of the others takes it up, and then the two hundred of them. It's a song for getting babies off. It has about nine words in it. By the third time round there are people singing it on the cooper's roof.

The cuttings go first. They shake themselves, and there's a sound like rain, and it's leaves. Then it comes over the lip of the Drop, moss and fern and white root, and it goes in under her like someone tucking in a sheet. ${four ? 'She breathes in. She turns over. And she goes down, a little at a time, on her left side, the way she came, with the green holding her all the way.' : 'A long way under your feet, something turns over.'}

All over Ambry the last of the warm goes out of the floors. The chimneys stop, one after another, up the hill to the palace. The Sallows watch them. Nobody up on the ridge is singing. A boy with somebody else's gloves on asks his father if it's bedtime.`,
    bassa: `${four ? 'She gets to her feet. It takes a while, and the whole street holds its breath, because her left hind foot\'s in the baker\'s yard. She lifts it out. She looks round at them all, at the roofs and the lanterns.' : 'She comes up out of the ground at the south wall, where the seam runs shallow, and shakes herself, and it snows earth on three streets.'} Then she puts her nose down to the cobbles and goes along them like a hound. She steps over the south wall as you'd step over a cat.

She doesn't fly. She walks. You can see her for an hour, going away down the coast road in the moon with her head low, and the frost coming down white behind her where the warm's gone out of the ground. All along the Cane Coast people come out of their doors. Celie Roy's nephew has got up on a roof with a bucket. "That's his mum," he tells everyone. "That's Treacle's mum."

Livia Kroes goes after her on the salt cart, sitting very straight. About a mile out you see her stand up on the seat and start to wave. You can't see what at.`,
    heart: `${four ? 'It goes down over the lip on the best rope in Ambry, turning a little, with the light in it coming and going. The Old Mother opens one eye.' : 'You left it humming in the middle of her bed, no bigger than a cottage, with her chin down beside it. You can\'t hear it from up here. You find you\'re standing as though you could.'}

${four ? 'She puts her nose to it. She breathes in, and every lantern on the lane leans over. Then she goes down after it, a foot at a time, on her left side, and they hear her turn round, down there in the dark, and turn round again. And then the hum drops by about a third, as it might if somebody had leaned on it.' : 'It\'s very quiet. Then the hum comes up through the cobbles after all, a third lower than it used to be, as if somebody had leaned on it.'}

There are three thousand people on the lane from a long way off, and nine thousand who live here, and none of them can go home, so they stand about. The baby's awake. She's got her head on one side. "There," says Ammet, in Ambry's own language, to nobody in particular. "That's us."`,
  });
};

// ================================================================ The quests

const CHIT = `Harrowgate & Daughters. To: B. Renzi, Engineer. Chit No. 40,117.

You are instructed to draw your fires, shut down the deep engine, and discontinue. This is on my own authority as owner of the pipe, and there isn't anybody else's. You won't be asked to start it again.

You and your eleven to come up by the hollow. There will be soup. There will be lamps on every step. Pensions as promised, and I have promised them.

For the attention of whoever lent the coat: I would like to meet you.

H. Harrowgate.`;

const base = { ...DONE_IX, storyFourWays: 'done', storyWendSpeaks: 'done', storyHildaWanted: 'done', storyCityVotes: 'done', storyWayDown: 'done', storyUnderHill: 'done' };
const flagsD = { ...FROM_IX, wayLean: 'open', wendSpoke: 'clean', hildaJoan: 'check', voteBy: 2, renziWord: 'coat', reachDeed: 'given' };

const QUESTS: Record<string, QuestDef> = {
  [LC]: {
    id: LC, name: 'Hilda\'s Last Cut', story: { chapter: 81, title: 'Hilda\'s Last Cut', act: ACT_IX }, next: [OM, 'ottilie'],
    notes: (g, s) => {
      if (s === 'hilda') return 'Hilda Harrowgate owns the pipe that Renzi\'s drawing on. She\'s at the lodging house, on the north side of the Drop.';
      if (s === 'seam') return 'Anyone with a long enough bar could open Joan\'s valve again. Hilda is going to cut a yard out of the pipe, so that nobody can. She\'s waiting in the green seam, at the end of the hollow.';
      if (s === 'cut') return cut(g) === 'bled' ? 'There are forty years of steam standing in the pipe. We\'re letting it off first.' : cut(g) === 'both' ? 'There are forty years of steam standing in the pipe. Hilda has one end of the saw, and I\'ve got the other.' : 'There are forty years of steam standing in the pipe. Hilda is going to cut it by herself. I said I\'d hold the lamp.';
      if (s === 'after') return 'The pipe\'s cut. Hilda has something else to do.';
      return `The Hill's pipe has a yard missing out of the middle of it, and Ambry doesn't owe anybody for its own heat. ${cut(g) === 'bled' ? 'Nobody was hurt. Hilda checked first.' : cut(g) === 'both' ? 'Hilda and I have both got pink hands.' : 'Hilda won\'t hold a pencil again with her right hand.'} Harrowgate & Daughters is worth about what its lamps will fetch.`;
    },
    objectives: (g, s) => {
      if (s === 'hilda') return [{ text: 'Find Hilda at the lodging house', marker: 'a31_hilda' }];
      if (s === 'seam') return [{ text: 'Meet Hilda in the green seam, by the pipe', marker: 'a31_hilda2' }];
      if (s === 'cut') return [{ text: cut(g) === 'bled' ? 'Let the steam off, a quarter-turn at a time' : cut(g) === 'both' ? 'Take the other end of the saw' : 'Hold the lamp', marker: 'a31Pipe' }];
      if (s === 'after') return [{ text: 'Talk to Hilda', marker: 'a31_hilda2' }];
      return [];
    },
    marks: (_g, s): Marks => (s === 'hilda' ? { a31_hilda: '?' } : s === 'seam' || s === 'after' ? { a31_hilda2: '?' } : {}),
    walk: { cast: ['a31_hilda', 'a31_hilda2', 'a31_ottilie'], from: { quests: { ...base, [LC]: 'hilda' }, flags: { ...flagsD, hillWay: 'heart' } } },
  },
  [OM]: {
    id: OM, name: 'The Old Mother', story: { chapter: 82, title: 'The Old Mother', act: ACT_IX }, next: ['storyAccord', 'delia'],
    notes: (g, s) => {
      if (s === 'ottilie') return 'Ottilie is by the Old Mother\'s elbow, reading the glass.';
      if (s === 'choose') return 'It has to be tonight. Truda Haverkamp is at the soup table.';
      if (s === 'deep') return 'I said I\'d go down through the iron door at the end of the drift, past the green seam, to the bed where the Old Mother used to sleep. It\'s a raid for ten, and henchmen will take any place nobody else does. If I think better of it, Truda says to come back and tell her.';
      if (s === 'chit') return 'Benno Renzi has never shut an engine down without a chit. Nobody\'s written him one. Hilda is at the lodging house.';
      if (s === 'tube') return 'I\'ve got Hilda\'s chit, number 40,117. It has to be read to Renzi down the speaking tube, by the pipe in the green seam.';
      if (s === 'vigil') return `The deep engine's stopped. ${LAST[way(g)][1]} is by the Old Mother's head, on the lane.`;
      return by(g, {
        corvo: deep(g) ? 'The Old Mother of Serra is dead. I killed her in her own bed, with whoever came down there with me, and nine men went home. Ambry\'s warm.' : 'The Old Mother of Serra is dead, and so are four men, and Cornelis Corvo, in his chair, with his hand on her nose. Ambry\'s warm.',
        sallow: 'The Old Mother of Serra is asleep under the Hill, with the green over her. There\'s no heat in Ambry any more but what people make for themselves.',
        bassa: 'The Old Mother of Serra has walked away down the coast to sleep on black sand by the sea. Livia Kroes went after her on the salt cart.',
        heart: 'The Old Mother of Serra is asleep under the Hill with the heart of the Long Quiet beside her. The ship won\'t rise again. If you stand on Cellar Row at night you can hear it.',
      });
    },
    objectives: (g, s) => {
      if (s === 'ottilie') return [{ text: 'Talk to Ottilie, by the Old Mother\'s elbow', marker: 'a32_ottilie' }];
      if (s === 'choose') return [{ text: 'Talk to Truda Haverkamp, at the soup table', marker: 'a32_truda' }];
      if (s === 'deep') return [{ text: 'Go through the iron door past the green seam, and clear Under the Hill (a raid for ten, or with henchmen)', marker: 'a30Line' }, { text: 'Or tell Truda you\'d sooner do it from up here', marker: 'a32_truda' }];
      if (s === 'chit') return [{ text: 'Ask Hilda for a chit, at the lodging house', marker: 'a31_hilda' }];
      if (s === 'tube') return [{ text: 'Read it to Benno Renzi, down the speaking tube in the green seam', marker: 'a32Tube' }];
      if (s === 'vigil') return g.flag('a32Ready') ? [{ text: 'Stand by her', marker: 'a32Stand' }] : [{ text: `Talk to ${LAST[way(g)][1]}, by the Old Mother's head`, marker: LAST[way(g)][0] }];
      return [];
    },
    marks: (g, s): Marks => (s === 'ottilie' ? { a32_ottilie: '?' } : s === 'choose' ? { a32_truda: '?' } : s === 'chit' ? { a31_hilda: '?' } : s === 'vigil' && !g.flag('a32Ready') ? { [LAST[way(g)][0]]: '?' } : {}),
    advance: (g, s) => (s === 'deep' && clears(g) > Number(g.flag('a32From') ?? 0) ? 'vigil' : null),
    walk: {
      cast: ['a32_ottilie', 'a32_truda', 'a31_hilda', 'a32_cornelis', 'a32_rook', 'a32_livia', 'a32_ammet'], auto: { deep: 'vigil' },
      from: { quests: { ...base, [LC]: 'done', [OM]: 'ottilie' }, flags: { ...flagsD, hildaCut: 'alone' }, each: EACH_WAY },
    },
  },
};

const below = (g: GameApi) => lc(g) === 'seam' || lc(g) === 'cut' || lc(g) === 'after';
const fifth = (g: GameApi) => !!lc(g) && !om(g);
const sixth = (g: GameApi) => !!om(g) && !at(g, 'storyAccord');
const dead = (g: GameApi) => way(g) === 'corvo' && !!g.flag('hillEnd') && !deep(g);

export const ACT_NINE_D: RegionContent = {
  id: 'actNineD',
  npcs: [
    npc('a31_hilda', 'Hilda Harrowgate', 'Partner, Harrowgate & Daughters', HILDA, WARD, DROP, (g) => (fifth(g) || sixth(g)) && !below(g)),
    npc('a31_hilda2', 'Hilda Harrowgate', 'Partner, Harrowgate & Daughters', HILDA, SAW, PIPE, below),
    npc('a31_ottilie', 'Ottilie Fenn', 'Surveyor\'s apprentice', OTT, LAMP, PIPE, below),
    npc('a31_ottilie_up', 'Ottilie Fenn', 'Surveyor\'s apprentice', OTT, ELBOW, GLASS, (g) => fifth(g) && !below(g)),
    npc('a31_truda', 'Truda Haverkamp', 'Rope seller, and the Council this winter', TRUDA, S(0, -1.3), S(0, 6), fifth),
    npc('a32_ottilie', 'Ottilie Fenn', 'Surveyor\'s apprentice', OTT, ELBOW, GLASS, sixth),
    npc('a32_truda', 'Truda Haverkamp', 'Rope seller, and the Council this winter', TRUDA, S(0, -1.3), S(0, 6), sixth),
    npc('a32_delia', 'Delia Harrowgate', 'Harrowgate & Daughters', DELIA, S(3, 1.6), S(0, 0), (g) => fifth(g) || sixth(g)),
    npc('a32_nerina', 'Nerina Bassa', 'Of the Bassa bank', NERINA, S(5, -0.6), DROP, (g) => sixth(g) && way(g) === 'bassa'),
    ...(Object.keys(LAST) as Way[]).map((w) => npc(LAST[w][0], LAST[w][1], LAST[w][2], LAST[w][3], EYE, DROP, (g) => sixth(g) && way(g) === w && !dead(g))),
  ],
  dialogue: {
    a31_hilda: hilda, a31_hilda2: hilda, a31_ottilie: ottDown, a31_ottilie_up: ottilie, a31_truda: truda, a32_ottilie: ottilie, a32_truda: truda, a32_cornelis: cornelis, a32_rook: rook, a32_livia: livia, a32_ammet: ammet,
    a32_delia: { start: (g) => (cut(g) === 'alone' ? 'b' : 'a'), nodes: { a: { text: 'She went down there with a saw. She told me she was going to look at some moss. I\'m going to be cross about it as soon as I\'ve stopped being pleased.' }, b: { text: 'She can\'t do her buttons. I do them. She stands there and looks at the ceiling, and neither of us says anything, and I think it\'s the nicest part of the day.' } } },
    a32_nerina: { start: () => 'a', nodes: { a: { text: 'I\'ve told Osk to put a lamp out. On the beach. So that she\'ll know which bit\'s hers.' } } },
  },
  quests: QUESTS,
  readables: {
    a32Chit: {
      title: 'Chit No. 40,117', body: () => `You read it down the tube, from the top, with the number.

${CHIT}

There's no answer. The thumping goes on. Then somebody at the other end says, "Would you do the number again, please?" and you do.

"Forty thousand, one hundred and seventeen," says Benno Renzi. "Thank you. That's all in order." You hear him put the tube down on something and walk away from it. A bell rings twice. And the thumping slows, and slows, and leaves out a beat, and stops.

It's an hour before they come up the hollow, twelve men in a line with their caps in their hands, blinking at the leaves. One of them hasn't got a coat.`,
      effect: (g) => { if (om(g) === 'tube') { g.quake(0.2); g.setStage(OM, 'vigil'); } },
    },
    a32End: { title: 'The Old Mother of Serra', body: THE_END, effect: (g) => { if (om(g) === 'vigil' && g.flag('a32Ready')) { if (!deep(g) && way(g) === 'corvo') g.setFlag('cornelisEnd', 'chair'); g.setFlag('hillEnd', way(g)); g.storyTheme(way(g) === 'corvo' ? 'lament' : 'wonder', 90); g.setStage(OM, 'done'); } } },
  },
  things: [
    {
      land: 'serra', id: 'a31Pipe', x: SEAM.x + 3.4, z: SEAM.z - 0.4, y: SEAM.y, label: 'Do it', radius: 2.6, when: (g) => lc(g) === 'cut',
      use: (g) => {
        g.quake(cut(g) === 'bled' ? 0.15 : 0.8);
        g.toast(cut(g) === 'bled' ? 'It screams for an hour, a quarter-turn at a time. Then Hilda cuts it, and all that comes out is a sigh, and some rust.' : cut(g) === 'both' ? 'The saw bites through, and the pipe lets go. "Let go!" shouts Hilda, and you both do, not quite soon enough.' : 'She saws as if she were ruling a line. When the pipe lets go she\'s still got hold of it.');
        g.setStage(LC, 'after');
      },
    },
    { land: 'serra', id: 'a32Tube', x: TUBE.x + 1.3, z: TUBE.z + 1.2, y: SEAM.y, label: 'Read the chit down the tube', radius: 2.6, read: 'a32Chit', when: (g) => om(g) === 'tube' },
    { land: 'serra', id: 'a32Stand', x: round(2.66, 4.6).x, z: round(2.66, 4.6).z, label: 'Stand by her', radius: 2.6, read: 'a32End', when: (g) => om(g) === 'vigil' && !!g.flag('a32Ready') },
  ],
  pieces: [
    // What's left on Cellar Row afterwards, by the way the city chose
    { id: 'a32Steam', kind: 'steam', x: DROP.x, z: DROP.z, y: 42, len: 9, when: (g) => g.flag('hillEnd') === 'corvo' },
    ...[2.02, 2.7, 3.72, 4.3, 5.0, 5.7, 0.4, 1.2].map((a, i) => ({ id: 'a32Green' + i, kind: 'cutting' as const, x: round(a, 2.6 + (i % 3) * 0.7).x, z: round(a, 2.6 + (i % 3) * 0.7).z, ry: i * 1.7, when: (g: GameApi) => g.flag('hillEnd') === 'sallow' })),
    { id: 'a32HeartDeep', kind: 'shipheart', x: SEAM.x - 8, z: SEAM.z + 5, y: SEAM.y, when: (g) => g.flag('hillEnd') === 'heart' },
  ],
};
