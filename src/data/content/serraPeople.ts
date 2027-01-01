import type { DialogueTree, GameApi } from '../../game/api';
import type { Appearance } from '../../entities/humanoid';
import { at, type Marks } from './kit';
import type { RegionContent } from './types';
import type { QuestDef } from '../quests';
import type { NpcDef } from '../npcs';
import type { ItemDef } from '../items';
import type { WorldThing } from '../places_regional';
import { AMBRY_SEAT, BAG, CRAN_DOOR, GRAVE, JETTY_END, MIJNTJE, SLAB, SMOKE_DOOR, STAIR_PEOPLE } from '../serraPeople';

// Two stories for Serra's thinnest lands (OWED 6). Where everything stands is data/serraPeople.ts; what shows is data/storyProps.ts.
//
// srList, FORTY-FOUR (Stair, after A Letter of Credit). Gerrit Daal has forty-four still to find, and won't write anybody dead till he's looked. A
//   dead man's loan dies with him; a missing man's goes to his sister, and Lijn Kok is paying eleven marks a week for a boat that burned. Gerrit
//   gives you three places to look. You look. He still doesn't write, and the pen's dry. The first name on the list is Trijntje Daal, his wife. She isn't
//   missing: she's third from the wall, and he held the lantern. He'd forgotten the book that morning, and sent her back up for it. Everyone in Stair
//   knows, and they ask him, "Any news, Gerrit?", and he says, "Not yet", and they pay the bank.
//   `srListEnd` = 'all' (he writes all forty-four) | 'one' (forty-three, and hers stays as it is) | 'you' (you take the pen).
//
// pdJoop, THE SECOND OF MAY (Pitch Landing). The Pitch has given back a young man in his best coat, fifty-one years down and good as new. Mijntje Lam was
//   going to marry him that morning at ten. She'd changed her mind. She sat in her mother's kitchen with her coat on till eleven, and he never came to
//   shout, and she's thought ever since that he went into the tar looking for her. There's a bag with him, and a ticket in it: one, for the boat at half past eight.
//   `pdJoopEnd` = 'told' (she laughs till people come out to see, and goes to Ambry) | 'kept' (he packed, and he came looking) | 'bag' (it's hers to open).

const f = (g: GameApi, k: string) => g.flag(k);
const L = 'srList', J = 'pdJoop';
const lEnd = (g: GameApi) => f(g, 'srListEnd') as 'all' | 'one' | 'you' | undefined;
const jEnd = (g: GameApi) => f(g, 'pdJoopEnd') as 'told' | 'kept' | 'bag' | undefined;
const after = (g: GameApi) => g.stage('storyLetterCredit') === 'done';
const looked = (g: GameApi) => ['Cran', 'Smoke', 'Jetty'].filter((k) => !!f(g, 'srL' + k)).length;

// ================================================================ Forty-Four

