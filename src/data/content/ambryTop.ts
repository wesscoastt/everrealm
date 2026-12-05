import type { DNode, DialogueTree, GameApi } from '../../game/api';
import type { ItemDef } from '../items';
import type { NpcDef } from '../npcs';
import type { QuestDef } from '../quests';
import type { ShopDef } from '../shops';
import { at, type Marks } from './kit';
import type { RegionContent } from './types';
import { AX, AZ } from '../../world/ambry';

// THE TOP AND THE BUILDERS' YARD, their people (OWED 4x: people, shops and quests for each district). Saint Ilse,
// the baptistery, the bell tower, the bishop's palace and the Works are in world/sites.ts (buildAmbryTop).
//
// Benno the verger keeps the cathedral doors and the quiet. Mother Hilde Graaf keeps the book of names in the
// baptistery. Canon Amadeo Pirri keeps the bishop's library, and the bishop's door. Bettina Roos sells wafers to the
// pilgrims on the square. Down in the Builders' Yard: Master Aert Wolder, master of the works for thirty years;
// Saskia Mol, who keeps the tracing floor; and Dirk Smeet, a tiler, who works the boards up the east side of the dome.
//
// tpCurve (Saskia Mol), "The Founder's Curve": the dome is built to a curve scored full size in the tracing floor.
// The floor wears under the masons' boots and is scored afresh every generation, from the founder's drawing.
//   'ribs'     Saskia thinks the east ribs lean out. Dirk Smeet has been up with a cord: a hand out at the third ring.
//   'library'  Canon Pirri has the founder's drawing. The founder's curve is right. The floor's is a hand short.
//              The last man to score the floor, thirty-one years ago, was a young journeyman called Aert Wolder.
//   'master'   Wolder. This year's three courses on the east side are laid to his mistake. He can take them down
//              and say so ('down'), pay you to let him correct it from here and say nothing ('quiet'), or you can
//              take it over his head to the Canon ('canon', the next stage, then done).

const Q = 'tpCurve';
const P = (dx: number, dz: number): [number, number] => [AX + dx, AZ + dz];

const food = (id: string, name: string, value: number, heal: number, shape: 'bread' | 'cooked' | 'gel', a: string, desc: string, b?: string): ItemDef =>
  ({ id, name, kind: 'food', rarity: 'common', stack: true, value, icon: { shape, a, b }, heal, desc, stats: `Restores ${heal} health.` });

const items: ItemDef[] = [
  food('tp_wafer', 'Pilgrim’s wafer', 3, 10, 'bread', '#efe2c0', 'A thin pressed wafer with Saint Ilse’s dome stamped into it, open at the top like the real one. Pilgrims keep one for the road home. Most of them eat it on the stairs.'),
  food('tp_honeywafer', 'Honey wafer', 6, 20, 'bread', '#d8a040', 'Two wafers with honey and crushed walnut between them. They stick to your teeth and the honey runs down your wrist.', '#6a4020'),
  food('tp_almonds', 'Sugared almonds', 8, 24, 'gel', '#f0e8e0', 'White, pink and green, the three colours of the cathedral’s marble, in a paper twist. The bishop’s cook makes them for feast days and sells what’s left.', '#e8a0b0'),
];

// ---- Where they stand
const BENNO = P(3.5, -5.5);        // before the cathedral doors, on the square
const HILDE = P(3.5, -35.5);       // inside the baptistery, by the font
const PIRRI = P(-31.5, -31.5);     // on the square's west edge, over the bishop's palace door
const BETTINA = P(-8.5, -12.5);    // on the square with her tray, where the pilgrims come out
const SASKIA = P(66.5, 24.5);      // on the tracing floor in the Builders' Yard
const WOLDER = P(70.5, 33.5);      // by the great wheel crane
const DIRK = P(22.5, 62.5);        // at the foot of the scaffold, up the east side of the drum

