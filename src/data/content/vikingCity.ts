import type { DNode, DialogueTree, GameApi } from '../../game/api';
import type { QuestDef } from '../quests';
import type { NpcDef } from '../npcs';
import type { ItemDef } from '../items';
import { at, deed, killed, type Marks } from './kit';
import type { RegionContent } from './types';
import type { ShopDef } from '../shops';

// SHIVER ME TIMBERS, Viking City's story (docs/VIKING_CITY.md; the owner's brief, docs/briefs/viking-city.md).
//
// The isles east of Callis, where the raiders who never went home built their longhalls three hundred years ago and
// painted them mint and flamingo. Their great-great-grandchildren sell a stimulant in little blue vials: glim scraped
// off the white of Callis's towers, cut into rum. It goes down cold and you shiver, and then you're awake for two days.
// The glim goes on living in you, and the cold gets into the heart. The street's answer is ballast, barrow-black in
// milk, to hold you down so you can sleep. Where that black comes from is the Third Daughter's ending (tdEnd).
//
//   vsCrate  A Light Crate. A courier dies on the quay with a vial in your hand. Sigrun Tolle of the Strand Watch
//            takes your word and tells you to go home. Ketil Sund asks you to the Golden Prow.
//   vsProw   The Golden Prow. Who's skimming Ketil's crates: the barman, the skald, the storeroom, and Arne Sund, his
//            brother. Tell Ketil, tell the Watch, or keep it between you and Arne (vsArne: ketil | watch | arne).
//   vsAud    Cold Hands. Aud Ravn, stroke oar of the Prow's boat, can't get warm. The ballast in the boathouses has
//            gone bad, and it comes in on Gudrun Vass's boats. What's wrong with it depends on tdEnd.
//   vsCook   Cold Key. The cookhouse in the fog, and Dolors Mir, once a glim-warden of the Morning Tower. Shut her
//            down, leave her be, or ask her for the settling draught (vsDolors: shut | leave | ask).
//   vsNight  Sundown. Race night, and Gudrun's crews come over the north bridge for the Prow.
//   vsHolm   The Holm. Ketil, alone in the house with the staircase (shiverEnd: watch | jarl | cure; cure needs
//            vsDolors 'ask').
//
// Names are the north's, kept short three hundred years on: Sund, Tolle, Dahl, Ravn, Vass, Lund, Brekke, Kolb.
//
// Rewritten 2026-12-12 (side quest bar):
// - Crate: Lasse's crate on the quay (a Vass yard tally chalked on the lid), and whether you give Sigrun Ketil's name
//   (vsCrateKetil = 'told' | 'kept'); Sigrun and Ketil both read it.
// - Prow: Ketil on the Holm speaks of Arne as you left him (vsArne).
// - Cold Hands: no fight in the yard; the sacks are open to look at. Back with Aud, name Gudrun to the boathouses or
//   don't (vsAudName = 'gudrun' | 'quiet'). Sundown reads it.
// - Cold Key: no fight on the key; you find the jars and the warden's ledger before Dolors speaks, so she says less.
// - Sundown: Signe Vass leads her mother's crews onto the bridge, and tells you Ketil isn't even at the Prow. Talk
//   them home (if the boathouses know whose ballast it was), or fight (vsNightHow = 'talked' | 'fought').
// - Holm: the Jarl's money is real. Bersi pays you once a month (vsJarlMonth).

const CRATE = 'vsCrate', PROW = 'vsProw', AUD = 'vsAud', COOK = 'vsCook', NIGHT = 'vsNight', HOLM = 'vsHolm';

// Where things are (world/sites.ts buildVikingCity, buildStrand, buildHolm, buildColdKey; world/morrow.ts VK_SPOTS)
const QUAY = { x: 9694.5, z: 1206.5 };
const WATCH = { x: 10176.5, z: 1449.5 };
const PROWIN = { x: 10166.5, z: 1250.5 };
const STORE = { x: 10158.5, z: 1261.5 };
const BAR = { x: 10172.5, z: 1240.5 };
const SKALD = { x: 10188.5, z: 1296.5 };
const BOATHOUSE = { x: 10184.5, z: 913.5 };
const YARD = { x: 9752.5, z: 1404.5 };
const BALES = { x: 9749.5, z: 1404.5 };
const COLD = { x: 10420.5, y: 24, z: 702.5 };
const COOKHOUSE = { x: 10418.5, z: 688.5 };
const HOLMIN = { x: 10000.5, z: 1695.5 };
const HOLMJETTY = { x: 10000.5, y: 19, z: 1670.5 };
const LAUNCH = { x: 10188.5, y: 19, z: 1232.5 };

type End = 'back' | 'hold' | 'sink';
const end = (g: GameApi) => g.flag('tdEnd') as End | undefined;
const heavies = (g: GameApi, tag: string, n: number) => Math.min(n, killed(g, tag));
const clues = (g: GameApi) => ['vsClueBar', 'vsClueSkald', 'vsClueStore'].filter((f) => g.flag(f)).length;
const done = (g: GameApi, q: string) => at(g, q) === 'done';

/** What's in the bad ballast, by how the Third Daughter's story ended. */
const ballastWhy = (g: GameApi) => {
  const e = end(g);
  if (e === 'hold') return 'There\'s nothing in it but black. Harrowgate\'s, licensed, clean as you like, and three times as strong as anything the boathouses ever had. Nobody told the rowers the measure. They take a spoon of it the way they took a spoon of the old stuff, and their hearts stop.';
  if (e === 'sink') return 'The black in it came up from deep water off the Keys. The Brethren\'s divers bring it up in sacks, and it should be washed in fresh water for a week before anyone puts it in milk. This lot was never washed. It\'s full of sea-salt, and enough salt stops a heart.';
  return 'There\'s hardly any black in it. Since the black went back into the barrows there\'s none to be had, so somebody cut it with lamp soot and slaked lime to make the sacks go round. The soot does nothing. The lime burns you from the inside.';
};

const ITEMS: ItemDef[] = [
  // Ylva Gren's souvenirs (the Strand stall)
  { id: 'pet_strand_iguana', name: 'A Strand iguana', kind: 'collectible', rarity: 'rare', stack: false, value: 0, icon: { shape: 'bag', a: '#6aa85a', b: '#ff5fa8' }, pet: 'strand_iguana',
    desc: 'Green, a yard long counting the tail, and wearing a pink ribbon it did not ask for. It came over in a crate of oranges, like Orm Dahl\'s, and like Orm Dahl\'s it bites.', stats: 'Use it to add it to your wardrobe for good: it follows you about (pick it under Pet with Change look). Looks only.' },
  { id: 'costume_strandwhites', name: 'Strand whites', kind: 'collectible', rarity: 'epic', stack: false, value: 0, icon: { shape: 'chest', a: '#f4f2ee', b: '#ff8fc0' }, costume: 'strandwhites',
    desc: 'A white linen coat and trousers over a pink shirt open at the neck. Everyone on the Strand who matters wears them, and so does everyone who wants you to think they do.', stats: 'Use it to add it to your wardrobe for good, and wear it at once if you like (/costume changes or takes it off later). It goes over your clothes and armour; looks only.' },
  { id: 'costume_longshipshirt', name: 'Longship shirt', kind: 'collectible', rarity: 'epic', stack: false, value: 0, icon: { shape: 'chest', a: '#3fe0d0', b: '#f6e08a' }, costume: 'longshipshirt',
    desc: 'A short-sleeved shirt in sea-green with longships printed all over it, wide trousers and a straw hat. Nobody born in Viking City has ever worn one. Ylva sells forty a week.', stats: 'Use it to add it to your wardrobe for good, and wear it at once if you like (/costume changes or takes it off later). It goes over your clothes and armour; looks only.' },
  { id: 'costume_jarl', name: 'Jarl of the Strand', kind: 'collectible', rarity: 'epic', stack: false, value: 0, icon: { shape: 'chest', a: '#ff4fb0', b: '#ffc040' }, costume: 'jarl',
    desc: 'A long flamingo coat with gold at the edges, over white. Cut the way Ketil Sund has his cut, which Ketil Sund does not know about.', stats: 'Use it to add it to your wardrobe for good, and wear it at once if you like (/costume changes or takes it off later). It goes over your clothes and armour; looks only.' },
  { id: 'halter_seafoam', name: 'Seafoam palomino', kind: 'collectible', rarity: 'epic', stack: false, value: 0, icon: { shape: 'shoe', a: '#e8c070', b: '#3fe0d0' }, mount: { coat: '#e8c070', mane: '#f8f4ee', cloth: '#3fe0d0', glow: false },
    desc: 'A gold palomino with a white mane, in a sea-green saddlecloth. Walks the Strand as if she owns a hall on it.', stats: 'A horse. Use it, or press G, to ride. Every horse keeps the same pace.' },
  { id: 'mount_flamingo_strand', name: 'Strand flamingo', kind: 'collectible', rarity: 'epic', stack: false, value: 0, icon: { shape: 'shoe', a: '#f58fb0', b: '#1a1a1e' }, mount: { coat: '#f58fb0', mane: '#e0507a', cloth: '#3fe0d0', glow: false, breed: 'flamingo' },
    desc: 'A flamingo the size of a horse, bred on the salt pans behind the Mangroves and broken to the saddle by people with more patience than sense. Stands on one leg when you get down.', stats: 'A mount. Use it, or press G, to ride. Every mount keeps the same pace.' },
  { id: 'mount_flamingo_sundown', name: 'Sundown flamingo', kind: 'collectible', rarity: 'legendary', stack: false, value: 0, icon: { shape: 'shoe', a: '#ffa070', b: '#ffd27a' }, mount: { coat: '#ffa070', mane: '#ff6a5a', cloth: '#f6e08a', glow: true, breed: 'flamingo' },
    desc: 'Orange as the sky over the Strand when the Regatta comes in, with eyes that hold the light after dark. The stewards give them only for pennants.', stats: 'A mount. Use it, or press G, to ride. Every mount keeps the same pace.' },
  { id: 'shiver_vial', name: 'A blue glass vial', kind: 'quest', rarity: 'uncommon', stack: false, value: 0, icon: { shape: 'bottle', a: '#5ac8ff', b: '#e8f4ff' },
    desc: 'A little blue glass vial, stoppered with wax, the length of your finger. The stuff inside is clear and moves slowly, like syrup. It\'s cold to hold, colder than the day.' },
];

