import type { DNode, DialogueTree, GameApi } from '../../game/api';
import type { ItemDef } from '../items';
import type { NpcDef } from '../npcs';
import type { QuestDef } from '../quests';
import type { ShopDef } from '../shops';
import { at, type Marks } from './kit';
import type { RegionContent } from './types';
import { AX, AZ } from '../../world/ambry';

// THE SHAMBLES, its people (OWED 4x: people, shops and quests for each district). The butchers' row, the Butchers'
// Hall, Shambles Lane and the Beast Market with its sale ring and toll house are in world/sites.ts
// (buildAmbryShambles).
//
// Joris Baart sells beef and is warden of the Butchers' Company: he signs every stall licence on the street. Griet
// Mond sells tripe and trotters. Widow Harle sells game and tells everyone where it came from. Hanno Bleek runs the
// sale ring from his box. Gerrit Prins takes the toll at the market gate. Mirte Hol has brought her father's bull in.
//
// shRing (Mirte Hol), "A Nod Is a Bid": Teun Hol borrowed eighty marks from the Company in a bad winter, a hundred
// and twenty with the interest. His bull, the Alderman, goes under the hammer at noon to pay it. If he fetches less
// than the debt, the Company takes the Hols' grazing too. Nobody on the street will bid against the warden.
//   'hanno'  Hanno Bleek: a nod is a bid, anybody's nod; and Joris has never been outbid on this floor.
//   'baart'  Joris Baart puts his side: nobody cheated anybody. Every mark he bids up to the debt comes back to him.
//   'sale'   the sale. Keep still ('still': Baart gets the bull at forty and the grazing); bid until he stops and buy
//            the bull yourself for 160 ('bought'); or bid him up to two hundred and let him have it ('ran').
//   'back'   tell Mirte.

const Q = 'shRing';
const P = (dx: number, dz: number): [number, number] => [AX + dx, AZ + dz];

const food = (id: string, name: string, value: number, heal: number, shape: 'bread' | 'cooked' | 'gel', a: string, desc: string, b?: string): ItemDef =>
  ({ id, name, kind: 'food', rarity: 'common', stack: true, value, icon: { shape, a, b }, heal, desc, stats: `Restores ${heal} health.` });

const items: ItemDef[] = [
  food('sh_tripe', 'Tripe and onions', 5, 18, 'gel', '#e8dcc4', 'Honeycomb tripe stewed in milk with a great many onions. Griet Mond says it’s the best thing you’ll eat in Ambry, and dares you to say otherwise.', '#c8a868'),
  food('sh_trotters', 'Stewed trotters', 6, 22, 'cooked', '#c89070', 'Pig’s feet stewed all morning with peppercorns and a bay leaf, until the meat falls off the bone. Eaten with the fingers. There is no other way.', '#8a5a3a'),
  food('sh_pudding', 'Black pudding', 4, 16, 'cooked', '#3a1e1e', 'A slice off a black pudding the length of your arm, fried in its own fat. Oats, onion, blood and pepper. Better than it sounds.', '#6a3a2a'),
  food('sh_beef', 'A Company joint', 14, 40, 'cooked', '#a83a2a', 'A joint of beef off the Butchers’ Company’s own beasts, roasted on the bone. Joris Baart cut it himself, three strokes.', '#e8d0b0'),
  food('sh_cheese', 'Top farm cheese', 8, 24, 'bread', '#e8c868', 'A hard cheese from the Hols’ farm at the top of the Hill, rind black with wax. It tastes of summer grass, which is what it is.', '#2a2a2a'),
];

// ---- Where they stand
const MIRTE = P(-46.5, -378.5);   // on the ring rail, the Alderman's pen behind her
const HANNO = P(-63.5, -377.5);   // in his box at the ring
const BAART = P(4.5, -403.5);     // at his shop front on the east row
const GRIET = P(4.5, -361.5);     // at her slab on the east row
const HARLE = P(-3.5, -361.5);    // at her rail of game on the west row
const GERRIT = P(-27.5, -382.5);  // at the toll house door

