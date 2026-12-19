import type { DialogueTree, DNode, GameApi } from '../../game/api';
import { addOption, at, hook, type Marks } from './kit';
import type { RegionContent } from './types';
import type { QuestDef } from '../quests';
import type { NpcDef } from '../npcs';
import type { ItemDef } from '../items';
import type { WorldThing } from '../places_regional';
import { CALLIS_FLOOR, CALLIS_SPOTS, CALLIS_TOWERS } from '../../world/morrow';

// Three more of Callis's own stories (owner 2026-10-24, "close to 1000 quests"; to the side-quest bar in
// docs/NARRATIVE_STYLE.md). Each is about something only Callis has: its pins, its Market, its stones.
//
// clPins, THE SECOND GRADE (Imma Garriga, who copies the Speaker's letters): her father Ramon, a retired master mason,
// measures the black pins on the Evening Tower's bottom course every day and chalks the widths on the stone. Read the
// chalk: four pins at the north corner carry an old V, and only those are moving. Ramon's crew repinned the tower after
// the big frost forty-one years ago, and the Committee bought eighty pins of second grade (black from the seam's edge,
// with white still in it) to save money; the crew marked them and kept quiet. The order was signed by Jordi Sala, the
// Speaker's father, and Imma's post is the best thing she has. Clara Oms finds the order in the Works' press and gives
// you a copy. Then: into the Committee's open minutes ('open': the city knows, Ramon stands up in the Assembly, Imma
// loses her post), to the Speaker ('quiet': the pins changed by night, the page burnt, Imma promoted, Ramon left
// with nothing to measure), or back to Ramon to choose ('ramon': he tears off the signature and takes his own name to
// the Warden's office; the Committee stops his pension). The Evening Tower, not the Old (which falls in Act VI).
//
// clArch, THE NORTH ARCH (Tomeu Sunyer, warden of the Market): Carme Tort and Mariona Casals have both paid rent on the pitch
// under the Market hall's north arch for thirty years, and this morning threw sardines. The grant at the Hall of the Two
// Stones gives it to the widow Tort and her son's wife, together, while both sell. Pere Coll knows what neither says:
// Lluc, Carme's brother and Mariona's husband, brought the boat in under that arch every morning until the spring storm,
// and the morning after his funeral they were both there at dawn, watching the harbour mouth, and neither has moved
// since. Give it to Carme ('carme'), to Mariona ('roser'), or read them the grant: without his name they both walk off and
// the Market takes it back ('market'); with it, one stall and two women arguing about salt ('both').
//
// clWhite, A PINCH OF WHITE (Isidre Mas, keeper of the Hall): someone is scraping the white stone on the Hall's dais, a
// pinch a week. On the step: a smear of burns cream, which the Assembly's Hospital keeps by the barrel. Nil Font, the
// nurse, stirs it into water for Joana Tous's chest, the skyfarm women's old remedy, and Joana breathes for an hour.
// Laia Serra, the physician, can find no harm in it and didn't stop it. Tell Isidre ('told': the dais railed, Nil
// barred), say you couldn't find out ('kept'), or bring him to Joana's bed ('pair', once Joana has told you): he takes
// the knife, brings the white himself on Sundays, and puts a black pebble in her hand to hold, so she comes down again.

const PINS = 'clPins', ARCH = 'clArch', WHITE = 'clWhite';
const P = CALLIS_SPOTS.plaza, M = CALLIS_SPOTS.market, T = CALLIS_SPOTS.temple, F = CALLIS_FLOOR;
const EV = { x: P.x + CALLIS_TOWERS.evening.dx, z: P.z + CALLIS_TOWERS.evening.dz };
const MONTSE = { x: P.x - 4.5, z: P.z - 15.5 }, RAMON = { x: EV.x + 8.5, z: EV.z - 3.5 }, CHALK = { x: EV.x + 6.2, z: EV.z - 4.5 };
const QUIM = { x: M.x + 0.5, z: M.z + 9.5 }, CARME = { x: M.x - 3.5, z: M.z - 8.5 }, MARIONA = { x: M.x + 4.5, z: M.z - 8.5 };
const STONE = { x: T.x - 1.5, z: T.z - 7.5 };

const towerFell = (g: GameApi) => at(g, 'storyTowerFalls') === 'done';
const said = (g: GameApi) => !!g.flag('clArchAndreu');
const n = (text: DNode['text'], o: Partial<DNode> = {}): DNode => ({ text, ...o });
const narr = (text: DNode['text'], o: Partial<DNode> = {}): DNode => ({ speaker: 'narrator', text, ...o });

// ================================================================ The Second Grade

const montse: DialogueTree = {
  start: (g) => {
    const s = at(g, PINS);
    if (!s) return 'm1';
    if (s === 'done') return 'after';
    if (s === 'ramon' || s === 'chalk' || s === 'truth') return 'w1';
    if (s === 'clara' || s === 'back') return 'w2';
    return 'w3';
  },
  nodes: {
    m1: narr('A woman in her forties in a clerk’s grey, with ink on her second finger and a satchel of the Speaker’s letters. She keeps looking west across the plaza.', { next: 'm2' }),
    m2: n('Imma Garriga. I copy the Speaker’s letters. You’re the one from the Counties who asks questions. Can I ask you one?', { next: 'm3' }),
    m3: n('My father is Ramon Garriga. He was a master mason. He’s seventy-four, and every morning he goes to the Evening Tower with a rule and a stick of chalk.', { next: 'm4' }),
    m4: n((g) => `He measures the black pins on the bottom course, one by one, and writes the numbers on the stone. The Warden’s men wash it off. He writes it again.${towerFell(g) ? ' Since the Old Tower, nobody washes it off. They stand and read it.' : ''}`, { next: 'm5' }),
    m5: n('Children follow him round. He won’t tell me why he does it. He won’t tell me anything. Would you talk to him?', {
      options: [{ text: 'I’ll talk to him.', effect: (g) => g.setStage(PINS, 'ramon') }, { text: 'Not now.' }],
    }),
    w1: n('The Evening Tower, west of the plaza. He’ll be at the north corner. He’s always at the north corner.'),
    w2: n('He’s talked to you. I can tell. You’ve got his look, the one he gets when he’s decided not to tell me something.'),
    w3: n('Is it done, whatever it is? He came home last night and slept till noon. He hasn’t done that in a year.'),
    after: n((g) => {
      const f = g.flag(PINS);
      if (f === 'open') return 'I copy for the harbourmaster now. Tonnage and fish. My father stood up in the Assembly and said his own name. I was proud of him for an hour. Then the Speaker sent for me.';
      if (f === 'quiet') return 'The Speaker has made me his own secretary. He says I’ve earned it. My father’s stopped going to the tower. He sits at home and turns the chalk over in his hands.';
      return 'My father went to the Warden’s office on his own. He won’t say what about. The Committee stopped his pension the next week, and he laughed. I’ve never heard him laugh at money.';
    }),
  },
};

