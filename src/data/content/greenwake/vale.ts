import type { DialogueTree, GameApi } from '../../../game/api';
import { addOption, at, hook, killed, type Marks } from '../kit';
import type { RegionContent } from '../types';

// Around the vale: the inn, the wood, the mill, the ditches, the Lantern, the falls, the post road.
// THE LOW WATER (one story in two quests; side quest bar, 2026-12-10). Sixty years ago old Pole barred Pell Garrow
// from his new inn over a pike: Pole said it slipped his line first, Pell landed it and hid it behind Spill Falls, then
// lost the ledge. Pole told the vale Pell sold it. His daughter Agnes keeps the bar and sends Pell a plate.
// FOURTHDAY SUPPER (short)      Three trout for Agnes's thirty plates, and a thirty-first out to Pell on the bridge, where
//                               the story comes out. Sets gwCreel to 'find'.
// THE CLAMP (quest)             Cass Pudney's charcoal: Bram's old price or Harrowgate's new one. charcoalTo = 'bram' | 'harrowgate'.
// NANCE'S MARK (one story in two quests; side quest bar, 2026-12-10): Nance Tolley has made half of what leaves Bram's
// forge for two years under his mark, the hammer over a wave. Her own mark is a W, for Wren, what her mother called her.
// BRAKE PIN (short)             Gorse Mill's sheared pin is Tolley-marked, but Nance made it, from scrap with lead in it.
//                               She signs the new one and asks you to tell Dunstan pins wear. pinTold = 'told' | 'kept'
//                               (kept: Bram carries the blame).
// SIX FINGERS (quest)           Salting the Wetlings ditch mouths turns up Harrowgate's drain cut into the ditch; Noll's
//                               gauge book shows the Wend rising twice as fast since, and Maud asked him to keep it quiet.
//                               gaugeChoice = 'blocked' (he blocks the drain) | 'book' (to Ivy: read at the Moot, and it opens
//                               the ponds vote) | 'kept'.
// INITIALS (short)              Tobin Wether dares you up the Lantern to find his father's name. initials = 'told' | 'kept'.
// THE SUMMER OF THE LOW WATER (short) The creel behind the falls (also findable first), the pike's bones in it: Pole was
//                               right there was a pike, Pell that he never sold it. creelChoice = 'told' (Agnes wipes the slate,
//                               Pell eats inside) | 'kept' (Pell keeps his name as a thief, you keep the creel).
// LETTER FOR THE FOREMAN (short) Bess Tull's post: Corrie Dunmore writes to her brother that a weigh-clerk comes at quarter day (it raises the stakes of Under the Counter, village.ts).
// Regraded 2026-12-18: folded in as Under the Counter's opening. Once you've worked a shift at the Pit, Hesk reads the
// letter and goes straight on to the light carts.
// HINGES (quest)                After the Ford Bell, Nance makes the moot hall hinges Bram never started, and asks you
//                               whose mark goes on the door. hingeMark = 'w' | 'tolley' | 'both'; Maud and Bram answer it.

const SUP = 'gwSupper', CLAMP = 'gwClamp', PIN = 'gwPin', SALT = 'gwSalt', INIT = 'gwInitials', CREEL = 'gwCreel', LETTER = 'gwLetter', HINGE = 'gwHinges';
const salted = (g: GameApi) => ['ditchA', 'ditchB'].filter((f) => g.flag(f)).length;

const creel = (g: GameApi) => g.flag('creelChoice') as 'told' | 'kept' | undefined;

const agnes: DialogueTree = {
  start: (g) => (at(g, SUP) === 'agnes' ? 's3' : at(g, CREEL) === 'agnes' ? 'k1' : 'main'),
  nodes: {
    main: {
      text: (g) => {
        if (creel(g) === 'told') return 'Low Water. Pell Garrow eats at the third table now, and complains about the draught from a door he wouldn\'t come through for sixty years.';
        if (creel(g) === 'kept') return 'Low Water. Pell\'s plate came back from the bridge with a trout in the cloth, cleaned and gutted. Sixty years, and that\'s the first thing he\'s said to me.';
        if (at(g, SUP) === 'done') return 'Low Water. Pell\'s plate went out to the bridge again. It came back clean. It always comes back clean.';
        return 'Low Water. Bed\'s four marks, supper\'s two, the hearth\'s free, and advice costs less than that and is worth it.';
      },
      options: [
        { text: 'Why is it called the Low Water?', next: 'lw1' },
        { text: 'Need a hand?', next: 's1', cond: (g) => !at(g, SUP) },
        { text: 'Pell says your father wanted his pike.', next: 'pike', cond: (g) => at(g, CREEL) === 'done' && !creel(g) },
        { text: 'Bye.' },
      ],
    },
    lw1: { text: 'The summer before I was born, you could walk the Wend without wetting your knees. My father opened the inn that autumn and painted a pike on the sign. Ask Pell Garrow whose pike, if you\'ve an hour.' },
    pike: { text: 'My father said Pell Garrow stole his pike. He said it at Pell\'s wedding. He said it at his own funeral, nearly. Pell hid it, did he? Behind the falls?', next: 'pike2' },
    pike2: { text: 'I\'ll tell my sister. She owes me a mark.' },
    s1: { text: 'Fourthday. Thirty plates, and my cook\'s gone to her sister\'s to have a baby, which is a poor excuse but a real one.', next: 's2' },
    s2: {
      text: 'Three brown trout, cooked, and I\'ll stretch them with bread. Trout want Fishing 5, the Wend and a fire. The hearth\'s outside the door.',
      options: [{ text: 'Three trout. Done.', effect: (g) => g.setStage(SUP, 'cook') }, { text: 'Not tonight.' }],
    },
    s3: { text: 'Three? Show me.', options: [{ text: 'Hand over the trout.', next: 's4' }] },
    s4: { text: 'That\'s thirty plates, if nobody\'s honest about their portion. Nobody ever is.', next: 's5' },
    s5: { speaker: 'narrator', text: 'She fills a thirty-first plate with the best of the trout and the heel of the loaf, covers it with a cloth, and holds it out to you.', next: 's6' },
    s6: {
      text: 'Pell Garrow\'s. He\'s on the bridge, where he always is. He won\'t come in. My father barred him from this room over a fish, the summer before I was born, and Pell\'s kept to it longer than Father did.',
      options: [{ text: 'Why don\'t you lift the bar?', next: 's7' }, { text: 'I\'ll take it out to him.', next: 's8' }],
    },
    s7: { text: 'Because it was Father\'s, and his sign\'s over the door. If I lift it, that\'s me saying he lied, in his own house. And Pell won\'t ask. So the plate goes out every fourthday, and comes back clean, and nobody says anything. It works. Mostly.', next: 's8' },
    s8: {
      text: 'Your supper\'s on the house, and so\'s the money. Mind the cloth. He likes it warm.',
      effect: (g) => { g.take('cooked_trout', 3); g.give('bread', 2); g.give('pell_supper'); g.addMarks(18); g.setStage(SUP, 'bridge'); },
    },
    // The creel, brought back to the inn
    k1: { text: 'That\'s a Garrow creel. They burn their letters in crooked.', options: [{ text: 'Open it.', next: 'k2' }] },
    k2: { speaker: 'narrator', text: 'Agnes lifts the lid, and looks at the jaw inside for a long moment, and puts both hands flat on the bar.', next: 'k3' },
    k3: { text: 'There was a pike. Father said there was, and half the vale said he\'d made it up to spite Pell. And Pell had it all along, behind the falls, and never sold it.', next: 'k4' },
    k4: { text: 'So they were both right. That\'s the worst thing you could have brought me.', next: 'k5' },
    k5: { speaker: 'narrator', text: 'She goes to the slate by the door where the barred are chalked. One name is in her father\'s hand, gone over every spring for sixty years. She wipes it off with her sleeve.', next: 'k6' },
    k6: {
      text: 'The creel goes over the hearth, under the sign. Tell Pell his supper\'s inside from now on. If he wants it on the bridge, he can carry it out himself.',
      effect: (g) => { g.take('pell_creel'); g.addMarks(15); g.setFlag('creelChoice', 'told'); g.setStage(CREEL, 'done'); },
    },
  },
};

