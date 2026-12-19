import type { DNode, DialogueTree, GameApi } from '../../game/api';
import type { NpcDef } from '../npcs';
import type { QuestDef } from '../quests';
import { at, type Marks } from './kit';
import type { RegionContent } from './types';
import { islandRect, TEMPLE, VERRUM_VILLAS, VERRUM_Y } from '../../world/verrum';

// VERRUM: "Bread and Brick" (docs/SERRA_CITIES.md, build step 7): the bakers' row, and a riot that hasn't started yet.
//
// vrBread (Gallo Sterne, baker, outside his bakery on Bakers' Row):
//   'clerk'  For a month the granary has given the Row half measures. The Senate's bread for the poor quarter can't
//            be baked, there's a queue at every door before light, and someone is chalking BREAD OR BRICK on the
//            walls. The feast is in six days. Ask at the granary why it's short.
//   'messor' Quinto Sarle, Clerk of the Granary: the Messors, contracted to fill it first every harvest, delivered
//            half and said the wheat had blight. Dama Messor, at the factors' house, says the same.
//   'villa'  Look in the Messor villa's own granary, south-east of the city.
//   'dama'   It's full to the roof. Dama Messor, again.
//   (choice) Ambry's buyers pay twice the Senate's price, and the Messors have sold it them, to go after the feast.
//            Make her deliver it to the city granary at the Senate's price or the Row hears where it is ('release');
//            tell Pia Corran, who does the chalking, where it is, and let the Row go and get it ('row'); or take
//            Dama's money and tell Gallo the blight was real ('paid').
//   'back'   Gallo Sterne, on the Row.
const Q = 'vrBread';
const MESSOR_VILLA = VERRUM_VILLAS.find((v) => v.id === 'messor')!;
const BAKERS = islandRect(2, 6), MESSOR_HOUSE = islandRect(6, 2), METTEL = islandRect(1, 6);
const GALLO: [number, number] = [BAKERS.x0 + 8.5, BAKERS.z0 - 1.5];                     // in the lane outside the Row's ovens
const QUINTO: [number, number] = [TEMPLE.x0 + 14.5, TEMPLE.z0 - 3.5];                    // at the foot of the granary's steps
const DAMA: [number, number] = [MESSOR_HOUSE.x0 + 10 + 0.5, MESSOR_HOUSE.z1 - 14 + 0.5]; // in her atrium
const PIA: [number, number] = [METTEL.x1 + 2.5, (METTEL.z0 + METTEL.z1) / 2 + 0.5];      // in the lane by Mettel's new block
// The Messor villa's granary: the compound faces south, and the granary stands east of the threshing floor
const GRAN = { x: MESSOR_VILLA.x + 20 - 1 - 28 + 0.5, z: MESSOR_VILLA.z - 15 + 29 - 9 + 0.5 };