const ramon: DialogueTree = {
  start: (g) => {
    const s = at(g, PINS);
    if (s === 'ramon') return 'r1';
    if (s === 'chalk') return 'rChalk';
    if (s === 'truth') return 't1';
    if (s === 'clara') return 'rClara';
    if (s === 'back') return 'b1';
    if (s === 'minutes' || s === 'speaker') return 'rGone';
    if (s === 'done') return 'after';
    return 'r0';
  },
  nodes: {
    r0: n('Mind the chalk.'),
    r1: narr('An old man, still broad in the shoulders, lays a folding rule across a black pin, reads it, and chalks a number beside it.', { next: 'r2' }),
    r2: n((g) => (towerFell(g)
      ? 'If the Warden’s office sent you, tell them I’ll stop when the tower does. The Old Tower’s gone. This one won’t go the same way while I can hold a rule.'
      : 'If the Warden sent you, tell her I’ll stop when the tower does.'), {
      options: [
        { text: 'Your daughter sent me. Imma’s worried.', next: 'r3' },
        { text: 'What are you measuring?', next: 'r4' },
      ],
    }),
    r3: n('Imma copies the Speaker’s letters. She has a good post, and a pension at the end of it. Imma should worry about Imma.', { next: 'r5' }),
    r4: n('Pins. Black pins. They hold the white down. Somebody should check them, and the Warden has three towers and one boy.', { next: 'r5' }),
    r5: n('Off you go. I’ve a course to finish before the light goes.', { effect: (g) => g.setStage(PINS, 'chalk') }),
    rChalk: n('Still here? Read it if you like. It’s only numbers. Numbers never hurt anyone who didn’t sign them.'),
    t1: n('Back again. You’ve been reading my wall.', {
      options: [{ text: 'The pins with a V cut in them are moving. The others aren’t.', next: 't2' }, { text: 'Never mind.' }],
    }),
    t2: narr('He folds the rule, slowly, one joint at a time, and puts it in his apron.', { next: 't3' }),
    t3: n('Forty-one years ago the big frost cracked the Evening Tower’s pins. My crew repinned the bottom three courses. Twelve men. I’m the last.', { next: 't4' }),
    t4: n('Good black is cut from the heart of the seam. Second grade comes from the edge, with the white still in it. It holds, mostly. It also lifts, a little.', { next: 't5' }),
    t5: n('The Committee bought eighty pins of second grade, to save money. We were told to mark them with a V and say nothing. I marked them.', { next: 't6' }),
    t6: n('Now the white in the walls is settling, and the second grade is going with it. A finger since midsummer. Next summer, two.', {
      options: [{ text: 'Then tell the Warden.', next: 't7' }, { text: 'Why keep quiet now?', next: 't7' }],
    }),
    t7: n('Because the man who signed for the second grade was Jordi Sala. The Speaker’s father. And my daughter copies the Speaker’s letters.', { next: 't8' }),
    t8: n('She’s forty-four, and she’s never had anything as good as that post. I tell the truth, the Speaker’s father is a cheat, and Imma is out by Friday.', { next: 't9' }),
    t9: n('The Works keeps its old books. If the order’s still written down, the Committee will believe paper. It won’t believe an old man with chalk.', { next: 't10' }),
    t10: n('Clara Oms has the books. I can’t ask her. She’d know why. You can.', {
      options: [{ text: 'I’ll ask Clara Oms for the book.', effect: (g) => g.setStage(PINS, 'clara') }],
    }),
    rClara: n('Clara Oms. On the plaza, with the book under her arm. She sees everything and copies half of it.'),
    b1: narr('He reads the copy twice, with his finger under the signature.', { next: 'b2' }),
    b2: n('So it’s still written down. Forty-one years, sitting in a press with the damp.', { next: 'b3' }),
    b3: n('Well. You carried it here. What happens to it?', {
      options: [
        {
          text: 'It goes in the Works Committee’s minutes. Callis should know what holds its towers down.',
          moral: { id: 'clPins:open', a: 4, tr: { honesty: 3, courage: 1 }, rep: { assembly: 2 }, npc: { cl_ramon: 10, cl_imma: -10, benet_sala: -15, clara_oms: 10 }, note: 'Had the second-grade pins in the Evening Tower read into the Works Committee’s minutes, with the Speaker’s father’s name.' },
          effect: (g) => { g.setFlag(PINS, 'open'); g.setStage(PINS, 'minutes'); }, next: 'bO',
        },
        {
          text: 'The Speaker sees it. He changes the pins quietly, and nobody’s name comes out.',
          moral: { id: 'clPins:quiet', a: -2, tr: { loyalty: 2, deception: 2 }, rep: { assembly: 4 }, npc: { benet_sala: 15, cl_imma: 10 }, note: 'Took the record of the Evening Tower’s second-grade pins to the Speaker, to be mended in the night and burnt.' },
          effect: (g) => { g.setFlag(PINS, 'quiet'); g.setStage(PINS, 'speaker'); }, next: 'bQ',
        },
        {
          text: 'It’s yours. You’ve carried it forty years. You choose.',
          moral: { id: 'clPins:ramon', a: 3, tr: { compassion: 2, generosity: 1 }, npc: { cl_ramon: 25 }, note: 'Gave a Callis mason the proof of his forty-year silence, and let him decide what to do with it.' },
          effect: (g) => { g.setFlag(PINS, 'ramon'); g.take('cl_pinpage', 1); }, next: 'bR',
        },
      ],
    }),
    bO: n('Then I’ll stand up when they read it, and say I set them. Imma will hear it from somebody before she hears it from me. That’s the worst of it.'),
    bQ: n('The Speaker. Yes. He’ll see to it. He sees to everything. I hope he’s quick.'),
    bR: narr('He tears the copy just above the signature and holds the strip to the lamp. He watches it burn to his fingers.', { next: 'bR2' }),
    bR2: n('I’ll take my own name and my four Vs to the Warden’s office. Jordi Sala’s been dead nine years. Let him stay that way.', { next: 'bR3' }),
    bR3: n('They’ll change the pins. Thank you. Nobody’s let me choose anything about this tower in forty years.', { effect: (g) => { g.addMarks(90); g.setStage(PINS, 'done'); } }),
    rGone: n('Go on, then. I’ll be here. I’m always here.'),
    after: n((g) => {
      const f = g.flag(PINS);
      if (f === 'open') return 'They read it out on Tuesday. I stood up and said, I set them. The Speaker didn’t look at me. Imma did.';
      if (f === 'quiet') return 'They changed the pins in the night. I heard the hammers from my bed. I can stop measuring now. I don’t know what to do with my hands.';
      return 'Pension’s stopped. Forty years’ silence costs forty years’ pay, the Committee says. Fair. Imma doesn’t know why. Keep it that way.';
    }),
  },
};