const LOOK = {
  benno: { skin: '#e0b494', hair: '#a8a098', hairStyle: 0, eyes: '#4a4a3a', tunic: '#1e1e22', trim: '#6a1a2a', shirt: '#e8e0d0', trousers: '#1e1e22', boots: '#141210', hat: 'coif' as const, hatColor: '#1e1e22', build: 0.8, age: 0.7 },
  hilde: { frame: 'f' as const, skin: '#efd2b8', hair: '#c8c0b8', hairStyle: 5, eyes: '#5a6a7a', tunic: '#e8e2d4', trim: '#2a4a3a', trousers: '#3a3a34', boots: '#2a1e14', hat: 'kerchief' as const, hatColor: '#e8e2d4', lashes: true, build: 0.95, age: 0.8 },
  pirri: { skin: '#c8906a', hair: '#2a1e16', hairStyle: 0, facial: 0, eyes: '#2a1e14', tunic: '#6a1a2a', trim: '#e8e2d4', shirt: '#e8e0d0', trousers: '#2a1a1e', boots: '#141210', hat: 'beret' as const, hatColor: '#6a1a2a', build: 1.15, age: 0.55 },
  bettina: { frame: 'f' as const, skin: '#d8a07a', hair: '#6a3a1e', hairStyle: 4, eyes: '#3a2a1e', tunic: '#3f6a3a', trim: '#e8dcc0', shirt: '#e8e0d0', trousers: '#3a2e26', boots: '#2a1e14', apron: true, lashes: true, build: 1.1, age: 0.35 },
  saskia: { frame: 'f' as const, skin: '#e8c0a0', hair: '#c87a3a', hairStyle: 2, eyes: '#4a6a3a', tunic: '#7a6a5a', trim: '#e8e2d4', trousers: '#4a3e32', boots: '#2a1e14', apron: true, freckles: true, lashes: true, build: 0.95, age: 0.25 },
  wolder: { skin: '#c8a07a', hair: '#8a8278', hairStyle: 0, facial: 3, eyes: '#3a4a5a', tunic: '#5a4a3a', trim: '#2a2a2a', trousers: '#3a3028', boots: '#2a1e14', apron: true, hat: 'beret' as const, hatColor: '#3a3028', build: 1.3, age: 0.65 },
  dirk: { skin: '#b07850', hair: '#e2c070', hairStyle: 0, facial: 2, eyes: '#4a6a7a', tunic: '#a85a2a', trim: '#4a3a2a', trousers: '#4a3a2a', boots: '#2a1e14', hat: 'straw' as const, hatColor: '#c8a868', build: 1.1, age: 0.4 },
};
const stand = (p: [number, number], face: [number, number]) => [{ from: 0, to: 24, at: p, face, anim: 'idle' as const }];

const npcs: NpcDef[] = [
  { land: 'serra', id: 'tp_benno', name: 'Benno', title: 'Verger of Saint Ilse', look: LOOK.benno, schedule: stand(BENNO, [BENNO[0], BENNO[1] - 4]),
    barks: ['Hats off inside.', 'Quietly, please. Quietly.', 'No dogs in the nave.'] },
  { land: 'serra', id: 'tp_hilde', name: 'Mother Hilde Graaf', title: 'Keeper of the book of names', look: LOOK.hilde, schedule: stand(HILDE, [AX, AZ - 40]),
    barks: ['Every child of Ambry, in this book.', 'Mind the font. It’s deeper than it looks.', 'Three this morning. A good morning.'] },
  { land: 'serra', id: 'tp_pirri', name: 'Canon Amadeo Pirri', title: 'Keeper of the bishop’s library', look: LOOK.pirri, schedule: stand(PIRRI, [PIRRI[0] + 4, PIRRI[1]]),
    barks: ['His Grace is at prayer.', 'Petitions in writing, please.', 'The library is not a public room.'] },
  { land: 'serra', id: 'tp_bettina', name: 'Bettina Roos', title: 'Wafer seller', look: LOOK.bettina, schedule: stand(BETTINA, [BETTINA[0] + 4, BETTINA[1] + 2]),
    barks: ['Wafers! Saint Ilse’s wafers!', 'Honey wafers, warm from the iron!', 'Something for the road home?'] },
  { land: 'serra', id: 'tp_saskia', name: 'Saskia Mol', title: 'Keeper of the tracing floor', look: LOOK.saskia, schedule: stand(SASKIA, [SASKIA[0] + 4, SASKIA[1] - 4]),
    barks: ['Off the lines, please. Off the lines.', 'Boots wear it. Everything wears it.', 'Twenty-two strides, and it ought to close.'] },
  { land: 'serra', id: 'tp_wolder', name: 'Master Aert Wolder', title: 'Master of the Works', look: LOOK.wolder, schedule: stand(WOLDER, [WOLDER[0] + 4, WOLDER[1] + 4]),
    barks: ['Walk, don’t run, under the crane.', 'That block’s for the east side. Mark it.', 'Thirty years. Thirty winters of that roof.'] },
  { land: 'serra', id: 'tp_dirk', name: 'Dirk Smeet', title: 'Tiler', look: LOOK.dirk, schedule: stand(DIRK, [AX, AZ + 82]),
    barks: ['Six lifts up and the wind takes your hat.', 'Tiles going up! Mind your heads!', 'You get used to the height. You don’t get used to the pigeons.'] },
];

