import type { DialogueTree, DNode, GameApi } from '../../../game/api';
import { at, type Marks } from '../kit';
import type { RegionContent } from '../types';
import type { WorldThing } from '../../places_regional';

// Cotter's End, the carters' hamlet west of Ansbury, and Linus Tannet at the Waystation (Davy until 2026-12-10: there
// were six Davys).
// THE COMPANY CART (storyline, three quests), rewritten 2026-12-10 as one story (docs/SIDE_QUEST_AUDIT.md): Bel\'s
//   letter, and Linus\'s thirty-four marks on Pryce\'s slate in Hetty\'s back room. The slate has a line on it he
//   hasn\'t told his mother about: eight marks "to H. Tannet, by hand, against wages, for tolls" (the Ansbury gate
//   that writes four for three, road.ts). That\'s why he stopped writing, and why Hob turned the pigs out. What would you
//   do (davyChoice = 'cart' | 'stay' | 'walk'), and do you tell Bel about Hob\'s eight (tanHob = 'told' | 'kept')?
//   Cracked Axle\'s oak errand is cut: crTan2 is now reading the slate ('slate', then 'linus'); the old 'garth' and
//   'axle' stages still finish for saves already in them.
// HARNESS LEATHER (short): boar hides for Bel. If you've killed Pru Askew's boars (crNotch), one hide carries the
//   Tannets' ear-mark, and Bel learns Hob turned their pigs out rather than say he couldn't feed them (belNotch).
//   Regraded 2026-12-18: you saw the mark on Askew's boar yourself (The Askew Barley, road.ts k5b), so you can be the
//   one to put it to her before she finds it (belNotchTold).
// SPOKES (short): birch for the Charter Post's new wheels.
//   Regraded 2026-12-18: folded into Dropped Post (road.ts) as the clue it is: once Garth has told you about the
//   scraped rim, you can put it to Bess there.

const TAN1 = 'crTan1', TAN2 = 'crTan2', TAN3 = 'crTan3', HIDES = 'crHides', SPOKES = 'crSpokes';
/** The company slate on the wall of Hetty Brannock\'s back room at the Waystation, by where Linus waits. */
const SLATE = { x: 724.6, z: 570.2 };
const tanHob = (g: GameApi) => g.flag('tanHob') as 'told' | 'kept' | undefined;

/** Before Bel gives her answer: tell her the slate has eight marks of Hob\'s on it, or don\'t. */
const hobAsk = (then: string): DNode => ({
  speaker: 'narrator',
  text: 'Linus asked you not to tell her about his father\'s eight marks.',
  options: [
    { text: 'Tell her: eight marks on the slate are Hob\'s, borrowed in spring for the Ansbury gate.', effect: (g) => g.setFlag('tanHob', 'told'), next: 'bH1' },
    { text: 'Say nothing about Hob.', effect: (g) => g.setFlag('tanHob', 'kept'), next: then },
  ],
});