// ------------------------------------------------------------------ the people

const LOOK = {
  lasse: { skin: '#c89070', hair: '#c8a060', hairStyle: 0, eyes: '#5a7a9a', tunic: '#3ab0c8', trim: '#f4ece0', trousers: '#f4ece0', boots: '#6a4a2a', build: 0.95, age: 0.25 },
  sigrun: { skin: '#e0a888', hair: '#e8d090', hairStyle: 2, eyes: '#4a7a9a', tunic: '#f6f2ea', trim: '#3ab0c8', trousers: '#e8e2d6', boots: '#8a6a4a', lashes: true, build: 0.95, age: 0.4 },
  orm: { skin: '#c88a62', hair: '#3a2a1e', hairStyle: 1, facial: 2, eyes: '#5a3a1a', tunic: '#f2c0a0', trim: '#8ed0b4', trousers: '#f4ece0', boots: '#e8e2d6', build: 1.05, age: 0.4 },
  ketil: { skin: '#c88a62', hair: '#1e1a18', hairStyle: 3, facial: 1, eyes: '#3a2a1a', tunic: '#ff4fb0', trim: '#ffc040', trousers: '#f8f4ee', boots: '#f8f4ee', build: 1.0, age: 0.45 },
  arne: { skin: '#c88a62', hair: '#1e1a18', hairStyle: 0, eyes: '#3a2a1a', tunic: '#b070ff', trim: '#f8f4ee', trousers: '#f8f4ee', boots: '#3a2a1e', build: 0.9, age: 0.3 },
  bersi: { skin: '#b07a50', hair: '#8a847c', hairStyle: 1, beard: true, eyes: '#3a4a5a', tunic: '#f4ece0', trim: '#2a2a30', trousers: '#2a2a30', boots: '#1e1a18', apron: true, build: 1.15, age: 0.6 },
  eirik: { skin: '#e2b894', hair: '#e8c870', hairStyle: 2, eyes: '#3a7a6a', tunic: '#3ae0ff', trim: '#ff4fb0', trousers: '#f8f4ee', boots: '#f8f4ee', build: 0.9, age: 0.3 },
  aud: { skin: '#d8a078', hair: '#7a2a1a', hairStyle: 2, eyes: '#4a6a3a', tunic: '#f8f4ee', trim: '#ff4fb0', trousers: '#3a3a4a', boots: '#3a2a1e', lashes: true, build: 1.05, height: 1.04, age: 0.25 },
  gudrun: { skin: '#c89070', hair: '#c8c0b8', hairStyle: 2, eyes: '#4a5a6a', tunic: '#2a3a6a', trim: '#ffc040', trousers: '#3a3430', boots: '#2a1e14', apron: true, lashes: true, build: 1.1, age: 0.6 },
  dolors: { skin: '#e8d8d0', hair: '#f4f0ec', hairStyle: 2, eyes: '#a8c8e0', tunic: '#e8ecf0', trim: '#5ac8ff', trousers: '#b8c0c8', boots: '#4a4a50', lashes: true, build: 0.8, age: 0.65 },
} as const;

const NPCS: NpcDef[] = [
  { land: 'morrow', id: 'vs_lasse', name: 'Lasse Brekke', title: 'Courier', look: LOOK.lasse,
    schedule: [{ from: 0, to: 24, at: [QUAY.x, QUAY.z], face: [QUAY.x - 2, QUAY.z], anim: 'seated' }],
    when: (g) => !at(g, CRATE) },
  { land: 'morrow', id: 'vs_sigrun', name: 'Sigrun Tolle', title: 'Captain of the Strand Watch', look: LOOK.sigrun,
    schedule: [{ from: 0, to: 24, at: [WATCH.x, WATCH.z], face: [WATCH.x + 3, WATCH.z], anim: 'idle' , y: 19, indoors: true }],
    barks: ['Walk on.', 'Nothing to see. There never is.'] },
  { land: 'morrow', id: 'vs_orm', name: 'Orm Dahl', title: 'Of the Strand Watch', look: LOOK.orm,
    schedule: [{ from: 0, to: 24, at: [WATCH.x - 5, WATCH.z - 3], face: [WATCH.x - 5, WATCH.z - 5], anim: 'read' , y: 19, indoors: true }],
    barks: ['Sweetness, no.', 'She bites. Not hard.'] },
  { land: 'morrow', id: 'vs_ketil', name: 'Ketil Sund', title: 'The Jarl of the Strand', look: LOOK.ketil,
    schedule: [{ from: 0, to: 24, at: [PROWIN.x, PROWIN.z], face: [PROWIN.x + 3, PROWIN.z], anim: 'idle' , y: 19, indoors: true }],
    barks: ['Sit, sit. Somebody bring them a drink.', 'Everything here is mine but the weather.'],
    when: (g) => !at(g, HOLM) },
  { land: 'morrow', id: 'vs_ketilH', name: 'Ketil Sund', title: 'The Jarl of the Strand', look: LOOK.ketil,
    schedule: [{ from: 0, to: 24, at: [HOLMIN.x, HOLMIN.z], face: [HOLMIN.x, HOLMIN.z - 3], anim: 'idle' , y: 19, indoors: true }],
    when: (g) => at(g, HOLM) === 'holm' },
  { land: 'morrow', id: 'vs_arne', name: 'Arne Sund', title: 'Ketil\'s brother', look: LOOK.arne,
    schedule: [{ from: 0, to: 24, at: [PROWIN.x - 6, PROWIN.z + 5], face: [PROWIN.x - 3, PROWIN.z + 5], anim: 'idle' , y: 19, indoors: true }],
    barks: ['What.', 'Ask my brother. Everyone does.'],
    when: (g) => !done(g, PROW) || g.flag('vsArne') === 'arne' },
  { land: 'morrow', id: 'vs_bersi', name: 'Bersi Kolb', title: 'Barman, the Golden Prow', look: LOOK.bersi,
    schedule: [{ from: 0, to: 24, at: [BAR.x, BAR.z], face: [BAR.x, BAR.z + 3], anim: 'idle' , y: 19, indoors: true }],
    barks: ['Mead, rum, or the other.', 'Glasses on the bar, not on the floor.'] },
  { land: 'morrow', id: 'vs_eirik', name: 'Eirik Lund', title: 'Skald of the Strand', look: LOOK.eirik,
    schedule: [{ from: 0, to: 24, at: [SKALD.x, SKALD.z], face: [SKALD.x + 3, SKALD.z], anim: 'perform' }],
    barks: ['Oh, the sun goes down on the Strand,', 'Requests! Within reason!'] },
  { land: 'morrow', id: 'vs_aud', name: 'Aud Ravn', title: 'Stroke oar, the Golden Prow', look: LOOK.aud,
    schedule: [{ from: 0, to: 24, at: [BOATHOUSE.x, BOATHOUSE.z], face: [BOATHOUSE.x + 3, BOATHOUSE.z], anim: 'idle' }],
    barks: ['Cold out, isn\'t it.', 'Nobody touches the boat.'] },
  { land: 'morrow', id: 'vs_gudrun', name: 'Gudrun Vass', title: 'Of Vass & Daughters, boatbuilders', look: LOOK.gudrun,
    schedule: [{ from: 0, to: 24, at: [YARD.x, YARD.z], face: [YARD.x + 3, YARD.z + 2], anim: 'idle' }],
    barks: ['Mind the slip.', 'If you\'re not buying a boat, you\'re in the way.'] },
  // Gudrun's youngest, at the head of her crews on the north bridge on race night
  { land: 'morrow', id: 'vs_signe', name: 'Signe Vass', title: 'Of Vass & Daughters', look: { ...LOOK.gudrun, hair: '#c8a060', build: 1.0, age: 0.25 },
    schedule: [{ from: 0, to: 24, at: [10036.5, 1190.5], face: [10030, 1190], anim: 'idle' }],
    when: (g) => at(g, NIGHT) === 'bridge',
    barks: ['Move.'] },
  { land: 'morrow', id: 'vs_ylva', name: 'Ylva Gren', title: 'Souvenirs, the Strand', look: { frame: 'f', skin: '#e2b894', hair: '#f0d890', hairStyle: 2, eyes: '#3a7a9a', tunic: '#f6e08a', trim: '#ff5fa8', shirt: '#3fe0d0', trousers: '#f4f0e8', boots: '#c8a878', hat: 'wide', hatColor: '#e8d8a0', lashes: true, earring: '#ffc040', build: 1.0, age: 0.4 },
    schedule: [{ from: 0, to: 24, at: [10186.5, 1288.5], face: [10192, 1288.5], anim: 'idle' }],
    barks: ['Souvenirs! Things to take home and explain!', 'Helmets with horns. Everyone asks.', 'Iguanas, fresh in with the oranges.'] },
  // Ebba Platt, out of the Third Daughter (content/kingsbarrow.ts): if the Held still walk behind Northgate's wall,
  // she said she'd go "somewhere warm, with no barrows in it". This is where she went.
  { land: 'morrow', id: 'vs_ebba', name: 'Ebba Platt', title: 'On the Strand, for the warm',
    look: { skin: '#e0a880', hair: '#8a6a44', hairStyle: 4, eyes: '#4a5a6a', tunic: '#f6e08a', trim: '#ff8fc0', trousers: '#f4f0e8', boots: '#c8a878', hat: 'wide', hatColor: '#e8d8a0', lashes: true, build: 1.1, age: 0.4 },
    schedule: [{ from: 0, to: 24, at: [10196.5, 1276.5], face: [10206, 1276.5], anim: 'idle' }],
    barks: ['Warm. Finally.', 'No barrows. Not one.'],
    when: (g) => g.flag('tdEnd') === 'hold' },
  { land: 'morrow', id: 'vs_dolors', name: 'Dolors Mir', title: 'The cook on Cold Key', look: LOOK.dolors,
    schedule: [{ from: 0, to: 24, at: [COOKHOUSE.x, COOKHOUSE.z], face: [COOKHOUSE.x, COOKHOUSE.z + 3], anim: 'cook' , y: 24, indoors: true }],
    barks: ['Shut the door. The fog gets in the pans.'],
    when: (g) => g.flag('vsDolors') !== 'shut' },
];