const cass: DialogueTree = {
  start: (g) => (at(g, CLAMP) === 'logs' && g.count('oak_logs') >= 4 ? 'c3' : 'main'),
  nodes: {
    main: {
      text: (g) => {
        const c = g.flag('charcoalTo');
        if (c === 'bram') return 'Short at the quarter. I said I\'d blame you. I\'m blaming you.';
        if (c === 'harrowgate') return 'Rent\'s paid. Bram nodded at me in the square. That\'s worse than shouting.';
        return 'Charcoal. Smoke. Me. In that order.';
      },
      options: [
        { text: 'How\'s trade?', next: 'c1', cond: (g) => !at(g, CLAMP) },
        { text: 'Bye.' },
      ],
    },
    c1: { text: 'Doubled. Harrowgate takes everything I burn for their smelter on the Rill, at twice what Bram Tolley can pay.', next: 'c2' },
    c2: {
      text: 'Bram\'s three sacks behind. I\'d like to burn his three. My axe arm\'s gone stiff. Four good oak logs would do it.',
      options: [{ text: 'I\'ll cut them.', effect: (g) => g.setStage(CLAMP, 'logs') }, { text: 'Not today.' }],
    },
    c3: { text: 'Good wood.', next: 'c3b' },
    c3b: { speaker: 'narrator', text: 'She stacks the logs into the clamp the way other people handle eggs, and fires it, and while it catches she takes a folded paper out of her apron.', next: 'c3c' },
    c3c: { text: 'The Harrowgate man left me this to put my mark on. He says it\'s the same as last year. Read it me? I never had my letters.', options: [{ text: 'Read it to her.', next: 'c3d' }] },
    c3d: { speaker: 'narrator', text: 'It is not the same as last year. Twice the price, for the whole of her burn, "and none to be sold to any other buyer in the vale". There is only one other buyer in the vale.', next: 'c3e' },
    c3e: { text: 'None to any other. That\'s Bram. That\'s only Bram. They don\'t want my charcoal. They want his forge cold, so the vale buys Harrowgate nails.', next: 'c4' },
    c4: {
      text: 'So. Bram\'s three sacks at the old price, and no mark on their paper. Or I make my mark and pay my rent, and Bram can whistle for charcoal. You choose. I\'m tired of choosing.',
      options: [
        { text: 'Bram\'s, at the old price. Don\'t sign.', next: 'cBram' },
        { text: 'Sign it. Pay your rent. Bram can buy from Ansbury.', next: 'cHarrow' },
      ],
    },
    cBram: { text: 'Bram\'s, then, and the paper goes in the clamp. I\'ll be short at the quarter, and I\'ll blame you for it.', effect: (g) => { g.take('oak_logs', 4); g.addMarks(10); g.setFlag('charcoalTo', 'bram'); g.setStage(CLAMP, 'done'); } },
    cHarrow: { text: 'Harrowgate\'s. Bram will understand. He knows about rent better than anyone in the vale. He\'ll pay double for Ansbury charcoal and say nothing, which is worse.', effect: (g) => { g.take('oak_logs', 4); g.addMarks(20); g.setFlag('charcoalTo', 'harrowgate'); g.setStage(CLAMP, 'done'); } },
  },
};

const dunstan: DialogueTree = {
  start: (g) => (at(g, PIN) === 'dunstan' ? 'p3' : 'main'),
  nodes: {
    main: {
      text: (g) => {
        const t = g.flag('pinTold');
        if (t === 'told') return 'Blew a gale on fifthday and I held her, on a pin with a W on it. The girl owns her mistakes. Her uncle could learn.';
        if (t === 'kept' || at(g, PIN) === 'done') return 'Blew a gale on fifthday and I held her, on a pin with a W on it. Bram\'s slipping. Shame. Good smith, once.';
        return 'Wind\'s backing. Wind is always backing or veering. It never just stays where it is.';
      },
      options: [{ text: 'Is something wrong?', next: 'p1', cond: (g) => !at(g, PIN) }, { text: 'Bye.' }],
    },
    p1: { text: 'Brake pin\'s sheared. If it blows up hard I can\'t hold the sails, and a mill that can\'t stop is a mill that takes itself apart.', next: 'p1b' },
    p1b: { speaker: 'narrator', text: 'He shows you the two halves. The break is grey and grainy, not gold. On the head is the Tolley mark, a hammer over a wave.', next: 'p2' },
    p2: {
      text: 'Bram\'s, from the spring. Thirty years, and a Tolley pin\'s never sheared on me. Take Nance a bronze bar and ask her for one. Nance turns a good pin. Bram turns a better one, slower. Usually.',
      options: [{ text: 'I\'ll get you a pin.', effect: (g) => { g.give('sheared_pin'); g.setStage(PIN, 'bar'); } }, { text: 'Bye.' }],
    },
    p3: { text: 'That\'s a good pin.', next: 'p4' },
    p4: { speaker: 'narrator', text: 'He turns it over and finds the small W stamped in the head.', next: 'p5' },
    p5: {
      text: 'Bram\'s apprentice is signing her work now, is she. And the old one? A Tolley pin, sheared in a breeze. What happened there?',
      options: [
        { text: 'Nance made it, out of the scrap box, the spring Bram was short of metal. She knows. That\'s why the W.', next: 'pT' },
        { text: 'Pins wear.', next: 'pK' },
      ],
    },
    pT: { text: 'So I\'ve been paying Bram for her pins, and the one bad one was hers as well. She owned it, mind. More than he would have. Tell her the mill\'s pins are hers from now on, W and all.', next: 'pEnd', effect: (g) => g.setFlag('pinTold', 'told') },
    pK: { text: 'They don\'t. Not Tolley pins. Bram\'s getting old, then. I\'ll have Nance\'s from now on.', next: 'pK2', effect: (g) => g.setFlag('pinTold', 'kept') },
    pK2: { speaker: 'narrator', text: 'He says it kindly, which is worse.', next: 'pEnd' },
    pEnd: { text: 'Here, for the walking.', effect: (g) => { g.take('mill_pin'); g.take('sheared_pin'); g.addMarks(15); g.setStage(PIN, 'done'); } },
  },
};