const LOOK = {
  mirte: { frame: 'f' as const, skin: '#e0b090', hair: '#8a4a22', hairStyle: 4, eyes: '#4a5a3a', tunic: '#8a8068', trim: '#5a4a3a', trousers: '#4a3e30', boots: '#3a2a1a', hat: 'kerchief' as const, hatColor: '#a83a2a', lashes: true, build: 0.8, age: 0.12 },
  hanno: { skin: '#e0b494', hair: '#a8a098', hairStyle: 0, facial: 1, eyes: '#4a4a3a', tunic: '#3a2e26', trim: '#c8a050', shirt: '#e8e0d0', trousers: '#2a2622', boots: '#1e1a16', hat: 'wide' as const, hatColor: '#2a2622', build: 0.75, age: 0.7 },
  baart: { skin: '#d8a07a', hair: '#8a8478', hairStyle: 0, facial: 2, eyes: '#3a3a2e', tunic: '#a83a2a', trim: '#e8e2d4', trousers: '#3a3028', boots: '#2a1e14', apron: true, build: 1.45, age: 0.6 },
  griet: { frame: 'f' as const, skin: '#c8906a', hair: '#c8c0b8', hairStyle: 5, eyes: '#3a2a1e', tunic: '#3a4a6a', trim: '#e8e2d4', trousers: '#3a3028', boots: '#2a1e14', apron: true, hat: 'kerchief' as const, hatColor: '#e8e2d4', lashes: true, build: 1.25, age: 0.65 },
  harle: { frame: 'f' as const, skin: '#e8c8a8', hair: '#1e1612', hairStyle: 11, eyes: '#2a2a2a', tunic: '#1e1e22', trim: '#4a4a4e', trousers: '#1e1e22', boots: '#1e1a16', lashes: true, build: 0.85, age: 0.5 },
  gerrit: { skin: '#a87050', hair: '#2a1e14', hairStyle: 2, facial: 2, eyes: '#2a1e14', tunic: '#4a5a3a', trim: '#8a7a5a', trousers: '#3a3028', boots: '#2a1e14', build: 1.1, age: 0.4 },
};
const stand = (p: [number, number], face: [number, number], y?: number) => [{ from: 0, to: 24, at: p, face, anim: 'idle' as const, ...(y !== undefined ? { y } : {}) }];

const npcs: NpcDef[] = [
  { land: 'serra', id: 'sh_mirte', name: 'Mirte Hol', title: 'Drover', look: LOOK.mirte, schedule: stand(MIRTE, [MIRTE[0] - 4, MIRTE[1]]),
    barks: ['Don’t touch his nose. He hates that.', 'Best bull on the Hill, and they won’t even look at him.', 'Noon. Noon, noon, noon.'] },
  { land: 'serra', id: 'sh_hanno', name: 'Hanno Bleek', title: 'Auctioneer', look: LOOK.hanno, schedule: stand(HANNO, [HANNO[0] + 4, HANNO[1]], 32),
    barks: ['Sales at noon!', 'A nod is a bid. Mind your head.', 'Speak up. Not that ear. The other one.'] },
  { land: 'serra', id: 'sh_baart', name: 'Joris Baart', title: 'Warden of the Butchers’ Company', look: LOOK.baart, schedule: stand(BAART, [BAART[0] - 4, BAART[1]]),
    barks: ['Beef. By the joint or the side.', 'Suet free with a pie order.', 'Three strokes to a cut. Any more is hacking.'] },
  { land: 'serra', id: 'sh_griet', name: 'Griet Mond', title: 'Tripe and trotters', look: LOOK.griet, schedule: stand(GRIET, [GRIET[0] - 4, GRIET[1]]),
    barks: ['Tripe and onions! Hot!', 'Nothing wasted!', 'Don’t make that face.'] },
  { land: 'serra', id: 'sh_harle', name: 'Widow Harle', title: 'Game in season', look: LOOK.harle, schedule: stand(HARLE, [HARLE[0] + 4, HARLE[1]], 28),
    barks: ['Rabbit! Hare! Pigeon!', 'Ask me where it came from.', 'Pheasant, if you don’t ask too loud.'] },
  { land: 'serra', id: 'sh_gerrit', name: 'Gerrit Prins', title: 'Toll-keeper', look: LOOK.gerrit, schedule: stand(GERRIT, [GERRIT[0], GERRIT[1] + 4]),
    barks: ['A penny a hoof!', 'Two for a horned one.', 'Geese go free. Nobody can count a goose.'] },
];