// ------------------------------------------------------------------ I. A Light Crate (Lasse, Sigrun, Ketil)

const lasse: DialogueTree = {
  start: () => 'la1',
  nodes: {
    la1: { speaker: 'narrator', text: 'A young man sitting against a bollard on the quay, in a shirt the colour of the sea in a picture. His hand is pressed flat to his side. The linen under it is red, and getting redder. Nobody on the quay is looking at him. They have been careful not to.', next: 'la2' },
    la2: { text: 'Hey. You. Not from here. Good. Come here. Closer, I\'m not going to shout.', next: 'la3' },
    la3: { speaker: 'narrator', text: 'He takes his hand from his side long enough to push something into yours: a little blue glass vial, stoppered with wax, cold as a stone out of a river.', next: 'la4' },
    la4: { text: 'Tell Ketil the crate was light. It was light when they gave it me. Not me. I never touched it. Tell him that. Ketil. Golden Prow. Everyone knows.', next: 'la5' },
    la5: {
      text: 'Tell him it wasn\'t me.',
      options: [{ text: 'Somebody get the Watch! There\'s a man hurt here!', next: 'la6', effect: (g) => { g.give('shiver_vial', 1); g.setStage(CRATE, 'sigrun'); } }],
    },
    la6: { speaker: 'narrator', text: 'People look up at last. His crate is still on the bollard beside him, lid off. By the time two of the Strand Watch come running from the bridge in their white linen, he has stopped breathing. One of them looks at the vial in your hand, and then at you, and tells you the captain will want a word. Across the bay, on the Strand. The white house with the blue light.' },
  },
};

const sigrunNodes: Record<string, DNode> = {
  sg1: { speaker: 'narrator', text: 'A woman in white linen with the sleeves pushed up past her elbows, her nose burned pink by the sun. She is reading a report and does not stop reading it when you come in.', next: 'sg2' },
  sg2: { text: 'You\'re the one from the quay. Captain Sigrun Tolle. Sit if you want. Tell me what he said, all of it, and don\'t make it sound better than it was.', next: 'sg3' },
  sg3: {
    speaker: 'narrator',
    text: 'You tell her about the quay. Then you come to the name.',
    options: [
      { text: '"Tell Ketil the crate was light." Ketil, at the Golden Prow.', effect: (g) => g.setFlag('vsCrateKetil', 'told'), next: 'sg3t' },
      { text: '"Tell someone the crate was light." (Leave Ketil\'s name out.)', effect: (g) => g.setFlag('vsCrateKetil', 'kept'), next: 'sg3k' },
    ],
  },
  sg3t: { speaker: 'narrator', text: 'When you get to Ketil\'s name she puts the report down.', next: 'sg4' },
  sg3k: { speaker: 'narrator', text: 'She hears the gap where the name was. She doesn\'t say so. She turns a page of the report she isn\'t reading.', next: 'sg4' },
  sg4: { text: 'Lasse Brekke. Nineteen. Rowed for the Prow\'s second boat last year. Carried crates for Ketil Sund this year, because it pays better than rowing, and now he\'s dead on the quay, and nobody saw a thing, because nobody on Harbour Isle has seen a thing since my grandmother\'s day.', next: 'sg5' },
  sg5: { text: 'That vial is shiver. You\'ll have heard of it, or you will. Keep it, I\'ve got a cupboard full. Now. My advice is free, and it\'s this: get back on the Sundowner and go home. Whatever Lasse wanted Ketil to hear, Ketil will hear it from someone. It doesn\'t have to be you.', next: 'sg6' },
  sg6: { as: 'vs_orm', text: 'Captain. Ketil\'s runner\'s outside. Says Ketil would be honoured, his word, honoured, if the stranger from the quay would come to the Golden Prow. Tonight, or now. He\'s not fussy.', next: 'sg7' },
  sg7: {
    text: (g) => (g.flag('vsCrateKetil') === 'kept' ? 'And there\'s the name you left out. I\'d have done the same, my first day here. Go, if you\'re going. If you see something a captain ought to know, I\'d take it kindly.' : 'Of course he is. News gets over that bay faster than the Watch does. Go, then, if you\'re going. You don\'t owe me anything. But if you see something in that hall that a captain ought to know, I\'d take it kindly.'),
    options: [{ text: 'I\'ll go and see what Ketil Sund wants.', effect: (g) => g.setStage(CRATE, 'ketil') }],
  },
  sgWait: { text: (g) => {
    const s = at(g, PROW), a = at(g, AUD), c = at(g, COOK);
    if (s === 'ask' || s === 'arne') return 'Someone\'s been taking from Ketil\'s crates and he wants a name, and he asked you. Funny, isn\'t it, a stranger. He doesn\'t trust a soul who works for him.';
    if (a && a !== 'done') return 'Two rowers dead in a month, and Aud Ravn looking like a ghost. If it\'s the ballast, I want to know whose boats it came in on. I think I know. I want to be able to say it.';
    if (c && c !== 'done') return 'Cold Key. I\'ve never been. The Watch hasn\'t a boat that can find it in that fog, and the ones who\'ve tried it on their own didn\'t come back to say.';
    return 'Walk on, stranger. I\'ve reports.';
  } },
};
const sigrun: DialogueTree = {
  start: (g) => {
    const c = at(g, CRATE);
    if (c === 'sigrun') return 'sg1';
    if (done(g, COOK) && !at(g, NIGHT)) return 'sn1';
    const n = at(g, NIGHT);
    if (n === 'night') return 'snWait';
    if (n === 'bridge' || n === 'fight') return 'snWait';
    if (n === 'sigrun') return 'sn5';
    if (at(g, HOLM) === 'done') return 'sgEnd';
    return 'sgWait';
  },
  nodes: {
    ...sigrunNodes,
    // V. Sundown
    sn1: { text: 'You\'re back from Cold Key, and in one piece. Good. Then you\'ll want this before anyone else hears it: Gudrun Vass is coming for the Prow. Tonight. Race night.', next: 'sn2' },
    sn2: { text: (g) => (g.flag('vsAudName') === 'gudrun' ? 'The boathouses stopped buying from her the night Aud named her. She\'s going to take it out of Ketil. Her crews come over the north bridge at sundown, while the whole isle watches the boats.' : 'Every hall races its longship down the Strand at sundown, and the whole isle is on the beach. Gudrun\'s crews are coming over the north bridge for the Prow\'s cellar while they watch.'), next: 'sn3' },
    sn3: { text: 'I\'ve six in the Watch. Six, against her yards. I can\'t stop it. You might. Hold the north bridge. If they don\'t get over, they don\'t get the Prow.', next: 'sn4' },
    snBridge: { text: 'The north bridge, Oar Street end. Gudrun\'s crews. Go.' },
    sn4: {
      text: 'I know whose side that puts you on. I\'m not asking you to like it. I\'m asking you to stop a fight on a beach full of children.',
      options: [{ text: 'I\'ll hold the north bridge.', effect: (g) => g.setStage(NIGHT, 'bridge') }, { text: 'Not yet.' }],
    },
    snWait: { text: (g) => (at(g, NIGHT) === 'fight' ? `The north bridge, Oar Street end. Gudrun's crews. ${heavies(g, 'vsBridge', 4)} of 4 down.` : 'The north bridge, Oar Street end. Gudrun\'s crews. Go.') },
    sn5: { speaker: 'narrator', text: 'Sigrun is on the Watch\'s step, watching the last of the boats come in. The halls are lit up behind her, pink and blue, the whole length of the Strand.', next: 'sn6' },
    sn6: { text: (g) => (g.flag('vsNightHow') === 'talked' ? 'They went home. Signe Vass walked them back over the bridge herself, past her mother\'s office, and didn\'t go in. Nobody hurt. On race night. I\'ll remember that.' : 'They didn\'t get over. Gudrun\'s sent word she was never near the bridge and doesn\'t know those men, which is how I know she sent them.'), next: 'sn7' },
    sn7: { text: 'And Signe was right: Ketil wasn\'t in the Prow. He\'s on the Holm, every light lit. Bersi says he took a crate of vials. Ketil doesn\'t take shiver. He sells it.', next: 'sn8' },
    sn8: {
      text: 'Somebody has to go over there before morning. Better you than me, he\'ll open the door to you. His launch is at the foot of the beach below the Prow.',
      options: [{ text: 'I\'ll go to the Holm.', effect: (g) => { g.setStage(NIGHT, 'done'); deed(g, g.flag('vsNightHow') === 'talked' ? { id: 'vsNight:bridge', a: 4, tr: { courage: 2, compassion: 2 }, npc: { vs_sigrun: 15 }, note: 'Talked Gudrun Vass\'s crews off the north bridge on race night, with nobody hurt.' } : { id: 'vsNight:bridge', a: 2, tr: { courage: 3 }, npc: { vs_sigrun: 10 }, note: 'Held the north bridge on race night, so Gudrun Vass\'s crews never reached the Golden Prow.' }); g.addMarks(820); } }],
    },
    sgEnd: { text: (g) => {
      const e = g.flag('shiverEnd');
      if (e === 'watch') return 'Ketil\'s in the cells and the Prow\'s shut. Orm gives it a year before someone opens it again under another name. Orm\'s an optimist. Thank you. I mean it.';
      if (e === 'cure') return 'The draught\'s in every boathouse, free, and the ballast men are standing about with sacks nobody wants. Ketil sailed at dawn. I watched him go and did nothing. I\'m not sure what that makes me.';
      return 'Jarl. Every hall pays you now. Every one of those halls sold the cold to a rower. You know that. Walk on.';
    } },
  },
};