const LOOK = {
  gallo: { skin: '#c8946a', hair: '#5a4a3a', hairStyle: 3, facial: 3, eyes: '#3a2e22', tunic: '#e8e0cc', trim: '#a8946a', shirt: '#e8e0cc', trousers: '#6a5a46', boots: '#4a3424', build: 1.3, age: 0.5 },
  quinto: { skin: '#d0a07a', hair: '#2a2420', hairStyle: 0, eyes: '#2a2218', tunic: '#a8a090', trim: '#5a5248', shirt: '#a8a090', trousers: '#5a5248', boots: '#3a2e22', build: 0.85, age: 0.35 },
  dama: { frame: 'f' as const, skin: '#c89a74', hair: '#8a7a6a', hairStyle: 5, eyes: '#4a3a2a', tunic: '#c8a050', trim: '#6a4a1a', trousers: '#5a4a32', boots: '#3a2a1a', lashes: true, earring: '#e8d8a0', build: 1.05, age: 0.6 },
  pia: { frame: 'f' as const, skin: '#d4a47c', hair: '#6a3a20', hairStyle: 2, eyes: '#3a2a1e', tunic: '#d8d0bc', trim: '#8a7a5a', trousers: '#6a5a46', boots: '#4a3424', lashes: true, build: 0.9, age: 0.2 },
};
const stand = (p: [number, number], face: [number, number], y: number) => [{ from: 0, to: 24, at: p, face, anim: 'idle' as const, y }];
const npcs: NpcDef[] = [
  { land: 'serra', id: 'vr_gallo', name: 'Gallo Sterne', title: 'Baker', look: LOOK.gallo, schedule: stand(GALLO, [GALLO[0], GALLO[1] - 4], VERRUM_Y),
    barks: ['Half a loaf each. Half. Don’t look at me like that.', 'Oven’s been hot since the fourth hour.', 'Mind your feet, there’s flour on everything.'] },
  { land: 'serra', id: 'vr_quinto', name: 'Quinto Sarle', title: 'Clerk of the Granary', look: LOOK.quinto, schedule: stand(QUINTO, [QUINTO[0], QUINTO[1] - 4], VERRUM_Y),
    barks: ['Measures by the Senate’s scale only.', 'The receipts are in order. Everything is in order.', 'No, I can’t give you any more. Nobody can.'] },
  { land: 'serra', id: 'vr_dama', name: 'Dama Messor', title: 'Grain-factor', look: LOOK.dama, schedule: stand(DAMA, [DAMA[0] - 4, DAMA[1]], VERRUM_Y),
    barks: ['A bad harvest is nobody’s fault.', 'We fill the granary first. We always have.', 'If you’re selling, I’m not buying.'] },
  { land: 'serra', id: 'vr_pia', name: 'Pia Corran', title: 'Baker’s apprentice', look: LOOK.pia, schedule: stand(PIA, [PIA[0] - 3, PIA[1]], VERRUM_Y),
    barks: ['Bread or brick. Your choice. Theirs, I mean.', 'I’m not chalking anything. I’m leaning on a wall.', 'Six days to the feast.'] },
];

const flag = (g: GameApi) => g.flag(Q) as string | undefined;