// ---- A Nod Is a Bid
const mirteNodes: Record<string, DNode> = {
  mh1: { speaker: 'narrator', text: 'A girl of about sixteen in a drover’s smock sits on the ring rail with a stick across her knees. In the pen behind her stands the biggest bull you have ever seen, red as brick, with a brass ring in his nose and a look of enormous patience.', next: 'mh2' },
  mh2: { text: 'That’s the Alderman. Best bull on the Hill. My father bred him. At noon he goes under the hammer for forty marks, and the man who gets him will be the man we owe.', next: 'mh3' },
  mh3: { text: 'Mirte Hol. My father’s Teun Hol, off the top farms. He broke his leg at the lambing, so it’s me. We had a bad summer and a worse winter, and the Butchers’ Company lent us eighty marks for hay. With the interest it’s a hundred and twenty.', next: 'mh4' },
  mh4: { text: 'If the Alderman fetches less than that, the Company takes our grazing for the rest. He’s worth two hundred to anyone with cows. But nobody here will bid against Joris Baart, and Joris is the Company’s warden.', next: 'mh5' },
  mh5: { text: 'I’ve asked every butcher on the street. They look at their boots. Will you find out why? Hanno Bleek runs the ring, up in the box. Nothing happens on this floor that Hanno doesn’t know about.', options: [
    { text: 'I’ll ask him.', effect: (g) => g.setStage(Q, 'hanno') },
    { text: 'Not today.' },
  ] },
  mhWait: { text: (g: GameApi) => {
    const s = at(g, Q);
    if (s === 'hanno') return 'Hanno’s in the box, the tall wooden one across the ring. Shout. He’s deaf in the left ear.';
    if (s === 'baart') return 'Baart’s is on the Shambles, the east row, near the North Gate end. Red beef on the slab. You’ll smell it before you see it.';
    return 'Hanno’s about to start. Stand where he can see you. And whatever you do, don’t scratch your nose.';
  } },
  mhBack1: { text: (g: GameApi) => {
    const f = g.flag(Q);
    if (f === 'bought') return 'You bought him. With your own money. And now you’re walking him back round the rail to me as if that’s an ordinary thing to do.';
    if (f === 'ran') return 'Two hundred marks. Joris Baart paid two hundred marks for a bull he could have had for forty, because you kept nodding at Hanno and wouldn’t stop.';
    return 'Forty marks. Hanno waited, and waited, and nobody moved, and he brought the hammer down. That was that.';
  }, next: 'mhBack2' },
  mhBack2: { text: (g: GameApi) => {
    const f = g.flag(Q);
    if (f === 'bought') return 'Hanno says the debt’s paid out of it, and there’s forty over for us. Here. Take it. It’s your money anyway, and I couldn’t look at it. And these. From home. It’s all we’ve got that’s worth anything, except him.';
    if (f === 'ran') return 'The debt’s paid. Hanno gave me the eighty over in a bag. We keep the grazing. The Alderman goes on Joris’s grass. I wanted to keep him. I know that’s stupid. Father can buy a young bull with eighty marks, and in five years nobody will remember the Alderman but me. Here. Take something. Please.';
    return 'The Company’s men come for the grazing at the Lambing Fair. Father says we’ll sell the cows before then and go and work somebody else’s. I should get home and tell him. It’s a long walk.';
  }, options: [{ text: 'Good luck, Mirte.', effect: (g) => {
    const f = g.flag(Q);
    if (f === 'bought') { g.addMarks(40); g.give('sh_cheese', 3); }
    if (f === 'ran') { g.addMarks(30); g.give('sh_cheese', 1); }
    g.setStage(Q, 'done');
  } }] },
  mhAfter: { text: (g: GameApi) => {
    const f = g.flag(Q);
    if (f === 'bought') return 'Still here? I’m taking him home in the morning. He’s lain down in the pen and won’t get up. He knows. I swear he knows.';
    if (f === 'ran') return 'I’m buying a young bull at the Lambing Fair. Father says I can name him. I won’t call him the Alderman. Nobody else gets to be the Alderman.';
    return 'The cows go at the Lambing Fair. I’ll bring them in myself. I know the way.';
  } },
};
const mirte: DialogueTree = {
  start: (g) => { const s = at(g, Q); return !s ? 'mh1' : s === 'done' ? 'mhAfter' : s === 'back' ? 'mhBack1' : 'mhWait'; },
  nodes: mirteNodes,
};