const lijn: DialogueTree = {
  start: (g) => { const s = at(g, L); return !s ? 'n1' : s === 'lijn' ? 'e0' : s === 'done' ? 'z' : 'w'; },
  nodes: {
    n1: { text: 'Are you any good at talking to people? I’m not. I shout.', options: [{ text: 'It depends who.', next: 'n2' }, { text: 'Not really.' }] },
    n2: { text: 'Gerrit Daal. Our reeve, over there, with the book. My brother Wout’s in it. He’s one of the forty-four.', next: 'n3' },
    n3: { text: 'He went down the quay to cut the boats loose. I know what he is. It’s the bank that needs it written down.', options: [{ text: 'Why the bank?', next: 'n4' }] },
    n4: { text: 'A dead man’s loan dies with him. A missing man’s goes to his sister. Eleven marks a week, for a boat that burned. They’re very sorry about it, every week.', next: 'n5' },
    n5: { text: 'There’s forty-four houses here paying for somebody who isn’t in them. Ask him to close it. Ask him nicely. I’ve done it the other way.', options: [
      { text: 'I’ll ask him.', effect: (g) => g.setStage(L, 'ask') },
      { text: 'I’d rather not.' },
    ] },
    w: { text: 'I’m not shouting. I’m only standing here. He knows why I’m standing here.' },

    e0: { speaker: 'narrator', text: 'Lijn Kok has sat down on the wall. She looks like somebody who’s put down a heavy bag and can’t think where she was taking it.', options: [
      { text: 'He’s closed the book.', cond: (g) => lEnd(g) === 'all', next: 'a1' },
      { text: 'It’s closed. Nearly.', cond: (g) => lEnd(g) === 'one', next: 'o1' },
      { text: 'It’s closed. I wrote it.', cond: (g) => lEnd(g) === 'you', next: 'y1' },
    ] },
    a1: { text: 'I know. He went down the stair. He’s not been down that stair since. He stood on the quay and read them all out.', next: 'a2' },
    a2: { text: 'And he got to Wout, and I shouted “Present.” It’s what he used to shout at school. I didn’t know I was going to do it.', next: 'a3' },
    a3: { text: 'Nobody said anything. Then he got to the next one, and her mother shouted it.', next: 'k' },
    o1: { text: 'Forty-three. He read them to me himself. So that’s the bank told.', next: 'o2' },
    o2: { text: 'We’ll go on asking him. “Any news, Gerrit?” “Not yet.” It only takes a minute. There’s some people it’s no trouble to lie to.', next: 'k' },
    y1: { text: 'I thought that was your writing. He came and told me himself. He said, “It’s been done, Lijn,” as if it was the weather.', next: 'y2' },
    y2: { text: 'Nobody’s asked him if there’s any news since. He’s started looking up when you go past, in case you’re going to.', next: 'k' },
    k: { text: 'This was Wout’s. I found it down the jetty. It’s cut six and a half ropes. You may as well have it, I’ve nothing to cut.', effect: (g) => { g.setStage(L, 'done'); g.addMarks(240); g.addXp('melee', 5400); g.give('sr_knife', 1); } },
    z: { text: (g) => (lEnd(g) === 'all' ? 'The bank sent a man to say he was sorry. I said, what, again?' : lEnd(g) === 'one' ? 'It was my turn to ask him, this morning. He said not yet. I said, well, it’s early.' : 'I took him some soup. He’d nothing to do. I gave him my nets to count.') },
  },
};

