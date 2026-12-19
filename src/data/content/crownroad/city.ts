import type { DialogueTree, GameApi } from '../../../game/api';
import { addOption, at, hook, type Marks } from '../kit';
import type { RegionContent } from '../types';

// Ansbury: Tanners' Row, the keep steps and the Charter Market.
// TANNERS' ROW (storyline, three quests): the Gisborne foundry. Cold furnace, rings poured at night
//   with Gisborne's mark, and who the foundry belongs to. foundryChoice = 'linnet' | 'maren' | 'gisborne'.
// THE ALDERMERE STONE (quest): the Michaelmas trial of the Weighhouse's new set. Needs Honest Weight done.
//   Regraded 2026-12-18: if Honest Weight went quiet, the set is two grains heavy and Dorn asks you why. Tell him the
//   Weighhouse read heavy all summer (crStoneSaid = 'told': it goes in the standards book in red, and the Charter
//   asks for Penhallow's books at Lady Day), or send him to Gisborne ('kept').
// WEIGHHOUSE PIES (posting): trout for Dory Pask, because Perrin next door has stopped buying in. Regraded
//   2026-12-18: folded in as Word to Hollin Ford's opening: Dory's question is the one you put to Perrin.
// WORD TO HOLLIN FORD (short): Perrin Gale's prices, carried to Tamsin Pargeter and back. Everything at cost and his
//   pitch to let (the market rents doubled with the Weighhouse business); Tamsin offers half the rent. Perrin asks
//   you: her half, or Harrowgate's company-store counter. pitchChoice = 'halves' | 'company'. Side quest bar, 2026-12-10.

const GIS1 = 'crGis1', GIS2 = 'crGis2', GIS3 = 'crGis3', STONE = 'crStone', PIE = 'crPie', NOTE = 'crPerrin';
const HW = 'honestWeight';
const hwDone = (g: GameApi) => g.stage(HW) === 'done';