const gauge = (g: GameApi) => g.flag('gaugeChoice') as 'blocked' | 'book' | 'kept' | undefined;

const ned: DialogueTree = {
  start: (g) => (at(g, SALT) === 'ned' ? 'n3' : 'main'),
  nodes: {
    main: {
      text: (g) => {
        const c = gauge(g);
        if (c === 'blocked') return 'Five fingers this morning, and the cut\'s still blocked. Harrowgate sent a man to clear it. I stood on it. He went home.';
        if (c === 'book') return g.stage('gwMoot3') === 'done'
          ? 'Five fingers. My book got read out under the Oak. Sixty years, and that\'s the first time anybody\'s asked to hear it.'
          : 'Five fingers. Ivy Marsh has my book. Tell her it goes back on its nail after.';
        if (c === 'kept') return 'Five fingers. Book says so. Nobody else reads it.';
        return at(g, SALT) === 'done' ? 'Five fingers this morning. The water\'s going where water should go. Not into cows.' : 'Four fingers on the gauge. Six is cows.';
      },
      options: [{ text: 'What happens at six?', next: 'n1', cond: (g) => !at(g, SALT) }, { text: 'Bye.' }],
    },
    n1: { text: 'At six the Wetlings go under, and every cow in the low fields wants to be in somebody\'s kitchen.', next: 'n1b' },
    n1b: { text: 'I salt the ditch mouths every autumn. Keeps the jellies down, so the water drains.', next: 'n2' },
    n2: {
      text: 'Gauge is rising early. I want the mouths salted now. Salt\'s in Joss Wether\'s barn. He\'ll have told you. He tells everyone.',
      options: [{ text: 'I\'ll salt them.', effect: (g) => g.setStage(SALT, 'salt') }, { text: 'Bye.' }],
    },
    n3: { text: 'Salted?', options: [{ text: 'Both mouths. And there\'s a new cut coming down into the ditch from the Pit, running orange.', next: 'n4' }] },
    n4: { text: 'Harrowgate\'s drain. They dug it in the spring, from the lower gallery straight into my ditch. That\'s what the jellies like. Orange water, and nobody minding it.', next: 'n5' },
    n5: { speaker: 'narrator', text: 'He takes a small book out of his coat, swollen with damp, and opens it at a page of pencil marks.', next: 'n6' },
    n6: { text: 'Sixty years of the Wend, my father\'s and mine. Look at this spring. Two fingers a day after rain, where it used to be one. The cut fills the ditch, the ditch backs up, and the Wend has nowhere to go but under the bridge.', next: 'n7' },
    n7: { text: 'I showed Maud in April. She said the bridge needs the rent, and the rent needs the drain. Then she asked me to keep the book to myself. So I have.', next: 'n8' },
    n8: {
      text: 'I could block that cut. A morning with a spade. The lower gallery floods, the Pit stands idle a week, and the rent comes late. Or the book goes to somebody who\'ll read it out. Which?',
      options: [
        { text: 'Block the cut. The Wetlings can\'t wait for a moot.', next: 'nB' },
        { text: 'Give the book to Ivy Marsh. The moot should see it.', next: 'nI', cond: (g) => g.stage('gwMoot3') !== 'done' },
        { text: 'Keep the book, and keep marking it.', next: 'nK' },
      ],
    },
    nB: { speaker: 'narrator', text: 'Noll fetches a spade from the hedge, where it has plainly been waiting since April.', next: 'nB2' },
    nB2: {
      text: 'Harrowgate will send a man to clear it. I\'ll be standing on it. Here, for the salt. Don\'t spend it on Gil Saxby.',
      effect: (g) => { g.setFlag('gaugeChoice', 'blocked'); g.addMarks(15); g.setStage(SALT, 'done'); },
    },
    nI: { text: 'Ivy. Course. She\'s been wanting something to read out under the Oak for forty years.', next: 'nI2' },
    nI2: { speaker: 'narrator', text: 'He hands you the book, and then holds on to it a moment longer.', next: 'nI3' },
    nI3: {
      text: 'It comes back after. I\'ll need it at six. Here, for the salt. Don\'t spend it on Gil Saxby.',
      effect: (g) => { g.give('gauge_book'); g.setFlag('gaugeChoice', 'book'); g.addMarks(15); g.setStage(SALT, 'done'); },
    },
    nK: {
      text: 'Then I\'ll keep marking it, and Maud will keep not reading it. Here, for the salt. Don\'t spend it on Gil Saxby.',
      effect: (g) => { g.setFlag('gaugeChoice', 'kept'); g.addMarks(15); g.setStage(SALT, 'done'); },
    },
  },
};

const tobin: DialogueTree = {
  start: (g) => (at(g, INIT) === 'tobin' ? 'i3' : 'main'),
  nodes: {
    main: {
      text: (g) => {
        const c = g.flag('initials');
        if (c === 'told') return 'I can\'t look at Ruth Ashcroft. I bought eggs off her and I couldn\'t look at her.';
        if (c === 'kept') return 'Dad\'s boring. I knew it.';
        return 'You\'re not from here. Bet you can\'t get up the Lantern.';
      },
      options: [{ text: 'Bet I can.', next: 'i1', cond: (g) => !at(g, INIT) }, { text: 'Bye.' }],
    },
    i1: { text: 'There\'s names cut in the top stones. Everyone who\'s been up. I did mine last year. Dad says he never went up. Everyone\'s dad went up.', next: 'i2' },
    i2: { text: 'Find his. J.W. If it\'s there, I win.', options: [{ text: 'I\'ll look.', effect: (g) => g.setStage(INIT, 'climb') }, { text: 'Bye.' }] },
    i3: {
      text: 'Well? Is it there?',
      options: [
        { text: 'J.W. It\'s there, inside a heart, with R.A.', next: 'i4' },
        { text: 'I couldn\'t find it. Maybe he never went up.', next: 'i6' },
      ],
    },
    i4: { text: 'R.A.? R.A. That\'s Ruth Ashcroft. That\'s Ruth Ashcroft.', next: 'i5' },
    i5: { speaker: 'narrator', text: 'He goes red from the collar up, which takes a while, because he\'s tall for fourteen.', effect: (g) => { g.addMarks(5); g.setFlag('initials', 'told'); g.setStage(INIT, 'done'); } },
    i6: { text: 'Told you. Dad\'s boring.', effect: (g) => { g.addMarks(5); g.setFlag('initials', 'kept'); g.setStage(INIT, 'done'); } },
  },
};

const bess: DialogueTree = {
  start: () => 'main',
  nodes: {
    main: {
      text: 'Charter Post. Ansbury by dark, if the ruts are kind. They\'re never kind.',
      options: [
        { text: 'Anything to deliver round here?', next: 'l1', cond: (g) => !at(g, LETTER) },
        { text: 'Any news on the road?', next: 'news' },
        { text: 'Bye.' },
      ],
    },
    news: {
      text: (g) => (g.stage('storyNotice')
        ? 'The Charter\'s selling the Glass Kirk to Harrowgate, or isn\'t, depending who\'s buying the drinks.'
        : 'Harrowgate carts every day now, both ways. Ore going out, nothing coming back but marks and complaints.'),
    },
    l1: { text: 'One for the Pit. H. Dunmore. From Harrowgate Works, in a hand that presses hard enough to dent the table.', next: 'l2' },
    l2: {
      text: 'Take it up? My horse won\'t do the Pit road. My horse has opinions about the Pit road.',
      options: [{ text: 'I\'ll take it.', effect: (g) => { g.give('corrie_letter'); g.setStage(LETTER, 'deliver'); } }, { text: 'Bye.' }],
    },
  },
};