const hannoNodes: Record<string, DNode> = {
  hb1: { speaker: 'narrator', text: 'A thin man with a voice much bigger than he is stands in a wooden box on stilts at the edge of the ring, a hammer hanging from his belt on a thong. He leans down to hear you, right ear first.', next: 'hb2' },
  hb2: { text: 'Mirte sent you? Hanno Bleek. Thirty-one years I’ve sold beasts on this floor. Why won’t they bid? Every butcher on the Shambles holds his stall by licence from the Company, and the man who signs the licences is Joris Baart. You don’t bid against the man who signs your licence.', next: 'hb3' },
  hb3: { text: 'But here’s a thing about my ring. It doesn’t care who you are. A nod is a bid. Anybody’s nod. A butcher’s, a drover’s, a stranger’s. I’ve twice sold a calf to a man who was only shaking off a fly.', next: 'hb4' },
  hb4: { text: 'And here’s another. Joris has never been outbid on this floor. Not once in twenty years, not in front of the street. Go and have a word with him before noon. See what sort of man you’re dealing with. Then come back and stand where I can see you.', options: [
    { text: 'I’ll talk to him.', effect: (g) => g.setStage(Q, 'baart') },
  ] },
  hbWait: { text: 'Baart’s. Beef, on the east row. Have your word, then come back. I don’t start till noon.' },
  ha1: { speaker: 'narrator', text: 'At noon Hanno rings a handbell and the Shambles empties into the market. Butchers in striped aprons lean on the rail two deep. Joris Baart stands at the front with his arms folded. In the pen, Mirte has her hand on the Alderman’s neck.', next: 'ha2' },
  ha2: { text: 'Lot nine! The red bull, the Alderman, bred by Teun Hol on the top farms, five years old, sound in wind and limb and temper! Who’ll start me at a hundred? Eighty? Sixty? Forty. Thank you, Master Baart. Forty I’m bid.', next: 'ha3' },
  ha3: { speaker: 'narrator', text: 'Every head on the rail turns, not to Hanno, but to you. Baart doesn’t turn. Hanno looks straight at you across the ring with the hammer raised.', options: [
    { text: 'Keep still.', next: 'haStill' },
    { text: '(Pay 160 marks) Nod, and keep nodding until he stops.', cond: (g: GameApi) => g.marks >= 160, next: 'haBought' },
    { text: 'Nod, and keep nodding to a hundred and ninety. Then keep very still.', next: 'haRan' },
  ] },
  haStill: { speaker: 'narrator', text: 'You keep still. Hanno waits as long as an auctioneer can wait, and then a while longer. “Forty. Going at forty. Gone, to Master Baart.” The hammer comes down. On the rail, nobody says a word.', options: [
    { text: 'Go back to Mirte.', effect: (g) => { g.setFlag(Q, 'still'); g.setStage(Q, 'back'); } },
  ] },
  haBought: { speaker: 'narrator', text: 'You nod. “Fifty, the stranger!” Baart lifts a finger. You nod. It goes up in tens, then in fives, and the butchers stop pretending not to watch. At a hundred and fifty Baart looks at you for the first time, a long look, as if he were writing your name down somewhere. Then he folds his arms.', next: 'haBought2' },
  haBought2: { text: 'A hundred and sixty I’m bid. Going. Going. Gone, to the stranger! The debt’s paid out of it and forty over for Teun Hol. I’ll take your money now, friend, before you sneeze.', options: [
    { text: 'Pay, and take the Alderman to Mirte.', effect: (g) => { g.addMarks(-160); g.setFlag(Q, 'bought'); g.setStage(Q, 'back'); } },
  ] },
  haRan: { speaker: 'narrator', text: 'You nod. “Fifty, the stranger!” Baart lifts a finger. It goes up in tens. At a hundred and twenty, the debt, a murmur goes round the rail. At a hundred and fifty Baart looks at you for the first time. At a hundred and ninety you nod once more, and then you keep perfectly still, and hope.', next: 'haRan2' },
  haRan2: { text: 'A hundred and ninety, the stranger. Master Baart? It’s against you.', next: 'haRan3' },
  haRan3: { speaker: 'narrator', text: 'Baart’s jaw works. The whole street is watching him. “Two hundred,” he says, loud enough for the North Gate. Hanno brings the hammer down so hard the box shakes. “Gone, to Master Baart, and a very fine price!”', options: [
    { text: 'Go back to Mirte.', effect: (g) => { g.setFlag(Q, 'ran'); g.setStage(Q, 'back'); } },
  ] },
  hbHi: { text: (g: GameApi) => (at(g, Q) === 'done' || at(g, Q) === 'back'
    ? 'Lot nine’s the one they’ll talk about. Thirty-one years, and I’ve never had one like it. Mind your head.'
    : 'Hanno Bleek. Sales at noon, every day the gate’s open. A nod is a bid. Mind your head.') },
};
const hanno: DialogueTree = {
  start: (g) => { const s = at(g, Q); return s === 'hanno' ? 'hb1' : s === 'baart' ? 'hbWait' : s === 'sale' ? 'ha1' : 'hbHi'; },
  nodes: hannoNodes,
};