const bel: DialogueTree = {
  start: (g) => {
    if (!at(g, TAN1)) return 'b1';
    if (at(g, TAN3) === 'bel') {
      const p = g.flag('crDavyPlan');
      return p === 'cart' ? 'bt1' : p === 'stay' ? 'bs1' : 'bw1';
    }
    if (at(g, HIDES) === 'hides' && g.count('boar_hide') >= 3) return 'h3';
    return 'main';
  },
  nodes: {
    main: {
      text: (g) => {
        if (g.flag('belNotch') && !g.flag('davyChoice')) {
          const s = g.flag('sowChoice');
          if (s === 'cotters') return 'Hob walked the sow home from Askew\'s with eight behind her. He told me in the lane, in front of the pigs. Easier than in front of me.';
          if (s === 'fenced') return 'Pru Askew fenced her side of the beck. Eight wild pigs with our notch in their ears, and next year they come west. Hob is mending our rails. He hasn\'t said why. I haven\'t asked.';
          if (s === 'killed') return 'Pru killed the sow. Hob says it doesn\'t matter, she wasn\'t ours any more. He\'s said it four times.';
        }
        const c = g.flag('davyChoice');
        const h = (tanHob(g) === 'told' ? ' Hob and I had it out about the eight marks. A summer of not saying, said in an afternoon. We\'re square, him and me.' : '')
          + (g.flag('hollinCollar') === 'hob' ? ' He\'s tied Tip\'s old collar to the seat rail. He talks to it on the hill. I\'ve stopped pretending not to hear.' : '');
        if (c === 'cart') return `One cart, two Tannets, and Hob talking the whole road. Garth gloats about the other cart. Let him.${h}`;
        if (c === 'stay') return `A letter every firstday. Twenty marks to go on the slate. He spells "slate" with two Ts.${h}`;
        if (c === 'walk') return `Pryce\'s bill came. Hob framed it. Harrowgate doesn\'t hire Cotter\'s End carts now. We\'ll manage.${h}`;
        if (at(g, TAN1) && at(g, TAN1) !== 'done') return 'Linus, at the Waystation. Company carts stop there every firstday.';
        if (g.flag('hollinCollar') === 'hob') return 'Hob\'s tied Tip\'s old collar to the seat rail of the cart. He talks to it on the hill. I\'ve stopped pretending not to hear.';
        return 'Cotter\'s End. Four houses, a well, and more carts than people.';
      },
      options: [
        { text: 'Need anything?', next: 'h1', cond: (g) => !at(g, HIDES) },
        { text: 'Bye.' },
      ],
    },
    b1: { text: 'If you\'re going south, you\'ll pass the Waystation. Will you take a letter?', next: 'b2' },
    b2: { text: 'Our Linus drives company carts for Harrowgate now. Two marks a day. Hob paid him in barley and opinions.', next: 'b3' },
    b3: {
      text: 'He hasn\'t written since midsummer. Company carts stop at the Waystation every firstday. Give him this.',
      options: [{ text: 'I\'ll take it.', next: 'b4' }, { text: 'Not today.' }],
    },
    b4: {
      text: 'Tell him his dad\'s fine. His dad isn\'t fine. Tell him anyway.',
      effect: (g) => { g.give('bel_letter'); g.setStage(TAN1, 'davy'); },
    },
    // Company time: Bel's answer
    bt1: { text: 'Sell the spare cart.', next: 'bt2' },
    bt2: { speaker: 'narrator', text: 'She looks out at the spare cart in the lane. You can watch her pricing it, and not liking the price.', next: 'bt3' },
    bt3: { text: 'Garth\'s wanted that cart for three years. He\'ll give thirty-four and gloat for nothing.', next: 'bt3b' },
    bt3b: hobAsk('bt4'),
    bt4: {
      text: 'Tell Linus to come home. I\'ll tell Hob. Hob can be cross with me. He\'s had practice.',
      effect: (g) => { g.setFlag('davyChoice', 'cart'); g.addMarks(20); g.setStage(TAN3, 'done'); },
    },
    bs1: { text: 'He\'s staying, then.', options: [{ text: 'Give her Linus\'s letter.', next: 'bs2' }] },
    bs2: { speaker: 'narrator', text: 'She reads it at the door, then again inside, where you can\'t see her.', next: 'bs3' },
    bs3: { text: 'Every firstday, he says. That\'s a long slate. But it\'s his slate.', next: 'bs3b' },
    bs3b: hobAsk('bs4'),
    bs4: {
      text: 'Here. I\'d been saving it for his boots. He\'s got boots. That\'s the trouble.',
      effect: (g) => { g.take('davy_letter'); g.setFlag('davyChoice', 'stay'); g.addMarks(20); g.setStage(TAN3, 'done'); },
    },
    bw1: { text: 'He\'s walking home.', next: 'bw2' },
    bw2: { text: 'And Harrowgate will bill Hob, and stop hiring Cotter\'s End carts, and Hob will say it was worth it.', next: 'bw2b' },
    bw2b: hobAsk('bw3'),
    bw3: {
      text: 'It was worth it. Don\'t tell Hob I said so.',
      effect: (g) => { g.setFlag('davyChoice', 'walk'); g.addMarks(20); g.setStage(TAN3, 'done'); },
    },
    // Hob\'s eight marks: told or kept
    bH1: { speaker: 'narrator', text: 'She hears it standing, with one hand flat on the table.', next: 'bH2' },
    bH2: { text: (g) => `Eight marks. For tolls. ${g.flag('belNotch') ? 'And the pigs on the beck, ' : ''}And Linus not writing since midsummer. It\'s all the one thing, isn\'t it. He couldn\'t tell me he was short, so he told nobody, and the boy carried it.`, next: 'bH3' },
    bH3: {
      text: 'Thank you. I mean it. I\'ll have it out with him tonight. He\'ll be glad, after. He\'s been carrying it on his own all summer, and he was never any good at carrying.',
      options: [
        { text: 'Go on.', cond: (g) => g.flag('crDavyPlan') === 'cart', next: 'bt4' },
        { text: 'Go on.', cond: (g) => g.flag('crDavyPlan') === 'stay', next: 'bs4' },
        { text: 'Go on.', cond: (g) => g.flag('crDavyPlan') !== 'cart' && g.flag('crDavyPlan') !== 'stay', next: 'bw3' },
      ],
    },
    // Harness leather
    h1: { text: 'Harness. Tanners\' Row wants a mark a strap since the Weighhouse business. Everyone in Ansbury wants a mark for something.', next: 'h2' },
    h2: {
      text: 'Bring me three boar hides and I\'ll cure my own. The boars are in everybody\'s barley this year.',
      options: [{ text: 'Three hides. All right.', next: 'h2b' }, { text: 'Not now.' }],
    },
    h2b: { text: 'Not hacked about, if you can help it. I\'m making harness, not a quilt.', effect: (g) => g.setStage(HIDES, 'hides') },
    h3: { text: 'Three hides.', options: [
      { text: 'Hand them over.', next: 'h4', cond: (g) => !g.flag('crNotch') },
      { text: 'Hand them over.', next: 'h4n', cond: (g) => !!g.flag('crNotch') },
      { text: 'Before you take them. Pru Askew\'s boars had an ear-mark. Two nicks and a slit.', next: 'h4t', cond: (g) => !!g.flag('crNotch') },
    ] },
    h4t: {
      speaker: 'narrator', text: 'Bel goes still. She takes the hides without looking at them and turns the ear flaps over one by one until she finds it.',
      effect: (g) => { g.take('boar_hide', 3); g.addMarks(15); g.setFlag('belNotchTold'); g.setStage(HIDES, 'done'); },
      next: 'h6',
    },
    h4: {
      text: 'Good ones. Here. When Hob\'s harness doesn\'t snap on the Weighhouse hill, I\'ll take the credit.',
      effect: (g) => { g.take('boar_hide', 3); g.addMarks(15); g.setStage(HIDES, 'done'); },
    },
    h4n: {
      text: 'Good ones. Here. When Hob\'s harness doesn\'t snap on the Weighhouse hill, I\'ll take the credit.',
      effect: (g) => { g.take('boar_hide', 3); g.addMarks(15); g.setStage(HIDES, 'done'); },
      next: 'h5',
    },
    h5: { speaker: 'narrator', text: 'She spreads the last hide on the bench to look at the grain, and stops. In the ear flap: two nicks and a slit.', next: 'h6' },
    h6: { text: 'That\'s our mark. These came off Askew\'s boars? Then they\'re our pigs. Hob told me he sold our pigs in spring, at Ansbury, for a fair price.', next: 'h7' },
    h7: { text: 'He didn\'t sell them. He couldn\'t feed them, not with Linus\'s slate, and he turned them out on the beck rather than tell me. I\'ve been buying leather off my own pigs.', next: 'h8' },
    h8: { text: 'Don\'t say anything to him. I\'ll say it. I\'ll pick my moment. It\'ll be a bad one.', effect: (g) => g.setFlag('belNotch') },
  },
};

