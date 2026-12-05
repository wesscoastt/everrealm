import type { DNode, DialogueTree, GameApi } from '../../game/api';
import type { ItemDef } from '../items';
import type { NpcDef } from '../npcs';
import type { QuestDef } from '../quests';
import type { ShopDef } from '../shops';
import { at, type Marks } from './kit';
import type { RegionContent } from './types';
import { AX, AZ } from '../../world/ambry';

// THE WEAVERS, their people (OWED 4x: people, shops and quests for each district). Loom Street, the terraces with
// their loom lofts, the tenter field, the bleaching green and the Cloth Hall with its belfry are in world/sites.ts
// (buildAmbryWeavers).
//
// Lenert Maas is the Sealer: every bolt woven in Ambry crosses his table to be measured and sealed. Aletta Kroon weaves
// in the north row. Dolf Tromp keeps the tenter field and counts every piece in at dusk. Cornelis Ploeg is a clothier:
// he puts out yarn to half the street and buys the cloth off the loom. Nel Haak sells pottage by the pump. Kees runs
// bobbins.
//
// weShort (Lenert Maas), "Three Ells Short": a Callis buyer brought back a bolt sealed at twenty ells that washed to
// seventeen. It was stretched on the tenters. The weaver's mark is Aletta Kroon's.
//   'weaver'  Aletta wove it true. The clothier's man takes the piece to the tenter field. Ask Dolf.
//   'tenter'  Dolf: Ploeg's man comes at night with a winch, and Ploeg pays Dolf to sleep. The Corvo called in his loan.
//   'ploeg'   Ploeg owns it. He'll buy back every short bolt if Lenert hears a frame slipped ('quiet', his fifty looms
//             keep working), or Lenert hears the truth and strikes his seal ('named').
//   'back'    tell Lenert.

const Q = 'weShort';
const P = (dx: number, dz: number): [number, number] => [AX + dx, AZ + dz];

const food = (id: string, name: string, value: number, heal: number, shape: 'bread' | 'cooked' | 'gel', a: string, desc: string, b?: string): ItemDef =>
  ({ id, name, kind: 'food', rarity: 'common', stack: true, value, icon: { shape, a, b }, heal, desc, stats: `Restores ${heal} health.` });

const items: ItemDef[] = [
  food('we_pottage', 'Pease pottage', 4, 18, 'gel', '#a8a050', 'Split peas boiled down with a ham bone until a spoon stands up in them. Nel Haak ladles it into your own bowl, or sells you a bowl for a penny and wants it back.', '#7a6a3a'),
  food('we_oatcake', 'Oatcakes', 2, 12, 'bread', '#d8b880', 'Flat, hard and salty, baked on a griddle. A weaver can eat one with one hand and keep the shuttle going with the other.'),
  food('we_beer', 'Small beer', 2, 8, 'gel', '#c89a4a', 'Weak, cloudy and cool. The weavers drink it all day instead of water, which on Loom Street is wise.'),
  { id: 'we_cloth', name: 'A length of Kroon blue', kind: 'material', rarity: 'uncommon', stack: true, value: 40, icon: { shape: 'pelt', a: '#3a5a8a', b: '#2a3a5a' },
    desc: 'Three ells of Aletta Kroon’s blue broadcloth, with her three crossed shuttles woven into the selvage. It has been washed, and it measures three ells.' },
];

// ---- Where they stand
const LENERT = P(306.5, -260.5);  // at the measuring table in the Cloth Hall arcade (the hall floor above is 36)
const PLOEG = P(318.5, -266.5);   // at his stall in the arcade
const ALETTA = P(213.5, -268.5);  // beside her loom, in the front room of a house in the north row
const DOLF = P(265.5, -294.5);    // outside the tenter-keeper's hut
const NEL = P(289.5, -268.5);     // by the pump at the street's end
const KEES = P(180.5, -261.5);    // in Loom Street