const gerritNodes: DialogueTree['nodes'] = {
  sr1: { text: 'No.', next: 'sr2' },
  sr2: { text: 'Lijn sent you. No. I don’t write anybody dead till I’ve looked, and I’ve not finished looking.', options: [{ text: 'Where haven’t you looked?', next: 'sr3' }] },
  sr3: { text: 'Down there. The Cran. The smokehouses. The end of the herring jetty. I can’t leave the yard. There’s always something, with the yard.', next: 'sr4' },
  sr4: { text: 'You go. Tell me what you see. I don’t want what you think, I get plenty of that.', effect: (g) => g.setStage(L, 'look') },
  srW: { text: 'The Cran, the smokehouses, the herring jetty. They’re all at the bottom of the stair. You can’t miss it, it’s a stair.' },
  sr5: { text: 'Well?', options: [{ text: 'There are eleven pairs of shoes outside the Cran.', next: 'sr6' }] },
  sr6: { text: 'For the cellar. She’d never let you down there in your shoes. She’d just had it whitewashed.', options: [{ text: 'Somebody chalked FULL by the smokehouse door.', next: 'sr7' }] },
  sr7: { text: 'And it says “Come in anyway” underneath. That’ll be Bram’s wife. She never could run a smokehouse.', options: [{ text: 'Six boats were cut loose at the jetty. The seventh rope’s cut halfway.', next: 'sr8' }] },
  sr8: { speaker: 'narrator', text: 'Gerrit bends over the book and writes for some time. Then he blows on the page. You can see it from where you’re standing. There’s nothing on it. The pen’s dry.', next: 'sr9' },
  sr9: { text: 'I’d like to go down and see for myself. To be sure. When I’ve got the yard straight.', effect: (g) => g.setStage(L, 'anke') },
  srA: { text: 'I’ll get down there this week. Thursday, maybe. Or there’s next week.' },
  sr10: { speaker: 'narrator', text: 'He’s got the book open on his knee. He sees which way you’ve come from, and he shuts it.', next: 'sr11' },
  sr11: { text: 'You’ve been talking to Anke.', options: [
    { text: 'Write hers. I’ll hold the lantern.', next: 'srAll', moral: { id: 'srList:all', a: 2, tr: { compassion: 2, honesty: 1 }, npc: { a8_gerrit_top: 15, st_lijn: 10 } } },
    { text: 'Close the rest. Nobody needs to touch the first line.', next: 'srOne', moral: { id: 'srList:one', a: 1, tr: { compassion: 2, honesty: -1 }, npc: { a8_gerrit_top: 20, st_lijn: 5 } } },
    { text: 'Give me the pen, Gerrit.', next: 'srYou', moral: { id: 'srList:you', a: 1, tr: { honesty: 2, courage: 1 }, npc: { a8_gerrit_top: -10, st_lijn: 15 } } },
  ] },
  srAll: { text: 'How do you spell it?', options: [{ text: 'T, R, I, J.', next: 'srAll2' }] },
  srAll2: { speaker: 'narrator', text: 'He’s been married to it for thirty-one years. He writes it a letter at a time, as you say them. Then he does the other forty-three without stopping.', next: 'srAll3' },
  srAll3: { text: 'I’d forgotten it, you see. I was stood on the quay with no list. So I said, you’re quicker than me, love.', effect: (g) => { g.setFlag('srListEnd', 'all'); g.setStage(L, 'lijn'); } },
  srOne: { text: 'The bank would want to know. One missing. They’d want the loan.', options: [{ text: 'Did she have a loan?', next: 'srOne2' }] },
  srOne2: { text: 'No. She wouldn’t have one in the house.', next: 'srOne3' },
  srOne3: { speaker: 'narrator', text: 'He dips the pen, and this time there’s ink on it. He writes forty-three. He rules a line under them. “One to go,” he says, quite cheerfully.', effect: (g) => { g.setFlag('srListEnd', 'one'); g.setStage(L, 'lijn'); } },
  srYou: { speaker: 'narrator', text: 'He holds on to it a moment longer than he needs to. You write forty-four names. He watches every one, and when you get to the end he turns back to the first.', next: 'srYou2' },
  srYou2: { text: 'You’ve a clear hand. She’d a clear hand. She did all the labels.', effect: (g) => { g.setFlag('srListEnd', 'you'); g.setStage(L, 'lijn'); } },
  srZ: { text: (g) => (lEnd(g) === 'all' ? 'I go down most days now. It’s ninety-nine steps. I’d always put a hundred.' : lEnd(g) === 'one' ? 'One to go. I don’t write anybody dead till I’ve looked.' : 'Did you want something? No. No, I didn’t think so.') },
};

const anke: DialogueTree = {
  start: (g) => { const s = at(g, L); return s === 'anke' ? 'k1' : s === 'book' ? 'k6' : 'hi'; },
  nodes: {
    hi: { text: (g) => (at(g, L) === 'done' ? (lEnd(g) === 'you' ? 'I ought to have done it myself, months ago. I had the pen in my hand once. I lent it to somebody.' : 'They’re all on the board now, so we can go and look at them. People touch it. I’ll have to paint it again by spring.') : 'Nineteen beds still. It was two hundred. I’ve got pews back. I’d forgotten what you do with a pew.') },
    k1: { text: 'You’ve seen the pen, then.', options: [{ text: 'It’s dry.', next: 'k2' }] },
    k2: { text: 'It’s been dry since the summer. I fill the inkwell. He thanks me. Did you see the first name on the list?', options: [{ text: 'No.', next: 'k3' }] },
    k3: { text: 'Trijntje Daal. That’s his wife. She isn’t missing. She’s third from the wall. I dug it, and he held the lantern.', next: 'k4' },
    k4: { text: 'He’d forgotten the book, that morning. You can’t put forty people on a boat without a list. So he sent her back up for it.', next: 'k5' },
    k5: { text: 'She’d got it underneath her. There isn’t a mark on it. He’s never let go of it since.', options: [{ text: 'Does everybody know?', next: 'k7' }] },
    k7: { text: 'Everybody. We say, “Any news, Gerrit?” He says, “Not yet.” And then we go home and pay the bank.', effect: (g) => g.setStage(L, 'book') },
    k6: { text: 'Third from the wall. Somebody sharpens that pencil. It isn’t me.' },
  },
};

// ================================================================ The Second of May