// Ketil at the Prow
const ketilNodes: Record<string, DNode> = {
  kt1: { speaker: 'narrator', text: 'The biggest hall on the Strand, gold and pink, and in the middle of it a man in a pink silk tunic over white linen, gold at his throat, rings on every finger. He gets up when he sees you. He is shorter than the room makes you expect.', next: 'kt2' },
  kt2: { text: (g) => (g.flag('vsCrateKetil') === 'kept' ? 'There they are! The one who sat with Lasse, and then sat with Sigrun Tolle and didn\'t say my name. I heard before you were across the bay. Sit. Ketil Sund.' : 'There they are! Sit. Sit, please. Bersi, a drink, the good mead, not the mead you give the Watch. Ketil Sund. You were with Lasse at the end. That was kind. Nobody else on that quay would have done it, and I know every one of them by name.'), next: 'kt3' },
  kt3: { speaker: 'narrator', text: 'You tell him what Lasse said. The crate was light. Not me. Ketil listens with a smile that doesn\'t move at all, and when you\'ve finished, he turns one of his rings round and round.', next: 'kt4' },
  kt4: { text: 'Light. It\'s been light for two months. A vial short here, two there. I thought it was Lasse. Lasse thought it was me thinking it was him, and so he got nervous, and somebody else got nervous about him being nervous. That\'s how it goes. That\'s how it always goes.', next: 'kt5' },
  kt5: { text: 'Here\'s my trouble. Everyone in this hall works for me, so anyone in this hall could be taking from me, so I can\'t ask anyone in this hall. You, though. You came off a boat yesterday. You don\'t owe anyone here a thing. Find out who\'s skimming my crates. I pay well. Ask anyone. Ask the Watch, they\'ll tell you, with a face like vinegar.', next: 'kt6' },
  kt6: {
    text: 'Bersi behind the bar sees every glass that goes out. Eirik on the promenade hears everything, because nobody thinks a man singing is listening. And the crates go in the storeroom at the back, there. Start where you like.',
    options: [
      { text: 'I\'ll find out who\'s skimming your crates.', effect: (g) => { g.addMarks(520); g.setStage(CRATE, 'done'); } },
      { text: 'I\'ll think about it.' },
    ],
  },
  ktWait: { text: (g) => (at(g, PROW) === 'arne' ? 'You\'ve got a look on your face. Don\'t tell me here. Whoever it is, tell them first, and then come and tell me, if you still want to.' : `Bersi, Eirik, the storeroom. ${clues(g)} of three. Take your time. Not too much.`) },
  ktAfter: { text: (g) => {
    const a = g.flag('vsArne');
    if (a === 'ketil') return 'Arne\'s running the Wreck Bar for me now. Out on the sand, by himself, with the gulls. He\'ll learn something out there or he won\'t. Have another drink.';
    if (a === 'watch') return 'You gave my brother to Sigrun Tolle. I know why. I\'d have done it to him myself, given ten years. Drink your drink.';
    return 'The crates have stopped coming up light. Funny. I don\'t ask. Have a drink.';
  } },
};
const ketil: DialogueTree = {
  start: (g) => {
    const c = at(g, CRATE), p = at(g, PROW);
    if (c === 'ketil') return 'kt1';
    if (p === 'ask' || p === 'arne') return 'ktWait';
    if (c === 'done') return 'ktAfter';
    return 'ktNone';
  },
  nodes: { ...ketilNodes, ktNone: { text: 'Do I know you? No. Bersi, do we know them? No. Enjoy the Strand.' } },
};

// ------------------------------------------------------------------ II. The Golden Prow (Bersi, Eirik, the storeroom, Arne)

/** The Jarl's money comes in once a calendar month: Bersi pays on the first visit of each. */
const jarlMonth = () => new Date().toISOString().slice(0, 7);

const bersi: DialogueTree = {
  start: (g) => (at(g, PROW) === 'ask' && !g.flag('vsClueBar') ? 'bs1' : g.flag('shiverEnd') === 'jarl' && g.flag('vsJarlMonth') !== jarlMonth() ? 'bsPay' : 'bsAny'),
  nodes: {
    bs1: { text: 'Ketil sent you. Don\'t look like that, everyone knows. Forty years behind this bar. I\'ve seen his father skimmed and his father\'s partner skimmed, and I\'ll tell you what I told them. It\'s never the one who looks nervous.', next: 'bs2' },
    bs2: { text: 'What I see is glasses. A man drinks mead, he\'s happy. A man drinks rum with a drop of blue in it, he\'s happy for two days. And for two months there\'s been a lot of rum going down that end of the hall, where Arne sits, and it isn\'t Arne paying for it. It\'s his friends. Arne\'s got a lot of new friends.', next: 'bs3' },
    bs3: {
      text: 'I didn\'t say anything. I\'m a barman.',
      options: [{ text: 'You didn\'t say anything.', effect: (g) => { g.setFlag('vsClueBar', 1); if (clues(g) >= 3) g.setStage(PROW, 'arne'); } }],
    },
    bsAny: { text: 'Mead, rum, or the other. The other\'s not on the board, so don\'t ask for it by name.' },
    bsPay: {
      speaker: 'narrator',
      text: 'Bersi puts a ledger and a fat purse on the bar without a word. Every hall on the Strand, paid in full, the first of the month. He doesn\'t look at your rings.',
      options: [{ text: '(Take the purse.)', effect: (g) => { g.setFlag('vsJarlMonth', jarlMonth()); g.addMarks(1500); } }],
    },
  },
};

const eirik: DialogueTree = {
  start: (g) => (at(g, PROW) === 'ask' && !g.flag('vsClueSkald') ? 'ek1' : 'ekAny'),
  nodes: {
    ek1: { speaker: 'narrator', text: 'A young man in a sky-blue tunic with a small harp on a strap, playing to the sea. He has a good voice, and he knows it, and he\'s singing about the sunset, which is not for another four hours.', next: 'ek2' },
    ek2: { text: 'A request? I do "The Sun Goes Down on the Strand", "The Sun Goes Down on the Strand (Slow)", and one about a girl in Callis that I\'m not allowed to do any more.', next: 'ek3' },
    ek3: { speaker: 'narrator', text: 'You tell him what you\'re after. He goes on playing, more quietly.', next: 'ek4' },
    ek4: { text: 'Nobody listens to a skald. They talk right over you, and the louder you play, the louder they talk. Arne Sund has been out here three nights this month with men off Gudrun Vass\'s boats. Not the boats she builds. The ones she brings in. The ones from the Brethren.', next: 'ek5' },
    ek5: {
      text: 'I made a verse about it. I\'m not going to sing it. Here, that one\'s free. The sun\'s going down on the Strand, oh, the sun is going down.',
      options: [{ text: 'Thank you, Eirik.', effect: (g) => { g.setFlag('vsClueSkald', 1); if (clues(g) >= 3) g.setStage(PROW, 'arne'); } }],
    },
    ekAny: { text: (g) => (g.flag('shiverEnd') === 'cure'
      ? 'I wrote a new one. About a jarl who sailed off at dawn, waving. It\'s the best thing I\'ve done. Nobody believes it\'s true.'
      : 'Oh, the sun goes down on the Strand, and the halls light up pink and blue. Request? No? Fair enough.') },
  },
};

const arne: DialogueTree = {
  start: (g) => (at(g, PROW) === 'arne' ? 'ar1' : done(g, PROW) && g.flag('vsArne') === 'arne' ? 'arAfter' : 'arAny'),
  nodes: {
    ar1: { speaker: 'narrator', text: 'Ketil\'s younger brother, in lilac, at the far end of the hall with a glass he isn\'t drinking. He has his brother\'s face and none of his ease.', next: 'ar2' },
    ar2: { text: 'You\'ve been talking to Bersi. And the skald. I saw. You\'ve got the look Ketil gets when he\'s found something out and he\'s working out how much to enjoy it.', next: 'ar3' },
    ar3: { speaker: 'narrator', text: 'You tell him what you know: the rum at his end of the hall, Gudrun\'s men on the promenade, the vials in the storeroom watered thin and stoppered again with new wax.', next: 'ar4' },
    ar4: { text: 'A vial short in a crate. Two. Ketil never even counted until this summer. I\'ve been selling them to Gudrun\'s crews at half price, and she\'s been selling them on, and in a year I\'d have had my own boat and my own hall and my own name on it. Not Ketil\'s brother. Arne Sund.', next: 'ar5' },
    ar5: { text: 'I didn\'t touch Lasse. I swear it. Gudrun\'s men did that, because he started asking who was buying, and I told them he was asking. That\'s all I did. I told them.', next: 'ar6' },
    ar6: {
      text: 'So. What are you going to do?',
      options: [
        { text: 'Your brother hears it. From me, today.', next: 'arKetil' },
        { text: 'This goes to the Watch. A man\'s dead.', next: 'arWatch' },
        { text: 'Stop. Today. And it stays between us.', next: 'arQuiet' },
      ],
    },
    arKetil: {
      text: 'He\'ll forgive me. That\'s the worst of it. He\'ll put his arm round my neck and forgive me and send me somewhere with no people in it, and I\'ll be his little brother for the rest of my life.',
      options: [{ text: 'Then be his little brother.', effect: (g) => { g.setFlag('vsArne', 'ketil'); deed(g, { id: 'vsProw:ketil', tr: { loyalty: 4 }, npc: { vs_ketil: 15, vs_arne: -10 }, note: 'Told Ketil Sund that his brother Arne was skimming his crates.' }); g.addMarks(640); g.setStage(PROW, 'done'); } }],
    },
    arWatch: {
      text: 'Sigrun Tolle. She\'s been waiting ten years for a Sund. All right. All right. I\'ll walk over myself. I don\'t want to be carried.',
      options: [{ text: 'Walk, then.', effect: (g) => { g.setFlag('vsArne', 'watch'); deed(g, { id: 'vsProw:watch', a: 3, tr: { honesty: 5 }, npc: { vs_sigrun: 15, vs_ketil: -10, vs_arne: -20 }, note: 'Sent Arne Sund to the Strand Watch for the skimming that got a courier killed.' }); g.addMarks(640); g.setStage(PROW, 'done'); } }],
    },
    arQuiet: {
      text: 'Between us. You\'d do that. Why would you do that? No, don\'t tell me. I\'ll stop. I\'ll tell Gudrun I\'m out. She won\'t like it.',
      options: [{ text: 'Tell her.', effect: (g) => { g.setFlag('vsArne', 'arne'); deed(g, { id: 'vsProw:arne', tr: { compassion: 3, deception: 3, honesty: -2 }, npc: { vs_arne: 20 }, note: 'Kept Arne Sund\'s skimming from his brother and the Watch, on his word that he would stop.' }); g.addMarks(640); g.setStage(PROW, 'done'); } }],
    },
    arAfter: { text: 'I told Gudrun I\'m out. She laughed. Nobody\'s out, she said. I\'m still here, though. That\'s something.' },
    arAny: { text: 'Ask my brother. Everyone does.' },
  },
};