const LOOK = {
  lenert: { skin: '#e0b494', hair: '#a8a098', hairStyle: 0, facial: 1, eyes: '#4a5a6a', tunic: '#2a2a2e', trim: '#c8a050', shirt: '#e8e0d0', trousers: '#2a2a2e', boots: '#1e1a16', hat: 'coif' as const, hatColor: '#2a2a2e', build: 0.85, age: 0.65 },
  ploeg: { skin: '#d8a07a', hair: '#5a3a22', hairStyle: 1, facial: 1, eyes: '#3a2a1e', tunic: '#5a2a3a', trim: '#c8a050', shirt: '#e8e0d0', trousers: '#2a2622', boots: '#1e1a16', hat: 'beret' as const, hatColor: '#2a2622', build: 1.1, age: 0.5 },
  aletta: { frame: 'f' as const, skin: '#e8c8a8', hair: '#5a3a22', hairStyle: 5, eyes: '#4a5a6a', tunic: '#3a5a8a', trim: '#e8dcc4', trousers: '#3a3a34', boots: '#2a1e14', apron: true, hat: 'coif' as const, hatColor: '#e8dcc4', lashes: true, build: 0.9, age: 0.45 },
  dolf: { skin: '#c8906a', hair: '#3a2a1e', hairStyle: 0, facial: 2, eyes: '#3a2a1e', tunic: '#6a4a2e', trim: '#3a2a1a', trousers: '#3a3028', boots: '#2a1e14', build: 1.4, age: 0.55 },
  nel: { frame: 'f' as const, skin: '#a87050', hair: '#c8c0b8', hairStyle: 4, eyes: '#2a1e14', tunic: '#7a6a4a', trim: '#e8dcc4', trousers: '#3a2e26', boots: '#2a1e14', apron: true, hat: 'kerchief' as const, hatColor: '#9a3a2e', lashes: true, build: 1.2, age: 0.7 },
  kees: { skin: '#e0b090', hair: '#e2c070', hairStyle: 2, eyes: '#4a6a7a', tunic: '#9a948a', trim: '#3a5a8a', trousers: '#4a3a2a', boots: '#2a1e14', build: 0.5, age: 0.05 },
};
const stand = (p: [number, number], face: [number, number], y?: number) => [{ from: 0, to: 24, at: p, face, anim: 'idle' as const, ...(y !== undefined ? { y } : {}) }];

const npcs: NpcDef[] = [
  { land: 'serra', id: 'we_lenert', name: 'Lenert Maas', title: 'Sealer of the Cloth Hall', look: LOOK.lenert, schedule: stand(LENERT, [LENERT[0], LENERT[1] + 4], 28),
    barks: ['Nineteen. Twenty. Sealed.', 'A bolt without the seal is a bolt you were cheated on.', 'Lay it flat. Flat, I said.'] },
  { land: 'serra', id: 'we_ploeg', name: 'Cornelis Ploeg', title: 'Clothier', look: LOOK.ploeg, schedule: stand(PLOEG, [PLOEG[0], PLOEG[1] + 4], 28),
    barks: ['Broadcloth, kersey, say. All sealed.', 'Feel that. Go on.', 'For you, a price.'] },
  { land: 'serra', id: 'we_aletta', name: 'Aletta Kroon', title: 'Weaver', look: LOOK.aletta, schedule: stand(ALETTA, [ALETTA[0] + 4, ALETTA[1]], 29),
    barks: ['Mind the shuttle.', 'Clack. Clack. Clack.', 'Light’s going. Hurry up.'] },
  { land: 'serra', id: 'we_dolf', name: 'Dolf Tromp', title: 'Keeper of the tenter field', look: LOOK.dolf, schedule: stand(DOLF, [DOLF[0], DOLF[1] + 4]),
    barks: ['In at dusk, out at dawn.', 'Don’t touch the cloth. It’s wet.', 'Forty-one. Forty-two.'] },
  { land: 'serra', id: 'we_nel', name: 'Nel Haak', title: 'Pottage', look: LOOK.nel, schedule: stand(NEL, [NEL[0], NEL[1] + 4]),
    barks: ['Pottage! Hot pottage!', 'Bring your bowl back!', 'Oatcakes, two a penny!'] },
  { land: 'serra', id: 'we_kees', name: 'Kees', title: 'Bobbin boy', look: LOOK.kees, schedule: stand(KEES, [KEES[0], KEES[1] - 4]),
    barks: ['Bobbins! Mind your backs!', 'Forty houses. I can do it with my eyes shut.', 'Blue for Kroon, grey for Weyn.'] },
];