// ---- The Founder's Curve
const saskiaNodes: Record<string, DNode> = {
  sm1: { speaker: 'narrator', text: 'A young woman in a stone-dust apron is on her knees on the white floor with a cord and a stick of chalk, following a long scored arc. She sits back on her heels and frowns at the dome up on the Hill.', next: 'sm2' },
  sm2: { text: 'Off the lines, please. Thank you. Saskia Mol. I keep the tracing floor. This is the dome, full size, as near as the yard can lay it out. Every rib they cut is cut to this curve.', next: 'sm3' },
  sm3: { text: 'The floor wears. Boots, carts, rain. So every thirty years or so it’s scored again, fresh, from the founder’s drawing. This one’s older than me. And I think it’s wrong.', next: 'sm4' },
  sm4: { text: 'Look up at the east side, where the scaffold is. The ribs lean out. Not much. A hand, maybe, at the third ring. If it goes on like that, the last ring won’t meet.', next: 'sm5' },
  sm5: { text: 'I can’t say so to the Master on a maybe. Dirk Smeet’s been up with a cord. Will you ask him what he measured?', options: [
    { text: 'I’ll ask him.', effect: (g) => g.setStage(Q, 'ribs') },
    { text: 'Not today.' },
  ] },
  smHi: { text: 'Off the lines, please. Saskia Mol, keeper of the floor. Every curve in that dome was drawn here first.' },
  smWait: { text: (g: GameApi) => {
    const s = at(g, Q);
    if (s === 'ribs') return 'Dirk Smeet. A tiler with a straw hat, at the foot of the scaffold up on the terrace. He’ll tell you if you ask. He tells everybody everything.';
    if (s === 'library') return 'The founder’s drawing is in the bishop’s library. Canon Pirri keeps it. He doesn’t let masons in. He might let you.';
    if (s === 'canon') return 'You’ve gone to the Canon? Then it’s out of my hands. Out of the Master’s too.';
    return 'You’ve told the Master? What did he say? No. Don’t tell me. Tell me after.';
  } },
  smDown: { text: 'They’re taking down the east courses. Three of them, a summer’s work. The Master told the Canon himself, and then he came and told the whole yard, standing on a block. He said my name. He said I found it.' },
  smQuiet: { text: 'The Master says the curve’s been put right, from here on. He won’t say what happened to the three courses already up. They’re still up. I can see them lean from here. I’ll always see them.' },
  smCanon: { text: 'The Canon stopped the works for a month. They’ve made me warden of the floor. The Master doesn’t come down to the yard much now. I didn’t want it to go this way. I just wanted the dome to close.' },
};
const saskia: DialogueTree = {
  start: (g) => {
    const s = at(g, Q);
    if (!s) return 'sm1';
    if (s !== 'done') return 'smWait';
    const f = g.flag(Q);
    return f === 'down' ? 'smDown' : f === 'quiet' ? 'smQuiet' : f === 'canon' ? 'smCanon' : 'smHi';
  },
  nodes: saskiaNodes,
};

const dirk: DialogueTree = {
  start: (g) => { const s = at(g, Q); return s === 'ribs' ? 'ds1' : s === 'done' ? 'dsAfter' : 'dsHi'; },
  nodes: {
    dsHi: { text: 'Dirk Smeet, tiler. I lay the dome’s skin, course by course, up there on the boards. Six lifts up the wind takes your hat. Seven up it takes your dinner.' },
    ds1: { text: 'Saskia sent you? About time somebody listened to her. Yes, I went up. I put a cord across from the scaffold to the rib at the third ring and checked it against the template. It’s out.', next: 'ds2' },
    ds2: { text: 'A hand. The rib on the east side is a hand wider than the curve it’s cut to ought to give. Which means the curve it’s cut to is wrong, because the rib was cut right to it. I checked the template twice. The template matches the floor. The floor doesn’t match whatever the founder drew.', next: 'ds3' },
    ds3: { text: 'If you want to know what the founder drew, it’s in the bishop’s library. Canon Pirri. Fat man in red at the palace door. Don’t call him fat.', options: [{ text: 'I’ll ask the Canon.', effect: (g) => g.setStage(Q, 'library') }] },
    dsAfter: { text: (g: GameApi) => (g.flag(Q) === 'quiet'
      ? 'We’re laying to a new template now. Nobody says why. The courses under it still lean. When the last ring goes on, it’ll go on, and it’ll be a hand out on the east side, and nobody down there will ever know. I’ll know.'
      : 'We’re taking three courses down. The worst job in the trade, unlaying tile. Still, better than having it come down on the high altar in fifty years with the bishop under it.') },
  },
};