// ------------------------------------------------------------------ III. Cold Hands (Aud, the yard, Gudrun)

const aud: DialogueTree = {
  start: (g) => {
    const a = at(g, AUD);
    if (!a) return done(g, PROW) ? 'au1' : 'auAny';
    if (a === 'aud2') return 'auB1';
    if (a === 'done' && !at(g, COOK)) return 'auC1';
    if (at(g, COOK) === 'cold') return 'auC5';
    return 'auWait';
  },
  nodes: {
    au1: { speaker: 'narrator', text: 'A tall woman in a white shirt and a pink sash on the promenade outside the Prow\'s boathouse, with her arms wrapped round herself. It\'s a hot day. Her lips are blue.', next: 'au2' },
    au2: { text: 'You\'re Ketil\'s stranger. Aud Ravn. I stroke the Prow\'s boat. Three Sundown Races, three wins, and I\'d like a fourth, and I can\'t get warm.', next: 'au3' },
    au3: { text: 'Every rower on the Strand takes shiver on race days. You row twice as far. And every one of us takes ballast after, to come down, or you\'d never sleep again. That\'s how it\'s always been. Then last month Halvar off the Seventh Wave\'s boat didn\'t wake up. Then Inga off the Kraken Club\'s. Same ballast. Same sacks.', next: 'au4' },
    au4: { text: 'I\'ve stopped the ballast. So I don\'t sleep, and I\'m cold right through, and my fingernails have gone clear. Look. Like glass. The race is in a week.', next: 'au5' },
    au5: {
      text: 'The ballast comes in on Gudrun Vass\'s boats, from the Brethren. Her yard\'s on Harbour Isle, south of the quay. Find out what\'s in those sacks. Please. Before somebody else doesn\'t wake up.',
      options: [{ text: 'I\'ll look at Gudrun Vass\'s sacks.', effect: (g) => g.setStage(AUD, 'yard') }, { text: 'Not now.' }],
    },
    auWait: { text: (g) => (at(g, AUD) === 'yard' ? 'Gudrun\'s yard, south of the quay on Harbour Isle. Her men eat at noon. The sacks are by the shed.' : 'Did she tell you? What did she say?') },
    auB1: { speaker: 'narrator', text: 'You tell Aud what Gudrun told you. She sits down on the boathouse step, all at once, as if her knees had decided it.', next: 'auB2' },
    auB2: { text: (g) => `${ballastWhy(g).split('.')[0]}. And she knew. Two rowers, and she knew, and she kept selling it.`, next: 'auB3' },
    auB3: {
      text: 'I\'ll tell the boathouses. All of them, tonight. Do I tell them whose boats it came in on? Gudrun has crews. They\'ll know who said it.',
      options: [
        { text: 'Tell them it\'s Gudrun\'s. They should know who sold it.', effect: (g) => { g.setFlag('vsAudName', 'gudrun'); g.setStage(AUD, 'done'); deed(g, { id: 'vsAud:told', a: 2, tr: { compassion: 2, courage: 2 }, npc: { vs_aud: 15, vs_gudrun: -15 }, note: 'Found out what was killing the rowers on the Strand, and had Aud Ravn name Gudrun Vass to every boathouse.' }); g.addMarks(700); }, next: 'auB4' },
        { text: 'Tell them the ballast is bad. Leave the name out, and stay safe.', effect: (g) => { g.setFlag('vsAudName', 'quiet'); g.setStage(AUD, 'done'); deed(g, { id: 'vsAud:told', a: 2, tr: { compassion: 3 }, npc: { vs_aud: 10 }, note: 'Found out what was killing the rowers on the Strand, and told Aud Ravn so the boathouses could be warned.' }); g.addMarks(700); }, next: 'auB5' },
      ],
    },
    auB4: { text: 'Gudrun\'s. Out loud, in every boathouse. She\'ll sell nothing on the Strand after tonight. And she\'ll want someone to blame. Here. Ketil pays well. I don\'t spend it.' },
    auB5: { text: 'Bad ballast. No names. They\'ll stop buying, mostly. Some won\'t. Here. Ketil pays well, and I don\'t spend it.' },
    auC1: { text: 'There\'s something else. The shiver. The ballast was bad, but the shiver\'s what makes us need it. It comes from Cold Key, north-east, in the fog. There\'s a cook out there. Nobody\'s seen her but Ketil\'s boatmen.', next: 'auC2' },
    auC2: { text: 'My crew can find Cold Key in any fog. We\'ve raced round it every Sundown since I was fifteen. If you want to see where it comes from, we\'ll row you. We\'ll wait. We won\'t wait long.', next: 'auC3' },
    auC3: {
      text: 'Ketil keeps men on the key. Go carefully.',
      options: [{ text: 'Row me to Cold Key.', effect: (g) => g.setStage(COOK, 'cold') }, { text: 'Later.' }],
    },
    auC5: { text: 'The boat\'s at the foot of the beach, crew\'s in it. Say the word.' },
    auAny: { text: (g) => (g.flag('shiverEnd') === 'cure' ? 'I\'m warm. Isn\'t that stupid? I\'m warm, and I sleep, and I lost the Sundown by a length, and I don\'t care at all.' : 'Nobody touches the boat.') },
  },
};

const gudrun: DialogueTree = {
  start: (g) => (at(g, AUD) === 'gudrun' ? 'gd1' : 'gdAny'),
  nodes: {
    gd1: { speaker: 'narrator', text: 'A grey-haired woman in a carpenter\'s apron, with an adze through her belt and a pencil behind her ear. She watched you open her sacks from the office step and didn\'t come down.', next: 'gd2' },
    gd2: { text: 'Gudrun Vass. Vass and Daughters. I build the best boats on the isles, and I bring in what the isles want from the Brethren, because somebody has to and I\'ve got the boats. You\'ve been in my sacks. Well? What did you find?', next: 'gd3' },
    gd3: { text: (g) => ballastWhy(g), next: 'gd4' },
    gd4: { text: 'I didn\'t make it. I didn\'t cut it. I bring it in, the boathouses buy it, and what they do with it is their business. I sold a rower a sack of ballast. The Brethren sold me a sack of ballast. Who do you want to hang?', next: 'gd5' },
    gd5: { text: 'And while we\'re talking about who sells what to whom: Ketil Sund sells the shiver. If nobody took shiver, nobody would want my ballast, would they. Go and ask him how he sleeps.', next: 'gd6' },
    gd6: {
      text: 'Now get off my yard.',
      options: [{ text: 'You knew. Two rowers, and you knew.', effect: (g) => g.setStage(AUD, 'aud2') }],
    },
    gdAny: { text: (g) => (done(g, NIGHT) ? 'I was never near that bridge. Ask anyone.' : 'If you\'re not buying a boat, you\'re in the way.') },
  },
};

// ------------------------------------------------------------------ IV. Cold Key (Dolors)

const dolors: DialogueTree = {
  start: (g) => (at(g, COOK) === 'dolors' ? 'dm1' : at(g, COOK) === 'done' ? 'dmAfter' : 'dmAny'),
  nodes: {
    dm1: { speaker: 'narrator', text: 'A thin old woman with white hair and pale eyes is stirring one of the pans. She saw you at her shelves. She doesn\'t look round.', next: 'dm2' },
    dm2: { text: 'Shut the door. The fog spoils the pans. Dolors Mir. Glim-warden of the Morning Tower, thirty-one years. You\'ve read my ledger, so you know the rest.', next: 'dm3' },
    dm3: { text: 'A pinch of glim in rum keeps a warden awake on a rope at the top of a tower, and not afraid of the drop. We kept that to ourselves a hundred years.', next: 'dm4' },
    dm4: { text: 'Then the towers began to lift, and the Assembly put me out with nothing. The wardens still scrape. Their pay\'s been cut too. So they sell to me.', next: 'dm5' },
    dm5: { text: 'It settles in a body like it settles in the white. The builders held the white down with black. A body can be held the same way, in measure.', next: 'dm6' },
    dm6: { text: 'I could make it. A settling draught. A measure of black and a measure of salt-root and a week\'s patience. It would bring a body down off the shiver and keep it down. Nobody would need ballast. Nobody would need much of anything I cook, either.', next: 'dm7' },
    dm7: {
      text: 'So, warden-killer. What will you do with me?',
      options: [
        { text: 'Put the fires out. You\'re coming to the Watch.', next: 'dmShut' },
        { text: 'This isn\'t mine to end. I\'m leaving.', next: 'dmLeave' },
        { text: 'Make the draught. Enough for every boathouse.', next: 'dmAsk' },
      ],
    },
    dmShut: {
      text: 'The Watch. Sigrun Tolle\'s cells, after thirty-one years on the ropes. Well. They\'re warmer than this. Help me with the pans, then. If you tip them on the ground they go on living in the soil, and nothing grows.',
      options: [{ text: 'Put them out, then.', effect: (g) => { g.setFlag('vsDolors', 'shut'); deed(g, { id: 'vsCook:shut', a: 2, tr: { honesty: 3, courage: 2 }, npc: { vs_dolors: -20, vs_sigrun: 10, vs_ketil: -15 }, note: 'Put out Dolors Mir\'s fires on Cold Key and took her to the Strand Watch.' }); g.addMarks(760); g.setStage(COOK, 'done'); } }],
    },
    dmLeave: {
      text: 'Not yours. That\'s honest, at least. Go on, then. Mind the third step, it\'s rotten, and Ketil\'s men always forget.',
      options: [{ text: 'Goodbye, Dolors.', effect: (g) => { g.setFlag('vsDolors', 'leave'); deed(g, { id: 'vsCook:leave', tr: { loyalty: 1 }, note: 'Left Dolors Mir to her cooking on Cold Key.' }); g.addMarks(760); g.setStage(COOK, 'done'); } }],
    },
    dmAsk: {
      text: 'Every boathouse. That\'s a lot of black, and you\'ll have to fetch it, and Ketil will have something to say. A week. Come back for it when you\'ve finished whatever you\'re doing out there. I\'ll be here. Where else would I be?',
      options: [{ text: 'Thank you.', effect: (g) => { g.setFlag('vsDolors', 'ask'); deed(g, { id: 'vsCook:ask', a: 3, tr: { compassion: 4 }, npc: { vs_dolors: 20 }, note: 'Asked Dolors Mir to make a settling draught for every boathouse on the Strand, so nobody would need ballast.' }); g.addMarks(760); g.setStage(COOK, 'done'); } }],
    },
    dmAfter: { text: (g) => (g.flag('vsDolors') === 'ask' ? 'Stirring. Always stirring. The draught\'s coming. Patience is the black\'s whole secret.' : 'Shut the door.') },
    dmAny: { text: 'Shut the door. The fog gets in the pans.' },
  },
};