const claraNodes: Record<string, DNode> = {
  pc1: n('The Works books from the year of the big frost? They’re in the Committee’s press, under forty years of other years.', { next: 'pc2' }),
  pc2: narr('She’s gone a long while. She comes back with a book in grey boards, damp at one corner, and opens it on her arm.', { next: 'pc3' }),
  pc3: n('The Evening Tower, the frost repair. Eighty pins, second grade, at the Committee’s direction. Signed J. Sala, for the Works.', { next: 'pc4' }),
  pc4: n('You know whose father that was.', { options: [{ text: 'I know.', next: 'pc5' }] }),
  pc5: n('I copy what I’m given. This is a copy. The book goes back in the press, and whoever asks for it next gets a copy too.', { effect: (g) => { g.give('cl_pinpage', 1); g.setStage(PINS, 'back'); } }),
  pm1: narr('Clara takes the copy, reads it once, and turns to a clean page in the minutes.', { next: 'pm2' }),
  pm2: n('Item nine. Eighty pins, second grade, the Evening Tower, the frost repair. J. Sala, for the Works. To be read at the next sitting and posted on the board.', { next: 'pm3' }),
  pm3: n('That’s the Speaker’s father in the minutes, in my hand. I’ve written worse. I can’t think when.', { effect: (g) => { g.take('cl_pinpage', 1); g.addMarks(90); g.setStage(PINS, 'done'); } }),
};

const benetNodes: Record<string, DNode> = {
  ps1: narr('The Speaker reads the copy. He reads the signature twice, the way Ramon did.', { next: 'ps2' }),
  ps2: n('My father. He kept the Works going on half what it needed, for twenty years. I was proud of that, as a boy.', { next: 'ps3' }),
  ps3: n('Jaume Roig will cut eighty pins by the new moon. They go in at night. Nobody’s name goes anywhere.', { next: 'ps4' }),
  ps4: narr('He holds the copy to the lamp until it catches, and drops it in the cold grate.', { next: 'ps5' }),
  ps5: n('The Assembly owes you a favour. I’ll remember it longer than the Assembly will.', { effect: (g) => { g.take('cl_pinpage', 1); g.addMarks(140); g.setStage(PINS, 'done'); } }),
};

// ================================================================ The North Arch