// ---- Three Ells Short
const lenertNodes: Record<string, DNode> = {
  lm1: { speaker: 'narrator', text: 'In the arcade of the Cloth Hall a grey, careful man stands at a long table with a bolt of fine blue broadcloth unrolled along it. He lays a brass ell-rod on the cloth, end over end, counting under his breath. Then he lays it again.', next: 'lm2' },
  lm2: { text: 'Seventeen. Seventeen ells and a hand. Lenert Maas. I’m the Sealer. Every bolt woven in Ambry crosses this table. I measure it, and I put the Hall’s lead seal on it with the length stamped in. This one has my seal. It says twenty.', next: 'lm3' },
  lm3: { text: 'A buyer from Callis brought it back this morning. He washed it, and it shrank three ells. Cloth does that when it’s been stretched too hard on the tenters to make up the length. It looks right and it measures right, and it comes back short after the first rain.', next: 'lm4' },
  lm4: { text: 'If the Callis buyers stop trusting the seal, they stop buying Ambry cloth, and every loom on this street stops. I have to know who did it. The weaver’s mark is in the selvage. Three shuttles crossed. That’s Aletta Kroon’s, in the north row.', next: 'lm5' },
  lm5: { text: 'Will you go and ask her? If I go, it’s the Hall going, and she loses her licence before she can open her mouth. I don’t want that. Not until I know.', options: [
    { text: 'I’ll go.', effect: (g) => g.setStage(Q, 'weaver') },
    { text: 'Not now.' },
  ] },
  lmWait: { text: (g: GameApi) => {
    const s = at(g, Q);
    if (s === 'weaver') return 'Aletta Kroon. The north row of Loom Street, the middle terrace, the house with the loom in the front room. Three shuttles crossed.';
    if (s === 'tenter') return 'The tenter field is behind the north row. Dolf Tromp keeps it. He counts every piece in at dusk, and he’s never lost one.';
    return 'Cornelis Ploeg? He’s a clothier. His stall is here in the arcade, further along. He puts out work to half the street. Why do you ask?';
  } },
  lmBack1: { text: (g: GameApi) => (g.flag(Q) === 'named'
    ? 'Cornelis. I’ve drunk with Cornelis Ploeg every Friday for twenty years.'
    : 'A frame slipped in the night, and the clothier who owns the piece will buy back every short bolt and pay the buyer. A frame slipped. Twenty years, and I’ve never seen a frame slip three ells.'), next: 'lmBack2' },
  lmBack2: { text: (g: GameApi) => (g.flag(Q) === 'named'
    ? 'I’ll strike his seal at the next bell. Nothing he brings to this table gets sealed for a year. Fifty looms work for Cornelis. I know that. I have to do it anyway, or the seal means nothing. Here, from the Hall. You earned it, and I wish you hadn’t.'
    : 'But the bolts come back, and the buyer’s paid, and that’s what the seal is for. From now on I’ll be at the tenter field at dawn. Myself, with my rod. Here, for your trouble. Don’t tell me any more about it.'),
    options: [{ text: 'Good day, Sealer.', effect: (g) => { g.addMarks(g.flag(Q) === 'named' ? 150 : 50); g.setStage(Q, 'done'); } }] },
  lmAfter: { text: (g: GameApi) => (g.flag(Q) === 'named'
    ? 'Ploeg’s seal is struck, and his looms are quiet. The Callis buyers heard, and they’re buying again. Both of those things are true.'
    : 'Dawn, every day, at the tenter field with my rod. Nothing has slipped since. Funny, that.') },
  lmHi: { text: 'Lenert Maas, the Sealer. Lay it flat. A bolt without the seal is a bolt you were cheated on.' },
};
const lenert: DialogueTree = {
  start: (g) => { const s = at(g, Q); return !s ? 'lm1' : s === 'done' ? 'lmAfter' : s === 'back' ? 'lmBack1' : 'lmWait'; },
  nodes: lenertNodes,
};