const linnet: DialogueTree = {
  start: (g) => {
    if (!at(g, GIS1)) return 'intro';
    if (at(g, GIS1) === 'linnet') return 'l1';
    if (at(g, GIS1) === 'logs') return g.count('oak_logs') >= 6 ? 'l5' : 'lWait';
    if (at(g, GIS1) === 'gisborne') return 'lGo';
    if (at(g, GIS2) === 'linnet') return 'm1';
    if (at(g, GIS2) === 'yard') return 'mYard';
    if (at(g, GIS2) === 'gisborne') return 'mGo';
    if (at(g, GIS3) === 'linnet') return 'u1';
    if (at(g, GIS3) === 'maren') return 'uWait';
    if (at(g, GIS3) === 'linnet2') return 'u6';
    if (at(g, STONE) === 'done' && g.flag('hwChoice') === 'quiet' && at(g, GIS2) === 'done' && !g.flag('crLinnetGrains')) return 'gr1';
    return 'main';
  },
  nodes: {
    main: {
      text: (g) => {
        const c = g.flag('foundryChoice');
        if (c === 'linnet') return 'L. Gisborne, founder. He corrects my sprues and I let him. It\'s cheaper than arguing.';
        if (c === 'maren') return 'Company founder, company wages, company mark. The metal doesn\'t know the difference. I do.';
        if (c === 'gisborne') return 'His mark. No more rings at night. I count the scrap every morning, and so far it all adds up.';
        return 'The clamp\'s lit. That isn\'t the same as the furnace, but it smells like work.';
      },
    },
    intro: {
      text: 'If you\'re here for a casting, the furnace has been cold since Lammas.',
      options: [{ text: 'Why cold?', next: 'l2' }, { text: 'Never mind.' }],
    },
    l1: { text: 'You read the notice. Nobody reads the notice. They read the toll board and complain.', next: 'l2' },
    l2: { text: 'Charcoal\'s doubled since spring. Harrowgate buys every burn on the road for the smelter on the Rill.', next: 'l3' },
    l3: {
      text: 'So I\'ll burn my own, in a clamp in the yard, like my grandmother did. Six oak logs makes a clamp.',
      options: [{ text: 'I\'ll bring six.', next: 'l4' }, { text: 'Not today.' }],
    },
    l4: { text: 'Oak. Not birch. Birch charcoal spits, and then so do I.', effect: (g) => g.setStage(GIS1, 'logs') },
    lWait: { text: 'Six oak. Straight if you can. The yard\'s round the back.' },
    l5: { text: 'Six. Stack them by the wall.', options: [{ text: 'Hand over the logs.', next: 'l6' }] },
    l6: { speaker: 'narrator', text: 'She builds the stack while you talk, turf over the top and a hole left for the fire.', next: 'l7' },
    l7: {
      text: 'Go and tell my father it\'s lit. He won\'t come out for me. He\'ll come out to correct you.',
      effect: (g) => { g.take('oak_logs', 6); g.setStage(GIS1, 'gisborne'); },
    },
    lGo: { text: 'He\'s on the step. Pretending he isn\'t.' },
    // The founder's mark
    m1: { text: 'Perrin sent you with a ring. Perrin sends everything with somebody.', options: [{ text: 'Show her the ring.', next: 'm2' }] },
    m2: { speaker: 'narrator', text: 'She turns it to the light and presses a thumbnail into the broken face. It leaves a dent.', next: 'm3' },
    m3: { text: 'That\'s our mark. That isn\'t our ring. Pinholes all through. Poured hot and fast by somebody in a hurry.', next: 'm4' },
    m4: { text: (g) => (g.flag('gisPaid') === 'refused'
      ? 'Nobody here has poured a ring. The furnace was cold until the clamp. Though my father tried to pay you for the oak out of a purse I don\'t keep the books on. I\'ve been wondering about that purse.'
      : 'Nobody here has poured a ring. The furnace was cold until the clamp, and the clamp\'s for charcoal.'), next: 'm5' },
    m5: { text: 'Look in the yard if you want. There\'s nothing in it but my clamp and his opinions.', effect: (g) => g.setStage(GIS2, 'yard') },
    mYard: { text: 'Round the back. Mind the clamp. It bites.' },
    mGo: { text: 'You\'ve found something. You\'ve got the face. Go and say it to him first.' },
    // Under whose mark
    u1: {
      text: (g) => {
        const t = g.flag('ringsTold');
        if (t === 'you') return 'You told me. Rings at night, under our mark, out of scrap, to pay my wages. Now I know where my wages came from.';
        if (t === 'kept') return 'Nobody told me. I counted the scrap. Forty pounds gone, and Perrin\'s rings snapping all over the market with our mark on. Now I know where my wages came from.';
        return 'He told me. On the step, not looking at me. Now I know where my wages came from.';
      },
      next: 'u2',
    },
    // After the Ansbury stone (hwChoice 'quiet'): where the purse went in the first place
    gr1: { text: 'Tallis Dorn\'s been in. Penhallow\'s new set tried two grains heavy in the pound. Father cast that set.', next: 'gr2' },
    gr2: { text: 'At his own cost, slow, and a grain over, so they\'d never read light against a carter again. That\'s where the purse went. Not bad debts. A summer\'s worth of short sacks, paid back the only way he could without saying so.', next: 'gr3' },
    gr3: { text: 'Then he poured rings at night to put my wages back. I\'d have done the same. I\'d never have told him either.', effect: (g) => g.setFlag('crLinnetGrains') },
    u2: { text: 'There\'s a letter on the bench from Hilda Harrowgate. She\'ll take the lease, clear his debts, and pay me to pour under her mark.', next: 'u3' },
    u3: { text: 'Or I put my own mark on the door and he works under me. He\'d hate it. He\'d be good at it.', next: 'u4' },
    u4: {
      text: 'Or he keeps his mark, and promises, and we\'re cold again by Martinmas. What would you do?',
      options: [
        { text: 'Ask Hilda what she\'s really offering.', next: 'u5', cond: (g) => !g.flag('crMarenAsked') },
        { text: 'Put your own mark on the door.', next: 'uL' },
        { text: 'Take Hilda\'s offer.', next: 'uM' },
        { text: 'It\'s his mark. Let him keep it.', next: 'uG' },
      ],
    },
    u5: { text: 'Go on, then. Keep steps. Grey coat. She\'ll see you first.', effect: (g) => g.setStage(GIS3, 'maren') },
    uWait: { text: 'Keep steps. Grey coat.' },
    u6: { text: 'Well? Was she kind?', next: 'u4' },
    uL: { text: 'My mark.', next: 'uL2' },
    uL2: { speaker: 'narrator', text: 'She chalks an L on the door, looks at it, then goes over it again, harder.', next: 'uL3' },
    uL3: {
      text: 'I\'ll tell him. You\'d be kind about it, and he\'d never forgive either of us.',
      effect: (g) => { g.setFlag('foundryChoice', 'linnet'); g.addMarks(25); g.setStage(GIS3, 'done'); },
    },
    uM: { text: 'Wages. Somebody else\'s mark. Nobody else\'s debts.', next: 'uM2' },
    uM2: {
      text: 'It\'s a good offer. I hate that it\'s a good offer. Here, for your trouble. It\'s the last of his ring money.',
      effect: (g) => { g.setFlag('foundryChoice', 'maren'); g.addMarks(25); g.setStage(GIS3, 'done'); },
    },
    uG: { text: 'His mark, then. And no more rings at night. I\'ll count the scrap.', next: 'uG2' },
    uG2: {
      text: 'We\'ll be cold by Martinmas. But we\'ll be cold honestly, and he\'ll say that\'s the main thing.',
      effect: (g) => { g.setFlag('foundryChoice', 'gisborne'); g.addMarks(25); g.setStage(GIS3, 'done'); },
    },
  },
};