const quim: DialogueTree = {
  start: (g) => {
    const s = at(g, ARCH);
    if (!s) return 'q1';
    if (s === 'women') return 'qW';
    if (s === 'grant') return 'qG';
    if (s === 'arch') return 'a1';
    return 'after';
  },
  nodes: {
    q1: narr('A round man with a brass balance on a strap round his neck, standing between the Market hall and the stalls like someone keeping two dogs apart.', { next: 'q2' }),
    q2: n('Tomeu Sunyer, warden of the Market. I keep the weights honest and the pitches let. All the pitches but one.', { next: 'q3' }),
    q3: n('The north arch. Carme Tort says it’s hers. Mariona Casals says it’s hers. Both pay me the rent for it, every week, and have for thirty years.', { next: 'q4' }),
    q4: n('I’ve never cashed either. I keep them in a drawer. It’s a big drawer now.', { next: 'q5' }),
    q5: n('This morning it was sardines. Thrown. One hit the Assembly’s inspector of weights. In the ear.', { next: 'q6' }),
    q6: n('The Market’s grants are older than the Assembly, and the Hall of the Two Stones keeps them. Talk to the women first. Then get the grant read. Please.', {
      options: [{ text: 'I’ll talk to them.', effect: (g) => g.setStage(ARCH, 'women') }, { text: 'Not now.' }],
    }),
    qW: n('Carme to the left of the arch, Mariona to the right. Don’t stand between them.'),
    qG: n('The Hall of the Two Stones, over the river. Isidre Mas keeps the grants. He won’t let me near them. I lose things.'),
    a1: n('You’ve the grant? Then read it to them. Both of them. I’ll stand behind you. A good way behind you.', { next: 'a2' }),
    a2: narr('Carme and Mariona come to the arch from either side, wiping their hands, and stop a pitch-width apart.', { next: 'a3' }),
    a3: n('Well? Read it.', { as: 'cl_carme', next: 'a4' }),
    a4: n('Read it slowly. She can’t follow fast.', { as: 'cl_mariona', next: 'a5' }),
    a5: n('I’ll put you in the harbour.', {
      as: 'cl_carme',
      options: [
        {
          text: 'By blood, the pitch is Carme’s. Her mother stood here forty years.',
          moral: { id: 'clArch:carme', tr: { loyalty: 1 }, npc: { cl_carme: 15, cl_mariona: -20 } },
          effect: (g) => g.setFlag(ARCH, 'carme'), next: 'c1',
        },
        {
          text: 'The grant names the son’s wife. The pitch is Mariona’s.',
          moral: { id: 'clArch:roser', tr: { honesty: 1 }, npc: { cl_mariona: 15, cl_carme: -20 } },
          effect: (g) => g.setFlag(ARCH, 'roser'), next: 'r1',
        },
        {
          text: 'It says together, while both of you sell. Or it goes back to the Market.',
          cond: (g) => !said(g),
          moral: { id: 'clArch:market', npc: { cl_carme: -10, cl_mariona: -10 } },
          effect: (g) => g.setFlag(ARCH, 'market'), next: 'k1',
        },
        {
          text: 'It says together, while both of you sell. And it was Lluc’s arch too.',
          cond: said,
          moral: { id: 'clArch:both', a: 3, tr: { compassion: 2 }, npc: { cl_carme: 20, cl_mariona: 20, cl_tomeu: 15 }, note: 'Settled thirty years of quarrel over the north arch pitch in the Callis Market, and said the drowned man’s name.' },
          effect: (g) => g.setFlag(ARCH, 'both'), next: 'h1',
        },
      ],
    }),
    c1: n('Blood. Of course. Eleven years I was a Tort, and nobody remembers but me.', { as: 'cl_mariona', next: 'c2' }),
    c2: narr('Mariona packs her baskets without a word and carries them to the far end of the Market, by the tannery wall.', { next: 'c3' }),
    c3: n('Good.', { as: 'cl_carme', next: 'c4' }),
    c4: narr('Carme doesn’t sell much that morning. She keeps looking at the far end.', { next: 'end' }),
    r1: n('The son’s wife. She was his wife eleven years. I was his sister thirty-one.', { as: 'cl_carme', next: 'r2' }),
    r2: narr('Carme tips her sardines back into the barrel, swings the barrel onto her shoulder, and walks out of the Market.', { next: 'r3' }),
    r3: n('She’ll sell from her doorstep on Tanners’ Stair. She always said she would. I thought it was a threat.', { next: 'end' }),
    k1: n('Together? With her?', { as: 'cl_carme', next: 'k2' }),
    k2: n('I’d sooner sell from a rowing boat.', { as: 'cl_mariona', next: 'k3' }),
    k3: narr('They walk off in opposite directions. By noon Tomeu has let the arch to a man selling ribbons.', { next: 'k4' }),
    k4: n('Ribbons. Under the north arch. My grandmother would have spat.', { next: 'end' }),
    h1: narr('Nobody says anything. A gull lands on the arch and thinks better of it.', { next: 'h2' }),
    h2: n('He brought the boat in under this arch every morning. You can see the harbour mouth through it, if you stand just here.', { as: 'cl_mariona', next: 'h3' }),
    h3: n('The morning after we buried him, I came at dawn to watch for the boat. Out of habit. She was already here.', { as: 'cl_carme', next: 'h4' }),
    h4: n('I thought, if I move, I’ve stopped waiting. So I didn’t move. Thirty years.', { as: 'cl_mariona', next: 'h5' }),
    h5: n('Your sardines are still yesterday’s.', { as: 'cl_carme', next: 'h6' }),
    h6: n('So were his. He never once beat the bell.', { as: 'cl_mariona', next: 'h7' }),
    h7: narr('Carme laughs first, which she will deny. By noon there is one stall under the north arch, with two women behind it arguing about salt.', { next: 'h8' }),
    h8: n('Thirty years of rent, twice over. I’ll have to give it all back. I’m going to need a bigger purse.', { next: 'end' }),
    end: n('There. Settled. Here’s for your trouble, out of the drawer.', { effect: (g) => { g.take('cl_grant', 1); g.addMarks(70); g.setStage(ARCH, 'done'); } }),
    after: n((g) => {
      const f = g.flag(ARCH);
      if (f === 'both') return 'One stall, two women, one argument, all day. The inspector of weights won’t come within ten yards. I call that peace.';
      if (f === 'market') return 'The ribbon man’s doing well. Nobody stands under the arch at dawn any more. I hadn’t noticed anyone did, till they stopped.';
      return 'One rent a week for the north arch now. I cashed it. It felt like stealing.';
    }),
  },
};

const carme: DialogueTree = {
  start: (g) => {
    const s = at(g, ARCH);
    if (s === 'women' && !g.flag('clArchC')) return 'c1';
    if (s === 'done') return 'after';
    return 'c0';
  },
  nodes: {
    c0: n('Carme Tort. Sardines, anchovies and the truth, all fresh. Buy something or stop blocking the light.'),
    c1: narr('A tall woman with forearms like a rower’s, gutting sardines with her thumbnail and glaring across the arch.', { next: 'c2' }),
    c2: n('The north arch? It was my mother’s pitch. Forty years she stood under it, in the shade at noon, with the best fish on the coast.', { next: 'c3' }),
    c3: n('Mariona Casals married into the family for eleven years. She thinks that makes her a Tort. It makes her a Casals who knows where we keep the salt.', { next: 'c4' }),
    c4: n('Her sardines are yesterday’s. Smell them. No, don’t. You’ll be sick on my shoes.', {
      effect: (g) => g.setFlag('clArchC', 1),
      options: [{ text: 'Why this arch? Any pitch sells fish.', next: 'c5' }, { text: 'Thank you, Carme.' }],
    }),
    c5: n('It’s the north arch. It’s ours. Some things don’t need a reason.'),
    after: n((g) => {
      const f = g.flag(ARCH);
      const pins = g.flag(PINS) === 'open' ? ' And did you hear about the Speaker’s father? Eighty pins, second grade! I always said that family had a bit of edge-of-the-seam in it.' : '';
      if (f === 'both') return `She still can’t salt an anchovy.${pins}`;
      if (f === 'carme') return `It’s quiet. Good. Quiet is good.${pins}`;
      if (f === 'roser') return `Tanners’ Stair. Better light, worse smell. I sell more, if you want to know.${pins}`;
      return `Ribbons! Under my mother’s arch!${pins}`;
    }),
  },
};

const roser: DialogueTree = {
  start: (g) => {
    const s = at(g, ARCH);
    if (s === 'women' && !g.flag('clArchR')) return 'r1';
    if (s === 'done') return 'after';
    return 'r0';
  },
  nodes: {
    r0: n('Mariona Casals. Casals, not Tort. Anchovies in oil, if you want something that keeps.'),
    r1: narr('A small, neat woman in black, laying anchovies in a dish in rows as straight as pins.', { next: 'r2' }),
    r2: n('I went back to my own name. The pitch was given to me by Carme’s mother, with her own mouth. I was standing right there.', { next: 'r3' }),
    r3: n('Carme was in the privy. She’s been in the privy, in a manner of speaking, for thirty years.', { next: 'r4' }),
    r4: n('Ask anyone who was there. Most of them are dead. That isn’t my fault either.', { effect: (g) => g.setFlag('clArchR', 1) }),
    after: n((g) => {
      const f = g.flag(ARCH);
      if (f === 'both') return 'She still can’t gut a sardine without talking to it. He used to do that too.';
      if (f === 'roser') return 'The arch is mine. I watch the harbour mouth on my own now. It was easier with somebody to hate.';
      if (f === 'carme') return 'The tannery end. The fish sell. Everything sells, in the end.';
      return 'Ribbons. Well. Nobody fights over ribbons.';
    }),
  },
};