const alettaNodes: Record<string, DNode> = {
  ak1: { speaker: 'narrator', text: 'The loom fills the front room. A woman of about forty sits at it, throwing the shuttle and beating up the weft with a clack you can hear in the street. She doesn’t stop for you until you say the word “shrank”.', next: 'ak2' },
  ak2: { text: 'Three shuttles crossed. That’s my mark, and that’s my blue. I wove it in the spring. And I wove it true. Twenty ells off this loom, on my own rod, wet and dry. Aletta Kroon. Ask anyone on this row if I’ve ever woven short.', next: 'ak3' },
  ak3: { text: 'I don’t sell my own cloth. Nobody on Loom Street does. The clothier gives us the yarn and buys the piece off the loom by the ell. For me and half the street, that’s Cornelis Ploeg. His man takes it from here to the tenter field, and from then on it’s Cornelis’s.', next: 'ak4' },
  ak4: { text: 'If the Sealer finds my mark on a short bolt, I lose my licence, and this loom goes back to Ploeg, because he owns it. Go to the tenter field. Dolf Tromp counts every piece in at dusk. Ask him what happens after dusk.', options: [
    { text: 'I’ll ask him.', effect: (g) => g.setStage(Q, 'tenter') },
  ] },
  akWait: { text: (g: GameApi) => (at(g, Q) === 'tenter'
    ? 'The tenter field, behind this row. Dolf’s hut is at the far end of it.'
    : 'Whatever you find out, it’s my mark on that cloth. Remember that.') },
  akAfter: { text: (g: GameApi) => (g.flag(Q) === 'named'
    ? 'Ploeg’s seal is struck. My loom is his, so my loom is quiet. I’m spinning for the Bassa steward now at half the money. You did right. I want you to know that I know it. And I want you to go away.'
    : 'Ploeg brought my yarn this morning, same as always, and wouldn’t look at me. I’ve woven you something. Don’t argue.'), options: [
    { text: 'Thank you, Aletta.', cond: (g: GameApi) => g.flag(Q) === 'quiet' && !g.flag('weShortCloth'), effect: (g) => { g.give('we_cloth', 1); g.setFlag('weShortCloth', 1); } },
    { text: 'Good day.' },
  ] },
  akHi: { text: 'Aletta Kroon. Mind the shuttle. Light’s going.' },
};
const aletta: DialogueTree = {
  start: (g) => { const s = at(g, Q); return s === 'weaver' ? 'ak1' : s === 'done' ? 'akAfter' : s ? 'akWait' : 'akHi'; },
  nodes: alettaNodes,
};