// ------------------------------------------------------------------ V. Sundown (Signe Vass on the bridge)

const signe: DialogueTree = {
  start: (g) => (at(g, NIGHT) === 'bridge' ? 'sv1' : 'svNone'),
  nodes: {
    svNone: { text: 'Signe Vass. Mother\'s in the office.' },
    sv1: { speaker: 'narrator', text: 'Four of Gudrun\'s yard crew on the bridge with boathooks, and at their front a young woman in a carpenter\'s apron with her mother\'s jaw.', next: 'sv2' },
    sv2: { text: 'Signe Vass. You\'re Ketil\'s stranger. Move. We\'re not here for you. We\'re here for a hall with nobody in it.', next: 'sv3' },
    sv3: { text: 'He\'s not at the Prow. He took his launch to the Holm an hour ago with a crate of vials. Ask anyone on the beach. You\'re guarding an empty hall.', next: 'sv4' },
    sv4: {
      text: 'So. Move, or don\'t.',
      options: [
        { text: 'Your mother\'s ballast killed Halvar and Inga. Every boathouse knows it. Is an empty hall worth this?', cond: (g) => g.flag('vsAudName') === 'gudrun', effect: (g) => { g.setFlag('vsNightHow', 'talked'); g.setStage(NIGHT, 'sigrun'); }, next: 'svT' },
        { text: 'I\'m not moving.', effect: (g) => { g.setFlag('vsNightHow', 'fought'); g.setStage(NIGHT, 'fight'); }, next: 'svF' },
      ],
    },
    svT: { speaker: 'narrator', text: 'Signe looks at the crews behind her. One of them rowed with Halvar. He puts his boathook down first. Signe says, "Home," and walks them back over the bridge, past her mother\'s office, and doesn\'t go in.' },
    svF: { text: 'Then that\'s on you. Lads.' },
  },
};

// ------------------------------------------------------------------ VI. The Holm (Ketil)

const ketilH: DialogueTree = {
  start: () => 'kh1',
  nodes: {
    kh1: { speaker: 'narrator', text: 'Every light in the house is lit. The hall goes up two floors to a gallery, and a staircase climbs to it in two flights, and Ketil is sitting on the bottom step in his pink silk with an open crate of blue vials beside him. He hasn\'t opened one. He is turning them over, one at a time, and putting them back.', next: 'kh2' },
    kh2: { text: 'Look who it is. The one person on the isles who isn\'t frightened of me. Sigrun\'s frightened of me. Gudrun is. I\'m frightened of all of them. That\'s the Strand.', next: 'kh2b' },
    kh2b: { text: (g) => (g.flag('vsArne') === 'watch' ? 'Arne writes from Sigrun\'s cells. Every week. Better letters than he ever talked. I read them here, on the stair.' : g.flag('vsArne') === 'ketil' ? 'Arne\'s on the sand at the Wreck Bar. He sends the takings up every Friday, exact. He used to round them.' : 'Arne stopped skimming. I noticed. I count now. I didn\'t ask who stopped him, because I think I know.'), next: 'kh3' },
    kh3: { text: 'I rowed a skiff for my uncle when I was twelve. Rum in, coin out, never asked what else. By twenty I had my own boat. By thirty I had the Prow. Everything on the Strand is mine now, the halls and the boats and the lights, everything except the weather, and I\'ve been talking to the weather.', next: 'kh4' },
    kh4: { text: 'And Gudrun sent men over the bridge tonight to take it off me, and you stopped them, and I sat here and counted vials, because it came to me that I\'ve never once taken one. Not one. Twenty years. I sell the cold to every rower on the beach and I\'ve never once been cold.', next: 'kh5' },
    kh5: {
      text: (g) => (g.flag('vsDolors') === 'ask'
        ? 'So tell me. You\'ve been everywhere. You\'ve been to Cold Key, Dolors told my boatmen you asked her for something. What happens now?'
        : 'So tell me. You\'ve been everywhere. What happens now?'),
      options: [
        { text: 'Sigrun\'s on her way. You\'re walking out to her.', next: 'khWatch' },
        { text: 'You\'re done, Ketil. The Strand\'s mine now.', next: 'khJarl' },
        { text: 'Dolors is making a draught. Nobody will need ballast, or you.', next: 'khCure', cond: (g) => g.flag('vsDolors') === 'ask' },
      ],
    },
    khWatch: {
      text: 'Sigrun Tolle. She\'ll be so pleased. She\'ll try not to show it and she won\'t manage. All right. Carry the crate for me, would you. I\'d like to give it to her myself.',
      options: [{ text: 'I\'ll carry it.', effect: (g) => finish(g, 'watch') }],
    },
    khJarl: {
      text: 'Yours. Well. You\'d know how, now. You\'ve seen how it\'s done. Every hall pays on the first of the month, Bersi keeps the book, and the Watch will never speak to you again. Here. The rings come with it. They\'re cold too, once you\'ve worn them a while.',
      options: [{ text: 'Give me the rings.', effect: (g) => finish(g, 'jarl') }],
    },
    khCure: {
      text: 'No ballast. No shiver, then, or not much. No Ketil. Ha. Dolors Mir and her pans and her patience. I always said that woman would ruin me. My fastest boat\'s at the jetty. I think I\'ll go and see if there\'s anywhere warm that\'s never heard of me.',
      options: [{ text: 'Go on, then.', effect: (g) => finish(g, 'cure') }],
    },
  },
};

function finish(g: GameApi, e: 'watch' | 'jarl' | 'cure') {
  g.setFlag('shiverEnd', e);
  if (e === 'watch') deed(g, { id: 'vsHolm:watch', a: 5, tr: { honesty: 5, courage: 2 }, npc: { vs_sigrun: 25, vs_ketil: -10 }, note: 'Walked Ketil Sund out of his house on the Holm to the Strand Watch, his crate of vials carried behind him.' });
  else if (e === 'jarl') deed(g, { id: 'vsHolm:jarl', a: -6, tr: { greed: 6, cruelty: 2 }, npc: { vs_sigrun: -30, vs_ketil: -20 }, note: 'Took the Strand from Ketil Sund, and the halls\' money with it.' });
  else deed(g, { id: 'vsHolm:cure', a: 6, tr: { compassion: 6, generosity: 2 }, npc: { vs_dolors: 15, vs_aud: 15 }, note: 'Told Ketil Sund that Dolors Mir\'s settling draught would end the ballast trade, and let him sail away from the Holm at dawn.' });
  g.addMarks(e === 'jarl' ? 4000 : 1400);
  if (e === 'jarl') { g.setFlag('vsJarlMonth', jarlMonth()); g.toast('Every hall on the Strand pays you on the first of the month now. Bersi keeps the book at the Prow.'); }
  g.setStage(HOLM, 'done');
}

// ------------------------------------------------------------------ the quests