const pirriNodes: Record<string, DNode> = {
  cp1: { text: 'The founder’s drawing? For a mason? The library is not a public room. Who sent you? The girl on the floor. Of course.', next: 'cp2' },
  cp2: { speaker: 'narrator', text: 'He looks at you a long while, then goes in. He comes back with a long roll of yellowed vellum, and unrolls a yard of it against the palace wall with his forearm. Fine brown lines, a compass prick, numbers in an old hand.', next: 'cp3' },
  cp3: { text: 'There. Twenty-three strides from the centre, at the spring of the dome. Not twenty-two. The founder wrote it in words beside the figure, so no one could misread it. Somebody did anyway.', next: 'cp4' },
  cp4: { text: 'The library keeps a book of every time the floor was scored. The last time was thirty-one years ago. The journeyman who held the compass was a young man called Aert Wolder.', next: 'cp5' },
  cp5: { text: 'Master Wolder, now. Master of the Works. Go and tell him. I’d rather it came from him to me than from me to His Grace. The Corvo pay for that dome, and the Corvo will want to know why it’s taking longer.', options: [{ text: 'I’ll go to the Master.', effect: (g) => g.setStage(Q, 'master') }] },
  cpCanon1: { text: 'You’ve come back alone. So the Master won’t say it. Tell me.', next: 'cpCanon2' },
  cpCanon2: { speaker: 'narrator', text: 'You tell him: the curve, the three courses, the offer to set it right from here and say nothing. He folds the drawing and holds it against his chest.', next: 'cpCanon3' },
  cpCanon3: { text: 'Then the works stop until it’s put right, and he answers for it to His Grace. Thirty years as master, and he’d have built a hand’s error into the dome rather than say so.', next: 'cpCanon4' },
  cpCanon4: { text: 'The girl will keep the floor. Take this. It’s from the works fund, and it’s honestly earned, which is more than the Master can say this week.', options: [{ text: 'Thank you, Canon.', effect: (g) => { g.setFlag(Q, 'canon'); g.addMarks(120); g.setStage(Q, 'done'); } }] },
  cpHi: { text: 'Canon Amadeo Pirri. I keep His Grace’s library and, when he is at prayer, which is often, his door. Petitions in writing.' },
  cpWait: { text: 'You’ve seen the Master? No? The drawing will keep. It’s kept for a hundred and forty years.' },
  cpAfter: { text: (g: GameApi) => {
    const f = g.flag(Q);
    if (f === 'down') return 'Wolder came to me himself, hat in his hand. A man who admits a mistake that size can keep his post. I told His Grace so. The Corvo are grumbling about the delay. The Corvo can grumble.';
    if (f === 'quiet') return 'Wolder tells me the dome is laid true. I’ve seen the drawing and I’ve seen the scaffold. I have decided to believe him, because the Corvo would stop paying if I didn’t.';
    return 'The works have stopped. The Corvo have written to His Grace twice. I haven’t answered. A dome that falls is a great deal slower than one that waits.';
  } },
};
const pirri: DialogueTree = {
  start: (g) => { const s = at(g, Q); return s === 'library' ? 'cp1' : s === 'canon' ? 'cpCanon1' : s === 'done' ? 'cpAfter' : s === 'master' ? 'cpWait' : 'cpHi'; },
  nodes: pirriNodes,
};