const dolfNodes: Record<string, DNode> = {
  dt1: { speaker: 'narrator', text: 'A heavy man in a leather jerkin sits on a chopping block outside the hut, notching a tally stick with a knife. Behind him the cloth on the frames lifts and fills in the wind like sails.', next: 'dt2' },
  dt2: { text: 'Dolf Tromp. I keep the field. Every piece in at dusk, notched on the stick. Every piece out at dawn, notched again. Nobody has ever lost a piece off my field.', next: 'dt3' },
  dt3: { text: 'Ploeg’s blue, with Kroon’s mark? Frame nine. In at dusk, out at dawn. Notched. Look.', next: 'dt4' },
  dt4: { speaker: 'narrator', text: 'You ask him what happens in between. He looks at the stick in his hand for a long time.', next: 'dt5' },
  dt5: { text: 'His man comes at night with a winch. A quarter turn on every pin, all down the frame. Ploeg pays me a mark a week to sleep sound. Everybody stretches a little. He’s been stretching a lot since the spring, since the Corvo called in what he owes them.', next: 'dt6' },
  dt6: { text: 'I never told you that. Cornelis has a stall in the Cloth Hall arcade. And the Sealer doesn’t come out here after dark. He never has.', options: [
    { text: 'I’ll talk to Ploeg.', effect: (g) => g.setStage(Q, 'ploeg') },
  ] },
  dtWait: { text: 'Ploeg. The Cloth Hall, at his stall. I’m counting.' },
  dtHi: { text: (g: GameApi) => (g.flag(Q) === 'quiet'
    ? 'Dolf Tromp. The Sealer comes out at dawn now with his rod. Every day. I sleep fine without the mark a week. Better, if anything.'
    : 'Dolf Tromp. In at dusk, out at dawn. Don’t touch the cloth, it’s still wet.') },
};
const dolf: DialogueTree = {
  start: (g) => { const s = at(g, Q); return s === 'tenter' ? 'dt1' : s === 'ploeg' ? 'dtWait' : 'dtHi'; },
  nodes: dolfNodes,
};