// ---- Gallo Sterne, on the Row
const galloNodes: Record<string, DNode> = {
  gs1: { speaker: 'narrator', text: 'A big man floured to the shoulders is handing out half-loaves from a board across his door, one to each hand, to a queue that runs the length of the Row and round the corner.', next: 'gs2' },
  gs2: { text: 'Gallo Sterne. Half a loaf. Sorry. You’re not in the queue. Good, there’s nothing left.', next: 'gs2_2' },
  gs2_2: { text: 'For a month the granary has given the Row half what we’re owed, and the Senate’s bread for the poor quarter comes out of my oven.', next: 'gs3' },
  gs3: { text: 'They queue before light now. Someone’s chalking on the walls at night. BREAD OR BRICK. Look, there’s one.', next: 'gs3_2' },
  gs3_2: { text: 'It’s the feast in six days, and the Row will be full of people with no bread and nothing to do.', next: 'gs4' },
  gs4: { text: 'The granary says it’s short. Nobody says why. You’ve got the face of somebody who asks.', next: 'gs4_2' },
  gs4_2: { text: 'Go and ask the clerk, Quinto Sarle, at the foot of the old temple in the Forum. I can’t leave the oven.', options: [
    { text: 'I’ll ask at the granary.', effect: (g) => g.setStage(Q, 'clerk') },
    { text: 'Not now.' },
  ] },
  gsWait: { text: (g: GameApi) => {
    const s = at(g, Q);
    if (s === 'clerk') return 'The old temple, at the south end of the Forum. The one with corn sacks on the steps where the gods used to be.';
    if (s === 'villa' || s === 'dama') return 'The Messors? They’ve filled the granary first every year since before my grandfather. If they’ve stopped, someone’s paying them to.';
    return 'Find out what you can. And if you see Pia Corran with a lump of chalk, tell her I said stop it. She won’t. Tell her anyway.';
  } },
  gb1: { text: (g: GameApi) => {
    const f = flag(g);
    if (f === 'release') return 'Carts at the granary since dawn, full ones, with the Messor mark on the sacks. Quinto Sarle’s counting them in and crying. Full measures by tomorrow. Full loaves for the feast.';
    if (f === 'row') return 'They went out to the Messor place last night, two hundred of them. Pia in front. They brought the grain back in sacks, on their backs, and the legion stood in the road and let them pass. A steward has a broken arm. The Row is baking.';
    return 'Blight. So it’s nobody’s fault. Half loaves for the feast, then, and the legion on the Row in case. Pia’s been taken in for the chalking. Well. You asked. Thank you for asking.';
  }, options: [
    { text: 'Take your pay.', effect: (g) => { g.addMarks(flag(g) === 'paid' ? 20 : 70); g.setStage(Q, 'done'); } },
  ] },
  gsAfter: { text: (g: GameApi) => {
    const f = flag(g);
    if (f === 'release') return 'Full loaves. I’d forgotten how heavy they are. Have one. Have two. The feast went off with nobody throwing anything but flowers.';
    if (f === 'row') return 'The Senate fined the Row and paid the Messors the Senate’s price for what we took. Everybody’s angry and everybody’s fed. That’s Verrum on a good day.';
    return 'Half a loaf. Sorry. Same as before.';
  } },
  gsHi: { text: 'Gallo Sterne. Bread before light, every day but the feast. If there’s any left, it’s on the board.' },
};
const gallo: DialogueTree = {
  start: (g) => {
    const s = at(g, Q);
    if (!s) return g.flag('vrBread:met') ? 'gsHi' : 'gs1';
    if (s === 'back') return 'gb1';
    if (s === 'done') return 'gsAfter';
    return 'gsWait';
  },
  nodes: galloNodes,
};
galloNodes.gs1.effect = (g) => g.setFlag('vrBread:met', 1);
galloNodes.gsHi.options = [
  { text: 'You said the granary was short.', cond: (g: GameApi) => !at(g, Q), next: 'gs3' },
  { text: 'Good day.' },
];

// ---- Quinto Sarle, at the granary
const quintoNodes: Record<string, DNode> = {
  qs1: { speaker: 'narrator', text: 'A thin young man with a wax tablet is standing at the foot of the old temple’s steps, between two soldiers, telling a woman with an empty sack that there is nothing he can do.', next: 'qs2' },
  qs2: { text: 'Quinto Sarle. I’m the Clerk. I count what comes in and I count what goes out, and for a month what goes out has been half.', next: 'qs2_2' },
  qs2_2: { text: 'Because what came in was half. I’ve got the receipts. Everything is in order.', next: 'qs3' },
  qs3: { text: 'The Messors fill it first, every harvest. It’s in their contract with the Senate; that’s how they got the factors’ licence.', next: 'qs3_2' },
  qs3_2: { text: 'This year they brought half. A note from Dama Messor herself: blight in the wheat. Sorry.', next: 'qs4' },
  qs4: { text: 'Blight happens. It’s just that I’ve never seen it only happen to one family’s fields.', next: 'qs4_2' },
  qs4_2: { text: 'Don’t tell anyone I said that. Their house is the big one east of the Forum. Of course it is.', options: [
    { text: 'I’ll go and see Dama Messor.', effect: (g) => g.setStage(Q, 'messor') },
  ] },
  qsWait: { text: 'Half measures. I’ve stopped saying I’m sorry. Everyone knows I’m sorry.' },
  qsAfter: { text: (g: GameApi) => (flag(g) === 'release' ? 'Full bins. I counted them twice. I’m going to count them again tonight for the pleasure of it.' : 'The receipts are in order. Everything is in order.') },
  qsHi: { text: 'Quinto Sarle, Clerk of the Granary. Measures by the Senate’s scale only. If you’re not on the dole list, I can’t help you.' },
};
const quinto: DialogueTree = {
  start: (g) => {
    const s = at(g, Q);
    if (s === 'clerk') return 'qs1';
    if (s === 'done') return 'qsAfter';
    if (s) return 'qsWait';
    return 'qsHi';
  },
  nodes: quintoNodes,
};