export const GW_VALE: RegionContent = {
  id: 'greenwake-vale',
  items: [
    { id: 'mill_pin', name: 'Brake pin', kind: 'quest', rarity: 'common', stack: false, value: 0, icon: { shape: 'bar', a: '#c08a42' }, desc: 'Bronze, still faintly warm. A small W is stamped in the head.' },
    { id: 'sheared_pin', name: 'Sheared brake pin', kind: 'quest', rarity: 'common', stack: false, value: 0, icon: { shape: 'bar', a: '#9a8a70' }, desc: 'Two halves of a mill brake pin. The break is grey and grainy, not gold. The head carries the Tolley mark, a hammer over a wave.' },
    { id: 'rock_salt', name: 'Rock salt', kind: 'quest', rarity: 'common', stack: true, value: 0, icon: { shape: 'ore', a: '#e8e4dc', b: '#c8c0b0' }, desc: 'A sack of it, from Joss Wether\'s barn. For the ditch mouths, not for supper.' },
    { id: 'pell_supper', name: 'Pell\'s supper', kind: 'quest', rarity: 'common', stack: false, value: 0, icon: { shape: 'bread', a: '#e8dcc0' }, desc: 'Trout and the heel of a loaf on a Low Water plate, under a cloth. Still warm.' },
    { id: 'pell_creel', name: 'Pell\'s creel', kind: 'collectible', rarity: 'uncommon', stack: false, value: 0, icon: { shape: 'fish', a: '#a8844a' }, desc: 'Old wicker, P.G. burned crooked into the lid. Inside, the long jaw and comb of spine of a pike as long as a man\'s leg.' },
    { id: 'gauge_book', name: 'Noll\'s gauge book', kind: 'quest', rarity: 'common', stack: false, value: 0, icon: { shape: 'bread', a: '#8a7a5a' }, desc: 'Sixty years of the Wend in pencil, two hands, swollen with damp. Every spring since the Pit opened, the marks climb twice as fast.' },
    { id: 'corrie_letter', name: 'Letter for H. Dunmore', kind: 'quest', rarity: 'common', stack: false, value: 0, icon: { shape: 'bread', a: '#e8dcc0' }, desc: 'Addressed to the Pit, in a hand that presses hard. Sealed with candle wax and a thumbprint.' },
    { id: 'moot_hinges', name: 'Moot hall hinges', kind: 'quest', rarity: 'uncommon', stack: false, value: 0, icon: { shape: 'bar', a: '#c08a42' }, desc: 'A pair of bronze hinges, filed smooth. Not a mark on them that Nance didn\'t mean.' },
  ],
  dialogue: { agnes, cass, dunstan, ned, tobin, bess },
  readables: {
    lanternStones: {
      title: 'The top of the Lantern',
      body: 'Names and initials cut into the parapet, dozens of them, some so worn they\'re only dents.\n\nT.W., fresh and deep, last year.\n\nAnd low on the north side, where you\'d have to sit down to cut it: J.W. + R.A., inside a lopsided heart.',
      effect: (g) => { if (at(g, INIT) === 'climb') g.setStage(INIT, 'tobin'); },
    },
  },
  things: [
    {
      id: 'saltSacks', x: 140.5, z: 222.5, label: 'Take salt from the barn', radius: 2.6, when: (g) => at(g, SALT) === 'salt' && !g.has('rock_salt', 2),
      use: (g) => { g.give('rock_salt', 2 - g.count('rock_salt')); g.toast('Two sacks of rock salt from Joss Wether\'s barn. Heavier than they look.'); g.setStage(SALT, 'ditches'); },
    },
    ...(['ditchA', 'ditchB'] as const).map((id, i) => ({
      id, x: i === 0 ? 194.5 : 206.5, z: i === 0 ? 244.5 : 250.5, label: 'Salt the ditch mouth', radius: 2.6,
      when: (g: GameApi) => at(g, SALT) === 'ditches' && !g.flag(id) && killed(g, 'ditch') >= 3 && g.has('rock_salt'),
      use: (g: GameApi) => { g.take('rock_salt'); g.setFlag(id); g.toast(salted(g) >= 2 ? 'You work the salt into the second mouth. Up the ditch, a new cut runs straight down from the Pit\'s hill, ruled like a ledger line, and the water in it is orange.' : 'You work the salt into the mud where the ditch meets the field.'); if (salted(g) >= 2) g.setStage(SALT, 'ned'); },
    })),
    { id: 'lanternStones', x: 68.5, z: 254.5, label: 'Read the names cut in the top stones', radius: 2.6, read: 'lanternStones', when: (g) => !!at(g, INIT) },
    {
      // y: the floor of the hollow behind the falls (measuring from above finds the cliff)
      id: 'oldCreel', x: 94.5, z: 88.5, y: 17, label: 'Look at the ledge at the back', radius: 2.4, when: (g) => !at(g, CREEL) || at(g, CREEL) === 'find',
      use: (g) => { if (g.give('pell_creel')) { g.toast('On a ledge at the back of the hollow, under a skin of dried weed: an old wicker creel with P.G. burned into the lid.'); g.setStage(CREEL, 'pell'); } },
    },
  ],
  spawns: [
    { tag: 'ditch', type: 'jelly', at: [[193, 241], [203, 247], [209, 253]], when: (g) => at(g, SALT) === 'ditches' },
  ],
  quests: {
    [SUP]: {
      id: SUP, name: 'Fourthday Supper', region: 'greenwake', depth: 'short', next: [CREEL, 'find'], walk: { cast: ['agnes', 'pell'], obtain: { cook: [['cooked_trout', 3]] } },
      notes: (_g, s) => {
        if (s === 'bridge') return 'Agnes filled a thirty-first plate for Pell Garrow, who eats his fourthday supper on the bridge. Her father barred him from the Low Water over a fish, sixty years ago.';
        if (s === 'done') return 'Pell Garrow ate his supper on the bridge and told me about the pike: caught in the Spill the summer the Wend went low, hidden behind the falls from Agnes\'s father, and lost there.';
        return 'Agnes Pole at the Low Water has thirty plates on fourthday and no cook. She wants three cooked brown trout. Trout need Fishing 5; the inn\'s hearth is free to use.';
      },
      objectives: (g, s) => (s === 'cook'
        ? [{ text: `Cook brown trout (${Math.min(3, g.count('cooked_trout'))}/3)`, done: g.count('cooked_trout') >= 3, marker: 'dock' }]
        : s === 'agnes' ? [{ text: 'Bring the trout to Agnes Pole', marker: 'agnes' }]
          : s === 'bridge' ? [{ text: 'Take the supper to Pell Garrow on the bridge', marker: 'pell' }] : []),
      advance: (g, s) => (s === 'cook' && g.count('cooked_trout') >= 3 ? 'agnes' : s === 'agnes' && g.count('cooked_trout') < 3 ? 'cook' : null),
      marks: (_g, s): Marks => (!s ? { agnes: '!' } : s === 'agnes' ? { agnes: '?' } : s === 'bridge' ? { pell: '?' } : {}),
    },
    [CLAMP]: {
      id: CLAMP, name: 'The Clamp', region: 'greenwake', depth: 'quest',
      notes: (g, s) => {
        if (s === 'logs') return 'Cass Pudney burns charcoal in Haverwood. Harrowgate buys everything she makes for the smelter at twice what Bram Tolley can pay, and Bram is three sacks behind. She needs four oak logs to burn his.';
        return g.flag('charcoalTo') === 'bram'
          ? 'Harrowgate\'s paper would have bought Cass\'s whole burn so that none went to Bram. She burned the paper and Bram\'s three sacks at the old price. She\'ll be short at the quarter, and she blames me.'
          : 'Cass made her mark on Harrowgate\'s paper, which buys her whole burn so that Bram\'s forge gets none, and paid her rent. Bram understood. Bram knows about rent.';
      },
      objectives: (g, s) => (s === 'logs' ? [{ text: `Bring Cass oak logs (${Math.min(4, g.count('oak_logs'))}/4)`, done: g.count('oak_logs') >= 4, marker: 'cass' }] : []),
      marks: (g, s): Marks => (!s ? { cass: '!' } : s === 'logs' && g.count('oak_logs') >= 4 ? { cass: '?' } : {}),
      walk: { obtain: { logs: [['oak_logs', 4]] } },
    },
    [PIN]: {
      id: PIN, name: 'Brake Pin', region: 'greenwake', depth: 'short',
      notes: (g, s) => {
        if (s === 'bar') return 'Gorse Mill\'s brake pin has sheared, and Dunstan Hay can\'t hold the sails in a wind. The break is grey, and the head has the Tolley mark. He wants a new pin from Nance Tolley, out of a bronze bar.';
        if (s === 'dunstan') return 'Nance made the sheared pin herself, under Bram\'s mark, out of scrap with lead in it. She made the new one and struck a W into the head. She asked me to tell Dunstan that pins wear.';
        if (g.flag('pinTold') === 'told') return 'I told Dunstan the bad pin was Nance\'s. He\'s giving her the mill\'s work, W and all.';
        if (g.flag('pinTold') === 'kept') return 'I told Dunstan pins wear. He thinks Bram is slipping, and the mill\'s work goes to Nance.';
        return 'Gorse Mill can hold its sails again, with Nance Tolley\'s pin.';
      },
      objectives: (g, s) => (s === 'bar'
        ? [{ text: g.has('bronze_bar') ? 'Take the bronze bar to Nance Tolley' : 'Get a bronze bar (smelt copper and tin at the smithy furnace)', marker: g.has('bronze_bar') ? 'wren' : 'furnace' }]
        : s === 'dunstan' ? [{ text: 'Take the pin to Dunstan Hay at Gorse Mill', marker: 'dunstan' }] : []),
      marks: (g, s): Marks => (!s ? { dunstan: '!' } : s === 'bar' && g.has('bronze_bar') ? { wren: '?' } : s === 'dunstan' ? { dunstan: '?' } : {}),
      walk: { obtain: { bar: [['bronze_bar', 1]] } },
    },
    [SALT]: {
      id: SALT, name: 'Six Fingers', region: 'greenwake', depth: 'quest',
      notes: (g, s) => {
        if (s === 'salt') return 'The rain gauge is at four fingers and rising early. At six the Wetlings flood and the cows have to move. Noll Bracken wants the ditch mouths salted now, to keep the mire jellies down so the water drains. The salt is in Joss Wether\'s barn.';
        if (s === 'ditches') return 'I have the salt. Noll says to kill the jellies first, or they sit in the salt and sulk.';
        if (s === 'ned') return 'Both ditch mouths are salted. Up the Wetlings ditch, a new cut comes straight down from the Pit, running orange.';
        const c = g.flag('gaugeChoice');
        if (c === 'blocked') return 'Harrowgate cut a drain from the Pit\'s lower gallery into the Wetlings ditch, and the Wend has been rising twice as fast since. Noll Bracken blocked it with a spade. The lower gallery will flood for a week.';
        if (c === 'book') return 'Noll\'s gauge book shows the Wend rising twice as fast since Harrowgate cut its drain into the Wetlings ditch. He showed Maud in April, and she asked him to keep it quiet. I\'m to take it to Ivy Marsh, for the moot.';
        if (c === 'kept') return 'Noll\'s gauge book shows the Wend rising twice as fast since Harrowgate\'s drain. Maud has seen it. Noll keeps marking it.';
        return 'The Wetlings ditch mouths are salted. Noll Bracken says the water will go somewhere other than the cows.';
      },
      objectives: (g, s) => {
        if (s === 'salt') return [{ text: 'Take salt from Joss Wether\'s barn', marker: 'saltSacks' }];
        if (s === 'ditches') return [
          { text: `Kill the mire jellies at the ditches (${Math.min(3, killed(g, 'ditch'))}/3)`, done: killed(g, 'ditch') >= 3, marker: 'ditchA' },
          { text: `Salt the ditch mouths (${salted(g)}/2)`, done: salted(g) >= 2, marker: g.flag('ditchA') ? 'ditchB' : 'ditchA' },
        ];
        if (s === 'ned') return [{ text: 'Tell Noll Bracken', marker: 'ned' }];
        return [];
      },
      marks: (_g, s): Marks => (!s ? { ned: '!' } : s === 'ned' ? { ned: '?' } : {}),
    },
    [INIT]: {
      id: INIT, name: 'Initials', region: 'greenwake', depth: 'short',
      notes: (g, s) => {
        if (s === 'climb') return 'Tobin Wether bets his father Joss went up the Lantern as a boy and cut his initials in the top stones, like everyone else. Joss says he didn\'t. Tobin wants J.W. found.';
        if (s === 'tobin') return 'J.W. is cut into the top of the Lantern, inside a lopsided heart, with R.A.: Ruth Ashcroft.';
        return g.flag('initials') === 'told' ? 'I told Tobin about the heart. He can\'t look at Ruth Ashcroft.' : 'I told Tobin I couldn\'t find his father\'s initials.';
      },
      objectives: (_g, s) => (s === 'climb' ? [{ text: 'Read the names at the top of the Lantern', marker: 'lanternStones' }] : s === 'tobin' ? [{ text: 'Tell Tobin Wether', marker: 'tobin' }] : []),
      marks: (_g, s): Marks => (!s ? { tobin: '!' } : s === 'tobin' ? { tobin: '?' } : {}),
    },
    [CREEL]: {
      id: CREEL, name: 'The Summer of the Low Water', region: 'greenwake', depth: 'short', walk: { cast: ['agnes', 'pell'] },
      notes: (g, s) => {
        if (s === 'find') return 'Sixty years ago Pell Garrow hid a pike behind Spill Falls, in his creel, to keep it from Agnes\'s father, and never found the ledge again. Her father told the vale Pell had sold it, and barred him from the Low Water.';
        if (s === 'pell') return 'Behind Spill Falls, on a ledge, an old creel with P.G. burned into the lid. Pell Garrow\'s.';
        if (s === 'agnes') return 'There were pike bones in the creel. Agnes\'s father was right that there was a pike, and Pell was right that he never sold it. Pell let me take it to Agnes.';
        const c = g.flag('creelChoice');
        if (c === 'told') return 'Agnes wiped Pell\'s name off the barred slate, in her father\'s hand. The creel hangs over the Low Water\'s hearth, under the sign.';
        if (c === 'kept') return 'Pell kept it quiet: the vale still thinks he sold the Poles\' pike. He asked me to keep the creel, so he wouldn\'t open it every night.';
        return 'Sixty years ago Pell hid a pike behind Spill Falls to keep it from Agnes Pole\'s father, then forgot which ledge. The pike is long gone. Pell let me keep the creel.';
      },
      objectives: (_g, s) => (s === 'find' ? [{ text: 'Search the ledges behind Spill Falls', marker: 'oldCreel' }]
        : s === 'pell' ? [{ text: 'Show the creel to Pell Garrow', marker: 'pell' }]
          : s === 'agnes' ? [{ text: 'Take the creel to Agnes Pole', marker: 'agnes' }] : []),
      marks: (_g, s): Marks => (s === 'pell' ? { pell: '?' } : s === 'agnes' ? { agnes: '?' } : {}),
    },
    [LETTER]: {
      id: LETTER, name: 'Letter for the Foreman', region: 'greenwake', depth: 'short',
      notes: (_g, s) => (s === 'deliver' ? 'Bess Tull, who drives the Charter Post, has a letter from Harrowgate Works for H. Dunmore at Sallow Pit. Her horse won\'t do the Pit road.' : 'The letter was from Corrie Dunmore, Hesk\'s sister, at Harrowgate Works. The Works are sending a weigh-clerk to every pit at quarter day, and a foreman short on his count loses his place, and his gallery is shut.'),
      objectives: (_g, s) => (s === 'deliver' ? [{ text: 'Take the letter to Hesk Dunmore at Sallow Pit', marker: 'hesk' }] : []),
      marks: (_g, s): Marks => (!s ? { bess: '!' } : s === 'deliver' ? { hesk: '?' } : {}),
    },
    [HINGE]: {
      id: HINGE, name: 'Hinges', region: 'greenwake', depth: 'quest',
      notes: (g, s) => {
        const m = g.flag('hingeMark');
        const how = m === 'w' ? 'with her own W struck into both' : m === 'both' ? 'the Tolley wave on one and her W on the other' : 'with the Tolley wave on both';
        if (s === 'bars') return 'Bram\'s ledger has said "Moot hall hinges for M.A. Not started." since spring. Nance wants to make them herself, from two bronze bars.';
        if (s === 'maud') return `Nance made a pair of moot hall hinges, ${how}. Maud should have them, and know who made them.`;
        if (m === 'w') return 'The moot hall door hangs on Nance\'s hinges, with her W on them. Bram went and looked at them, and said "Wren. Well."';
        if (m === 'tolley') return 'The moot hall door hangs on Nance\'s hinges, with the Tolley wave on them. Bram said she could have put her own mark on. She knows.';
        if (m === 'both') return 'The moot hall door hangs on Nance\'s hinges, a wave on one and a W on the other. Maud says they\'re straight. Bram said "well".';
        return 'Maud says Nance\'s hinges are straight, which from Maud is high praise. Bram said "well".';
      },
      objectives: (g, s) => (s === 'bars'
        ? [{ text: `Bring Nance bronze bars (${Math.min(2, g.count('bronze_bar'))}/2)`, done: g.count('bronze_bar') >= 2, marker: g.count('bronze_bar') >= 2 ? 'wren' : 'furnace' }]
        : s === 'maud' ? [{ text: 'Take the hinges to Maud Ashby', marker: 'maud' }] : []),
      marks: (g, s): Marks => (!s && g.stage('fordBell') === 'done' ? { wren: '!' } : s === 'bars' && g.count('bronze_bar') >= 2 ? { wren: '?' } : s === 'maud' ? { maud: '?' } : {}),
      walk: { from: { quests: { fordBell: 'done' }, flags: { bellChoice: 'confess' } }, obtain: { bars: [['bronze_bar', 2]] } },
    },
  },
  hooks: (D) => {
    // ---- Joss: the salt, and the Lantern
    hook(D, 'joss', (g) => (g.flag('initials') === 'told' && !g.flag('gwJossInit') ? 'gwJ1' : undefined), {
      gwJ1: { text: 'Tobin\'s been asking about the Lantern. And about Ruth Ashcroft. I\'m going to have to go and live in the barn with the salt.', effect: (g) => g.setFlag('gwJossInit') },
    });
    hook(D, 'ruth', (g) => (g.flag('initials') === 'told' && !g.flag('gwRuthInit') ? 'gwR1' : undefined), {
      gwR1: { text: 'Joss Wether\'s boy keeps staring at me in the square like I\'ve grown a second head. Do you know anything about that?', options: [{ text: 'No.', next: 'gwR2' }] },
      gwR2: { speaker: 'narrator', text: 'She looks at you for exactly as long as it takes to know you do.', effect: (g) => g.setFlag('gwRuthInit') },
    });

    // ---- Nance: the mill pin, and her hinges
    hook(D, 'wren', (g) => {
      if (at(g, PIN) === 'bar') return g.has('bronze_bar') ? 'gwP1' : 'gwP0';
      if (at(g, PIN) === 'done' && g.flag('pinTold') && !g.flag('gwWrenPin')) return 'gwP9';
      if (at(g, HINGE) === 'bars' && g.count('bronze_bar') >= 2) return 'gwH5';
      if (at(g, HINGE) === 'done' && !g.flag('gwWrenHinge')) return 'gwH9';
      return undefined;
    }, {
      gwP0: { text: 'A pin? For Dunstan? Bring me a bronze bar. Copper and tin, one each, at the furnace. I don\'t make pins out of nothing. I\'m not Uncle Bram.' },
      gwP1: { text: 'A brake pin? For Dunstan? I can do that. Let\'s see the old one.', next: 'gwP2' },
      gwP2: { speaker: 'narrator', text: 'She looks at the grey break for a long time, and then over at Bram at the furnace, and lowers her voice.', next: 'gwP3' },
      gwP3: { text: 'That\'s mine. I turned it. He stamps everything that goes out of here, and I make half of it.', next: 'gwP4' },
      gwP4: { text: 'It was the spring he was short of metal. I made it up out of the scrap box, and there was lead in the scrap. I knew there was.', next: 'gwP5' },
      gwP5: { speaker: 'narrator', text: 'Twenty minutes later there\'s a new pin on the anvil, still warm. She takes a small punch from her apron pocket and strikes a W into the head.', next: 'gwP6' },
      gwP6: { text: 'If this one breaks, it breaks with my name on it.', next: 'gwP7' },
      gwP7: {
        text: 'Don\'t tell Dunstan the old one was mine. Tell him pins wear. Please.',
        effect: (g) => { g.take('bronze_bar'); g.give('mill_pin'); g.setStage(PIN, 'dunstan'); },
      },
      gwP9: {
        text: (g) => (g.flag('pinTold') === 'told'
          ? 'Dunstan came in and ordered six pins. From me. He said the one who owns up gets the work. Uncle Bram heard. He hasn\'t said anything yet. He\'s going to.'
          : 'Dunstan came in and ordered six pins from me, and looked at Uncle Bram like a sick dog. Uncle Bram doesn\'t know why. I do. I\'ve been sick twice.'),
        effect: (g) => g.setFlag('gwWrenPin'),
      },
      gwH1: { text: 'The moot hall hinges. They\'ve been in his ledger since spring: "Not started." I want to start them. Me. On my own.', next: 'gwH2' },
      gwH2: { text: 'Two bronze bars. I\'ll do the rest. I\'ve been doing the rest for two years, and he signs it.', options: [{ text: 'Two bars. I\'ll bring them.', effect: (g) => g.setStage(HINGE, 'bars') }, { text: 'Not now.' }] },
      gwH5: { text: 'Two. Right. Watch. No, don\'t watch.', next: 'gwH6' },
      gwH6: { speaker: 'narrator', text: 'It takes her the afternoon. Bram comes over twice, and both times she says "I know" before he can speak, and both times she\'s right.', next: 'gwH6b' },
      gwH6b: { speaker: 'narrator', text: 'When the pair is filed smooth she picks up a punch, and stops with it over the first hinge.', next: 'gwH6c' },
      gwH6c: { text: 'These go on the moot hall door. The whole vale walks through it. They\'ll still be there when I\'m dead.', next: 'gwH6d' },
      gwH6d: {
        text: (g) => {
          const pin = g.flag('pinTold') === 'kept' ? ' Dunstan thinks Uncle Bram\'s slipping because of my pin. That\'s his mark on my mistake already.' : g.flag('pinTold') === 'told' ? ' Dunstan knows about the pin, and gave me the work anyway.' : '';
          return `The forge mark's the hammer and the wave. His. The W's for Wren. It's what my mam called me, because I whistled at everything.${pin} What goes on them?`;
        },
        options: [
          { text: 'Your W. You made them.', next: 'gwHw' },
          { text: 'The hammer and the wave. It\'s the forge\'s work, and you\'re the forge too.', next: 'gwHt' },
          { text: 'Both. The wave on one, the W on the other.', next: 'gwHb' },
        ],
      },
      gwHw: { speaker: 'narrator', text: 'She strikes the W into both, hard. Across the forge, Bram stops at the bellows and doesn\'t start again for a while.', next: 'gwH7', effect: (g) => g.setFlag('hingeMark', 'w') },
      gwHt: { speaker: 'narrator', text: 'She strikes the hammer and the wave into both, and puts the W punch back in her apron pocket.', next: 'gwH7t', effect: (g) => g.setFlag('hingeMark', 'tolley') },
      gwH7t: { text: 'It\'s his forge. One day it won\'t be.', next: 'gwH7' },
      gwHb: { speaker: 'narrator', text: 'She strikes the wave on one and the W on the other, and laughs at herself for how pleased she is.', next: 'gwH7b', effect: (g) => g.setFlag('hingeMark', 'both') },
      gwH7b: { text: 'One for him and one for me. A door needs two.', next: 'gwH7' },
      gwH7: {
        text: 'Take them to Maud. Tell her who made them. Tell her who made them twice.',
        effect: (g) => { g.take('bronze_bar', 2); g.give('moot_hinges'); g.setStage(HINGE, 'maud'); },
      },
      gwH9: {
        text: (g) => {
          const m = g.flag('hingeMark');
          if (m === 'w') return 'Maud said they\'re straight. Straight! And Uncle Bram went and stood at the moot hall door this morning, looking at the W, for a long time. Then he said "Wren. Well." From him that\'s a parade.';
          if (m === 'tolley') return 'Maud said they\'re straight. Uncle Bram saw his wave on the moot hall door and said "well", and then "you could have put your own on". I said I know. Next ones.';
          if (m === 'both') return 'Maud said they\'re straight. Uncle Bram looked at the door and said "well". Then he said the wave\'s on the side that sticks. It doesn\'t stick. He wanted the last word.';
          return 'Maud said they\'re straight. Straight! Uncle Bram said "well". From him that\'s a parade.';
        },
        effect: (g) => g.setFlag('gwWrenHinge'),
      },
    });
    addOption(D, 'wren', 'main', { text: 'Anything you want to make yourself?', next: 'gwH1', cond: (g) => g.stage('fordBell') === 'done' && !at(g, HINGE) });

    // ---- Maud: the hinges
    hook(D, 'maud', (g) => (at(g, HINGE) === 'maud' ? 'gwMh1' : undefined), {
      gwMh1: { text: 'Hinges. For the moot hall. Bram\'s been promising me those since Lady Day.', options: [{ text: 'Nance made them. On her own.', next: 'gwMh2' }] },
      gwMh2: {
        text: (g) => {
          const m = g.flag('hingeMark');
          if (m === 'w') return 'A W, not the Tolley wave. Then they\'re Nance\'s, and the moot will know it every time somebody opens the door. They\'re straight. That\'s high praise. Ask anyone.';
          if (m === 'both') return 'A wave on one and a W on the other. Two sides to the door, like every moot I\'ve ever sat through. They\'re straight. Tell her I said so.';
          return (['report', 'confess'].includes(String(g.flag('bellChoice')))
            ? 'The Tolley wave, and Nance made them? Then they\'re the first thing out of that forge this year I didn\'t have to ask about twice.'
            : 'The Tolley wave, and Nance made them? Tell her the reeve says they\'re straight. That\'s high praise. Ask anyone.');
        },
        effect: (g) => { g.take('moot_hinges'); g.addMarks(15); g.setStage(HINGE, 'done'); },
      },
    });

    // ---- Bram: what Cass did with the charcoal
    hook(D, 'bram', (g) => (at(g, CLAMP) === 'done' && !g.flag('gwBramCharcoal') && (!g.stage('fordBell') || g.stage('fordBell') === 'done') ? 'gwC1' : undefined), {
      gwC1: {
        text: (g) => (g.flag('charcoalTo') === 'bram'
          ? 'Cass sent three sacks at the old price and said it was your doing. Tell her thank you. No, don\'t. She\'ll charge me for it.'
          : 'Cass sold her burn to Harrowgate. Can\'t blame her. I\'d have done the same. I have done the same.'),
        effect: (g) => g.setFlag('gwBramCharcoal'),
      },
    });

    // ---- Pell: the supper on the bridge, and the creel
    hook(D, 'pell', (g) => {
      if (at(g, SUP) === 'bridge') return 'gwS1';
      if (at(g, CREEL) === 'pell') return 'gwCr1';
      if (g.flag('creelChoice') && !g.flag('gwPellCreel')) return 'gwCr20';
      return undefined;
    }, {
      gwS1: { speaker: 'narrator', text: 'Pell sees the cloth before he sees you.', next: 'gwS2' },
      gwS2: { text: 'Fourthday. She sends it every week. Her father never sent so much as a crust.', next: 'gwS3' },
      gwS3: { speaker: 'narrator', text: 'He eats sitting on the parapet with the plate on his knees, slowly, the way old fishermen eat, as if somebody might take it off him.', options: [{ text: 'What happened with her father?', next: 'gwS4' }] },
      gwS4: { text: 'The summer the Wend went low, you could walk it without wetting your knees. The fish all went down into the pool under Spill Falls to keep cool. And in the Spill there was a pike as long as my leg. My leg then.', next: 'gwS5' },
      gwS5: { text: 'Old Pole had a line in for that pike all summer. I took it in an afternoon, with a frog and some patience. He said it had been on his line first and slipped off, so it was his. He wanted it for his new inn sign.', next: 'gwS6' },
      gwS6: { text: 'So I hid it. Behind the falls, in my creel, in the cold, till he stopped asking. Then the rain came back, and the falls with it, and I couldn\'t get behind them for a month. When I could, I didn\'t know which ledge.', next: 'gwS7' },
      gwS7: { text: 'Old Pole told the vale I\'d sold his pike to a carter off the Crown Road for six marks. He painted one on his sign anyway, twice the size, out of spite. And he chalked me on his slate.', options: [{ text: 'Did you ever look for the creel?', next: 'gwS8' }] },
      gwS8: {
        text: (g) => (at(g, CREEL) === 'done'
          ? 'You found it already, and showed me, empty. So that\'s that. She still sends the plate, and I still eat it out here. We\'re both too old to stop.'
          : 'Every summer for ten years. Then I stopped. If I found it empty, I\'d have to stop looking.'),
        effect: (g) => { g.take('pell_supper'); g.setStage(SUP, 'done'); if (!at(g, CREEL)) g.setStage(CREEL, 'find'); },
        options: [
          { text: 'I found it. It\'s in my pack.', next: 'gwCr1', cond: (g) => at(g, CREEL) === 'pell' },
          { text: 'I\'ll look behind the falls.', cond: (g) => at(g, CREEL) === 'find' },
          { text: 'Enjoy your supper.', cond: (g) => at(g, CREEL) !== 'pell' && at(g, CREEL) !== 'find' },
        ],
      },
      gwCr1: { text: 'That\'s my creel.', next: 'gwCr2' },
      gwCr2: { speaker: 'narrator', text: 'He holds it the way people hold babies they\'re afraid of dropping.', next: 'gwCr3' },
      gwCr3: { speaker: 'narrator', text: 'He opens the lid. Under sixty years of dust and dried weed lies a long jaw, all teeth, and a spine like a comb, from one end of the creel to the other.', next: 'gwCr4' },
      gwCr4: { text: 'Look at the jaw on it. Old Pole always said it was as long as his arm. It was longer.', next: 'gwCr5' },
      gwCr5: { speaker: 'narrator', text: 'He laughs, and then he stops.', next: 'gwCr6' },
      gwCr6: { text: 'So Old Pole was right. There was a pike, and I kept it from him. And I was right: I never sold it. Sixty years, and we were both right, and one of us is dead and the other\'s nearly.', next: 'gwCr7' },
      gwCr7: {
        text: 'Don\'t take it to Agnes. If the vale knows, I\'m not the man who sold Old Pole\'s pike any more. I\'m the old fool who forgot where he put it. A thief gets more respect on a bridge.',
        options: [
          { text: 'Agnes should see it. She\'s been sending you a plate for sixty years.', next: 'gwCrT' },
          { text: 'It\'s yours. Nobody else needs to know.', next: 'gwCrK' },
        ],
      },
      gwCrT: { text: 'She has, hasn\'t she. Every fourthday.', next: 'gwCrT2' },
      gwCrT2: { speaker: 'narrator', text: 'He closes the lid and pushes the creel back across his knees to you, and doesn\'t let go of it straight away.', next: 'gwCrT3' },
      gwCrT3: {
        text: 'Go on, then. Tell her it was longer than her father\'s arm.',
        effect: (g) => { g.addMarks(8); g.setStage(CREEL, 'agnes'); },
      },
      gwCrK: { text: 'Good. Good.', next: 'gwCrK2' },
      gwCrK2: { speaker: 'narrator', text: 'He sits with the creel on his knees and looks across the water at the Low Water\'s sign for a while.', next: 'gwCrK3' },
      gwCrK3: {
        text: 'Keep it for me. No, give it here. No. Keep it. If it\'s in my house, I\'ll open it every night.',
        effect: (g) => { g.addMarks(8); g.setFlag('creelChoice', 'kept'); g.setStage(CREEL, 'done'); },
      },
      gwCr20: {
        text: (g) => (g.flag('creelChoice') === 'told'
          ? 'Agnes put my creel over her hearth, under the sign. Her father\'s pike on that sign is twice the size of mine, and I tell everyone so, every fourthday, at the third table.'
          : 'I sent Agnes\'s plate back with a trout in the cloth. Don\'t say anything. She\'ll think she\'s won.'),
        effect: (g) => g.setFlag('gwPellCreel'),
      },
    });

    // ---- Hesk: the letter from his sister
    hook(D, 'hesk', (g) => (at(g, LETTER) === 'deliver' ? 'gwL1' : undefined), {
      gwL1: { text: 'For me? From the Works?', options: [{ text: 'Hand him the letter.', next: 'gwL2' }] },
      gwL2: { speaker: 'narrator', text: 'He reads it standing up, which he doesn\'t do with company letters.', next: 'gwL3' },
      gwL3: {
        text: (g) => (g.stage('fairPrice') === 'done'
          ? 'Corrie. My sister. She says somebody got one of her lads his pick back, and to tell whoever it was they\'ve a friend at the drift.'
          : 'Corrie. My sister. Roof\'s holding, she says, and they\'re getting props from Hagworm Wood.'),
        next: 'gwL3b',
      },
      gwL3b: { speaker: 'narrator', text: 'He turns the page over, reads the back, and folds it smaller than it needs to be folded.', next: 'gwL3c' },
      gwL3c: {
        text: (g) => (at(g, 'gwCopper') === 'done'
          ? 'And the Works are sending a weigh-clerk round every pit at quarter day. Any foreman short on his count goes. She says don\'t be soft. Well. That\'s seen to, one way or another.'
          : 'And the Works are sending a weigh-clerk round every pit at quarter day. Any foreman short on his count goes, and his gallery\'s shut behind him. She says don\'t be soft. She says it every letter.'),
        next: 'gwL4',
      },
      gwL4: {
        text: 'Thank you. Bess could bring them up herself. Bess never brings them up.',
        effect: (g) => { g.take('corrie_letter'); g.addMarks(6); g.setStage(LETTER, 'done'); },
        // (folded into Under the Counter, village.ts, 2026-12-18: the letter is why he asks you)
        options: [
          { text: 'Something else in it, by your face.', next: 'gwL5', cond: (g) => g.stage('gwHands') === 'done' && !g.stage('gwCopper') },
          { text: 'Bye.' },
        ],
      },
      gwL5: { text: 'A weigh-clerk at quarter day. And my carts coming up light. You\'d better hear the rest.', next: 'gwC1' },
    });
  },
};