/** What Ploeg asks for four Corvo gowns (the Corvo Job, cjCloth), after "Three Ells Short". */
const gownPrice = (g: GameApi) => (g.flag(Q) === 'quiet' ? 0 : g.flag(Q) === 'named' ? 60 : 120);
const ploegNodes: Record<string, DNode> = {
  // The Corvo Job (data/content/corvoJob.ts, cjCloth): four clerks' gowns
  pg1: { text: (g: GameApi) => {
    const f = g.flag(Q);
    if (f === 'quiet') return 'Four Corvo gowns. I cut forty for them every spring, and they still own my house. You kept my looms going when you didn’t have to. I won’t ask what they’re for, and I won’t charge you.';
    if (f === 'named') return 'Four Corvo gowns. You had my seal struck, and the Corvo took my house anyway, so I find I don’t mind which of you I hurt. Sixty marks. I need it more than I need to like you.';
    return 'Four Corvo gowns. I cut forty for them every spring. If they ever learn I cut four more, I lose the contract and whatever they leave of me. A hundred and twenty marks.';
  }, next: 'pg2' },
  pg2: { text: 'There’s a snag. They changed the pattern this spring: new sleeves, and the crow moved up to the shoulder. They sent their own tailor and kept the pattern. I haven’t had one of the new gowns in my hands. Bring me one for an hour and I’ll copy it.', options: [
    { text: 'I’ll find a gown.', effect: (g) => g.setStage('cjCloth', 'gown') },
  ] },
  pgWait: { text: 'One of the new gowns, for an hour. The clerks don’t take them off at the counting house. They do at the Baths.' },
  pgCut1: { speaker: 'narrator', text: 'Ploeg spreads the gown on his cutting table, takes it apart with his eyes, and chalks four more on a bolt of black kersey before you have finished your wine. By the time the lamps are lit, four gowns hang from his rail, the brass crows on their shoulders.', next: 'pgCut2' },
  pgCut2: { text: (g: GameApi) => (gownPrice(g) ? `There. ${gownPrice(g)} marks, as agreed. Take them out the back way.` : 'There. Take them out the back way. And we never spoke about it.'), options: [
    { text: 'Take the gowns.', cond: (g: GameApi) => gownPrice(g) === 0, effect: (g) => { g.give('cj_gowns', 1); g.setStage('cjCloth', 'back'); } },
    { text: 'Pay him and take the gowns.', cond: (g: GameApi) => gownPrice(g) > 0 && g.marks >= gownPrice(g), effect: (g) => { g.addMarks(-gownPrice(g)); g.give('cj_gowns', 1); g.setStage('cjCloth', 'back'); } },
    { text: 'I’ll come back with the money.', cond: (g: GameApi) => gownPrice(g) > g.marks },
  ] },
  cp1: { speaker: 'narrator', text: 'Cornelis Ploeg is a soft-spoken, well-dressed man behind a stall of bolts in every colour the Dyers make. He hears all of it, nodding, and pours you a cup of wine from a jug under the counter before you’ve finished.', next: 'cp2' },
  cp2: { text: 'Dolf. He’s paid to sleep, not to talk. Yes. My man, my winch, my idea, and nobody else’s. Not Aletta’s. She weaves the truest cloth on the street.', next: 'cp3' },
  cp3: { text: 'In the spring the Corvo called in four hundred marks I owe them, by midsummer. Fifty looms work for me, and I see no money until the Callis buyers pay. Three ells a bolt, two hundred bolts. That’s the four hundred. I was going to stop when it was paid.', next: 'cp4' },
  cp4: { text: 'Here’s what I’ll do. I’ll buy back every short bolt I sold, at full price, and pay the Callis man for his trouble. I’ll sell my house to do it. You tell Lenert a frame slipped, and my fifty looms work through the winter.', next: 'cp5' },
  cp5: { text: 'Or you tell him the truth. He strikes my seal, and the looms stop. It’s your choice. I won’t pretend it isn’t.', options: [
    { text: 'Lenert should know. I’m telling him.', next: 'cpNamed' },
    { text: 'Buy back every bolt, and I’ll tell him a frame slipped.', next: 'cpQuiet' },
  ] },
  cpNamed: { text: 'I thought you might. He’ll do what he has to. Lenert always has. Go on, then.', options: [
    { text: 'Go back to Lenert.', effect: (g) => { g.setFlag(Q, 'named'); g.setStage(Q, 'back'); } },
  ] },
  cpQuiet: { text: 'Every bolt. You have my word, and Lenert will have the receipts by Friday. I’ll tell Dolf he can sleep without my mark a week. Thank you.', options: [
    { text: 'Go back to Lenert.', effect: (g) => { g.setFlag(Q, 'quiet'); g.setStage(Q, 'back'); } },
  ] },
  cpAfter: { text: (g: GameApi) => (g.flag(Q) === 'named'
    ? 'My seal’s struck for a year. I sold the house anyway. The Corvo wanted it. Good day.'
    : 'Every bolt bought back. The receipts are with Lenert. I sleep in the shop now, on the bolts. Good day.') },
  cpHi: { text: 'Cornelis Ploeg, clothier. Broadcloth, kersey, say, every bolt of it sealed. Feel that. Go on.' },
};
const ploeg: DialogueTree = {
  start: (g) => {
    const s = at(g, Q), c = at(g, 'cjCloth');
    if (s !== 'ploeg' && s !== 'back' && (c === 'ploeg' || c === 'gown' || c === 'cut')) return c === 'ploeg' ? 'pg1' : c === 'gown' ? 'pgWait' : 'pgCut1';
    return s === 'ploeg' ? 'cp1' : s === 'done' || s === 'back' ? 'cpAfter' : 'cpHi';
  },
  nodes: ploegNodes,
};

// ---- The rest of the people
const nel: DialogueTree = {
  start: () => 'hi',
  nodes: {
    hi: {
      text: 'Nel Haak. Pease pottage, hot, and oatcakes. The weavers don’t stop for their dinner, so their dinner comes to them.',
      options: [
        { text: 'What do you sell?', effect: (g) => g.openShop('we_nel') },
        { text: 'Do the weavers never stop?', next: 'stop' },
        { text: 'Good day.' },
      ],
    },
    stop: { text: 'Not while there’s light. That’s why the lofts are all glass. They stop when the belfry rings, and eat my pottage, and then they go back up and work by a candle until it burns out.' },
  },
};
const kees: DialogueTree = {
  start: () => 'hi',
  nodes: {
    hi: {
      text: 'Bobbins! I’m Kees. I run the bobbins from the spinners to the looms. Forty houses. I could do it with my eyes shut.',
      options: [
        { text: 'Have you ever tried?', next: 'tried' },
        { text: 'Good day.' },
      ],
    },
    tried: { text: 'Once. I ended up on the bleaching green. There’s a sign about that. Every year somebody walks across the green, it says. That year it was me.' },
  },
};