const quests: Record<string, QuestDef> = {
  [CRATE]: {
    id: CRATE, name: 'A Light Crate', region: 'vikings', depth: 'storyline', next: [PROW, 'ask'],
    notes: (g, s) => (s === 'sigrun' ? 'A courier called Lasse Brekke died on the quay at Viking City with a blue vial in my hand. "Tell Ketil the crate was light. Not me." The Strand Watch want a word, across the bay.'
      : s === 'ketil' ? 'Captain Sigrun Tolle took my word for what I saw on the quay, and told me to go home. Ketil Sund wants to see me at the Golden Prow.'
      : g.flag('vsCrateKetil') === 'kept' ? 'I kept Ketil\'s name from the Watch. Ketil heard what Lasse said, and asked me to find who has been skimming his crates.' : 'I gave Sigrun Tolle Ketil\'s name. Ketil heard what Lasse said anyway, and asked me to find who has been skimming his crates.'),
    objectives: (g, s) => (s === 'sigrun' ? [{ text: 'Find the captain of the Strand Watch, on the Strand', marker: 'vs_sigrun' }, { text: 'Look at Lasse\'s crate on the quay (if you like)', marker: 'vsLasseCrate', done: !!g.flag('vsLasseCrate') }]
      : s === 'ketil' ? [{ text: 'Go to Ketil Sund at the Golden Prow', marker: 'vs_ketil' }] : []),
    marks: (g, s): Marks => (!s ? { vs_lasse: '!' } : s === 'sigrun' ? { vs_sigrun: '?' } : s === 'ketil' ? { vs_ketil: '?' } : {}),
    walk: { cast: ['vs_lasse', 'vs_sigrun', 'vs_ketil'] },
  },
  [PROW]: {
    id: PROW, name: 'The Golden Prow', region: 'vikings', depth: 'storyline',
    notes: (g, s) => (s === 'ask' ? `Someone has been taking vials out of Ketil Sund's crates for two months. Ask Bersi the barman and Eirik the skald, and look in the Prow's storeroom. (${clues(g)}/3)`
      : s === 'arne' ? 'The rum at Arne Sund\'s end of the hall, Gudrun Vass\'s men on the promenade, the vials watered and stoppered again. It is Ketil\'s brother.'
      : g.flag('vsArne') === 'ketil' ? 'I told Ketil Sund his brother was skimming his crates. Arne runs the Wreck Bar now, alone on the sand.'
        : g.flag('vsArne') === 'watch' ? 'Arne Sund walked to the Strand Watch himself, for the skimming that got Lasse Brekke killed.'
          : 'Arne Sund has stopped skimming, and nobody but the two of us knows he ever did.'),
    objectives: (g, s) => (s === 'ask' ? [
      { text: 'Talk to Bersi Kolb behind the bar', marker: 'vs_bersi', done: !!g.flag('vsClueBar') },
      { text: 'Talk to Eirik Lund, the skald on the promenade', marker: 'vs_eirik', done: !!g.flag('vsClueSkald') },
      { text: 'Look in the Prow\'s storeroom', marker: 'vsClueStore', done: !!g.flag('vsClueStore') },
    ] : s === 'arne' ? [{ text: 'Talk to Arne Sund', marker: 'vs_arne' }] : []),
    advance: (g, s) => (s === 'ask' && clues(g) >= 3 ? 'arne' : null),
    marks: (_g, s): Marks => (s === 'ask' ? { vs_bersi: '?', vs_eirik: '?' } : s === 'arne' ? { vs_arne: '?' } : {}),
    walk: { cast: ['vs_bersi', 'vs_eirik', 'vs_arne', 'vs_ketil'], from: { quests: { [CRATE]: 'done', [PROW]: 'ask' } } },
  },
  [AUD]: {
    id: AUD, name: 'Cold Hands', region: 'vikings', depth: 'storyline',
    notes: (g, s) => (s === 'yard' ? 'Two rowers on the Strand have died of their ballast, and Aud Ravn, the Prow\'s stroke oar, can\'t get warm. The ballast comes in on Gudrun Vass\'s boats. Her yard is on Harbour Isle, south of the quay.'
      : s === 'gudrun' ? 'I have been in Gudrun Vass\'s sacks. She is on her office step, watching.'
      : s === 'aud2' ? 'Gudrun Vass knew what was in the ballast, and sold it anyway. Aud Ravn should hear.'
      : g.flag('vsAudName') === 'gudrun' ? 'Aud Ravn is warning every boathouse on the Strand about the ballast, and naming Gudrun Vass.' : 'Aud Ravn is warning every boathouse on the Strand about the ballast, without names.'),
    objectives: (_g, s) => (s === 'yard' ? [
      { text: 'Look in the ballast sacks in Gudrun Vass\'s yard', marker: 'vsBales', done: false },
    ] : s === 'gudrun' ? [{ text: 'Talk to Gudrun Vass', marker: 'vs_gudrun' }] : s === 'aud2' ? [{ text: 'Go back to Aud Ravn at the Prow\'s boathouse', marker: 'vs_aud' }] : []),
    marks: (g, s): Marks => (!s && done(g, PROW) ? { vs_aud: '!' } : s === 'gudrun' ? { vs_gudrun: '?' } : s === 'aud2' ? { vs_aud: '?' } : {}),
    walk: { cast: ['vs_aud', 'vs_gudrun'], from: { quests: { [CRATE]: 'done', [PROW]: 'done' }, flags: { vsArne: 'ketil', tdEnd: 'back' } } },
  },
  [COOK]: {
    id: COOK, name: 'Cold Key', region: 'vikings', depth: 'storyline',
    notes: (g, s) => (s === 'cold' ? 'The shiver is cooked on Cold Key, north-east of the Strand in its own fog. Aud Ravn\'s crew will row me out from the Prow\'s boathouse.'
      : s === 'dolors' ? 'Jars of living glim on the cookhouse shelves, a Morning Tower warden\'s scraper, and a ledger: bought by the jar from the tower\'s night wardens, whose pay was cut. The cook is at her pans.'
      : g.flag('vsDolors') === 'shut' ? 'I put out Dolors Mir\'s fires on Cold Key and took her to the Strand Watch.'
        : g.flag('vsDolors') === 'ask' ? 'Dolors Mir, once a glim-warden of the Morning Tower, is making a settling draught for the boathouses.'
          : 'I left Dolors Mir to her cooking on Cold Key.'),
    objectives: (_g, s) => (s === 'cold' ? [
      { text: 'Go to Cold Key in Aud Ravn\'s boat', marker: 'vsRowOut', done: false },
      { text: 'Look round the cookhouse', marker: 'vsCookJars', done: false },
    ] : s === 'dolors' ? [{ text: 'Talk to the cook', marker: 'vs_dolors' }] : []),
    marks: (_g, s): Marks => (s === 'dolors' ? { vs_dolors: '?' } : {}),
    walk: { cast: ['vs_aud', 'vs_dolors'], from: { quests: { [CRATE]: 'done', [PROW]: 'done', [AUD]: 'done' } } },
  },
  [NIGHT]: {
    id: NIGHT, name: 'Sundown', region: 'vikings', depth: 'storyline', next: [HOLM, 'holm'],
    notes: (g, s) => (s === 'bridge' ? 'Race night on the Strand. Gudrun Vass is sending her crews over the north bridge for the Golden Prow while everyone watches the boats. Hold the bridge.'
      : s === 'fight' ? `Signe Vass led her mother's crews onto the north bridge, and told me Ketil isn't even at the Prow. They came anyway. (${heavies(g, 'vsBridge', 4)}/4)`
      : s === 'sigrun' ? (g.flag('vsNightHow') === 'talked' ? 'Signe Vass walked her mother\'s crews home off the north bridge. Ketil is on the Holm, she says. Sigrun Tolle is on the Watch\'s step.' : 'Gudrun\'s crews never got over the north bridge. Ketil is on the Holm, Signe said. Sigrun Tolle is on the Watch\'s step.')
      : g.flag('vsNightHow') === 'talked' ? 'Signe Vass took her mother\'s crews home off the north bridge. Ketil Sund has gone over to the Holm, alone, with a crate of vials.' : 'I held the north bridge against Gudrun\'s crews. Ketil Sund has gone over to the Holm, alone, with a crate of vials.'),
    objectives: (g, s) => (s === 'bridge' ? [{ text: 'Go to the north bridge', marker: 'vs_signe' }]
      : s === 'fight' ? [{ text: `Hold the north bridge (${heavies(g, 'vsBridge', 4)}/4)`, marker: 'at:10040,1190', done: heavies(g, 'vsBridge', 4) >= 4 }]
      : s === 'sigrun' ? [{ text: 'Go back to Sigrun Tolle at the Strand Watch', marker: 'vs_sigrun' }] : []),
    advance: (g, s) => (s === 'fight' && heavies(g, 'vsBridge', 4) >= 4 ? 'sigrun' : null),
    marks: (g, s): Marks => (!s && done(g, COOK) ? { vs_sigrun: '!' } : s === 'bridge' ? { vs_signe: '?' } : s === 'sigrun' ? { vs_sigrun: '?' } : {}),
    walk: { cast: ['vs_sigrun', 'vs_signe'], kill: { fight: [['strandheavy', 4]] }, from: { quests: { [CRATE]: 'done', [PROW]: 'done', [AUD]: 'done', [COOK]: 'done' }, flags: { vsDolors: 'ask' } } },
  },
  [HOLM]: {
    id: HOLM, name: 'The Holm', region: 'vikings', depth: 'storyline',
    notes: (g, s) => (s === 'holm' ? 'Ketil Sund is alone on the Holm with every light lit and a crate of vials. His launch is at the foot of the beach below the Golden Prow.'
      : g.flag('shiverEnd') === 'watch' ? 'I walked Ketil Sund out to the Strand Watch. The Prow is shut.'
        : g.flag('shiverEnd') === 'cure' ? 'Dolors Mir\'s draught is in every boathouse, free. Ketil Sund sailed from the Holm at dawn, waving.'
          : 'The Strand is mine. Every hall pays on the first of the month. Sigrun Tolle doesn\'t speak to me.'),
    objectives: (_g, s) => (s === 'holm' ? [{ text: 'Take Ketil\'s launch to the Holm', marker: 'vsLaunch', done: false }, { text: 'Talk to Ketil Sund', marker: 'vs_ketilH' }] : []),
    marks: (_g, s): Marks => (s === 'holm' ? { vs_ketilH: '?' } : {}),
    walk: { cast: ['vs_ketilH'], from: { quests: { [CRATE]: 'done', [PROW]: 'done', [AUD]: 'done', [COOK]: 'done', [NIGHT]: 'done', [HOLM]: 'holm' }, flags: { vsDolors: 'ask' } } },
  },
};

// ------------------------------------------------------------------ things in the world