const garth: DialogueTree = {
  start: (g) => {
    if (at(g, TAN2) === 'garth') return g.count('oak_logs') >= 4 ? 'ga3' : 'ga1';
    if (at(g, SPOKES) === 'birch') return g.count('birch_logs') >= 4 ? 's3' : 'sWait';
    return 'main';
  },
  nodes: {
    main: {
      text: (g) => {
        if (g.flag('davyChoice') === 'cart') return 'Thirty-four marks for the Tannets\' spare cart. Robbery. I\'d have paid forty.';
        const b = g.flag('bessChoice');
        if (b === 'morning') return 'Bess Tull\'s wheels come back clean now she drives the morning run. Not a mark on the near side. I\'ve no idea what changed. I\'ve every idea.';
        if (b === 'strake') return 'Bess is off the Post. She comes in to complain about my wheels anyway, for something to do. I let her.';
        if (b === 'kept') return 'Bess Tull\'s new near-side rim is scored already. Milestones. I\'ve said nothing. She\'d only say I make soft rims.';
        if (at(g, SPOKES) === 'done') return 'Bess Tull\'s new wheels. She\'ll complain about them. That\'s how I\'ll know she\'s using them.';
        return 'Wheels, axles, felloes. Straight grain or nothing.';
      },
      options: [
        { text: 'Busy?', next: 's1', cond: (g) => !at(g, SPOKES) },
        { text: 'Bye.' },
      ],
    },
    ga1: { text: 'Linus Tannet\'s axle. He owes me two marks and an apology, and I\'ll take the apology.', next: 'ga2' },
    ga2: { text: 'Axle wants oak. Four good logs, straight. I\'m not cutting into my own stack for a Harrowgate cart.' },
    ga3: { text: 'Four. Straight enough.', options: [{ text: 'Hand over the logs.', next: 'ga4' }] },
    ga4: { speaker: 'narrator', text: 'He sights along each log, rejects none of them, and is at the first with a drawknife before you\'ve put the rest down.', next: 'ga5' },
    ga5: {
      text: 'There. It\'s a company cart, so it\'s a company axle. I\'ve charged the company twice.',
      effect: (g) => { g.take('oak_logs', 4); g.give('cart_axle'); g.setStage(TAN2, 'axle'); },
    },
    s1: { text: 'The Charter Post wants new wheels by Michaelmas. Bess Tull\'s. That\'s her near-side rim twice this year, scraped to the wood on the outside face.', next: 's1b' },
    s1b: { text: 'She says it\'s wolves. Wolves don\'t scrape paint at the height of a hub. Something she\'s not seeing is. None of my business. I just make the wheels.', next: 's2' },
    s2: {
      text: 'Spokes are birch. Four logs. I can\'t leave the bench to cut them.',
      options: [{ text: 'I\'ll bring four.', next: 's2b' }, { text: 'Not now.' }],
    },
    s2b: { text: 'Birch. Not oak. Oak\'s for axles and argument.', effect: (g) => g.setStage(SPOKES, 'birch') },
    sWait: { text: 'Four birch, for spokes.' },
    s3: { text: 'Four birch.', options: [{ text: 'Hand over the logs.', next: 's4' }] },
    s4: {
      text: 'Bess will complain about these too. Here, and thank you. My back thanks you more.',
      effect: (g) => { g.take('birch_logs', 4); g.addMarks(12); g.setStage(SPOKES, 'done'); },
    },
  },
};