const mijntje: DialogueTree = {
  start: (g) => { const s = at(g, J); return !s ? 'm1' : s === 'look' ? 'w1' : s === 'thread' ? 'r1' : s === 'bag' ? 'w2' : s === 'ticket' ? 'c1' : 'z'; },
  nodes: {
    m1: { text: 'Would you go first? I don’t like to.', options: [{ text: 'Go where?', next: 'm2' }] },
    m2: { text: 'They’ve got a man along there, under a sheet. Obi brought him up on Thursday. He’s just as he went in. They always are.', next: 'm3' },
    m3: { text: 'I’ve walked past four times. Look at his waistcoat for me. I want to know if it’s blue, and about the third button.', options: [
      { text: 'I’ll look.', effect: (g) => g.setStage(J, 'look') },
      { text: 'Ask somebody else.' },
    ] },
    w1: { text: 'The third one down. I’ll stand here. I’m only looking at the candles.' },
    r1: { text: 'Is it blue?', options: [{ text: 'It’s blue. The third button’s sewn on with red thread.', next: 'r2' }] },
    r2: { text: 'I hadn’t got any blue. I told him nobody would look.', next: 'r3' },
    r3: { text: 'That’s Joop, then. Joop Terwiel. I was going to marry him. It was the second of May, at ten o’clock, on the Plank, with a fiddle.', options: [{ text: 'What happened?', next: 'r4' }] },
    r4: { text: 'I changed my mind. I sat in my mother’s kitchen with my coat on. I thought, he’ll come and shout, and I’ll tell him. And it got to eleven.', next: 'r5' },
    r5: { text: 'He never watched his feet. He’ll have gone along there in the dark, looking for me. I’ve thought that for fifty-one years. I’ve thought it most days.', next: 'r6' },
    r6: { text: 'Obi says there’s a bag. It’s up by the Lift. I can’t, love. Would you?', effect: (g) => g.setStage(J, 'bag') },
    w2: { text: 'By the Lift. I’ll stop here with him. I’ve not been on time for him yet.' },
    c1: { text: 'What was in it?', options: [
      { text: 'A ticket. One, for the boat at half past eight.', next: 't1', moral: { id: 'pdJoop:told', a: 1, tr: { honesty: 2, courage: 1 }, npc: { pd_mijntje: 20 } } },
      { text: 'Three shirts and a cheese.', next: 'k1', moral: { id: 'pdJoop:kept', a: 1, tr: { compassion: 1, honesty: -2 }, npc: { pd_mijntje: 10 } } },
      { text: 'It’s yours to open. Here.', next: 'b1', moral: { id: 'pdJoop:bag', a: 1, tr: { honesty: 1, compassion: 1 }, npc: { pd_mijntje: 10 } } },
    ] },
    t1: { text: 'We were getting married at ten.', next: 't2' },
    t2: { speaker: 'narrator', text: 'You give it to her. She reads it. She holds it further off, and reads it again. She turns it over, in case there’s another one on the back.', next: 't3' },
    t3: { text: 'He took the cheese. Did you say there was a cheese? He took the good cheese.', next: 't4' },
    t4: { speaker: 'narrator', text: 'She starts to laugh. She has to hold the rail. She laughs till Kezia comes along the Plank to see who’s being hurt.', next: 't5' },
    t5: { text: 'I never went anywhere! I never got on a boat in my life, in case he’d have minded. Kezia, when’s the cart to Ambry?', effect: (g) => finish(g, 'told') },
    k1: { text: 'He’d packed. We were going to his aunt’s, after. It was only for the week.', next: 'k2' },
    k2: { text: 'So he’d packed, and I wasn’t there, and he came looking.', next: 'k3' },
    k3: { speaker: 'narrator', text: 'She gets a needle out of her collar, and some thread. It’s blue. She goes over to him and does the button again.', next: 'k4' },
    k4: { text: 'There. I said I’d see to it. I’ll sit with him a bit. You get on.', effect: (g) => finish(g, 'kept') },
    b1: { speaker: 'narrator', text: 'She takes it on her knee, and puts both hands flat on top of it, the way you’d hold a cat that wanted to get down.', next: 'b2' },
    b2: { text: 'Not today. I can smell there’s a cheese in it. You wouldn’t take a cheese, to go and look for somebody.', next: 'b3' },
    b3: { text: 'I’ll open it when I’ve made up my mind which I’d rather.', effect: (g) => finish(g, 'bag') },
    z: { text: (g) => (jEnd(g) === 'told' ? 'I’ve had an ice. I’ve seen a cathedral. A man tried to sell me a hat, and I let him. I’m seventy-two, and I’ve got a hat.'
      : jEnd(g) === 'kept' ? 'They’re putting him up on the shore on Sunday, in the dry. They asked what name I’d want next to it, when it’s me. I said Terwiel.'
      : 'I’ve still got it. It’s on the chair. I say good morning to it. It’s got very ripe.') },
  },
};
function finish(g: GameApi, e: 'told' | 'kept' | 'bag'): void { g.setFlag('pdJoopEnd', e); g.setStage(J, 'done'); g.addMarks(220); g.addXp('melee', 5400); g.give('pd_button', 1); }

