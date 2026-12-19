import type { DNode, DialogueTree, GameApi } from '../../game/api';
import type { NpcDef } from '../npcs';
import type { QuestDef } from '../quests';
import { at, type Marks } from './kit';
import type { RegionContent } from './types';
import { VERRUM_VILLAS, VERRUM_Y, WATER_CASTLE } from '../../world/verrum';

// VERRUM: "Dry Fountains" (docs/SERRA_CITIES.md, build step 7): someone is stealing the aqueduct's water upstream.
//
// vrFountains (Orsa Kell, Keeper of the Water, at the water castle inside the east wall):
//   'walk'    Since spring the water castle's tank drops every afternoon, and the south quarter's fountains run dry
//             by the ninth hour. The Head of the Water gives what it always gave. Walk the aqueduct and find where
//             the water goes: a new lead pipe down the inside of a pier, a line of new turf north across the fields,
//             and the Tullo vineyard's tank brimming in a dry month.
//   'tullo'   Marcen Tullo, at his villa: his father had the Senate's grant of a finger's width of water; two dry
//             summers ago his steward put in a pipe the width of a fist, and he let him.
//   (choice)  Let Orsa take it to the Senate ('senate'); make Tullo narrow the pipe and pay for a fountain on Bakers'
//             Row ('fountain'); or take his money and tell Orsa it was a cracked pier ('leak').
//   'back'    Orsa, at the water castle.
const Q = 'vrFountains';
const TULLO_VILLA = VERRUM_VILLAS.find((v) => v.id === 'tullo')!;
const ORSA: [number, number] = [WATER_CASTLE.x0 - 2.5, (WATER_CASTLE.z0 + WATER_CASTLE.z1) / 2 + 0.5];
const MARCEN: [number, number] = [TULLO_VILLA.x + 8.5, TULLO_VILLA.z + 3.5]; // in his farmyard, by the pool
// The clues: the pier the pipe comes down, the turf across the fields, the vineyard's tank
const TAP = { x: 2052.5, z: 7983.5 };
const TURF = { x: 2064.5, z: 7900.5 };
const TANK = { x: TULLO_VILLA.x - 12.5, z: TULLO_VILLA.z + 28 - 0.5 }; // south of the cistern at the end of the rows (world/sites.ts buildVerrumVilla)

const LOOK = {
  orsa: { frame: 'f' as const, skin: '#b8845e', hair: '#4a3a2e', hairStyle: 4, eyes: '#3a2e22', tunic: '#7a6a52', trim: '#4a3a2a', trousers: '#4a4236', boots: '#3a2a1e', lashes: true, build: 1.2, age: 0.55 },
  marcen: { skin: '#c89872', hair: '#a8a49c', hairStyle: 2, facial: 0, eyes: '#4a3a2a', tunic: '#ece6da', trim: '#7a2a2a', shirt: '#ece6da', trousers: '#ece6da', boots: '#5a3a24', build: 1.0, age: 0.7 },
};
const stand = (p: [number, number], face: [number, number], y: number) => [{ from: 0, to: 24, at: p, face, anim: 'idle' as const, y }];
const npcs: NpcDef[] = [
  { land: 'serra', id: 'vr_orsa', name: 'Orsa Kell', title: 'Keeper of the Water', look: LOOK.orsa, schedule: stand(ORSA, [ORSA[0] + 4, ORSA[1]], VERRUM_Y),
    barks: ['A finger’s width is a finger’s width.', 'The gauge doesn’t lie. People do.', 'Mind the drain cover.'] },
  { land: 'serra', id: 'vr_marcen', name: 'Marcen Tullo', title: 'Senator of Verrum', look: LOOK.marcen, schedule: stand(MARCEN, [MARCEN[0], MARCEN[1] + 6], TULLO_VILLA.y),
    barks: ['A good year. A very good year.', 'Mind the rows. The pickers know where they’re going.', 'Three senators in three generations. I mean to be the last one who has to work at it.'] },
];

const flag = (g: GameApi) => g.flag(Q) as string | undefined;