const quests: Record<string, QuestDef> = {
  [Q]: {
    id: Q, name: 'Three Ells Short', region: 'hill', depth: 'quest',
    notes: (g, s) => {
      if (s === 'weaver') return 'Lenert Maas, the Sealer at Ambry’s Cloth Hall, sealed a bolt of blue broadcloth at twenty ells. A Callis buyer washed it and it shrank to seventeen: it was stretched on the tenters. The weaver’s mark is Aletta Kroon’s. I should ask her about it at her loom in the north row of Loom Street.';
      if (s === 'tenter') return 'Aletta Kroon says she wove the bolt true. The clothier, Cornelis Ploeg, buys it off her loom, and his man takes it to the tenter field. I should ask Dolf Tromp, who keeps the field, what happens there after dusk.';
      if (s === 'ploeg') return 'Dolf Tromp says Ploeg’s man comes to the tenter field at night with a winch, and Ploeg pays Dolf to sleep through it. The Corvo called in Ploeg’s loan in the spring. I should talk to Ploeg at his stall in the Cloth Hall arcade.';
      if (s === 'back') return g.flag(Q) === 'named'
        ? 'Cornelis Ploeg stretched the cloth to pay the Corvo. I’m going to tell Lenert Maas the truth, and he will strike Ploeg’s seal.'
        : 'Cornelis Ploeg will buy back every short bolt and pay the Callis buyer. I said I’d tell Lenert Maas that a frame slipped.';
      return g.flag(Q) === 'named'
        ? 'Lenert Maas struck Cornelis Ploeg’s seal for a year. Ploeg’s fifty looms are quiet, Aletta Kroon’s among them, and the Callis buyers trust the seal again.'
        : 'Ploeg bought back the short bolts, and his looms kept working. Lenert Maas didn’t ask too many questions. He goes out to the tenter field at dawn now.';
    },
    objectives: (_g, s) => (s === 'weaver' ? [{ text: 'Ask Aletta Kroon at her loom in Loom Street', marker: 'we_aletta' }]
      : s === 'tenter' ? [{ text: 'Ask Dolf Tromp at the tenter field', marker: 'we_dolf' }]
        : s === 'ploeg' ? [{ text: 'Talk to Cornelis Ploeg in the Cloth Hall arcade', marker: 'we_ploeg' }]
          : s === 'back' ? [{ text: 'Go back to Lenert Maas, the Sealer', marker: 'we_lenert' }] : []),
    marks: (_g, s): Marks => (!s ? { we_lenert: '!' } : s === 'weaver' ? { we_aletta: '?' } : s === 'tenter' ? { we_dolf: '?' } : s === 'ploeg' ? { we_ploeg: '?' } : s === 'back' ? { we_lenert: '?' } : {}),
    walk: { cast: ['we_lenert', 'we_aletta', 'we_dolf', 'we_ploeg'] },
  },
};

const shops: Record<string, ShopDef> = {
  we_nel: { id: 'we_nel', name: 'Nel Haak’s', owner: 'we_nel', stock: [
    { item: 'we_beer', price: 2 }, { item: 'we_oatcake', price: 3 }, { item: 'we_pottage', price: 5 },
  ], buyRate: () => 0.4, footer: () => 'Bring your bowl back.' } as ShopDef,
};

export const AMBRY_WEAVERS_CONTENT: RegionContent = {
  id: 'ambryWeavers', items, npcs, quests, shops,
  dialogue: { we_lenert: lenert, we_ploeg: ploeg, we_aletta: aletta, we_dolf: dolf, we_nel: nel, we_kees: kees },
};