// ================================================================ Quests

const quests: Record<string, QuestDef> = {
  [L]: {
    id: L, name: 'Forty-Four', region: 'shingle', depth: 'quest',
    notes: (g, s) => ({
      ask: 'Gerrit Daal, Reeve of Stair, has forty-four people still to find, and won’t write any of them dead. The bank makes the families of the missing pay their loans. Lijn Kok wants the list closed. She’s asked me to ask him nicely.',
      look: 'There are three places Gerrit hasn’t looked, all at the bottom of the stair: the Cran, the smokehouses, and the end of the herring jetty. He wants to hear what’s there.',
      tell: 'I’ve been to all three. I don’t think there’s much doubt about any of them.',
      anke: 'Gerrit wrote it all down in the book, with a dry pen. Anke Smit, the warden of the chapel, would know what’s the matter.',
      book: 'The first name on the list is Trijntje Daal, Gerrit’s wife. She isn’t missing. She’s in the chapel yard, third from the wall. He’d sent her back for the book.',
      lijn: lEnd(g) === 'all' ? 'Gerrit’s written all forty-four of them. I spelled the first one for him. Lijn Kok ought to hear it.' : lEnd(g) === 'one' ? 'Gerrit’s written forty-three of them. The first line stays as it was. Lijn Kok ought to hear it.' : 'I took the pen and wrote all forty-four. Lijn Kok ought to hear it.',
      done: lEnd(g) === 'all' ? 'Gerrit Daal’s list is closed. He read it out on the quay, and people answered for the ones who couldn’t.' : lEnd(g) === 'one' ? 'Gerrit Daal’s list has one name left on it. All Stair asks him if there’s any news.' : 'Gerrit Daal’s list is closed, in my handwriting.',
    } as Record<string, string>)[s ?? ''] ?? '',
    objectives: (g, s) => (s === 'ask' ? [{ text: 'Ask Gerrit Daal to close the list', marker: 'a8_gerrit_top' }]
      : s === 'look' ? [
        { text: 'Look at the Cran, by the foot of the stair', done: !!f(g, 'srLCran'), marker: 'srCranThing' },
        { text: 'Look at the smokehouses, west along the strand', done: !!f(g, 'srLSmoke'), marker: 'srSmokeThing' },
        { text: 'Look at the end of the herring jetty', done: !!f(g, 'srLJetty'), marker: 'srJettyThing' },
      ] : s === 'tell' ? [{ text: 'Tell Gerrit what’s there', marker: 'a8_gerrit_top' }]
      : s === 'anke' ? [{ text: 'Ask Anke Smit about Gerrit', marker: 'st_anke' }]
      : s === 'book' ? [{ text: 'Look at the third grave from the wall', done: !!f(g, 'srLGrave'), marker: 'srGraveThing' }, { text: 'Talk to Gerrit', marker: 'a8_gerrit_top' }]
      : s === 'lijn' ? [{ text: 'Tell Lijn Kok', marker: 'st_lijn' }] : []),
    advance: (g, s) => (s === 'look' && looked(g) === 3 ? 'tell' : null),
    marks: (g, s): Marks => (!s ? (after(g) ? { st_lijn: '!' } : {}) : s === 'ask' || s === 'tell' || s === 'book' ? { a8_gerrit_top: '?' } : s === 'anke' ? { st_anke: '?' } : s === 'lijn' ? { st_lijn: '?' } : {}),
    walk: { cast: ['st_lijn', 'a8_gerrit_top', 'st_anke'], from: { quests: { storyLetterCredit: 'done' } } },
  },
  [J]: {
    id: J, name: 'The Second of May', region: 'pitch', depth: 'quest',
    notes: (g, s) => ({
      look: 'The Pitch has given back a young man, just as he went in. Mijntje Lam would like to know if his waistcoat is blue, and about the third button. She doesn’t like to look.',
      thread: 'A blue waistcoat, and the third button sewn on with red thread.',
      bag: 'He’s Joop Terwiel. Mijntje was going to marry him, fifty-one years ago, and changed her mind and didn’t go. She thinks he walked into the tar looking for her. There’s a bag that came up with him, by the Lift.',
      ticket: 'Three shirts, a cheese, and a ticket for the boat at half past eight on the second of May. The wedding was at ten. There’s only the one ticket.',
      done: jEnd(g) === 'told' ? 'Joop Terwiel was running away as well. I told Mijntje Lam. She laughed till she had to hold on to something, and then she went to Ambry.' : jEnd(g) === 'kept' ? 'I told Mijntje Lam there were three shirts and a cheese in the bag. I didn’t tell her about the ticket.' : 'I gave Mijntje Lam the bag. She hasn’t opened it.',
    } as Record<string, string>)[s ?? ''] ?? '',
    objectives: (_g, s) => (s === 'look' ? [{ text: 'Look at the man under the sheet', marker: 'pdManThing' }] : s === 'thread' ? [{ text: 'Tell Mijntje about the button', marker: 'pd_mijntje' }]
      : s === 'bag' ? [{ text: 'Look in the bag, by the Lift', marker: 'pdBagThing' }] : s === 'ticket' ? [{ text: 'Go back to Mijntje', marker: 'pd_mijntje' }] : []),
    marks: (_g, s): Marks => (!s ? { pd_mijntje: '!' } : s === 'thread' || s === 'ticket' ? { pd_mijntje: '?' } : {}),
    walk: { cast: ['pd_mijntje'] },
  },
};