// ---- Orsa Kell, at the water castle
const orsaNodes: Record<string, DNode> = {
  of1: { speaker: 'narrator', text: 'A broad woman in a leather apron is reading a brass gauge on the water castle’s wall and writing the number in a small book that is mostly numbers.', next: 'of2' },
  of2: { text: 'Orsa Kell. I keep the water.', next: 'of2_2' },
  of2_2: { text: 'I know how much comes in at the Head and how much reaches this tank, to a finger’s width. Since spring they haven’t matched.', next: 'of3' },
  of3: { text: 'Every afternoon the tank drops. By the ninth hour the fountains in the south quarter are dry, and the bakers on the Row carry water up from the Baths in jars.', next: 'of3_2' },
  of3_2: { text: 'The Head is giving what it always gave. I measured it myself.', next: 'of4' },
  of4: { text: 'So it’s going somewhere between the Head and here.', next: 'of4_2' },
  of4_2: { text: 'The channel runs in a cutting and then on the arches, and I can’t walk the arches any more.', next: 'of4_3' },
  of4_3: { text: 'My knees won’t have it. Yours look fine.', options: [
    { text: 'I’ll walk the aqueduct.', effect: (g) => g.setStage(Q, 'walk') },
    { text: 'Not now.' },
  ] },
  ofWait: { text: (g: GameApi) => (at(g, Q) === 'walk'
    ? 'Start where the arches come down off the hill, east of the wall, and look at the piers. Water that leaves a channel has to go down something.'
    : 'Whoever it is, they’ll tell you it’s theirs by right. Ask them how wide.') },
  // 'back'
  ob1: { text: (g: GameApi) => {
    const f = flag(g);
    if (f === 'senate') return 'Tullo. Of course it’s Tullo. His father had a finger’s width from the channel, and it’s in the Senate’s book. A fist is not a finger. I’ll take it to the Senate tomorrow. They’ll have the pipe out by the end of the week, and Marcen Tullo won’t speak to me again as long as he lives.';
    if (f === 'fountain') return 'He narrows it to a finger and builds a fountain on Bakers’ Row with his name on the basin. A senator’s name over the bread queue. He’ll get more votes from it than the water ever got him grapes. Well. The Row will have water.';
    return 'A cracked pier, and you sealed it. I’ll watch the gauge. If it holds, I owe you a drink at the Baths. If it doesn’t, I’ll be walking those arches myself, knees or no knees.';
  }, options: [
    { text: 'Take your pay.', effect: (g) => { g.addMarks(flag(g) === 'leak' ? 30 : 80); g.setStage(Q, 'done'); } },
  ] },
  ofAfter: { text: (g: GameApi) => {
    const f = flag(g);
    if (f === 'senate') return 'The pipe’s out. The tank fills by noon and stays full. The Senate fined him the value of the water. He paid it in wine. They drank the fine.';
    if (f === 'fountain') return 'The Tullo fountain, on Bakers’ Row. Lion’s head, bronze, a good deal of lettering. It runs all day. The bakers wash their hands in it and call it the Senator.';
    return 'The tank still drops in the afternoons. A little less, some days. It wasn’t the pier, was it? Don’t answer. I’ll find it.';
  } },
  ofHi: { text: 'Orsa Kell. I keep the water. If your fountain’s dry, tell me which one and what hour.' },
};
const orsa: DialogueTree = {
  start: (g) => {
    const s = at(g, Q);
    if (!s) return g.flag('vrFountains:met') ? 'ofHi' : 'of1';
    if (s === 'walk' || s === 'tullo') return 'ofWait';
    if (s === 'back') return 'ob1';
    if (s === 'done') return 'ofAfter';
    return 'ofHi';
  },
  nodes: orsaNodes,
};
orsaNodes.of1.effect = (g) => g.setFlag('vrFountains:met', 1);
orsaNodes.ofHi.options = [
  { text: 'Your fountains run dry, you said.', cond: (g: GameApi) => !at(g, Q), next: 'of3' },
  { text: 'Good day.' },
];