const pereNodes: Record<string, DNode> = {
  pa1: n('Lluc. Carme’s brother, Mariona’s husband. He brought the Tort boat in under that arch every morning and sold off the stones.', { next: 'pa2' }),
  pa2: n('Thirty years ago, the spring storm. Every boat came in but his.', { next: 'pa3' }),
  pa3: n('The morning after the funeral they were both under the arch at dawn. Neither would move. Neither has.', { next: 'pa4' }),
  pa4: n('Neither of them will say his name. So the whole Market doesn’t. You get used to it. You shouldn’t.', { effect: (g) => g.setFlag('clArchAndreu', 1) }),
};

// ================================================================ A Pinch of White

const isidreNodes: Record<string, DNode> = {
  ig1: n('Tomeu does? Tomeu lost the Market’s weights in a card game once. Then won them back. Then lost them again.', { next: 'ig2' }),
  ig2: narr('He unlocks a chest under the benches and finds the sheet without looking, as if he’d known someone would ask this year.', { next: 'ig3' }),
  ig3: n('The north arch. To the widow Tort and the wife of her son, together, while both of them sell. If either leaves off, it goes back to the Market.', { next: 'ig4' }),
  ig4: n('Together is underlined. Twice. Old Dolça Tort knew those two. Take a copy, and tell me the answer one day.', { effect: (g) => { g.give('cl_grant', 1); g.setStage(ARCH, 'arch'); } }),
  w1: n('You see a great deal, for a visitor. Yes.', { next: 'w2' }),
  w2: narr('He takes you up to the dais and shows you the white stone. One side is scored with fine, fresh scratches, a hand’s width across.', { next: 'w3' }),
  w3: n('Someone takes a little every week. A pinch. Not enough to see unless you dust the dais. I dust the dais. Nobody else does.', { next: 'w4' }),
  w4: n('The white lifts. Every child in Callis knows that. What anyone wants with a pinch of it, I can’t think.', { next: 'w5' }),
  w5: n('Will you find out who? Quietly. This is a Hall, not a watch-house.', {
    options: [{ text: 'I’ll find out.', effect: (g) => g.setStage(WHITE, 'stone') }, { text: 'Not now.' }],
  }),
  wi1: n('Well? Who is it?', {
    options: [
      {
        text: 'The nurse at the Assembly’s Hospital, Nil Font. It’s for a dying woman’s chest.',
        moral: { id: 'clWhite:told', a: 1, tr: { honesty: 2 }, npc: { isidre_mas: 10, inf_nil: -20 }, note: 'Told the keeper of the Hall of the Two Stones that the hospital’s nurse was taking the white for a patient.' },
        effect: (g) => g.setFlag(WHITE, 'told'), next: 'wT1',
      },
      {
        text: 'I couldn’t find out.',
        moral: { id: 'clWhite:kept', tr: { deception: 2, compassion: 1 }, npc: { inf_nil: 15 } },
        effect: (g) => g.setFlag(WHITE, 'kept'), next: 'wK1',
      },
      {
        text: 'Come to the hospital with me. See who it’s for.',
        cond: (g) => !!g.flag('clWhiteJoana'),
        moral: { id: 'clWhite:pair', a: 5, tr: { compassion: 3, honesty: 1 }, npc: { isidre_mas: 15, inf_nil: 20, inf_joana: 20 }, note: 'Brought the keeper of the Hall of the Two Stones to the bedside the white was being taken for.' },
        effect: (g) => g.setFlag(WHITE, 'pair'), next: 'wP1',
      },
    ],
  }),
  wT1: n('A dying woman. And a pinch from the Hall’s stone every week, behind my back, by somebody who sits in my benches and prays.', { next: 'wT2' }),
  wT2: n('I’ll rail the dais and write to the Assembly. She won’t come in here again. The stones aren’t medicine. They’re a promise.', { next: 'wEnd' }),
  wK1: n('No? Then I’ll keep dusting. Somebody always tells me, sooner or later. Usually the dust.', { next: 'wEnd' }),
  wP1: narr('Isidre comes over the river with you and stands at the foot of Joana Tous’s bed, hands behind his back. Nil Font doesn’t look up.', { next: 'wP2' }),
  wP2: n('Isidre Mas. You named my sister’s boy at the Hall, and dropped him.', { as: 'inf_joana', next: 'wP3' }),
  wP3: n('I did not drop him. He was wet. There’s a difference.', { next: 'wP4' }),
  wP4: narr('He sits on the end of the bed. After a while he holds out his hand to Nil, and she gives him a little knife with a horn handle.', { next: 'wP5' }),
  wP5: n('If the Hall’s white is to be taken, the Hall gives it. Sundays, after the evening reading. I’ll bring it myself.', { next: 'wP6' }),
  wP6: narr('From his pocket he takes a black pebble, worn smooth, and folds Joana’s fingers round it.', { next: 'wP7' }),
  wP7: n('The white alone goes up and never comes down. The builders never set one without the other. Hold the black while you breathe. Then you come down again.', { next: 'wP8' }),
  wP8: n('Every Sunday? You’ll bore me to death before my chest does.', { as: 'inf_joana', next: 'wP9' }),
  wP9: n('Then we’ll find out which is quicker.', { next: 'wEnd' }),
  wEnd: n('Thank you. Here, for the Hall’s trouble and yours.', { effect: (g) => { g.addMarks(80); g.setStage(WHITE, 'done'); } }),
  wAfter: n((g) => {
    const f = g.flag(WHITE);
    if (f === 'told') return 'The dais has a rail now. Nobody scrapes it. Nobody sits by it either. I hadn’t noticed people used to.';
    if (f === 'kept') return 'Smaller pinches, lately. Almost polite. I’ve started leaving the blade side facing the door.';
    return 'Sundays I sit with Joana Tous. She cheats at cards and says it’s the white. It isn’t.';
  }),
};