// ---- Dama Messor, at the factors' house
const damaNodes: Record<string, DNode> = {
  dm1: { speaker: 'narrator', text: 'A broad, grey-haired woman in a yellow gown is weighing a handful of wheat on a little brass scale by her rain pool.', next: 'dm1_2' },
  dm1_2: { speaker: 'narrator', text: 'She doesn’t stop to greet you.', next: 'dm2' },
  dm2: { text: 'Dama Messor. Quinto sent you, I expect, or the bakers did. Blight. In the south fields, in the spring.', next: 'dm2_2' },
  dm2_2: { text: 'Half the crop. I wrote to the Senate. I wrote to the granary. I can’t write it into wheat.', next: 'dm3' },
  dm3: { text: 'If you don’t believe me, the fields are out past the Arena, on the road south-east.', next: 'dm3_2' },
  dm3_2: { text: 'Go and look at them. Bring me back a better harvest if you find one.', options: [
    { text: 'I’ll go and look.', effect: (g) => g.setStage(Q, 'villa') },
  ] },
  dmWait: { text: 'The fields are south-east, past the Arena. Mind the dogs.' },
  // 'dama'
  dd1: { speaker: 'narrator', text: 'Dama Messor looks at your boots, which have chaff on them, and then at your face. She puts down the scale.', next: 'dd2' },
  dd2: { text: 'You went in the granary. Yes. It’s full. The Senate pays a fixed price that was fixed forty years ago.', next: 'dd2_2' },
  dd2_2: { text: 'An Ambry house pays twice it, in silver, on the quay at Ambry Mouth. The carts go after the feast.', next: 'dd3' },
  dd3: { text: 'If I’d sold the Senate its share, I’d have lost money on the year.', next: 'dd3_2' },
  dd3_2: { text: 'My family has filled that granary for three generations at a loss, so that the Row can bake and the Senate can say it feeds the poor. Once. I did it once.', options: [
    { text: 'Deliver it to the city granary at the Senate’s price, or the Row hears where it is. Today.', next: 'ddRelease',
      moral: { id: 'vrBread:release', a: 1, tr: { courage: 2, compassion: 2 }, npc: { vr_dama: -20, vr_gallo: 20, vr_quinto: 20 } } },
    { text: 'Pia Corran and the Row can hear where it is. They can go and get it themselves.', next: 'ddRow',
      moral: { id: 'vrBread:row', a: 0, tr: { honesty: 1, cruelty: 2, courage: 1 }, npc: { vr_dama: -40, vr_pia: 30, vr_gallo: 10 } } },
    { text: 'What would you pay for me to tell the Row the blight was real?', next: 'ddPaid',
      moral: { id: 'vrBread:paid', a: -1, tr: { greed: 3, deception: 2 }, npc: { vr_dama: 15, vr_gallo: -20, vr_pia: -30 } } },
  ] },
  ddRelease: { text: 'You’d send them to my house with their bricks. Yes, you would; I can see it. Very well.', next: 'ddRelease_2' },
  ddRelease_2: { text: 'The carts go to the granary instead of the quay, and I’ll explain to Ambry that a citizen of Verrum changed her mind.', next: 'ddRelease_3' },
  ddRelease_3: { text: 'They won’t understand it. Neither do I.', options: [
    { text: 'Go back to Gallo.', effect: (g) => { g.setFlag(Q, 'release'); g.setStage(Q, 'back'); } },
  ] },
  ddRow: { speaker: 'narrator', text: 'She doesn’t answer. She sends a boy running for the steward and the dogs.', next: 'ddRow_2' },
  ddRow_2: { speaker: 'narrator', text: 'By the time you reach the Row, Pia Corran has heard, and so has everybody else.', options: [
    { text: 'Go back to Gallo.', effect: (g) => { g.setFlag(Q, 'row'); g.setStage(Q, 'back'); } },
  ] },
  ddPaid: { text: 'A hundred. And the legion on the Row for the feast, at my expense; I’ll tell the Legate there’s talk of trouble.', next: 'ddPaid_2' },
  ddPaid_2: { text: 'There is talk of trouble. You’ll have heard it yourself.', next: 'ddPaid2' },
  ddPaid2: { speaker: 'narrator', text: 'She pays you out of a strongbox in the master’s room, in Ambry silver. It’s heavier than marks.', options: [
    { text: 'Go back to Gallo.', effect: (g) => { g.addMarks(100); g.setFlag(Q, 'paid'); g.setStage(Q, 'back'); } },
  ] },
  dmAfter: { text: (g: GameApi) => {
    const f = flag(g);
    if (f === 'release') return 'Ambry has written to say they’re disappointed in me. I’ve framed the letter.';
    if (f === 'row') return 'My steward’s arm is mending. My granary door isn’t. Get out of my house.';
    return 'A quiet feast. Very quiet. The legion saw to that. Good day.';
  } },
  dmHi: { text: 'Dama Messor. If you’re selling grain, I’m not buying. If you’re buying, see the granary like everybody else.' },
};
const dama: DialogueTree = {
  start: (g) => {
    const s = at(g, Q);
    if (s === 'messor') return 'dm1';
    if (s === 'villa') return 'dmWait';
    if (s === 'dama') return 'dd1';
    if (s === 'back' || s === 'done') return 'dmAfter';
    return 'dmHi';
  },
  nodes: damaNodes,
};