// ---- Marcen Tullo, at his villa
const marcenNodes: Record<string, DNode> = {
  mt1: { speaker: 'narrator', text: 'A grey, upright man in a very white tunic is watching the pickers come down the vine rows, his hands behind his back.', next: 'mt1_2' },
  mt1_2: { speaker: 'narrator', text: 'He knows why you’re here before you say it.', next: 'mt2' },
  mt2: { text: 'Marcen Tullo. You’ve been following my pipe across the fields. My steward saw you.', next: 'mt2_2' },
  mt2_2: { text: 'He sees everything that walks across my land. It’s what I pay him for.', next: 'mt3' },
  mt3: { text: 'My father had a right to water from the aqueduct.', next: 'mt3_2' },
  mt3_2: { text: 'One pipe, a finger wide, granted by the Senate forty years ago for building the Arena Gate at his own cost.', next: 'mt3_3' },
  mt3_3: { text: 'It’s in the Senate’s book. Go and read it.', next: 'mt4' },
  mt4: { text: 'Two summers ago the vines were dying on their stakes. My steward put in a wider pipe, and I let him.', next: 'mt4_2' },
  mt4_2: { text: 'I meant to put the old one back after the rain.', next: 'mt4_3' },
  mt4_3: { text: 'Then the grapes were very good, and the Senate sat late, and here we are.', next: 'mt5' },
  mt5: { speaker: 'narrator', text: 'He waits. He doesn’t look worried. He looks like a man who has been asked for things before and has usually been able to pay.', options: [
    { text: 'Bakers’ Row has no water by the ninth hour. Orsa Kell will hear all of it, and so will the Senate.', next: 'mtSenate',
      moral: { id: 'vrFountains:senate', a: 1, tr: { honesty: 3, courage: 2 }, npc: { vr_marcen: -30, vr_orsa: 15 } } },
    { text: 'Put the pipe back to a finger. And pay for a fountain on Bakers’ Row.', next: 'mtFountain',
      moral: { id: 'vrFountains:fountain', a: 2, tr: { compassion: 2, generosity: 1 }, npc: { vr_marcen: -5, vr_orsa: 10 } } },
    { text: 'What would it be worth to you if I told her it was a cracked pier?', next: 'mtLeak',
      moral: { id: 'vrFountains:leak', a: -1, tr: { deception: 2, greed: 3 }, npc: { vr_marcen: 15, vr_orsa: -25 } } },
  ] },
  mtSenate: { text: 'Then she will, and they will. Tell her I won’t argue it. It’ll cost me this vintage and probably the next election.', next: 'mtSenate_2' },
  mtSenate_2: { text: 'My grandfather would have had you thrown in the ditch. I find I don’t have the energy.', options: [
    { text: 'Go back to Orsa.', effect: (g) => { g.setFlag(Q, 'senate'); g.setStage(Q, 'back'); } },
  ] },
  mtFountain: { text: 'A fountain. With my name on it, I suppose, or nobody will believe I paid for it. Very well.', next: 'mtFountain_2' },
  mtFountain_2: { text: 'A finger’s width by the end of the month and the fountain by the feast.', next: 'mtFountain_3' },
  mtFountain_3: { text: 'My steward will hate you. He likes the grapes more than I do.', options: [
    { text: 'Go back to Orsa.', effect: (g) => { g.setFlag(Q, 'fountain'); g.setStage(Q, 'back'); } },
  ] },
  mtLeak: { text: 'Ah. Now that, I understand. A hundred and fifty marks, and a jar of the good year when it’s bottled.', next: 'mtLeak_2' },
  mtLeak_2: { text: 'You tell Orsa Kell you found a crack in a pier and sealed it. She likes things sealed.', next: 'mtLeak2' },
  mtLeak2: { speaker: 'narrator', text: 'He counts it out of a purse on his belt without looking at it, the way other people count out loose change.', options: [
    { text: 'Go back to Orsa.', effect: (g) => { g.addMarks(150); g.setFlag(Q, 'leak'); g.setStage(Q, 'back'); } },
  ] },
  mtWait: { text: 'Go on, then. Orsa Kell doesn’t like to be kept waiting either. Two of a kind, the pair of you.' },
  mtAfter: { text: (g: GameApi) => {
    const f = flag(g);
    if (f === 'senate') return 'The vines will live. Less wine, smaller grapes. The Senate fined me and I paid it in wine. I thought that was rather good. Nobody else laughed.';
    if (f === 'fountain') return 'Have you seen it? The lion’s head. They tell me the bakers call it the Senator. I’ve decided to take that as affection.';
    return 'The good year’s in the jars. Yours is at the gate, with your name on the stopper. Don’t drink it all at once. It’s the last of its kind.';
  } },
  mtHi: { text: 'Marcen Tullo. If you’ve come about the vintage, it isn’t for sale. If you’ve come about the Senate, it isn’t either.' },
};
const marcen: DialogueTree = {
  start: (g) => {
    const s = at(g, Q);
    if (s === 'tullo') return 'mt1';
    if (s === 'back') return 'mtWait';
    if (s === 'done') return 'mtAfter';
    return 'mtHi';
  },
  nodes: marcenNodes,
};