const baartNodes: Record<string, DNode> = {
  jb1: { speaker: 'narrator', text: 'Joris Baart is a big, quiet man with grey stubble and forearms like hams. He is jointing a side of beef with a cleaver, three clean strokes to a cut, and he doesn’t stop while you talk.', next: 'jb2' },
  jb2: { text: 'Hol’s bull. I know. Mirte’s been at every door on the street.', next: 'jb3' },
  jb3: { text: 'Here’s how it is. Two winters back Teun Hol went to the Corvo for eighty marks and the Corvo laughed at him. He came to the Company, and the Company lent it, because his father and mine drove beasts together. The interest is forty. He signed. Nobody cheated anybody.', next: 'jb4' },
  jb4: { text: 'If the bull fetches less than the debt, I take the grazing. It’s the best summer grass on the Hill and I’ve wanted it for twenty years. If you go nodding at Hanno, think about this first. Every mark you make me bid, up to a hundred and twenty, comes back to my own pocket.', next: 'jb5' },
  jb5: { text: 'I’m not a cruel man. I’m a butcher. Go and watch the sale. Keep still, and you’ll see it done fair.', options: [
    { text: 'I’ll be there.', effect: (g) => g.setStage(Q, 'sale') },
  ] },
  jbWait: { text: 'Noon. Hanno’s ring. Keep still.' },
  jbAfter: { text: (g: GameApi) => {
    const f = g.flag(Q);
    if (f === 'still') return 'You kept still. That’s the street’s way, and now it’s yours. Have a joint off the Company. Not off him. He’s going on my grass. Teun Hol’s grass, it was.';
    if (f === 'bought') return 'A hundred and sixty for a bull you can’t eat and haven’t got a field for. The street knows what you did. Buy your beef somewhere else for a while.';
    return 'Two hundred marks for a bull on my own floor. Hanno hasn’t stopped grinning since. Keep out of my shop. He’s a good bull, mind. He’s a very good bull.';
  }, options: [
    { text: 'Thank you.', cond: (g: GameApi) => g.flag(Q) === 'still' && !g.flag('shRingJoint'), effect: (g) => { g.give('sh_beef', 2); g.setFlag('shRingJoint', 1); } },
    { text: 'Good day.' },
  ] },
  jbHi: { text: 'Joris Baart. Beef by the joint or the side. Warden of the Company, this year and the eleven before it.' },
};
const baart: DialogueTree = {
  start: (g) => {
    const s = at(g, Q);
    if (s === 'baart') return 'jb1';
    if (s === 'sale') return 'jbWait';
    return s === 'done' || s === 'back' ? 'jbAfter' : 'jbHi';
  },
  nodes: baartNodes,
};

// ---- The rest of the people
const griet: DialogueTree = {
  start: () => 'hi',
  nodes: {
    hi: {
      text: 'Griet Mond. Tripe and onions, stewed trotters, black pudding, brawn on a Friday. Nothing wasted. Don’t make that face.',
      options: [
        { text: 'What do you sell?', effect: (g) => g.openShop('sh_griet') },
        { text: 'Why will nobody bid against Joris Baart?', next: 'why' },
        { text: 'Good day.' },
      ],
    },
    why: { text: 'Licences. Mine’s signed by Joris, same as everybody’s. I like Mirte. I like my stall more. That’s the Shambles. You want a lesson in right and wrong, go up the Top and ask a canon.' },
  },
};
const harle: DialogueTree = {
  start: () => 'hi',
  nodes: {
    hi: {
      text: 'Rabbit, hare, pigeon. Pheasant in season. You’re wondering where it came from. Everybody does. Ask me.',
      options: [
        { text: 'Where did it come from?', next: 'where' },
        { text: 'Good day.' },
      ],
    },
    where: { text: 'The pheasants are off the Corvo partners’ hunting woods, which nobody’s allowed to shoot. The rabbits are off the Council’s warren under the North Wall, which nobody’s allowed to snare. I tell everyone. Nobody believes a widow. That’s the beauty of it.' },
  },
};
const gerrit: DialogueTree = {
  start: () => 'hi',
  nodes: {
    hi: {
      text: 'Gerrit Prins. Toll. A penny a hoof, two for a horned one. Geese go free, because nobody has ever managed to count a goose.',
      options: [
        { text: 'Busy today?', next: 'busy' },
        { text: 'Good day.' },
      ],
    },
    busy: { text: (g: GameApi) => {
      const f = g.flag(Q);
      if (f === 'ran') return 'They’re still talking about lot nine. Two hundred marks! I took the toll on that bull when he came in. Two pennies.';
      if (f === 'bought') return 'Did you hear? Some stranger bought Hol’s bull out from under the warden and handed him straight back to the girl. Not you? Somebody.';
      if (f === 'still') return 'Quiet. Baart had Hol’s bull for forty. Nobody said a word. Nobody does.';
      return 'Lot nine at noon, Hol’s bull. Every butcher on the street will be at the rail, and not one of them will lift a finger. You watch.';
    } },
  },
};