const nilNodes: Record<string, DNode> = {
  wn1: n('Have they. I’ve a ward to run. If you want a chapel, the Hall’s over the river.', { next: 'wn2' }),
  wn2: narr('She goes on folding linen. She folds the same sheet twice.', { next: 'wn3' }),
  wn3: n('Ask my patients, if you like. They’ll tell you the soup’s cold and the physician’s rude. Both true.', { effect: (g) => g.setFlag('clWhiteNil', 1) }),
  wn10: narr('Nil puts the sheet down. From her apron she takes a little knife with a horn handle and lays it on the linen between you.', { next: 'wn11' }),
  wn11: n('My mother’s people farm the skyfarms, on the Sunder. Up there the old women stir a grain of white into water for a bad chest.', { next: 'wn12' }),
  wn12: n('It lifts them, they say. It does. I’ve watched it. An hour, two, and she breathes like you and me.', { next: 'wn13' }),
  wn13: n('The Assembly voted for a hospital, then a physician, then a year later for medicines. They’ll vote for the next ones a year after she’s dead.', { next: 'wn14' }),
  wn14: n('So I take a pinch a week, and put the knife back in my apron, and go home and pray as if that makes it better.', { next: 'wn15' }),
  wn15: n('Tell Isidre, or don’t. I won’t stop unless somebody stops me.', { effect: (g) => g.setStage(WHITE, 'isidre') }),
};

const joanaNodes: Record<string, DNode> = {
  wj1: n('Better. Since the spring. Nil brings me a spoon of water at night that tastes of chalk.', { next: 'wj2' }),
  wj2: n('Then for an hour I breathe like a girl. Light. I could float off the bed, nearly.', { next: 'wj3' }),
  wj3: n('Don’t tell the physician. Nil said not to. She’s a good girl. She sits with me when the ward’s asleep.', { effect: (g) => { g.setFlag('clWhiteJoana', 1); if (at(g, WHITE) === 'ward') g.setStage(WHITE, 'nil'); } }),
  wjA: n((g) => {
    const f = g.flag(WHITE);
    if (f === 'pair') return 'Sundays he brings the spoon, and I hold his pebble, and I breathe. Then he loses at cards and calls it the will of the stones.';
    if (f === 'told') return 'Nil doesn’t bring the water any more. She sits with me just the same. The nights are long.';
    return 'Still the spoon at night. Still the hour. I don’t ask where it comes from. At my age you don’t ask.';
  }),
};

const laiaNodes: Record<string, DNode> = {
  wl1: n('The white? In water?', { next: 'wl2' }),
  wl2: narr('She looks across the ward at Joana Tous, then at Nil, and doesn’t ask.', { next: 'wl3' }),
  wl3: n('I can’t find any harm in it. I can’t find what it does either, except that she sleeps. I didn’t give it. I didn’t stop it. I’d say both.', { effect: (g) => g.setFlag('clWhiteLaia', 1) }),
};

// ================================================================ The quests