const davy: DialogueTree = {
  start: (g) => {
    if (at(g, TAN1) === 'davy') return 'v1';
    if (at(g, TAN2) === 'slate') return 'vSlate';
    if (at(g, TAN2) === 'linus') return 'v40';
    if (at(g, TAN2) === 'garth') return 'vWait';
    if (at(g, TAN2) === 'axle') return g.has('cart_axle') ? 'v10' : 'vWait';
    if (at(g, TAN3) === 'davy') return 'v20';
    if (at(g, TAN3) === 'bel') return 'v30';
    return 'main';
  },
  nodes: {
    main: {
      text: (g) => (g.flag('davyChoice') === 'stay'
        ? (tanHob(g) === 'told' ? 'Firstday. I write on firstday. Mam knows about Dad\'s eight now. Her letters are longer. She puts in what he says, in brackets.' : 'Firstday. I write on firstday. Twenty marks to go, and I\'ve started a second letter by mistake.')
        : 'Company cart. Company horse. Company driver. The slate says so.'),
    },
    v1: { text: 'Is that my mam\'s writing? It is. She does a D like a pair of bellows.', options: [{ text: 'Give him the letter.', next: 'v2' }] },
    v2: { speaker: 'narrator', text: 'He reads it fast, then slower, then folds it smaller than it needs to be.', next: 'v3' },
    v3: { text: 'Tell her I\'m well. I\'m not well. I\'m on the slate, is what I am.', next: 'v4' },
    v4: { text: 'Thirty-four marks at the company store. They take it out of my pay before I see it, and every week there\'s something new on it. I can\'t go home owing Harrowgate thirty-four marks.', next: 'v5' },
    v5: {
      text: 'It\'s chalked up in Hetty\'s back room with everybody else\'s. Go and look, if you like. Everybody else does.',
      effect: (g) => { g.take('bel_letter'); g.setStage(TAN1, 'done'); },
    },
    vSlate: { text: 'Hetty\'s back room. The big slate. I\'m near the bottom. I\'m always near the bottom.' },
    v40: { text: 'You read it. All of it?', options: [{ text: 'Who is H. Tannet?', next: 'v41' }] },
    v41: { speaker: 'narrator', text: 'He looks at the door, to be sure Hetty isn\'t in it.', next: 'v42' },
    v42: { text: 'My dad. In spring the gate at Ansbury started writing four for his three, and he was short for the tolls. Pryce\'s clerk lent him eight marks against my wages. Kind of him. Pryce is always kind first.', next: 'v43' },
    v43: { text: 'Dad thinks Pryce let it go. Pryce doesn\'t let things go. He carries them forward. It\'s on my slate, so it\'s mine.', next: 'v44' },
    v44: {
      text: 'And Mam doesn\'t know any of it. That\'s why I haven\'t written. I can\'t write her a letter with that not in it, and I can\'t write her one with it in.',
      effect: (g) => g.setStage(TAN2, 'done'),
    },
    vWait: { text: 'Garth Mallow. Cotter\'s End. Tell him I\'m sorry about the two marks. Don\'t tell him I said "sorry".' },
    v10: { text: 'Is that an axle? That\'s an axle.', options: [{ text: 'Give him the axle.', next: 'v11' }] },
    v11: { speaker: 'narrator', text: 'He has the wheel off and the old axle out before you\'ve got your breath back. He\'s good at this.', next: 'v12' },
    v12: { text: 'There. Rolling. So now I can go back to owing them.', next: 'v13' },
    v13: { text: 'She wants me home. I can\'t come home. I owe the company store thirty-four marks.', next: 'v14' },
    v14: {
      text: 'Boots, a coat, board here on firstdays, a fine for a late load. It\'s on the slate. They take it out of my pay before I see it.',
      effect: (g) => { g.take('cart_axle'); g.setStage(TAN2, 'done'); },
    },
    v20: {
      text: 'So what would you do? And whatever it is, don\'t tell Mam about Dad\'s eight. Let him tell her. He won\'t, but let him.',
      options: [
        { text: 'Your father could sell the spare cart. It\'s his debt as much as yours.', next: 'vC' },
        { text: 'Work it off. Write to your mother every week.', next: 'vS' },
        { text: 'Walk away. Let Pryce send the bill to the man who borrowed.', next: 'vW' },
      ],
    },
    vC: { text: 'He would. That\'s why I didn\'t ask him.', next: 'vC2' },
    vC2: {
      text: 'Ask my mam, then. If she says yes, I\'ll come home. She won\'t say yes.',
      effect: (g) => { g.setFlag('crDavyPlan', 'cart'); g.setStage(TAN3, 'bel'); },
    },
    vS: { text: 'Every week. I can do every week.', next: 'vS2' },
    vS2: { speaker: 'narrator', text: 'He writes on the back of her letter with a carpenter\'s pencil, slowly, tongue between his teeth.', next: 'vS3' },
    vS3: {
      text: 'Take her that. Tell her firstday.',
      effect: (g) => { g.give('davy_letter'); g.setFlag('crDavyPlan', 'stay'); g.setStage(TAN3, 'bel'); },
    },
    vW: { text: 'Walk.', next: 'vW2' },
    vW2: { text: 'They\'ll send the bill to my dad. That\'s fair, I suppose. It doesn\'t feel fair. Pryce sends bills to dads. He likes dads. Dads pay.', next: 'vW3' },
    vW3: {
      text: 'Fine. I\'ll walk. Tell Mam I\'ll be home by fifthday.',
      effect: (g) => { g.setFlag('crDavyPlan', 'walk'); g.setStage(TAN3, 'bel'); },
    },
    v30: { text: 'Have you told her yet? Go on. I\'m not going anywhere. That\'s the whole problem.' },
  },
};