const gisborne: DialogueTree = {
  start: (g) => {
    if (at(g, GIS1) === 'gisborne') return 'g1';
    if (at(g, GIS2) === 'gisborne') return 'gm1';
    return 'main';
  },
  nodes: {
    main: {
      text: (g) => {
        const c = g.flag('foundryChoice');
        if (c === 'linnet') return 'Ask the founder. She\'s inside. I only pour what she checks.';
        if (c === 'maren') return 'I\'ve sold the chimney. I\'m keeping the step.';
        if (c === 'gisborne') return 'Still my mark. Still my step. Still cold, mostly.';
        if (at(g, GIS1) === 'done') return 'Clamp\'s lit. That doesn\'t mean anybody\'s ordered anything.';
        return 'Bronze, brass, bell metal. Not today. The furnace is cold.';
      },
      options: [{ text: 'What\'s bell metal?', next: 'bell' }, { text: 'Bye.' }],
    },
    bell: { text: 'Bronze with more tin in it. It rings. Pour it slow and it\'s sound. Pour it fast and it\'s full of holes and lies about its weight.' },
    // Cold furnace
    g1: { text: 'If you\'re the one stacking oak in my yard, you\'ve stacked it wrong.', next: 'g2' },
    g2: { text: 'Bark side down. She knows. She lets you do it wrong so she can be like her grandmother about it.', next: 'g3' },
    g3: {
      text: (g) => (g.flag('hwChoice')
        ? 'Nobody\'s ordered so much as a buckle since the weights. A founder with a cold furnace is a man with a big chimney.'
        : 'Harrowgate buys the charcoal and the copper both. A founder with a cold furnace is a man with a big chimney.'),
      next: 'g4',
    },
    g4: {
      text: 'Here. Twelve marks, for the oak. Don\'t tell her I paid you. She does the books. And if Perrin Gale\'s asking after us again, I\'m out.',
      options: [
        { text: 'Thank you.', effect: (g) => { g.addMarks(12); g.setFlag('gisPaid', 'took'); g.setStage(GIS1, 'done'); } },
        { text: 'Pay her for the oak instead, through her books.', next: 'g5' },
      ],
    },
    g5: { text: 'Through the books. There\'s nothing in the books to pay it with. That\'s rather the point.', next: 'g6' },
    g6: { speaker: 'narrator', text: 'He puts the marks back in his apron, in a pocket on the other side from the one with her order book in it.', effect: (g) => { g.setFlag('gisPaid', 'refused'); g.setStage(GIS1, 'done'); } },
    // The founder's mark
    gm1: { text: 'You\'ve been in the yard.', options: [{ text: 'You\'ve been pouring rings at night, out of scrap.', next: 'gm2' }] },
    gm2: { text: 'Scrap is metal. Metal is metal.', next: 'gm3' },
    gm3: { speaker: 'narrator', text: 'He says it like a man who has heard better answers and can\'t remember any of them.', next: 'gm4' },
    gm4: {
      text: (g) => (g.flag('hwChoice') === 'quiet'
        ? 'I recast Penhallow\'s weights at my own cost. Slow, and a grain heavy, so they\'d never read light again. That emptied the purse.'
        : g.flag('hwChoice') === 'refund'
          ? 'I cast Penhallow\'s light weights. When he paid the carters back, I paid him back for the casting. Every mark. That emptied the purse.'
          : 'There\'s no order book. There hasn\'t been since July. Nobody wants a Gisborne casting after the weights.'),
      next: 'gm4b',
    },
    gm4b: {
      text: (g) => (g.flag('gisPaid') === 'took'
        ? 'And the twelve marks I gave you for her oak. Those came off the rings too. Everything has, since July.'
        : g.flag('gisPaid') === 'refused'
          ? 'You wouldn\'t take my twelve marks for her oak. Just as well. You\'d have been paid in pinholes.'
          : 'The rings paid for everything since July. The oak too.'),
      next: 'gm5',
    },
    gm5: { text: 'I\'ve paid her wages out of those rings. She thinks it\'s old debts coming in. Old debts don\'t come in. That\'s why they\'re old.', next: 'gm6' },
    gm6: {
      text: 'Give Perrin his money back. And her. Will you tell her, or do I?',
      options: [
        { text: 'You tell her. It\'s yours to tell.', next: 'gmH' },
        { text: 'I\'ll tell her. You won\'t.', next: 'gmY' },
        { text: 'Nobody tells her. Stop pouring, and she need never know.', next: 'gmK' },
      ],
    },
    gmH: { text: 'Mine to tell. Aye. I\'ll do it on the step, so I don\'t have to look at her. That\'s the coward\'s way, and I\'m taking it.', effect: (g) => { g.setFlag('ringsTold', 'him'); g.take('snapped_ring'); g.addMarks(10); g.setStage(GIS2, 'done'); } },
    gmY: { text: 'You will, too. Go on. She\'ll be kinder to you than to me, and she\'ll be right.', effect: (g) => { g.setFlag('ringsTold', 'you'); g.take('snapped_ring'); g.addMarks(10); g.setStage(GIS2, 'done'); } },
    gmK: { speaker: 'narrator', text: 'He looks at you as if you\'ve offered him a drink he gave up years ago. Then he nods. She counts the scrap every morning. He doesn\'t say so.', effect: (g) => { g.setFlag('ringsTold', 'kept'); g.take('snapped_ring'); g.addMarks(10); g.setStage(GIS2, 'done'); } },
  },
};