const wolderNodes: Record<string, DNode> = {
  aw1: { text: 'Walk, don’t run, under the crane. What do you want? I’ve thirty men, a winter roof half on and a block of green marble that came up cracked.', next: 'aw2' },
  aw2: { speaker: 'narrator', text: 'You tell him what Saskia saw, what Dirk measured, and what the Canon’s drawing says. You tell him whose hand held the compass. He doesn’t interrupt. When you’re done he sits down on a block of white marble and looks at his hands.', next: 'aw3' },
  aw3: { text: 'Twenty-three. Not twenty-two. I was nineteen. The old master was ill and I scored it in a week, on my knees, in the rain, and I was proud of it.', next: 'aw4' },
  aw4: { text: 'Three courses on the east side are laid to it. This summer’s work. If I take them down, the Corvo will ask why, the bishop will ask why, and the whole city will know that the master of the works can’t read a number.', next: 'aw5' },
  aw5: { text: 'Or I have a new template cut, to the right curve, and we go on from here. The three courses stay. The dome closes a hand out on the east side, and nobody standing under it will ever see it. Thirty years, I’ve given that dome. Here. Two hundred marks. That’s what it’s worth to me that you go away.', options: [
    { text: 'Take the courses down, and tell the Canon yourself.', next: 'awDown' },
    { text: 'Keep it quiet. I’ll take the money.', next: 'awQuiet' },
    { text: 'No. I’m taking this to the Canon.', next: 'awCanon' },
  ] },
  awDown: { text: 'Yourself. Yes. That’s how the old master would have said it. All right. I’ll go up to the palace tonight. And I’ll tell the yard in the morning, and I’ll tell them who found it, because she did. And this, from me. It isn’t a bribe. It’s a thank-you, which costs a good deal more.', options: [{ text: 'Thank you, Master.', effect: (g) => { g.setFlag(Q, 'down'); g.addMarks(100); g.setStage(Q, 'done'); } }] },
  awQuiet: { speaker: 'narrator', text: 'He counts it into your hand without looking at you, then gets up and shouts for the template-cutter.', next: 'awQuiet2' },
  awQuiet2: { text: 'A new template, to twenty-three. No, don’t ask why. Because I said. And keep the girl off the scaffold.', options: [{ text: 'Leave him to it.', effect: (g) => { g.setFlag(Q, 'quiet'); g.addMarks(200); g.setStage(Q, 'done'); } }] },
  awCanon: { text: 'Then go. I won’t stop you. I couldn’t at your age either.', options: [{ text: 'Go to the Canon.', effect: (g) => g.setStage(Q, 'canon') }] },
  awHi: { text: 'Master Aert Wolder, master of the works of Saint Ilse. If you’re not carrying stone, stand where the stone isn’t going.' },
  awAfter: { text: (g: GameApi) => {
    const f = g.flag(Q);
    if (f === 'down') return 'Three courses down, and two back up, true this time. Every man in the yard knows what I did. Funny thing. They work harder for it.';
    if (f === 'quiet') return 'The new template’s cut. The work goes on. I don’t go up on the east side any more. I don’t like how it looks from there.';
    return 'The Canon has stopped the works. His Grace has had me up to the palace twice. I’m still master. For now. Off the floor, please. It’s hers now.';
  } },
};
const wolder: DialogueTree = {
  start: (g) => { const s = at(g, Q); return s === 'master' ? 'aw1' : s === 'done' ? 'awAfter' : 'awHi'; },
  nodes: wolderNodes,
};

// ---- The rest of the people
const benno: DialogueTree = {
  start: () => 'hi',
  nodes: {
    hi: {
      text: 'Hats off inside, please, and quietly. Benno, verger. I open the doors at dawn and I shut them at dark, and in between I tell people to be quiet.',
      options: [
        { text: 'Why is the dome open?', next: 'dome' },
        { text: 'Good day.' },
      ],
    },
    dome: { text: 'Because it isn’t finished. A hundred and forty years and it isn’t finished. In summer the light comes straight down on the altar and the pilgrims weep. In winter it snows on the altar and they put the timber roof on. I sweep the snow up. Nobody weeps about that.', next: 'noon' },
    noon: { text: 'There’s a brass line in the floor. At noon the sun crosses it, and half the city sets its clocks by that. The Bassa girl comes every day. The Corvo clock man never has.' },
  },
};
const hilde: DialogueTree = {
  start: () => 'hi',
  nodes: {
    hi: {
      text: 'Mother Hilde Graaf. I keep the book of names. Every child of Ambry is named here, at this font, and written down in this book, and I’ve written most of the ones under fifty.',
      options: [
        { text: 'Is my name in it?', next: 'name' },
        { text: 'What’s the oldest name?', next: 'old' },
        { text: 'Good day.' },
      ],
    },
    name: { text: 'You weren’t born in Ambry. I’d know. I can tell an Ambry child by the way they stand in here. They stand as if they’ve been in it before, because they have, wet and screaming.' },
    old: { text: 'The first page is older than the cathedral. It was a wooden church then, on this spot. The first name in it is a girl called Ilse, and nobody knows if she’s the saint or just a girl called Ilse. I like not knowing.' },
  },
};
const bettina: DialogueTree = {
  start: () => 'hi',
  nodes: {
    hi: {
      text: 'Wafers, pilgrim? Pressed this morning in my mother’s iron, with the dome on them, open at the top like the real one. Honey wafers for the hungry and sugared almonds for the rich.',
      options: [
        { text: 'Show me.', effect: (g) => g.openShop('tp_bettina') },
        { text: 'Do the pilgrims come far?', next: 'far' },
        { text: 'Good day.' },
      ],
    },
    far: { text: 'From all over the Hill Country, and off the boats at Stair. Some walk from the Sallows, barefoot, which I think is showing off. They come up the stairs, they go in, they cry under the hole in the roof, they come out hungry. That’s where I come in.' },
  },
};