const davyHome: DialogueTree = {
  start: () => 'main',
  nodes: {
    main: {
      text: (g) => (g.flag('davyChoice') === 'cart'
        ? 'Home. Me and Dad on one cart. He talks the whole road. I\'d forgotten he does that.'
        : 'Home. Pryce\'s bill came. Dad framed it. Says it\'s the dearest thing in the house.'),
    },
  },
};

const things: WorldThing[] = [
  { id: 'tanSlate', x: SLATE.x, z: SLATE.z, label: 'Read the company slate', radius: 2.2, look: 'none', when: (g) => at(g, TAN2) === 'slate', read: 'tanSlate' },
];

export const CR_COTTERS: RegionContent = {
  id: 'crownroad-cotters',
  things,
  readables: {
    tanSlate: {
      title: 'The company slate',
      body: 'A big slate on the back-room wall, ruled in columns, every Harrowgate driver on the south road in chalk. Near the bottom:\n\nL. TANNET\nBoots, 6\nCoat, 9\nBoard, four firstdays, 8\nFine, late load, 3\nTo H. Tannet, by hand, against wages, for tolls, 8\n\nOwing, 34. Carried forward.\n\nThe last line is in a different hand from the rest: smaller, neater, and initialled A.P.',
      effect: (g) => { if (at(g, TAN2) === 'slate') g.setStage(TAN2, 'linus'); },
    },
  },
  dialogue: { bel, garth, davy, davyHome },
  items: [
    { id: 'bel_letter', name: 'Letter for Linus Tannet', kind: 'quest', rarity: 'common', stack: false, value: 0, icon: { shape: 'bread', a: '#efe6cf' }, desc: 'From Cotter\'s End, in a hand that does its Ds like bellows. Three pages. Feels like four.' },
    { id: 'cart_axle', name: 'Cart axle', kind: 'quest', rarity: 'common', stack: false, value: 0, icon: { shape: 'log', a: '#a8844a', b: '#6a4a2a' }, desc: 'Oak, turned and tapered by Garth Mallow. Charged to Harrowgate & Daughters, twice.' },
    { id: 'davy_letter', name: 'Linus\'s reply', kind: 'quest', rarity: 'common', stack: false, value: 0, icon: { shape: 'bread', a: '#efe6cf' }, desc: 'Written in carpenter\'s pencil on the back of his mother\'s letter. "Firstday" is underlined.' },
  ],
  quests: {
    [TAN1]: {
      id: TAN1, name: 'A Letter for Linus', region: 'crownroad', depth: 'storyline', next: [TAN2, 'slate'],
      notes: (_g, s) => (s === 'davy'
        ? 'Bel Tannet\'s son Linus drives company carts for Harrowgate & Daughters and hasn\'t written since midsummer. She gave me a letter for him, and said to tell him his dad\'s fine. His dad isn\'t fine. Company carts stop at the Waystation.'
        : 'Linus Tannet owes the Harrowgate company store thirty-four marks, and won\'t go home owing it. The slate is chalked up in Hetty Brannock\'s back room at the Waystation.'),
      objectives: (_g, s) => (s === 'davy' ? [{ text: 'Give Linus Tannet his mother\'s letter at the Waystation', marker: 'davy' }] : []),
      marks: (_g, s): Marks => (!s ? { bel: '!' } : s === 'davy' ? { davy: '?' } : {}),
    },
    [TAN2]: {
      id: TAN2, name: 'The Company Slate', region: 'crownroad', depth: 'storyline', next: [TAN3, 'davy'],
      notes: (_g, s) => {
        if (s === 'slate') return 'Linus Tannet owes the Harrowgate company store thirty-four marks. The slate is chalked up in Hetty Brannock\'s back room at the Waystation.';
        if (s === 'linus') return 'Linus\'s slate: boots, a coat, board, a fine for a late load. And eight marks "to H. Tannet, by hand, against wages, for tolls". H. Tannet is Hob, his father.';
        if (s === 'garth') return 'Linus\'s axle cracked on the hill out of Ansbury. Garth Mallow at Cotter\'s End turns axles, but Linus owes him two marks. Garth will want oak.';
        if (s === 'axle') return 'Garth turned Linus an oak axle and charged the company twice.';
        return 'Eight marks of Linus\'s slate are his father\'s: Hob borrowed them from Pryce\'s clerk in spring, when the Ansbury gate started writing four for his three. Bel doesn\'t know. That\'s why Linus stopped writing.';
      },
      objectives: (g, s) => {
        if (s === 'slate') return [{ text: 'Read the company slate in Hetty Brannock\'s back room, the Waystation', marker: 'tanSlate' }];
        if (s === 'linus') return [{ text: 'Ask Linus Tannet who H. Tannet is', marker: 'davy' }];
        if (s === 'garth') return [{ text: `Bring Garth Mallow oak logs (${Math.min(4, g.count('oak_logs'))}/4)`, marker: 'garth', done: g.count('oak_logs') >= 4 }];
        if (s === 'axle') return [{ text: 'Take the axle to Linus at the Waystation', marker: 'davy' }];
        return [];
      },
      marks: (g, s): Marks => (s === 'linus' ? { davy: '?' } : s === 'garth' ? { garth: g.count('oak_logs') >= 4 ? '?' : '!' } : s === 'axle' ? { davy: '?' } : {}),
      walk: { from: { quests: { crTan1: 'done', crTan2: 'slate' } }, cast: ['davy'] },
    },
    [TAN3]: {
      id: TAN3, name: 'Company Time', region: 'crownroad', depth: 'storyline',
      notes: (g, s) => {
        if (s === 'davy') return 'Linus won\'t come home owing the company thirty-four marks, eight of them his father\'s. He asked me what I\'d do, and not to tell his mother about Hob\'s eight.';
        if (s === 'bel') {
          const p = g.flag('crDavyPlan');
          if (p === 'cart') return 'Linus will come home if Bel agrees to sell the Tannets\' spare cart to clear his slate. He asked me not to tell her about Hob\'s eight marks.';
          if (p === 'stay') return 'Linus will stay and work off the slate, and write home every firstday. He gave me a letter for Bel. He asked me not to tell her about Hob\'s eight marks.';
          return 'Linus is walking home and leaving the company its slate. They\'ll bill Hob, who borrowed eight of it. Bel should know he\'s coming. He asked me not to tell her about Hob\'s eight.';
        }
        const c = g.flag('davyChoice');
        const h = tanHob(g) === 'told' ? ' I told Bel about Hob\'s eight marks, against Linus\'s asking. She thanked me.' : tanHob(g) === 'kept' ? ' I didn\'t tell Bel about Hob\'s eight marks.' : '';
        if (c === 'cart') return `Bel sold the spare cart to Garth Mallow for thirty-four marks. Linus is home, driving with his father.${h}`;
        if (c === 'stay') return `Linus is working off his slate at the Waystation, and writes to his mother every firstday.${h}`;
        return `Linus walked home. Pryce billed Hob, and Harrowgate stopped hiring Cotter\'s End carts. Hob framed the bill.${h}`;
      },
      objectives: (_g, s) => {
        if (s === 'davy') return [{ text: 'Talk to Linus Tannet', marker: 'davy' }];
        if (s === 'bel') return [{ text: 'Go to Bel Tannet at Cotter\'s End', marker: 'bel' }];
        return [];
      },
      marks: (_g, s): Marks => (s === 'davy' ? { davy: '?' } : s === 'bel' ? { bel: '?' } : {}),
      walk: { from: { quests: { crTan1: 'done', crTan2: 'done', crTan3: 'davy' } } },
    },
    [HIDES]: {
      id: HIDES, name: 'Harness Leather', region: 'crownroad', depth: 'short',
      notes: (g, s) => (s === 'hides'
        ? 'Bel Tannet will cure her own harness leather rather than pay Tanners\' Row a mark a strap. She wants three boar hides.'
        : g.flag('belNotch')
          ? 'Bel Tannet has her boar hides. One carried her own ear-mark: Hob told her he sold their pigs in spring, but he turned them out on the beck because he couldn\'t feed them.'
          : 'Bel Tannet has her boar hides. She says she\'ll take the credit when the harness holds.'),
      objectives: (g, s) => (s === 'hides' ? [{ text: `Bring Bel Tannet boar hides (${Math.min(3, g.count('boar_hide'))}/3)`, marker: 'bel', done: g.count('boar_hide') >= 3 }] : []),
      marks: (g, s): Marks => (!s && at(g, TAN1) ? { bel: '!' } : s === 'hides' && g.count('boar_hide') >= 3 ? { bel: '?' } : {}),
      walk: { obtain: { hides: [['boar_hide', 3]] }, from: { quests: { crTan1: 'davy' } } },
    },
    [SPOKES]: {
      id: SPOKES, name: 'Spokes', region: 'crownroad', depth: 'short',
      notes: (_g, s) => (s === 'birch'
        ? 'Garth Mallow is building new wheels for Bess Tull\'s Charter Post cart and needs four birch logs for spokes.'
        : 'Garth has his birch for Bess Tull\'s wheels. He expects her to complain about them.'),
      objectives: (g, s) => (s === 'birch' ? [{ text: `Bring Garth Mallow birch logs (${Math.min(4, g.count('birch_logs'))}/4)`, marker: 'garth', done: g.count('birch_logs') >= 4 }] : []),
      marks: (g, s): Marks => (!s ? { garth: '!' } : s === 'birch' && g.count('birch_logs') >= 4 ? { garth: '?' } : {}),
      walk: { obtain: { birch: [['birch_logs', 4]] } },
    },
  },
};