const dorn: DialogueTree = {
  start: (g) => {
    if (!at(g, STONE) && hwDone(g)) return 'd1';
    if (at(g, STONE) === 'osric') return 'dWait';
    if (at(g, STONE) === 'dorn') return g.has('weighhouse_set') ? 'd5' : 'dWait';
    return 'main';
  },
  nodes: {
    main: {
      text: (g) => (at(g, STONE) === 'done'
        ? (g.flag('crStoneSaid') === 'told' ? 'Two grains heavy, in the carters\' favour. I\'ve written it in the standards book. In red.'
          : g.flag('crStoneSaid') === 'kept' ? 'Two grains heavy. "Generous", the book says. Underlined.'
          : 'True to the grain. It\'s in the book, in black, which is how I like it.')
        : 'Keeper of the Standards. The Ansbury stone is in the keep, under seal. You may not see it.'),
      options: [{ text: 'What is it for?', next: 'what' }, { text: 'Bye.' }],
    },
    what: { text: 'Every weight in the Charter is tried against it. Every pound in every county is a copy of a copy of that stone.' },
    d1: { text: 'Michaelmas. Every set in the city is tried against the stone. Penhallow\'s set is late.', next: 'd2' },
    d2: {
      text: 'He has not been late in thirty years. I would like to know why, and I would like his set.',
      options: [{ text: 'I\'ll fetch it.', next: 'd3' }, { text: 'Not my errand.' }],
    },
    d3: { text: 'Carry it level. Weights dislike being carried any other way, and so do I.', effect: (g) => g.setStage(STONE, 'osric') },
    dWait: { text: 'Penhallow\'s set. In its box. Level.' },
    d5: { text: 'At last.', options: [{ text: 'Hand over the set.', next: 'd6' }] },
    d6: { speaker: 'narrator', text: 'He breaks the seal on a small door in the keep wall, lifts out a dark weight, and tries Penhallow\'s pound against it.', next: 'd7' },
    d7: { text: (g) => (g.flag('hwChoice') === 'quiet' ? 'Heavy. Two grains in the pound.' : 'True. To the grain.'), next: 'd8' },
    d8: {
      text: (g) => (g.flag('hwChoice') === 'quiet'
        ? 'Not light. Heavy. In the carters\' favour. You don\'t get two grains by accident. Somebody cast these heavy on purpose, and paid for the metal.'
        : 'Poured slow, and sound. Gisborne\'s work. After the summer this city has had, I expected to find them light. I\'m almost disappointed.'),
      next: 'd9',
    },
    d9: {
      text: (g) => (g.flag('hwChoice') === 'quiet'
        ? 'You carried it from his hand. So. Do you know why a man casts his weights heavy in somebody else\'s favour?'
        : 'I\'ll pass them. Tell Penhallow they\'re true. He will pretend he never doubted it.'),
      options: [
        { text: 'The Weighhouse read heavy all summer. This is the carters getting it back, quietly.', cond: (g) => g.flag('hwChoice') === 'quiet', next: 'dQT',
          moral: { id: 'crStone:told', tr: { honesty: 2 }, npc: { osric: -5 } } },
        { text: 'Ask Gisborne. He cast them.', cond: (g) => g.flag('hwChoice') === 'quiet', next: 'dQK',
          moral: { id: 'crStone:kept', tr: { loyalty: 1, deception: 1 }, npc: { osric: 5 }, note: 'Covered for Osric Penhallow\'s quiet recast when the Keeper of the Standards asked.' } },
        { text: 'I\'ll tell him.', cond: (g) => g.flag('hwChoice') !== 'quiet', next: 'dEnd' },
      ],
    },
    dEnd: {
      speaker: 'narrator', text: 'He seals the set back in its box and writes the date in the standards book.',
      effect: (g) => { g.take('weighhouse_set'); g.addMarks(15); g.setStage(STONE, 'done'); },
    },
    dQT: { text: 'Quietly. Nothing in my standards book is quiet.', next: 'dQT2' },
    dQT2: { speaker: 'narrator', text: 'He dips his pen in the red and writes a long line, and blots it, and doesn\'t look up.', next: 'dQT3' },
    dQT3: {
      text: 'The Charter reads this book at Lady Day. Penhallow can explain the summer to them himself. He\'s good at explaining. I\'ll pass the set. It\'s the first honest thing the Weighhouse has done since spring.',
      effect: (g) => { g.take('weighhouse_set'); g.addMarks(15); g.setFlag('crStoneSaid', 'told'); g.setStage(STONE, 'done'); },
    },
    dQK: {
      text: 'I will. Gisborne will tell me he was feeling generous. I\'ll write "generous" in the book, and underline it, and the next man who reads it will know what that means. I\'ll pass them.',
      effect: (g) => { g.take('weighhouse_set'); g.addMarks(15); g.setFlag('crStoneSaid', 'kept'); g.setStage(STONE, 'done'); },
    },
  },
};

const dory: DialogueTree = {
  start: (g) => {
    if (at(g, PIE) === 'trout') return g.count('raw_trout') >= 4 ? 'p3' : 'p1';
    return 'main';
  },
  nodes: {
    main: {
      text: (g) => {
        const p = g.flag('pitchChoice');
        if (p === 'halves') return 'Perrin\'s stocked up again. Trout every morning, and Tamsin Pargeter on his pitch two days a week telling me my crust\'s too thick. It\'s meant to be thick.';
        if (p === 'company') return 'Perrin gives up the pitch at quarter day, and I get my second oven. I\'d rather have had Perrin.';
        return at(g, PIE) === 'done'
          ? 'Trout pies sold out by noon. Penhallow had two. He says they\'re too heavy, and buys two.'
          : 'Pies. Mutton, eel, and Weighhouse. Weighhouse is the heavy one.';
      },
      options: [{ text: 'Why "Weighhouse"?', next: 'why' }, { text: 'Bye.' }],
    },
    why: { text: 'Because it\'s heavy. Penhallow took it personally. I sell twice as many now.' },
    p1: { text: 'Trout. Four, and fresh. Perrin Gale next door used to bring me fish. He\'s stopped buying in. Fish, flour, anything. He sells what he\'s got and doesn\'t restock. The Wend\'s good for trout, if you can stand Pell Garrow telling you how it used to be.' },
    p3: { text: 'Four trout. Give them here before they turn.', options: [{ text: 'Hand over the trout.', next: 'p4' }] },
    p4: {
      text: 'Four marks a fish, and the first pie out of them is yours. Don\'t eat it walking. It isn\'t that kind of pie.',
      effect: (g) => { g.take('raw_trout', 4); g.addMarks(16); g.give('weighhouse_pie'); g.setStage(PIE, 'done'); },
      next: 'p5',
    },
    p5: { text: 'A man doesn\'t run his stall down unless he\'s leaving it. Perrin won\'t say. Ask him, if you\'re the asking kind. I\'m not. I\'m the pie kind.' },
  },
};