// ---- Pia Corran, who does the chalking
const piaNodes: Record<string, DNode> = {
  pc1: { speaker: 'narrator', text: 'A girl in a baker’s apron is leaning on the new brickwork of Caio Mettel’s block, where BREAD OR BRICK is written in chalk a little above her head.', next: 'pc1_2' },
  pc1_2: { speaker: 'narrator', text: 'Her hands are behind her back.', next: 'pc2' },
  pc2: { text: 'Pia Corran. I bake for Gallo. I don’t know who writes on walls.', next: 'pc2_2' },
  pc2_2: { text: 'Caio Mettel’s got a whole yard of bricks in there and no guard on it. That’s not a threat. That’s just a thing I know.', next: 'pc3' },
  pc3: { text: 'The Senate feeds the poor quarter with our ovens and our backs, and somebody’s eating the other half of our flour.', next: 'pc3_2' },
  pc3_2: { text: 'When we find out who, the feast is going to be very loud.' },
  pcWait: { text: (g: GameApi) => (at(g, Q) === 'back' && flag(g) === 'row' ? 'We know where it is now. Thank you. Go home and shut your door.' : 'Six days to the feast. Five, after tonight.') },
  pcAfter: { text: (g: GameApi) => {
    const f = flag(g);
    if (f === 'release') return 'Full loaves. I rubbed the chalk off myself. Don’t tell Gallo it was me. He knows.';
    if (f === 'row') return 'I carried two sacks back on my own. A steward had a stick. I had a brick. The Senate fined us. We paid it in bread.';
    return 'They took me in for chalking. Two nights in the cells under the Curia. The bread there was full loaves. Funny, that.';
  } },
};
const pia: DialogueTree = {
  start: (g) => {
    const s = at(g, Q);
    if (s === 'done') return 'pcAfter';
    if (g.flag('vrBread:pia')) return 'pcWait';
    return 'pc1';
  },
  nodes: piaNodes,
};
piaNodes.pc1.effect = (g) => g.setFlag('vrBread:pia', 1);