const quests: Record<string, QuestDef> = {
  [PINS]: {
    id: PINS, name: 'The Second Grade', region: 'callis', depth: 'quest',
    notes: (g, s) => {
      if (s === 'ramon') return 'Imma Garriga copies the Speaker’s letters. Her father Ramon, a retired master mason, measures the Evening Tower’s black pins every day and chalks the numbers on the stone. He won’t tell her why.';
      if (s === 'chalk') return 'Ramon Garriga won’t say what he’s measuring, but he chalks it all on the Evening Tower. Read the chalk.';
      if (s === 'truth') return 'Four pins at the Evening Tower’s north corner have an old V cut into the black, and only those four are moving. Ask Ramon about them.';
      if (s === 'clara') return 'Ramon’s crew repinned the Evening Tower after the big frost, forty-one years ago, and the Committee bought eighty pins of second grade to save money. The man who signed for them was Jordi Sala, the Speaker’s father. Clara Oms keeps the Works’ old books.';
      if (s === 'back') return 'Clara Oms found the order and gave me a copy: eighty pins, second grade, signed J. Sala. Take it to Ramon.';
      if (s === 'minutes') return 'The copy goes into the Works Committee’s minutes. Give it to Clara Oms.';
      if (s === 'speaker') return 'The copy goes to the Speaker, Benet Sala, to have the pins changed quietly.';
      const f = g.flag(PINS);
      return f === 'open' ? 'The second-grade pins were read into the Committee’s minutes, with the Speaker’s father’s name. Ramon stood up and said he set them. Imma lost her post.'
        : f === 'quiet' ? 'The Speaker burnt the copy and had the pins changed in the night. Imma is his secretary now. Ramon has nothing left to measure.'
        : 'Ramon burnt the signature and took his own name to the Warden’s office. The pins are being changed. The Committee stopped his pension.';
    },
    objectives: (_g, s) => (s === 'ramon' ? [{ text: 'Talk to Ramon Garriga at the Evening Tower', marker: 'cl_ramon' }]
      : s === 'chalk' ? [{ text: 'Read Ramon’s chalk on the Evening Tower', marker: 'clChalk' }]
      : s === 'truth' ? [{ text: 'Ask Ramon about the pins marked with a V', marker: 'cl_ramon' }]
      : s === 'clara' ? [{ text: 'Ask Clara Oms for the Works book from the big frost', marker: 'clara_oms' }]
      : s === 'back' ? [{ text: 'Take the copy to Ramon Garriga', marker: 'cl_ramon' }]
      : s === 'minutes' ? [{ text: 'Give the copy to Clara Oms for the minutes', marker: 'clara_oms' }]
      : s === 'speaker' ? [{ text: 'Give the copy to the Speaker, Benet Sala', marker: 'benet_sala' }] : []),
    marks: (_g, s): Marks => (!s ? { cl_imma: '!' } : s === 'ramon' || s === 'truth' || s === 'back' ? { cl_ramon: '?' } : s === 'clara' || s === 'minutes' ? { clara_oms: '?' } : s === 'speaker' ? { benet_sala: '?' } : {}),
    walk: { cast: ['cl_imma', 'cl_ramon', 'clara_oms', 'benet_sala'] },
  },
  [ARCH]: {
    id: ARCH, name: 'The North Arch', region: 'callis', depth: 'quest',
    notes: (g, s) => {
      if (s === 'women') return 'Carme Tort and Mariona Casals have both paid rent on the pitch under the Market hall’s north arch for thirty years. This morning they threw sardines. Tomeu Sunyer, the warden, wants it settled. Hear them both.';
      if (s === 'grant') return 'Each says the pitch was given to her. The Market’s grants are kept at the Hall of the Two Stones, by Isidre Mas.';
      if (s === 'arch') return 'The grant gives the north arch to the widow Tort and her son’s wife, together, while both of them sell. Take it to Tomeu Sunyer and settle it.';
      const f = g.flag(ARCH);
      return f === 'both' ? 'I said Lluc’s name under the north arch. There is one stall there now, and two women behind it arguing about salt.'
        : f === 'carme' ? 'The north arch is Carme’s. Mariona sells at the tannery end.'
        : f === 'roser' ? 'The north arch is Mariona’s. Carme sells from her doorstep on Tanners’ Stair.'
        : 'They both walked off. The north arch is let to a man selling ribbons.';
    },
    objectives: (g, s) => (s === 'women' ? [
      { text: 'Hear Carme Tort', done: !!g.flag('clArchC'), marker: 'cl_carme' },
      { text: 'Hear Mariona Casals', done: !!g.flag('clArchR'), marker: 'cl_mariona' },
    ] : s === 'grant' ? [{ text: 'Ask Isidre Mas at the Hall of the Two Stones for the grant', marker: 'isidre_mas' }]
      : s === 'arch' ? [{ text: 'Settle the north arch with Tomeu Sunyer', marker: 'cl_tomeu' }] : []),
    advance: (g, s) => (s === 'women' && g.flag('clArchC') && g.flag('clArchR') ? 'grant' : null),
    marks: (g, s): Marks => (!s ? { cl_tomeu: '!' } : s === 'women' ? { ...(g.flag('clArchC') ? {} : { cl_carme: '?' as const }), ...(g.flag('clArchR') ? {} : { cl_mariona: '?' as const }) }
      : s === 'grant' ? { isidre_mas: '?' } : s === 'arch' ? { cl_tomeu: '?' } : {}),
    walk: { cast: ['cl_tomeu', 'cl_carme', 'cl_mariona', 'pere_coll', 'isidre_mas'] },
  },
  [WHITE]: {
    id: WHITE, name: 'A Pinch of White', region: 'callis', depth: 'quest',
    notes: (g, s) => {
      if (s === 'stone') return 'Someone is scraping the white stone on the dais of the Hall of the Two Stones, a pinch a week. Isidre Mas wants to know who, quietly. Look at the stone.';
      if (s === 'ward') return 'Fine scratches, made with a small blade, and a smear of burns cream on the step: lavender and lard. The Assembly’s Hospital keeps it by the barrel.';
      if (s === 'nil') return 'Joana Tous, on the hospital ward, says Nil Font the nurse brings her water at night that tastes of chalk, and then she can breathe. Talk to Nil.';
      if (s === 'isidre') return 'Nil Font takes a pinch of the white each week for Joana’s chest, the skyfarm women’s old remedy. Tell Isidre Mas what I found, or don’t.';
      const f = g.flag(WHITE);
      return f === 'pair' ? 'Isidre took Nil’s knife, and brings the white to Joana himself on Sundays, with a black pebble for her to hold.'
        : f === 'told' ? 'I told Isidre. The dais is railed, and Nil Font won’t go into the Hall again.'
        : 'I told Isidre I couldn’t find out. The pinches go on.';
    },
    objectives: (g, s) => (s === 'stone' ? [{ text: 'Look at the white stone on the Hall’s dais', marker: 'clWhiteStone' }]
      : s === 'ward' ? [
        { text: 'Ask at the Assembly’s Hospital', done: !!g.flag('clWhiteNil'), marker: 'inf_nil' },
        { text: 'Talk to Joana Tous on the ward', marker: 'inf_joana' },
      ] : s === 'nil' ? [{ text: 'Talk to Nil Font', marker: 'inf_nil' }]
      : s === 'isidre' ? [{ text: 'Tell Isidre Mas what you found', marker: 'isidre_mas' }] : []),
    marks: (_g, s): Marks => (!s ? { isidre_mas: '!' } : s === 'ward' ? { inf_joana: '?' } : s === 'nil' ? { inf_nil: '?' } : s === 'isidre' ? { isidre_mas: '?' } : {}),
    walk: { cast: ['isidre_mas', 'inf_nil', 'inf_joana', 'inf_laia'] },
  },
};

const things: WorldThing[] = [
  { land: 'morrow', id: 'clChalk', x: CHALK.x, z: CHALK.z, y: F, label: 'Read the chalk on the tower', radius: 2.4, look: 'none',
    when: (g) => at(g, PINS) === 'chalk',
    use: (g) => { g.setStage(PINS, 'truth'); g.toast('Chalked widths by every pin. Most are steady since midsummer. Four at the north corner carry an old cut V, and only those grow, week by week.'); } },
  { land: 'morrow', id: 'clWhiteStone', x: STONE.x, z: STONE.z, y: F + T.rise, label: 'Look at the white stone', radius: 2.2, look: 'none',
    when: (g) => at(g, WHITE) === 'stone',
    use: (g) => { g.setStage(WHITE, 'ward'); g.toast('Fine blade scratches. On the step, white grains and a greasy smear of lavender and lard: burns cream. The Assembly’s Hospital keeps it by the barrel.'); } },
];