const things: WorldThing[] = [
  { id: 'srCranThing', ...CRAN_DOOR, label: 'Look at the shoes', radius: 2.6, look: 'none', when: (g) => at(g, L) === 'look' && !f(g, 'srLCran'),
    use: (g) => { g.setFlag('srLCran', 1); g.toast('Eleven pairs of shoes by the Cran’s door, in a line, toes to the wall. The smallest are at the front. Nobody’s come back for them.'); } },
  { id: 'srSmokeThing', ...SMOKE_DOOR, label: 'Read the chalk', radius: 2.6, look: 'none', when: (g) => at(g, L) === 'look' && !f(g, 'srLSmoke'),
    use: (g) => { g.setFlag('srLSmoke', 1); g.toast('Somebody’s chalked FULL by the smokehouse door. Underneath, in different writing, it says come in anyway.'); } },
  { id: 'srJettyThing', ...JETTY_END, label: 'Look at the ropes', radius: 2.6, look: 'none', when: (g) => at(g, L) === 'look' && !f(g, 'srLJetty'),
    use: (g) => { g.setFlag('srLJetty', 1); g.toast('Six mooring ropes, cut through with the same knife. Six boats got away. The seventh rope is cut halfway.'); } },
  { id: 'srGraveThing', ...GRAVE, label: 'Look at the grave', radius: 2.2, look: 'none', when: (g) => at(g, L) === 'book' && !f(g, 'srLGrave'),
    use: (g) => { g.setFlag('srLGrave', 1); g.toast('TRIJNTJE DAAL. There’s a pencil laid along the top of the board. It’s been sharpened this week.'); } },
  { id: 'pdManThing', ...SLAB, label: 'Look at his waistcoat', radius: 2.4, look: 'none', when: (g) => at(g, J) === 'look',
    use: (g) => { g.setStage(J, 'thread'); g.toast('You lift his hat. He’s about twenty-two, and he looks as if he’s just thought of something. His waistcoat’s blue, and the third button is sewn on with red thread.'); } },
  { id: 'pdBagThing', ...BAG, label: 'Look in the bag', radius: 2.2, look: 'none', when: (g) => at(g, J) === 'bag',
    use: (g) => { g.setStage(J, 'ticket'); g.toast('Three shirts, a razor, and most of a cheese. And a ticket for the boat to Ambry Mouth: 2nd May, half past eight in the morning. One.'); } },
];