export const CR_CITY: RegionContent = {
  id: 'crownroad-city',
  dialogue: { linnet, gisborne, dorn, dory },
  items: [
    { id: 'snapped_ring', name: 'Snapped harness ring', kind: 'quest', rarity: 'common', stack: false, value: 0, icon: { shape: 'coin', a: '#b8873a' }, desc: 'Bronze, stamped with a G over a bell. Broken clean across, and full of pinholes.' },
    { id: 'weighhouse_set', name: 'The Weighhouse set', kind: 'quest', rarity: 'uncommon', stack: false, value: 0, icon: { shape: 'bar', a: '#b8873a' }, desc: 'Bronze weights in a fitted box, from the pound down to the twelfth. Cast in the summer, slowly.' },
    { id: 'weighhouse_pie', name: 'Weighhouse pie', kind: 'food', rarity: 'uncommon', stack: true, value: 8, icon: { shape: 'cooked', a: '#c8904a' }, desc: 'Trout, leek and a crust you could stand on. Dory Pask\'s.', heal: 60, stats: 'Restores 60 health.' },
    { id: 'perrin_list', name: 'Perrin\'s price list', kind: 'quest', rarity: 'common', stack: false, value: 0, icon: { shape: 'bread', a: '#efe6cf' }, desc: 'Prices on the Charter Market this week, in a round, cheerful hand. Everything at cost. At the bottom, smaller: "Pitch to let from quarter day."' },
    { id: 'tamsin_list', name: 'Tamsin\'s reply', kind: 'quest', rarity: 'common', stack: false, value: 0, icon: { shape: 'bread', a: '#efe6cf' }, desc: 'Written on the back of an onion bill. Mostly numbers. At the bottom, underlined twice: "Half the pitch rent. Market days mine. T."' },
  ],
  readables: {
    gisYard: {
      title: 'Behind the foundry',
      body: 'Under a sack by the back wall: a ring mould in two halves, the sand still damp.\n\nBeside it, a kettle, three buckles and a door hinge, half melted down. Somebody has been pouring at night with whatever metal came to hand.',
      effect: (g) => { if (at(g, GIS2) === 'yard') g.setStage(GIS2, 'gisborne'); },
    },
  },
  things: [
    { id: 'gisYard', x: 779.5, z: 327.5, label: 'Look under the sacking', radius: 2.4, read: 'gisYard', when: (g) => at(g, GIS2) === 'yard' },
  ],
  boards: [{
    id: 'aldermere', name: 'Charter Market', x: 812.5, z: 328.5,
    header: (g) => {
      const lines = [g.flag('hwChoice') === 'refund'
        ? 'WEIGHHOUSE. Errors in weighing this summer have been corrected. Carters overcharged may apply in person. O. Penhallow.'
        : 'CHARTER MARKET. Pitches let by the season at the Toll Office. Everything sold here has paid its toll.'];
      if (g.flag('foundryChoice') === 'linnet') lines.push('L. GISBORNE, FOUNDER. Castings to order, Tanners\' Row. Poured slow.');
      if (g.flag('foundryChoice') === 'maren') lines.push('HARROWGATE & DAUGHTERS, FOUNDRY, Tanners\' Row. Company prices.');
      return lines.join('\n\n');
    },
    postings: [
      { quest: GIS1, stage: 'linnet', title: 'Wanted: oak, any quantity.', text: 'WANTED. Oak, any quantity, at a fair price. Tanners\' Row, the yard with the cold chimney. L. Gisborne.' },
      { quest: 'crWolves', stage: 'kill', title: 'Wolves on the Hollin Ford road.', text: 'Wolves on the Hollin Ford road at dusk, taking carters\' dogs. Two marks a head, paid at the gate. E. Strake, for the watch.' },
      { quest: PIE, stage: 'trout', title: 'Wanted: trout.', text: 'WANTED: trout, fresh, any amount. Pask\'s pies, Charter Market. Pays on the nail.' },
    ],
  }],
  quests: {
    [GIS1]: {
      id: GIS1, name: 'Cold Furnace', region: 'crownroad', depth: 'storyline', next: [GIS2, 'perrin'],
      notes: (g, s) => {
        if (s === 'linnet') return 'L. Gisborne wants oak, any quantity, on Tanners\' Row. The yard with the cold chimney.';
        if (s === 'logs') return 'The Gisborne foundry has been cold since Lammas: Harrowgate buys every burn of charcoal on the road. Linnet Gisborne will burn her own. She needs six oak logs.';
        if (s === 'gisborne') return 'Linnet\'s charcoal clamp is lit. She wants her father told. He won\'t come out for her.';
        return g.flag('gisPaid') === 'refused'
          ? 'Linnet Gisborne is burning her own charcoal. Her father tried to pay me for the oak behind her back, from a purse that isn\'t in her books. I told him to pay her through them. He said there was nothing in the books to pay it with.'
          : 'Linnet Gisborne is burning her own charcoal. Her father paid me twelve marks for the oak and told me not to tell her. Nobody has ordered a casting from them in months. I don\'t know where the twelve marks came from.';
      },
      objectives: (g, s) => {
        if (s === 'linnet') return [{ text: 'Find L. Gisborne on Tanners\' Row', marker: 'linnet' }];
        if (s === 'logs') return [{ text: `Bring Linnet oak logs (${Math.min(6, g.count('oak_logs'))}/6)`, marker: 'linnet', done: g.count('oak_logs') >= 6 }];
        if (s === 'gisborne') return [{ text: 'Tell Gisborne the clamp is lit', marker: 'gisborne' }];
        return [];
      },
      marks: (g, s): Marks => (!s ? { linnet: '!' } : s === 'linnet' || (s === 'logs' && g.count('oak_logs') >= 6) ? { linnet: '?' } : s === 'gisborne' ? { gisborne: '?' } : {}),
      walk: { obtain: { logs: [['oak_logs', 6]] } },
    },
    [GIS2]: {
      id: GIS2, name: 'The Founder\'s Mark', region: 'crownroad', depth: 'storyline', next: [GIS3, 'linnet'],
      notes: (g, s) => {
        if (s === 'perrin') return 'Perrin Gale on the Charter Market has been asking after the Gisbornes. Gisborne told me to say he was out.';
        if (s === 'linnet') return 'Perrin Gale bought a box of harness rings stamped with Gisborne\'s mark, cheap, at night. Three have snapped. One nearly cost Garth Mallow a wheel on the Weighhouse hill.';
        if (s === 'yard') return 'Linnet says the ring is their mark but not their work: poured hot and fast. She says nobody at the foundry has poured anything. She told me to look in the yard.';
        if (s === 'gisborne') return 'Behind the foundry: a ring mould, the sand still damp, and scrap half melted down. Somebody has been pouring at night.';
        const t = g.flag('ringsTold');
        const base = 'Gisborne has been pouring rings at night out of scrap, to pay Linnet\'s wages from an empty order book. She thought the money was old debts coming in.';
        return t === 'you' ? `${base} I said I'd tell her.` : t === 'kept' ? `${base} I told him to stop and say nothing. She counts the scrap every morning.` : `${base} He says he'll tell her himself.`;
      },
      objectives: (_g, s) => {
        if (s === 'perrin') return [{ text: 'Find out what Perrin Gale wants with the Gisbornes', marker: 'perrin' }];
        if (s === 'linnet') return [{ text: 'Show Linnet Gisborne the ring', marker: 'linnet' }];
        if (s === 'yard') return [{ text: 'Search the yard behind the foundry', marker: 'gisYard' }];
        if (s === 'gisborne') return [{ text: 'Talk to Gisborne', marker: 'gisborne' }];
        return [];
      },
      marks: (_g, s): Marks => (s === 'perrin' ? { perrin: '?' } : s === 'linnet' ? { linnet: '?' } : s === 'gisborne' ? { gisborne: '?' } : {}),
      walk: { cast: ['perrin'], from: { quests: { crGis1: 'done', crGis2: 'perrin' } } },
    },
    [GIS3]: {
      id: GIS3, name: 'Under Whose Mark', region: 'crownroad', depth: 'storyline',
      notes: (g, s) => {
        if (s === 'linnet' || s === 'linnet2') return 'Hilda Harrowgate has offered to take the foundry\'s lease, clear Gisborne\'s debts and pay Linnet to pour under the company\'s mark. Linnet wants to know what I\'d do.';
        if (s === 'maren') return 'Linnet sent me to ask Hilda Harrowgate what she is really offering for the foundry.';
        const c = g.flag('foundryChoice');
        if (c === 'linnet') return 'Linnet put her own mark on the foundry door. Gisborne pours what she checks.';
        if (c === 'maren') return 'The Gisborne foundry is Harrowgate\'s now. Linnet pours for wages under the company mark. Gisborne kept the step.';
        return 'Gisborne keeps his mark and has promised no more pouring at night. Linnet stayed. She expects to be cold by Martinmas.';
      },
      objectives: (_g, s) => {
        if (s === 'linnet' || s === 'linnet2') return [{ text: 'Advise Linnet Gisborne', marker: 'linnet' }];
        if (s === 'maren') return [{ text: 'Ask Hilda Harrowgate about her offer', marker: 'maren' }];
        return [];
      },
      marks: (_g, s): Marks => (s === 'linnet' || s === 'linnet2' ? { linnet: '?' } : s === 'maren' ? { maren: '?' } : {}),
      walk: { cast: ['maren'], from: { quests: { crGis1: 'done', crGis2: 'done', crGis3: 'linnet' } } },
    },
    [STONE]: {
      id: STONE, name: 'The Ansbury Stone', region: 'crownroad', depth: 'quest',
      notes: (g, s) => {
        if (s === 'osric') return 'Tallis Dorn, Keeper of the Standards, tries every set of weights in the city against the Ansbury stone at Michaelmas. Osric Penhallow\'s set is late, for the first time in thirty years.';
        if (s === 'dorn') return 'Osric gave me the Weighhouse set for Dorn. He says he wasn\'t late, he was dreading it.';
        if (g.flag('crStoneSaid') === 'told') return 'The Weighhouse\'s new set is two grains heavy, the carters\' summer paid back in metal. When Dorn asked me why, I told him. It\'s in the standards book in red, and the Charter will read it at Lady Day.';
        if (g.flag('crStoneSaid') === 'kept') return 'The Weighhouse\'s new set is two grains heavy, the carters\' summer paid back in metal. When Dorn asked me why, I sent him to Gisborne. He wrote "generous" in the book and underlined it.';
        return g.flag('hwChoice') === 'quiet' ? 'The Weighhouse\'s new set is two grains heavy in the pound, in the carters\' favour. Dorn says nobody gets two grains by accident: Gisborne cast it at his own cost.' : 'The Weighhouse\'s new set is true to the grain. Gisborne cast it, slow and sound.';
      },
      objectives: (_g, s) => {
        if (s === 'osric') return [{ text: 'Fetch the Weighhouse set from Osric Penhallow', marker: 'osric' }];
        if (s === 'dorn') return [{ text: 'Take the set to Tallis Dorn at the keep', marker: 'dorn' }];
        return [];
      },
      marks: (g, s): Marks => (!s && hwDone(g) ? { dorn: '!' } : s === 'osric' ? { osric: '?' } : s === 'dorn' ? { dorn: '?' } : {}),
      walk: { cast: ['osric'], from: { quests: { honestWeight: 'done' }, flags: { hwChoice: 'quiet' } } },
    },
    [PIE]: {
      id: PIE, name: 'Weighhouse Pies', region: 'crownroad', depth: 'short',
      notes: (g, s) => (s === 'trout'
        ? 'Dory Pask wants fresh trout for her pies on the Charter Market. Four will do.'
        : at(g, NOTE) ? 'Dory Pask paid four marks a trout and gave me the first pie out of them.' : 'Dory Pask paid four marks a trout. Perrin Gale next door used to bring her fish. He\'s stopped buying in, fish, flour, anything, and won\'t say why.'),
      objectives: (g, s) => (s === 'trout' ? [{ text: `Bring Dory Pask raw trout (${Math.min(4, g.count('raw_trout'))}/4)`, marker: 'dory', done: g.count('raw_trout') >= 4 }] : []),
      marks: (g, s): Marks => (s === 'trout' && g.count('raw_trout') >= 4 ? { dory: '?' } : s === 'done' && !at(g, NOTE) ? { perrin: '!' } : {}),
      walk: { obtain: { trout: [['raw_trout', 4]] } },
    },
    [NOTE]: {
      id: NOTE, name: 'Word to Hollin Ford', region: 'crownroad', depth: 'short',
      notes: (g, s) => {
        if (s === 'tamsin') return 'Perrin Gale wants his price list taken to Tamsin Pargeter at Hollin Ford. He says to watch what she does with her hands.';
        if (s === 'perrin') return 'Perrin\'s list has everything at cost and his pitch to let: the Charter Market\'s rents have doubled since the Weighhouse business. Tamsin said she didn\'t want it, read it twice, and wrote back on an onion bill: she\'ll pay half his rent.';
        if (g.flag('pitchChoice') === 'halves') return 'Perrin and Tamsin were apprenticed to the same trader. Now they share his pitch on the Charter Market, half the rent each, and argue about where the bread goes.';
        if (g.flag('pitchChoice') === 'company') return 'Perrin gave up his pitch for Harrowgate\'s counter at the Waystation company store, writing the carters\' slates. Dory Pask gets the pitch for a second oven.';
        return 'Perrin and Tamsin were apprenticed to the same trader. They\'ve been sending each other prices ever since.';
      },
      objectives: (_g, s) => {
        if (s === 'tamsin') return [{ text: 'Take Perrin\'s list to Tamsin Pargeter', marker: 'tamsin' }];
        if (s === 'perrin') return [{ text: 'Take Tamsin\'s reply to Perrin Gale', marker: 'perrin' }];
        return [];
      },
      marks: (_g, s): Marks => (s === 'tamsin' ? { tamsin: '?' } : s === 'perrin' ? { perrin: '?' } : {}),
      walk: { cast: ['perrin', 'tamsin'] },
    },
  },
  hooks: (D) => {
    // ---- Perrin: the rings, the list
    hook(D, 'perrin', (g) => (at(g, GIS2) === 'perrin' ? 'crF1' : at(g, NOTE) === 'perrin' ? 'crP3' : g.flag('pitchChoice') && !g.flag('crPerrinAfter') ? 'crP20' : undefined), {
      crF1: { text: 'Gisborne\'s out, is he. Course he is. I\'ve been sold a box of harness rings with his mark on, at half anybody else\'s price.', next: 'crF2' },
      crF2: { text: 'Bought them off a lad at the back gate of Tanners\' Row, at night. Should have known by the night.', next: 'crF3' },
      crF3: { text: 'Three snapped this week. One on the Weighhouse hill, with a full load behind it. Garth Mallow nearly lost a wheel.', next: 'crF4' },
      crF4: {
        text: 'Take one to the Gisbornes. If it\'s theirs, I want my money. If it isn\'t, they\'ll want to know who\'s using their mark.',
        effect: (g) => { g.give('snapped_ring'); g.setStage(GIS2, 'linnet'); },
      },
      crP0: { text: 'Dory notices everything that isn\'t a pie. I\'ll tell you why when I know myself. You could help me find out.', next: 'crP1' },
      crP1: { text: 'As it happens. Tamsin Pargeter keeps the stall at Hollin Ford. Take her this.', next: 'crP2' },
      crP2: {
        text: 'It\'s my prices. She\'ll say she doesn\'t want them. Watch what she does with her hands.',
        effect: (g) => { g.give('perrin_list'); g.setStage(NOTE, 'tamsin'); },
      },
      crP3: { text: 'Well? What did she do with her hands?', options: [{ text: 'Read it twice, stopped at the last line, and underlined something on her reply.', next: 'crP4' }] },
      crP4: { speaker: 'narrator', text: 'He turns the onion bill over and finds it at once: "Half the pitch rent. Market days mine. T." Underlined twice.', next: 'crP5' },
      crP5: { text: 'Half. She\'d come in from Hollin Ford two days a week and pay half my rent, and never once call it charity.', next: 'crP5b' },
      crP5b: { text: 'Pitch rent\'s doubled since the Weighhouse business. I can\'t make it on bread. Harrowgate\'s offered me the counter at the company store at the Waystation. A wage, every week. I\'d be writing the carters\' slates.', next: 'crP5c' },
      crP5c: {
        text: 'We were apprenticed to the same trader on this market. She got the better pitch. I got the better trader. So. Which do I take?',
        options: [
          { text: 'Take her half. Keep the pitch.', next: 'crPH' },
          { text: 'Take the company counter. A wage is a wage.', next: 'crPC' },
        ],
      },
      crPH: {
        text: 'Her half. She\'ll never let me forget it. Good. I\'ll restock tomorrow. Tell Dory her trout\'s coming back. Here, for your feet. Don\'t tell Tamsin I paid the carriage.',
        effect: (g) => { g.take('tamsin_list'); g.setFlag('pitchChoice', 'halves'); g.addMarks(8); g.setStage(NOTE, 'done'); },
      },
      crPC: {
        text: 'A wage is a wage. I\'ll give the pitch up at quarter day. Dory Pask can have it for her second oven. I\'ll write to Tamsin. I won\'t send it. Here, for your feet.',
        effect: (g) => { g.take('tamsin_list'); g.setFlag('pitchChoice', 'company'); g.addMarks(8); g.setStage(NOTE, 'done'); },
      },
      crP20: {
        text: (g) => (g.flag('pitchChoice') === 'halves'
          ? 'Tamsin\'s on my pitch firstday and fifthday. She moves my bread to where she likes it and I move it back. Best trade I\'ve had in years.'
          : 'Last weeks on the pitch. Then the Waystation counter. I\'ve been practising my slate hand. It\'s a mean little hand. It\'ll do.'),
        effect: (g) => g.setFlag('crPerrinAfter'),
      },
      crF9: {
        text: (g) => (g.flag('foundryChoice') === 'maren'
          ? 'Harrowgate paid me back for the rings before I asked. That\'s worse, somehow.'
          : 'Gisborne paid me back for the rings. In rings. Good ones, this time.'),
      },
    });
    addOption(D, 'perrin', 'main', { text: 'Dory Pask says you\'ve stopped buying in.', next: 'crP0', cond: (g) => !at(g, NOTE) && at(g, PIE) === 'done' });
    addOption(D, 'perrin', 'main', { text: 'Need anything carried?', next: 'crP1', cond: (g) => !at(g, NOTE) && at(g, PIE) !== 'done' });
    addOption(D, 'perrin', 'main', { text: 'Did the Gisbornes pay you back?', next: 'crF9', cond: (g) => at(g, GIS3) === 'done' });

    // ---- Tamsin: the list
    hook(D, 'tamsin', (g) => (at(g, NOTE) === 'tamsin' ? 'crT1' : g.flag('pitchChoice') && !g.flag('crTamsinAfter') ? 'crT20' : undefined), {
      crT1: { text: 'From Perrin Gale? I don\'t want it.', next: 'crT2' },
      crT2: { speaker: 'narrator', text: 'She reads it twice. The second time, her finger stops at the bottom line.', next: 'crT2b' },
      crT2b: { text: 'Pitch to let. He\'s never once said he was in trouble. He\'d sooner send me prices. Everything at cost: that\'s a man selling his stall down to the boards.', next: 'crT2c' },
      crT2c: { speaker: 'narrator', text: 'She folds the list into her apron, writes something on the back of an onion bill, and underlines it twice, hard enough to tear it.', next: 'crT3' },
      crT3: {
        text: 'Take him that. Tell him eel\'s a mark dearer than he thinks. He\'ll know that isn\'t what it says.',
        effect: (g) => { g.take('perrin_list'); g.give('tamsin_list'); g.setStage(NOTE, 'perrin'); },
      },
      crT20: {
        text: (g) => (g.flag('pitchChoice') === 'halves'
          ? 'Market days in Ansbury now. Perrin moves my onions. I move his bread. Most fun either of us has had since we were apprenticed.'
          : 'Perrin\'s taken Harrowgate\'s counter at the Waystation. Dory Pask told me. He didn\'t.'),
        effect: (g) => g.setFlag('crTamsinAfter'),
      },
    });

    // ---- Hilda: the foundry
    hook(D, 'maren', (g) => (at(g, GIS3) === 'maren' ? 'crM1' : undefined), {
      crM1: { text: 'The Gisborne lease. Yes.', next: 'crM2' },
      crM2: { text: 'Forty a year to the landlord, his debts cleared, her wages at the company rate. Our mark on what she pours.', next: 'crM3' },
      crM3: { text: 'She\'s the best founder in the city. His mark is worth less than the metal it\'s stamped on. I\'m being kind.', next: 'crM4' },
      crM4: {
        speaker: 'narrator', text: 'She says "kind" the way other people say "efficient".',
        effect: (g) => { g.setFlag('crMarenAsked'); g.setStage(GIS3, 'linnet2'); },
      },
    });

    // ---- Osric: the Michaelmas trial
    hook(D, 'osric', (g) => {
      if (at(g, STONE) === 'osric') return 'crS1';
      if (at(g, STONE) === 'done' && !g.flag('crStoneTold')) return 'crS5';
      return undefined;
    }, {
      crS1: { text: 'Dorn sent you. Dorn sends everybody.', next: 'crS2' },
      crS2: { text: 'The set\'s in the box. Carry it level.', next: 'crS3' },
      crS3: { speaker: 'narrator', text: 'He doesn\'t hand it over at once. He straightens the chain on his chest first.', next: 'crS4' },
      crS4: {
        text: (g) => (g.flag('hwChoice') === 'quiet'
          ? 'Tell Dorn I wasn\'t late. I was dreading it. If he finds them heavy, he\'ll ask you why. You don\'t know why. You only carried the box.'
          : 'Tell Dorn I wasn\'t late. I was dreading it. It\'s a different thing.'),
        effect: (g) => { g.give('weighhouse_set'); g.setStage(STONE, 'dorn'); },
      },
      crS5: {
        text: (g) => (g.flag('crStoneSaid') === 'told'
          ? 'The Charter wants my books at Lady Day. Dorn wrote the summer in red. You told him. I\'d have told him myself, in a year or two. I\'m told that\'s what everybody says.'
          : g.flag('crStoneSaid') === 'kept'
            ? 'Two grains heavy, and Dorn wrote "generous" in his book and underlined it. He knows. He\'s letting me carry it. That\'s worse.'
            : g.flag('hwChoice') === 'quiet' ? 'Two grains heavy. Gisborne did that. Gisborne, of all people, being generous with metal.' : 'True to the grain. I\'d have bet the Weighhouse on it. I nearly did.'),
        effect: (g) => g.setFlag('crStoneTold'),
      },
    });
  },
};