const LOOK_CALLIS = { skin: '#c8946a', eyes: '#3a2a1e', boots: '#2a1e14' };
const NPCS: NpcDef[] = [
  { land: 'morrow', id: 'cl_imma', name: 'Imma Garriga', title: 'Copies the Speaker’s letters', look: { ...LOOK_CALLIS, frame: 'f', hair: '#2a1e1a', hairStyle: 2, tunic: '#6a6a70', trim: '#2a2a2e', trousers: '#3a3a40', lashes: true, build: 0.95, age: 0.45 },
    schedule: [{ from: 7, to: 19, at: [MONTSE.x, MONTSE.z], y: F, face: [MONTSE.x + 3, MONTSE.z - 2], anim: 'idle' }], barks: ['The Speaker’s letters. All of them, twice.'] },
  { land: 'morrow', id: 'cl_ramon', name: 'Ramon Garriga', title: 'Master mason, retired', look: { ...LOOK_CALLIS, hair: '#d8d4cc', hairStyle: 3, facial: 2, tunic: '#8a7a64', trim: '#4a4038', trousers: '#4a4038', apron: true, build: 1.15, age: 0.8 },
    schedule: [{ from: 7, to: 20, at: [RAMON.x, RAMON.z], y: F, face: [EV.x + 5, EV.z - 5], anim: 'idle' }], barks: ['Mind the chalk.', 'A finger. Still a finger.'] },
  { land: 'morrow', id: 'cl_tomeu', name: 'Tomeu Sunyer', title: 'Warden of the Market', look: { ...LOOK_CALLIS, hair: '#3a2a1e', hairStyle: 1, facial: 1, tunic: '#2f4a7a', trim: '#c8a050', trousers: '#2a2a2e', hat: 'cap', hatColor: '#2f4a7a', build: 1.3, age: 0.5 },
    schedule: [{ from: 6, to: 18, at: [QUIM.x, QUIM.z], y: F, face: [QUIM.x, QUIM.z - 4], anim: 'idle' }], barks: ['Honest weights.', 'Not under the arch, please.'] },
  { land: 'morrow', id: 'cl_carme', name: 'Carme Tort', title: 'Sardines and anchovies', look: { ...LOOK_CALLIS, frame: 'f', hair: '#4a3a32', hairStyle: 4, tunic: '#3a5a6a', trim: '#e8dcc0', trousers: '#2a2a2e', apron: true, lashes: true, build: 1.2, height: 1.05, age: 0.6 },
    schedule: [{ from: 6, to: 16, at: [CARME.x, CARME.z], y: F, face: [CARME.x + 2, CARME.z - 3], anim: 'idle' }], barks: ['Sardines! This morning’s!', 'Hers are yesterday’s.'] },
  { land: 'morrow', id: 'cl_mariona', name: 'Mariona Casals', title: 'Anchovies in oil', look: { ...LOOK_CALLIS, frame: 'f', hair: '#5a5a5a', hairStyle: 2, tunic: '#1e1e22', trim: '#3a3a3e', trousers: '#1e1e22', apron: true, lashes: true, build: 0.8, height: 0.92, age: 0.6 },
    schedule: [{ from: 6, to: 16, at: [MARIONA.x, MARIONA.z], y: F, face: [MARIONA.x - 2, MARIONA.z - 3], anim: 'idle' }], barks: ['Anchovies. They keep.', 'Casals. Not Tort.'] },
];

const ITEMS: ItemDef[] = [
  { id: 'cl_pinpage', name: 'A copy from the Works book', kind: 'quest', rarity: 'common', stack: false, value: 0, icon: { shape: 'letter', a: '#e8e0cc', b: '#3a3a40' }, desc: 'In Clara Oms’s hand: “The Evening Tower, the frost repair. Eighty pins, second grade, at the Committee’s direction. J. Sala, for the Works.”' },
  { id: 'cl_grant', name: 'The north arch grant', kind: 'quest', rarity: 'common', stack: false, value: 0, icon: { shape: 'scroll', a: '#e8dcc0', b: '#6a4a22' }, desc: 'A copy of the Market’s old grant: the north arch pitch to the widow Tort and the wife of her son, together, while both of them sell. “Together” is underlined twice.' },
];

export const CALLIS_MORE: RegionContent = {
  id: 'callisMore',
  items: ITEMS,
  npcs: NPCS,
  dialogue: { cl_imma: montse, cl_ramon: ramon, cl_tomeu: quim, cl_carme: carme, cl_mariona: roser },
  quests,
  things,
  hooks: (D) => {
    // The Second Grade
    hook(D, 'clara_oms', (g) => (at(g, PINS) === 'clara' ? 'pc1' : at(g, PINS) === 'minutes' ? 'pm1' : undefined), claraNodes);
    hook(D, 'benet_sala', (g) => (at(g, PINS) === 'speaker' ? 'ps1' : undefined), benetNodes);
    // The North Arch: Pere knows the name
    if (D['pere_coll']) Object.assign(D['pere_coll'].nodes, pereNodes);
    addOption(D, 'pere_coll', 'e0', { text: 'What’s between Carme Tort and Mariona Casals?', cond: (g) => ['women', 'grant', 'arch'].includes(at(g, ARCH) ?? '') && !said(g), next: 'pa1' });
    // Isidre: the grant, the white stone, and after
    hook(D, 'isidre_mas', (g) => (at(g, WHITE) === 'isidre' ? 'wi1' : undefined), isidreNodes);
    addOption(D, 'isidre_mas', 'i0', { text: 'Tomeu Sunyer needs the Market’s grant for the north arch.', cond: (g) => at(g, ARCH) === 'grant', next: 'ig1' });
    addOption(D, 'isidre_mas', 'i0', { text: 'Something is troubling you.', cond: (g) => !at(g, WHITE), next: 'w1' });
    addOption(D, 'isidre_mas', 'i0', { text: 'How is the white stone?', cond: (g) => at(g, WHITE) === 'done', next: 'wAfter' });
    // The hospital: Nil, Joana and the physician
    if (D['inf_nil']) Object.assign(D['inf_nil'].nodes, nilNodes);
    addOption(D, 'inf_nil', 'hello', { text: 'Someone has been scraping the white stone in the Hall of the Two Stones.', cond: (g) => at(g, WHITE) === 'ward' && !g.flag('clWhiteNil'), next: 'wn1' });
    addOption(D, 'inf_nil', 'hello', { text: 'Joana says you bring her water at night that tastes of chalk.', cond: (g) => at(g, WHITE) === 'nil', next: 'wn10' });
    if (D['inf_joana']) Object.assign(D['inf_joana'].nodes, joanaNodes);
    addOption(D, 'inf_joana', 'hello', { text: 'Are you sleeping any better?', cond: (g) => (at(g, WHITE) === 'ward' || at(g, WHITE) === 'nil') && !g.flag('clWhiteJoana'), next: 'wj1' });
    addOption(D, 'inf_joana', 'hello', { text: 'How is your breathing?', cond: (g) => at(g, WHITE) === 'done', next: 'wjA' });
    if (D['inf_laia']) Object.assign(D['inf_laia'].nodes, laiaNodes);
    addOption(D, 'inf_laia', 'hello', { text: 'Does a pinch of the white in water do any harm?', cond: (g) => (at(g, WHITE) === 'nil' || at(g, WHITE) === 'isidre') && !g.flag('clWhiteLaia'), next: 'wl1' });
  },
};