const readables: RegionContent['readables'] = {
  vrTap: { title: 'A pier of the aqueduct',
    body: 'On the inside of this pier, where you’d only see it standing under the arch, a lead pipe as thick as your wrist comes down from the channel above. The solder where it joins is bright, not grey. Water ticks inside it. At the foot of the pier it goes into the ground, heading north.',
    effect: (g) => g.setFlag('vrTap', 1) },
  vrTurf: { title: 'New turf',
    body: 'A line of turf runs straight across the field, a hand’s width greener than the grass round it and a little sunken, as if a trench was dug and filled again. It runs north, toward the vineyards.',
    effect: (g) => g.setFlag('vrTurf', 1) },
  vrTank: { title: 'The Tullo vineyard’s tank',
    body: 'A brick tank at the end of the vine rows, full to the brim in a month when every other cistern on the Hill Country is down to mud. The pipe that feeds it comes up out of the ground on the south side. A boy is filling buckets from it for the rows. The villa is up the slope, and a man in white is standing in its yard.',
    effect: (g) => { g.setFlag('vrTank', 1); g.setStage(Q, 'tullo'); } },
};
const walking = (g: GameApi) => at(g, Q) === 'walk';
const things: RegionContent['things'] = [
  { land: 'serra', id: 'vrTap', x: TAP.x, z: TAP.z, label: 'Look at the pier', radius: 2.6, read: 'vrTap', look: 'gauge', when: (g) => walking(g) && !g.flag('vrTap') },
  { land: 'serra', id: 'vrTurf', x: TURF.x, z: TURF.z, label: 'Look at the turf', radius: 2.6, read: 'vrTurf', look: 'trampled', when: (g) => walking(g) && !!g.flag('vrTap') && !g.flag('vrTurf') },
  { land: 'serra', id: 'vrTank', x: TANK.x, z: TANK.z, label: 'Look at the tank', radius: 2.6, read: 'vrTank', look: 'none', when: (g) => walking(g) && !!g.flag('vrTurf') },
];

const quests: Record<string, QuestDef> = {
  [Q]: {
    id: Q, name: 'Dry Fountains', region: 'hill', depth: 'quest',
    notes: (g, s) => {
      if (s === 'walk') {
        if (g.flag('vrTurf')) return 'Someone has tapped Verrum’s aqueduct with a new lead pipe and buried it north across the fields. I should follow the line of turf to wherever it ends.';
        if (g.flag('vrTap')) return 'A new lead pipe comes down the inside of one of the aqueduct’s piers and goes into the ground, heading north. I should see where it goes.';
        return 'Since spring the water castle’s tank in Verrum drops every afternoon, and the south quarter’s fountains run dry. Orsa Kell, the Keeper of the Water, says the Head gives what it always gave. I should walk the aqueduct where its arches come down off the hill east of the wall, and look at the piers.';
      }
      if (s === 'tullo') return 'The pipe ends in the Tullo vineyard’s tank, north-east of Verrum, full in a dry month. Marcen Tullo is up at the villa.';
      if (s === 'back') {
        const f = flag(g);
        if (f === 'senate') return 'Marcen Tullo’s father had the Senate’s grant of a finger’s width of water; his steward put in a pipe the width of a fist. I told him Orsa Kell and the Senate would hear all of it. I should go back to Orsa at the water castle.';
        if (f === 'fountain') return 'Marcen Tullo will narrow his pipe to the finger’s width the Senate granted his father, and pay for a fountain on Bakers’ Row. I should tell Orsa Kell at the water castle.';
        return 'Marcen Tullo paid me a hundred and fifty marks to tell Orsa Kell the water was leaking from a cracked pier, and that I sealed it. I should go back to the water castle.';
      }
      const f = flag(g);
      return f === 'senate' ? 'The Senate had Marcen Tullo’s pipe taken out of Verrum’s aqueduct and fined him the value of the water. The south quarter’s fountains run all day again.'
        : f === 'fountain' ? 'Marcen Tullo narrowed his pipe to a finger’s width and built a fountain on Bakers’ Row. The bakers call it the Senator.'
          : 'I told Orsa Kell the water was leaking from a cracked pier. Marcen Tullo’s pipe is still in the aqueduct.';
    },
    objectives: (g, s) => (s === 'walk'
      ? (g.flag('vrTurf') ? [{ text: 'Follow the turf to where the pipe ends', marker: 'vrTank' }]
        : g.flag('vrTap') ? [{ text: 'See where the pipe goes', marker: 'vrTurf' }]
          : [{ text: 'Look at the aqueduct’s piers east of Verrum', marker: 'vrTap' }])
      : s === 'tullo' ? [{ text: 'Talk to Marcen Tullo at his villa', marker: 'vr_marcen' }]
        : s === 'back' ? [{ text: 'Go back to Orsa Kell at the water castle', marker: 'vr_orsa' }] : []),
    marks: (_g, s): Marks => (!s ? { vr_orsa: '!' } : s === 'tullo' ? { vr_marcen: '?' } : s === 'back' ? { vr_orsa: '?' } : {}),
    walk: { cast: ['vr_orsa', 'vr_marcen'] },
  },
};

export const VERRUM_FOUNTAINS_CONTENT: RegionContent = {
  id: 'verrumFountains', npcs, quests, readables, things,
  dialogue: { vr_orsa: orsa, vr_marcen: marcen },
};