// ================================================================ People

const LIJN: Appearance = { frame: 'f', skin: '#dcae90', hair: '#b8763a', hairStyle: 4, eyes: '#4a6a7a', tunic: '#3a5a6a', trim: '#c8b890', trousers: '#3a3a40', boots: '#221c18', lashes: true, age: 0.3 };
const ANKE: Appearance = { frame: 'f', skin: '#8a5a3e', hair: '#3a302a', hairStyle: 2, eyes: '#3a2a1e', tunic: '#d8d0bc', trim: '#7a8a9a', apron: true, trousers: '#5a5a5a', boots: '#2a2420', lashes: true, age: 0.55, build: 1.05 };
const MIJN: Appearance = { frame: 'f', skin: '#d8a888', hair: '#d8d4cc', hairStyle: 2, eyes: '#4a5a4a', tunic: '#5a4a6a', trim: '#d0b070', trousers: '#3a3034', boots: '#201a18', lashes: true, age: 0.88, build: 0.84 };
type P = { x: number; z: number; y?: number };
const who = (id: string, name: string, title: string, look: Appearance, p: P, face: P, when: (g: GameApi) => boolean, barks: string[]): NpcDef =>
  ({ land: 'serra', id, name, title, look, schedule: [{ from: 0, to: 24, at: [p.x, p.z], face: [face.x, face.z], anim: 'idle', ...(p.y === undefined ? {} : { y: p.y }) }], when, barks }) as NpcDef;
const gone = (g: GameApi) => at(g, J) === 'done' && jEnd(g) === 'told';
const npcs: NpcDef[] = [
  who('st_lijn', 'Lijn Kok', 'Is paying for a boat', LIJN, STAIR_PEOPLE.lijn, STAIR_PEOPLE.yard, after, ['Eleven marks.', 'I’m not shouting.']),
  who('st_anke', 'Anke Smit', 'Warden of the chapel', ANKE, STAIR_PEOPLE.anke, STAIR_PEOPLE.yard, after, ['Nineteen beds.', 'Any news, Gerrit?']),
  who('pd_mijntje', 'Mijntje Lam', 'Only looking at the candles', MIJN, MIJNTJE, SLAB, (g) => !gone(g), ['I’m only looking.', 'I’ve got plenty of candles.']),
  who('pd_mijntje_ambry', 'Mijntje Lam', 'On her holidays', { ...MIJN, hat: 'feathered', hatColor: '#b03a4a' }, AMBRY_SEAT, { x: AMBRY_SEAT.x, z: AMBRY_SEAT.z + 6 }, gone, ['I’ve had an ice.', 'Is that the cathedral, or is there a bigger one?']),
];

const items: ItemDef[] = [
  { id: 'sr_knife', name: 'Wout Kok’s knife', kind: 'collectible', rarity: 'rare', stack: false, value: 0, icon: { shape: 'sword', a: '#a8b0b8', b: '#6a4a2e' }, desc: 'A herring fisher’s knife with a cord through the handle. It’s cut six and a half ropes.' },
  { id: 'pd_button', name: 'A spare blue button', kind: 'collectible', rarity: 'uncommon', stack: false, value: 0, icon: { shape: 'coin', a: '#3a5a9a', b: '#c0392b' }, desc: 'It matches a waistcoat made for a wedding at Pitch Landing, fifty-one years ago. Mijntje Lam kept it in case he lost another.' },
];

export const SERRA_PEOPLE_CONTENT: RegionContent = {
  id: 'serraPeople', items, npcs, quests, things,
  dialogue: { st_lijn: lijn, st_anke: anke, pd_mijntje: mijntje, pd_mijntje_ambry: mijntje },
  hooks: (D) => {
    const t = D.a8_gerrit_top; if (!t) return;
    const was = t.start;
    Object.assign(t.nodes, gerritNodes);
    t.start = (g) => { const s = at(g, L); return s === 'ask' ? 'sr1' : s === 'look' ? 'srW' : s === 'tell' ? 'sr5' : s === 'anke' ? 'srA' : s === 'book' ? 'sr10' : s === 'lijn' || s === 'done' ? 'srZ' : was(g); };
  },
};