const quests: Record<string, QuestDef> = {
  [Q]: {
    id: Q, name: 'A Nod Is a Bid', region: 'hill', depth: 'quest',
    notes: (g, s) => {
      if (s === 'hanno') return 'Mirte Hol’s father owes the Butchers’ Company a hundred and twenty marks. Their bull, the Alderman, goes under the hammer at noon in Ambry’s Beast Market. If he fetches less than the debt, the Company takes the Hols’ grazing too, and nobody will bid against the warden, Joris Baart. I should ask Hanno Bleek, the auctioneer, why.';
      if (s === 'baart') return 'Hanno Bleek says nobody bids against Joris Baart because he signs every butcher’s licence. But a nod is a bid, anybody’s nod, and Baart has never been outbid on that floor. Hanno says I should talk to Baart at his shop on the Shambles before the sale.';
      if (s === 'sale') return 'Joris Baart says the loan was fair and nobody cheated anybody. If the bull goes cheap, he gets the Hols’ grazing. Every mark he bids up to the debt comes back to him anyway. The sale is at the ring. I should go to Hanno Bleek.';
      const f = g.flag(Q);
      if (s === 'back') return f === 'bought' ? 'I bought the Alderman myself for 160 marks. The debt is paid. I should take him back to Mirte Hol.'
        : f === 'ran' ? 'I bid Joris Baart up to two hundred marks for the Alderman. The debt is paid with eighty over, but Baart has the bull. I should tell Mirte Hol.'
          : 'I kept still, and Joris Baart had the Alderman for forty marks. The Company will take the Hols’ grazing. I should tell Mirte Hol.';
      return f === 'bought' ? 'I bought the Alderman and gave him back to the Hols. Their debt is paid and they keep their grazing. Joris Baart won’t forget it.'
        : f === 'ran' ? 'Joris Baart paid two hundred marks for the Alderman. The Hols’ debt is paid and they keep their grazing, though not their bull.'
          : 'Joris Baart has the Alderman and the Hols’ grazing. They will sell their cows at the Lambing Fair.';
    },
    objectives: (_g, s) => (s === 'hanno' ? [{ text: 'Ask Hanno Bleek at the sale ring', marker: 'sh_hanno' }]
      : s === 'baart' ? [{ text: 'Talk to Joris Baart at his shop on the Shambles', marker: 'sh_baart' }]
        : s === 'sale' ? [{ text: 'Go to the sale at Hanno Bleek’s ring', marker: 'sh_hanno' }]
          : s === 'back' ? [{ text: 'Go back to Mirte Hol', marker: 'sh_mirte' }] : []),
    marks: (_g, s): Marks => (!s ? { sh_mirte: '!' } : s === 'hanno' ? { sh_hanno: '?' } : s === 'baart' ? { sh_baart: '?' } : s === 'sale' ? { sh_hanno: '?' } : s === 'back' ? { sh_mirte: '?' } : {}),
    walk: { cast: ['sh_mirte', 'sh_hanno', 'sh_baart'] },
  },
};

const shops: Record<string, ShopDef> = {
  sh_griet: { id: 'sh_griet', name: 'Griet Mond’s', owner: 'sh_griet', stock: [
    { item: 'sh_pudding', price: 5 }, { item: 'sh_tripe', price: 6 }, { item: 'sh_trotters', price: 8 },
  ], buyRate: () => 0.4, footer: () => 'Nothing wasted. Don’t make that face.' } as ShopDef,
};

export const AMBRY_SHAMBLES_CONTENT: RegionContent = {
  id: 'ambryShambles', items, npcs, quests, shops,
  dialogue: { sh_mirte: mirte, sh_hanno: hanno, sh_baart: baart, sh_griet: griet, sh_harle: harle, sh_gerrit: gerrit },
};