const quests: Record<string, QuestDef> = {
  [Q]: {
    id: Q, name: 'The Founder’s Curve', region: 'hill', depth: 'quest',
    notes: (g, s) => {
      if (s === 'ribs') return 'Saskia Mol keeps the tracing floor in the Builders’ Yard, where Saint Ilse’s dome is drawn full size. She thinks the ribs on the east side lean out, and that the curve on the floor is wrong. Dirk Smeet, a tiler, has measured them. I should ask him at the foot of the scaffold.';
      if (s === 'library') return 'Dirk Smeet measured the east rib a hand out at the third ring, and the template matches the floor. The founder’s drawing is in the bishop’s library. I should ask Canon Pirri at the bishop’s palace on the cathedral square.';
      if (s === 'master') return 'The founder’s drawing gives twenty-three strides; the tracing floor gives twenty-two. The floor was last scored thirty-one years ago, by a young journeyman called Aert Wolder, who is now master of the works. I should tell him, by the great crane in the Builders’ Yard.';
      if (s === 'canon') return 'Master Wolder offered me two hundred marks to let him correct the curve from here and leave the three crooked courses up. I said no. I should tell Canon Pirri.';
      const f = g.flag(Q);
      if (f === 'down') return 'Master Wolder took the three courses down and told the Canon himself. He told the yard that Saskia Mol found the mistake.';
      if (f === 'quiet') return 'I took Master Wolder’s money. The dome will be laid true from here on, and the three courses on the east side will lean for as long as it stands.';
      return 'I took the curve to Canon Pirri. The works have stopped until it’s put right, Master Wolder answers to the bishop, and Saskia Mol keeps the floor.';
    },
    objectives: (_g, s) => (s === 'ribs' ? [{ text: 'Ask Dirk Smeet at the foot of the dome’s scaffold', marker: 'tp_dirk' }]
      : s === 'library' ? [{ text: 'Ask Canon Pirri at the bishop’s palace for the founder’s drawing', marker: 'tp_pirri' }]
        : s === 'master' ? [{ text: 'Tell Master Wolder, by the great crane in the Builders’ Yard', marker: 'tp_wolder' }]
          : s === 'canon' ? [{ text: 'Tell Canon Pirri at the bishop’s palace', marker: 'tp_pirri' }] : []),
    marks: (_g, s): Marks => (!s ? { tp_saskia: '!' } : s === 'ribs' ? { tp_dirk: '?' } : s === 'library' ? { tp_pirri: '?' } : s === 'master' ? { tp_wolder: '?' } : s === 'canon' ? { tp_pirri: '?' } : {}),
    walk: { cast: ['tp_saskia', 'tp_dirk', 'tp_pirri', 'tp_wolder'] },
  },
};

const shops: Record<string, ShopDef> = {
  tp_bettina: { id: 'tp_bettina', name: 'Bettina Roos, wafers', owner: 'tp_bettina', stock: [
    { item: 'tp_wafer', price: 4 }, { item: 'tp_honeywafer', price: 8 }, { item: 'tp_almonds', price: 11 },
  ], buyRate: () => 0.4, footer: () => 'Pressed this morning, with the dome on.' } as ShopDef,
};

export const AMBRY_TOP_CONTENT: RegionContent = {
  id: 'ambryTop', items, npcs, quests, shops,
  dialogue: { tp_benno: benno, tp_hilde: hilde, tp_pirri: pirri, tp_bettina: bettina, tp_saskia: saskia, tp_wolder: wolder, tp_dirk: dirk },
};