/** The twelve horns: where each lies [x, z, floor if it's on a deck, and where, for the toast]. */
const HORNS: [number, number, number | null, string][] = [
  [9703.5, 1199.5, null, 'under the quay steps'],
  [9846.5, 1189.5, null, 'behind the coachmaster\'s water butt'],
  [10184.5, 1291.5, null, 'under Ylva\'s awning, which she swears she never noticed'],
  [10208.5, 1320.5, null, 'half buried in the sand where the Regatta boats come in'],
  [10052.5, 1190.5, null, 'wedged under the north bridge\'s rail'],
  [10179.5, 1452.5, 19, 'under a bench inside the Strand Watch, which is bold'],
  [10000.5, 1673.5, 19, 'at the end of the Holm\'s jetty'],
  [9690.5, 1700.5, 19, 'on the stilt house\'s deck in the Mangroves'],
  [9850.5, 1458.5, null, 'by a lamp on the coast road'],
  [9755.5, 1407.5, null, 'among the shavings in the Vass yard'],
  [BOATHOUSE.x + 4, BOATHOUSE.z, null, 'tucked behind the Golden Prow\'s boathouse'],
  [10188.5, 1236.5, null, 'on the Prow beach by the launch'],
];

const THINGS: NonNullable<RegionContent['things']> = [
  { land: 'morrow', id: 'vsClueStore', x: STORE.x, z: STORE.z, label: 'Look through the crates', radius: 2.4, y: 19,
    when: (g) => at(g, PROW) === 'ask' && !g.flag('vsClueStore'),
    use: (g) => {
      g.setFlag('vsClueStore', 1);
      g.toast('Crates of blue vials packed in straw. You hold a few up to the lamp. Most are full of the slow clear stuff. One in every crate is paler, thinner, and the wax on its stopper is a fresher colour than the rest. Somebody has been drawing them off and topping them up with rum.');
      if (clues(g) >= 3) g.setStage(PROW, 'arne');
    } },
  { land: 'morrow', id: 'vsLasseCrate', x: QUAY.x + 1.5, z: QUAY.z + 1.5, label: 'Look at Lasse\'s crate', radius: 2.4, look: 'crate',
    when: (g) => (at(g, CRATE) === 'sigrun' || at(g, CRATE) === 'ketil') && !g.flag('vsLasseCrate'),
    use: (g) => { g.setFlag('vsLasseCrate', 1); g.toast('Twenty-four places in the straw, twenty-three vials. Chalked on the inside of the lid, half rubbed out: a yard tally, and the letters V & D.'); } },
  { land: 'morrow', id: 'vsCookJars', x: COOKHOUSE.x, z: COOKHOUSE.z, y: COLD.y, label: 'Look along the shelves', radius: 2.6,
    when: (g) => at(g, COOK) === 'cold',
    use: (g) => { g.setStage(COOK, 'dolors'); g.toast('Jars of something clear that moves, very slowly, by itself. A warden\'s scraper stamped with the Morning Tower\'s sun. A ledger: "Bought of the night wardens, by the jar. Their pay cut again at Lady Day."'); } },
  { land: 'morrow', id: 'vsBales', x: BALES.x, z: BALES.z, label: 'Open a ballast sack', radius: 2.4,
    when: (g) => at(g, AUD) === 'yard',
    use: (g) => {
      g.toast(end(g) === 'hold' ? 'The sacks are stamped with Harrowgate\'s mark and the Assembly\'s licence. The black inside is fine and dense and clean, nothing like the gritty stuff the boathouses used to get. It is much, much stronger.'
        : end(g) === 'sink' ? 'The black in the sacks is crusted white. You touch a pinch of it to your tongue: salt, enough to make your eyes water. It never saw fresh water after it came up from the sea floor.'
          : 'You rub a pinch of the black between your fingers. It smears like soot, because most of it is soot, and there is a grey grit in it that stings the skin. Lime.');
      g.setStage(AUD, 'gudrun');
    } },
  { land: 'morrow', id: 'vsRowOut', x: BOATHOUSE.x + 2, z: BOATHOUSE.z + 6, label: 'Row out to Cold Key with Aud\'s crew', radius: 2.4,
    when: (g) => !!at(g, COOK),
    use: (g) => g.ride(COLD.x, COLD.y, COLD.z, 'Aud\'s crew row you out past the end of the Strand, and the fog comes down so thick you can\'t see the bow from the stern. Nobody speaks. Then rock, and a landing, and a smell of something cooking that makes your teeth hurt.') },
  { land: 'morrow', id: 'vsRowBack', x: COLD.x, z: COLD.z + 1, label: 'Row back to the Strand', radius: 2.4,
    when: (g) => !!at(g, COOK),
    use: (g) => g.ride(BOATHOUSE.x + 2, 19, BOATHOUSE.z + 6, 'Back out into the fog, and out of it, and the Strand is there in the sun as if you\'d never left.') },
  { land: 'morrow', id: 'vsLaunch', x: LAUNCH.x, z: LAUNCH.z, label: 'Take Ketil\'s launch to the Holm', radius: 2.4,
    when: (g) => done(g, CRATE),
    use: (g) => g.ride(HOLMJETTY.x, HOLMJETTY.y, HOLMJETTY.z, 'Ketil\'s launch is white with a pink stripe and faster than anything has a right to be. The boatman doesn\'t ask why you want to go. Across the bay, and the Holm comes up out of the water with all its windows lit.') },
  { land: 'morrow', id: 'vsLaunchBack', x: HOLMJETTY.x, z: HOLMJETTY.z - 2, label: 'Take the launch back to the Strand', radius: 2.4,
    when: (g) => done(g, CRATE),
    use: (g) => g.ride(LAUNCH.x, LAUNCH.y, LAUNCH.z, 'Back across the bay, the Strand\'s lights getting bigger.') },
  // The twelve horns (an easter egg): the founders drank from twelve horns the night the longships came in, and the
  // isles have hidden them ever since for visitors to find. Find all twelve and Eirik the skald plays you the song.
  ...HORNS.map(([x, z, y, where], i) => ({
    land: 'morrow' as const, id: 'vsHorn' + i, x, z, ...(y ? { y } : {}), label: 'Pick up the drinking horn', radius: 2, look: 'horn' as const,
    when: (g: GameApi) => !g.flag('vsHorn:' + i),
    use: (g: GameApi) => {
      g.setFlag('vsHorn:' + i, true);
      const n = HORNS.filter((_, k) => g.flag('vsHorn:' + k)).length;
      if (n < HORNS.length) { g.toast(`A founder\'s drinking horn, ${where}, with a pink ribbon round it. ${n} of ${HORNS.length}.`); g.addMarks(40); return; }
      g.give('inst_horn');
      g.addMarks(600);
      g.toast('The twelfth horn. Somewhere on the Strand, Eirik Lund starts playing the founders\' song, the long version, and won\'t stop until morning. He leaves a horn of his own in your pack, a playing one.');
    },
  })),
];

export const VIKING_CITY_CONTENT: RegionContent = {
  id: 'vikingCity', quests, npcs: NPCS, items: ITEMS,
  dialogue: {
    vs_ebba: { start: () => 'b1', nodes: {
      b1: { text: 'Ebba Platt. Don\'t. I know what you\'re going to say, and I don\'t want to hear about barrows.', next: 'b2' },
      b2: { text: 'They\'re still walking up there, past the wall. Northgate holds them and Harrowgate sells the black. And I\'m here, where it\'s warm, and the worst thing that comes up out of the ground is sand in your boots.', next: 'b3' },
      b3: { text: 'A man on the promenade offered me a blue vial last night. I told him I\'d seen what comes of digging things up and selling them. He didn\'t understand, and I didn\'t explain. Sit, if you like. Nobody here knows what a barrow is.' },
    } },
    vs_ylva: { start: () => 'y1', nodes: {
      y1: { text: 'Ylva Gren. Souvenirs. Shirts with longships on, the white coats the Strand wears, iguanas, a horse if you\'ve the marks. No vials, before you ask. People ask.',
        options: [{ text: 'Show me.', effect: (g) => g.openShop('vs_ylva') }, { text: 'Why horns? Nobody rowing a longship wore horns.', next: 'y2' }, { text: 'Goodbye.' }] },
      y2: { text: 'No. But the people getting off the Sundowner think they did, and they\'ve come a long way to be right about something. I sell them the horns. They go home happy. Who\'s hurt?',
        options: [{ text: 'Show me what you have.', effect: (g) => g.openShop('vs_ylva') }, { text: 'Goodbye.' }] },
    } },
    vs_signe: signe,
    vs_lasse: lasse, vs_sigrun: sigrun, vs_ketil: ketil, vs_ketilH: ketilH, vs_bersi: bersi, vs_eirik: eirik, vs_arne: arne, vs_aud: aud, vs_gudrun: gudrun, vs_dolors: dolors,
    vs_orm: { start: () => 'om1', nodes: { om1: { text: (g) => (at(g, HOLM) === 'done'
      ? 'The captain\'s been smiling. Not much. Round the eyes. Sweetness has noticed and doesn\'t like it.'
      : 'Orm Dahl. This is Sweetness. She\'s a lizard. She was in a crate of oranges off a Brethren hull, and the oranges were evidence, and she wasn\'t, so now she\'s mine. Don\'t put your finger near her.') } } } },
  spawns: [
    { land: 'morrow', tag: 'vsBridge', type: 'strandheavy', at: [[10030, 1190], [10045, 1189], [10060, 1191], [10075, 1190]], when: (g) => at(g, NIGHT) === 'fight' },
  ],
  things: THINGS,
  // Ylva's stall: a pink awning and her crates on the sand
  pieces: [
    { id: 'vsYlvaTent', kind: 'tent', x: 10183.5, z: 1288.5, ry: Math.PI / 2, tint: '#ff8fc0', when: () => true },
    { id: 'vsYlvaCrates', kind: 'barrels', x: 10186.5, z: 1285.5, when: () => true },
  ],
  shops: {
    vs_ylva: { id: 'vs_ylva', name: 'Ylva Gren\'s souvenirs', owner: 'vs_ylva', buyRate: () => 0.5, footer: () => 'Ylva pays half of an item\'s worth',
      stock: [{ item: 'costume_longshipshirt', price: 900 }, { item: 'costume_strandwhites', price: 2400 }, { item: 'costume_jarl', price: 4800 }, { item: 'pet_strand_iguana', price: 1800 }, { item: 'halter_seafoam', price: 9000 }, { item: 'mount_flamingo_strand', price: 15000 }] } satisfies ShopDef,
  },
};