const readables: RegionContent['readables'] = {
  vrGranary: { title: 'The Messor granary',
    body: 'The granary stands on brick piers to keep the damp off, its door barred on the outside. Through the gap under the eaves you can see wheat heaped to the rafters, gold and dry, without a black ear in it. The sacks stacked by the door have the Messor mark on them, and a second mark, newer, in Ambry letters: TO THE QUAY.',
    effect: (g) => g.setStage(Q, 'dama') },
};
const things: RegionContent['things'] = [
  { land: 'serra', id: 'vrGranary', x: GRAN.x, z: GRAN.z, label: 'Look into the granary', radius: 2.6, read: 'vrGranary', look: 'grain', when: (g) => at(g, Q) === 'villa' },
];

const quests: Record<string, QuestDef> = {
  [Q]: {
    id: Q, name: 'Bread and Brick', region: 'hill', depth: 'quest',
    notes: (g, s) => {
      if (s === 'clerk') return 'For a month Verrum’s granary has given Bakers’ Row half measures, and someone is chalking BREAD OR BRICK on the walls. The feast is in six days. Gallo Sterne wants me to ask Quinto Sarle, the Clerk of the Granary, at the old temple in the Forum, why it’s short.';
      if (s === 'messor') return 'The Messors are contracted to fill the granary first every harvest. This year they brought half and wrote that the wheat had blight. Quinto Sarle has never seen blight in only one family’s fields. Dama Messor’s house is east of the Forum.';
      if (s === 'villa') return 'Dama Messor says blight took half her crop, and that I can go and look at her fields, south-east of Verrum past the Arena. Her villa has its own granary.';
      if (s === 'dama') return 'The Messor villa’s granary is full to the rafters with clean wheat, sacked and marked for the quay. I should go back to Dama Messor.';
      if (s === 'back') {
        const f = flag(g);
        return f === 'release' ? 'Dama Messor sold her wheat to an Ambry house at twice the Senate’s price. I made her send it to the city granary instead. I should tell Gallo Sterne on Bakers’ Row.'
          : f === 'row' ? 'Dama Messor sold her wheat to an Ambry house at twice the Senate’s price. I told her the Row would hear where it was, and they have. I should go back to Gallo Sterne.'
            : 'Dama Messor paid me a hundred marks to tell the Row the blight was real. I should go back to Gallo Sterne.';
      }
      const f = flag(g);
      return f === 'release' ? 'The Messor wheat went to the city granary at the Senate’s price. Full loaves on Bakers’ Row for the feast.'
        : f === 'row' ? 'The Row marched to the Messor villa and carried the wheat back themselves. The Senate fined them and paid the Messors.'
          : 'I told the Row the blight was real. Half loaves for the feast, and Pia Corran in the cells for chalking.';
    },
    objectives: (_g, s) => (s === 'clerk' ? [{ text: 'Ask Quinto Sarle at the granary in the Forum', marker: 'vr_quinto' }]
      : s === 'messor' ? [{ text: 'Talk to Dama Messor at the factors’ house', marker: 'vr_dama' }]
        : s === 'villa' ? [{ text: 'Look into the Messor villa’s granary', marker: 'vrGranary' }]
          : s === 'dama' ? [{ text: 'Go back to Dama Messor', marker: 'vr_dama' }]
            : s === 'back' ? [{ text: 'Go back to Gallo Sterne on Bakers’ Row', marker: 'vr_gallo' }] : []),
    marks: (_g, s): Marks => (!s ? { vr_gallo: '!' } : s === 'clerk' ? { vr_quinto: '?' } : s === 'messor' || s === 'dama' ? { vr_dama: '?' } : s === 'back' ? { vr_gallo: '?' } : {}),
    walk: { cast: ['vr_gallo', 'vr_quinto', 'vr_dama', 'vr_pia'] },
  },
};

export const VERRUM_BREAD_CONTENT: RegionContent = {
  id: 'verrumBread', npcs, quests, readables, things,
  dialogue: { vr_gallo: gallo, vr_quinto: quinto, vr_dama: dama, vr_pia: pia },
};
