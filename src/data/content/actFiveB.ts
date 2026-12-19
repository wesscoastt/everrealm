import type { DialogueTree, GameApi } from '../../game/api';
import type { QuestDef } from '../quests';
import { at, hook, killed, type Marks } from './kit';
import type { RegionContent } from './types';
import { FELL_BARROWS, KB_CAMP, KB_FLOOR, NG_GATE } from '../../world/morrow';
import { COMPANIONS } from '../companions';
import { heightAt } from '../../world/terrain';

// THE HELD, second half (docs/STORY_PLAN.md, Act V):
//
//   XL     The Fells at Night (storyFellsNight): the black goes back on Hollow Fell's stripped barrows by
//          night, as much of it as there is (lendBlack: all six with the Old Tower's or Pascall's slabs;
//          with only Wat's shovel, two, and the rest will take the winter).
//   XLI    The Kneeling Rise (storyKneelingRise): Pascall's men broke into the Hall of the Kneeling at
//          Kingsbarrow for the king's guard's black. The Kneeling are up. Ebba Platt's camp runs for the wall.
//   XLII   The Postern (storyPostern): the diggers through the postern, the Held behind them. Ebba's boy
//          is still out on the road. Ursel goes back for him, pushes him through, and tells you to bar it.
//          You do. Ursel Hale dies on the far side of her own gate (flag urselDead). Her sergeant, Gyda
//          Thwaite, takes the keys.
//   XLIII  What Wenna Does (storyWennaGrief): the morning after. Flag wennaGrief = 'stay' (you sit with
//          her) | 'alone' (you leave her be) | 'told' (you tell her it was your hand on the bar).
//   XLIV   Fifth Camp (storyCamp5): under the wall, the night after; Edda writes Ursel into the roll. Staged
//          (OWED 4o: every act ends on something you see happen): as you come to the fire, Gyda Thwaite makes
//          her first night round as Gatekeeper. She tries the postern's bar twice, the way Ursel did, and
//          calls the gate shut, and the watch answers her as Gatekeeper. Ebba's boy Tobin comes up to tell
//          her how Wenna is (wennaGrief), and the watch's line knows how much black went back (lendBlack).

const FELLS = 'storyFellsNight', KNEEL = 'storyKneelingRise', POST = 'storyPostern', GRIEF = 'storyWennaGrief', CAMP = 'storyCamp5';
const ACT = 'The Held';

const OPEN = FELL_BARROWS.filter((b) => b[3] === 'open' || b[3] === 'ma');
/** Where the black goes back on each stripped barrow: beside its south side. */
const LAY = OPEN.map(([x, z, r], i) => ({ id: `fellLay${i}`, x: x + 0.5, z: z + r + 1.5 }));
// The postern is in the gate's west leaf: the road outside it (north), and the yard inside (south)
const OUT = { x: NG_GATE.x - 1.5, z: NG_GATE.z - 4.5 };
const IN = { x: NG_GATE.x - 1.5, z: NG_GATE.z + 3.5 };
const FIRE = { x: NG_GATE.x + 8.5, z: NG_GATE.z + 16.5 };
// Chapter XLII: the slowest of Ebba's people, still on the road outside the postern while you hold it
const SLOW = [
  { id: 'b5Maddy', x: OUT.x + 2.5, z: OUT.z - 3, label: 'Carry Maddy Platt through', task: 'Carry Maddy Platt through the postern' },
  { id: 'b5Sim', x: OUT.x - 3.5, z: OUT.z - 5, label: 'Get Old Sim through', task: 'Get Old Sim through the postern' },
  { id: 'b5Packs', x: OUT.x + 0.5, z: OUT.z - 8, label: 'Unload the mule', task: 'Unload the mule\'s packs and hand them through' },
];
const slowIn = (g: GameApi) => SLOW.filter((t) => g.flag(t.id)).length;
// Chapter XLI: what has to be done in the diggers' camp before nineteen people can run (beside the camp's firepit,
// its first tent and its cart: world/sites.ts, the diggers' camp)
const BREAK = [
  { id: 'kbFire', x: KB_CAMP.x + 0.5, z: KB_CAMP.z + 2.5, label: 'Smother the camp fire', task: 'Smother the camp fire' },
  { id: 'kbSim', x: KB_CAMP.x - 4, z: KB_CAMP.z - 1.5, label: 'Wake Old Sim', task: 'Wake Old Sim in his tent' },
  { id: 'kbCart', x: KB_CAMP.x - 9.5, z: KB_CAMP.z + 6, label: 'Hitch the mule to the cart', task: 'Hitch the mule to the cart' },
];
const broken = (g: GameApi) => BREAK.filter((b) => g.flag(b.id)).length;
const ready = (g: GameApi) => killed(g, 'kneel') >= 6 && broken(g) >= BREAK.length;

const joined = (g: GameApi, id: string) => !!g.flag(`comp:${id}:joined`) && !g.flag(`comp:${id}:gone`);
const laid = (g: GameApi) => LAY.filter((l) => g.flag(l.id)).length;
/** How many barrows the black can go back on tonight: all six with the slabs from Callis; two with Wat's shovel. */
const toLay = (g: GameApi) => (g.flag('lendBlack') === 'none' ? 2 : LAY.length);

// ================================================================ XL. THE FELLS AT NIGHT

const watNodes = {
  b5w1: {
    text: (g: GameApi) => (g.flag('lendBlack') === 'none'
      ? 'I\'ve dug out enough of the fell\'s own black for two barrows. Two, out of six. The rest will take the winter. We start with the two nearest the farms.'
      : 'The carts came up from Callis in the night. Sixty slabs, near enough. We lay them tonight, all six barrows, while the ones that are up are down in the valleys.'),
    next: 'b5w2',
  },
  b5w2: { text: 'Slab by slab, over the crown, like a blanket. The ones round each barrow will come to stop you. Then they\'ll stop.', effect: (g: GameApi) => g.setStage(FELLS, 'lay') },
  b5wWait: { text: (g: GameApi) => `${laid(g)} of ${toLay(g)}. Keep going. I\'m right behind you with the cart.` },
  b5wDone: {
    text: (g: GameApi) => (g.flag('lendBlack') === 'none'
      ? 'Two lying down. Four still open, and the winter in front of us. I\'ll be here. Where else would I be?'
      : 'Every barrow on the fell, black on its crown. Listen. Nothing. I\'ve not heard nothing up here since spring.'),
    next: 'b5w3',
  },
  b5w3: { text: 'There\'s a light up north, past the wall. Kingsbarrow. Somebody\'s working up there at night, and nobody works at night up there for anything good.', effect: (g: GameApi) => g.setStage(FELLS, 'done') },
};

// ================================================================ XLI. THE KNEELING RISE

const ebbaNodes = {
  b5e1: { text: 'You! Pascall\'s men came up a week ago with Assembly paper and a gang from the Keys. They went into the Hall of the Kneeling for the guards\' black. The Kneeling don\'t kneel any more.', next: 'b5e2' },
  b5e2: { text: 'There\'s nineteen of us left in this camp. Diggers who wouldn\'t go back down, and their families. We\'re going for the wall.', next: 'b5e3' },
  b5e3: { text: 'They come to light, so the fire has to go out. Old Sim\'s asleep in the first tent, deaf as a post. Somebody has to shake him.', next: 'b5e4' },
  b5e4: { text: 'Maddy\'s ankle is broken, so the mule goes in the cart. I\'ve two hands. Clear the road, help me with the rest, and we run.', effect: (g: GameApi) => g.setStage(KNEEL, 'camp') },
  b5eWait: { text: (g: GameApi) => (killed(g, 'kneel') >= 6 ? 'Road\'s clear. Now the camp: the fire, Sim, the mule. Quick!' : 'Clear them off the road! The fire, Sim, the mule, and then we run!') },
  b5eRun: { text: 'That\'s the road clear. Everyone, now! Take nothing you can\'t run with. The postern, it\'s the postern or nothing.', effect: (g: GameApi) => g.setStage(KNEEL, 'done') },
};

// ================================================================ XLII. THE POSTERN

const urselPost: DialogueTree = {
  start: (g) => (at(g, POST) === 'last' ? 'p1' : 'pWait'),
  nodes: {
    pWait: { text: 'Through, through, one at a time! Don\'t push! Keep them off the road and we\'ll have every one of them in!' },
    p1: { speaker: 'narrator', text: 'The last of the diggers goes through the postern. Ebba Platt turns in the door and counts, and her face goes white.', next: 'p2' },
    p2: { as: 'ebba_thorne', text: 'Tobin. Where\'s Tobin? He was behind me on the road. He was right behind me.', next: 'p3' },
    p3: { speaker: 'narrator', text: 'Out on the road, a long way back, something small is running. Behind it the road is full of the Kneeling, in rows, the way they knelt.', next: 'p4' },
    p4: {
      text: (g) => (g.flag('comp:active') === 'wenna' ? 'I\'ll go. I\'m the Gatekeeper; it\'s my road. Wenna, Elwyn\'s girl, you get inside. You too. When I push him through, you bar it. Whatever you hear.' : 'I\'ll go. I\'m the Gatekeeper; it\'s my road. Get inside. When I push him through, you bar it. Whatever you hear.'),
      next: 'p5',
    },
    p5: {
      as: 'wenna', ifWith: true, text: 'No. Ursel, no. Let me go. I\'m quicker than you.',
      next: 'p6',
    },
    p6: { text: (g) => (g.flag('comp:active') === 'wenna' ? 'You\'re quicker. I\'m older. Forty years I\'ve kept this gate. Let me keep it.' : 'Forty years I\'ve kept this gate. Let me keep it.'), effect: (g) => g.setStage(POST, 'bar') },
  },
};

// ================================================================ XLIII. WHAT WENNA DOES

const wennaWall: DialogueTree = {
  start: (g) => (g.flag('wennaGriefDone') ? 'w_after' : 'w1'),
  nodes: {
    w1: { speaker: 'narrator', text: 'Wenna is sitting on the step inside the gate where Ursel used to sit, with Ursel\'s glove in her lap. She has been there since it was light.', next: 'w2' },
    w2: { text: 'Nine days. I knew her nine days. I\'ve known carters longer. She sat up all night asking about Dad, and I told her about the Michaelmas place he kept for her. And then I left her at a gate.', next: 'w3' },
    w3: {
      text: 'Tobin\'s alive. He\'s eating porridge in the barracks like nothing happened. I keep thinking that\'s what she\'d want me to look at. I can\'t look at it yet.',
      options: [
        { text: '(Sit down beside her and say nothing)', next: 'w_stay' },
        { text: 'I\'ll leave you be. I\'ll be in the town when you want me.', next: 'w_alone' },
        { text: 'It was my hand on the bar, Wenna. She told me to, and I did it.', next: 'w_told' },
      ],
    },
    w_stay: { speaker: 'narrator', text: 'You sit. After a long time she leans her shoulder against yours, and leaves it there, and the town goes about its morning under the wall.', effect: (g) => { g.setFlag('wennaGrief', 'stay'); g.compRapport('wenna', 10); g.setFlag('wennaGriefDone', 1); g.setStage(GRIEF, 'done'); } },
    w_alone: { text: 'Thank you. I\'ll come and find you. I don\'t know when.', effect: (g) => { g.setFlag('wennaGrief', 'alone'); g.compRapport('wenna', 3); g.setFlag('wennaGriefDone', 1); g.setStage(GRIEF, 'done'); } },
    w_told: { text: 'I know. I heard it go home. I\'d have done the same, if she\'d asked me. That\'s why she didn\'t ask me.', next: 'w_told2' },
    w_told2: { text: 'Don\'t carry it. She chose. She\'d be furious if you carried it. She was furious about most things. I wish I\'d had longer to find out which.', effect: (g) => { g.setFlag('wennaGrief', 'told'); g.compRapport('wenna', 6); g.setFlag('wennaGriefDone', 1); g.setStage(GRIEF, 'done'); } },
    w_after: { text: 'I\'m all right. I\'m not. I will be.' },
  },
};

// ================================================================ The new Gatekeeper

const gyda: DialogueTree = {
  start: (g) => {
    const f = at(g, 'hdFold');
    if (f === 'maud' || f === 'edda' || f === 'charge') return 'gFold';
    if (f === 'hour' || f === 'night') return 'gFoldWait';
    return 'g1';
  },
  nodes: {
    g1: {
      text: 'Gyda Thwaite. I was her sergeant twenty-two years. Now I\'ve the keys, and I keep reaching for her to ask where the oil for the hinges is kept.',
      options: [{ text: 'The barracks has cats, I hear.', effect: (g) => g.openShop('maud_hale') }, { text: 'I\'m sorry about Ursel.', next: 'g2' }, { text: 'Bye.' }],
    },
    g2: { text: 'So am I. She went out of her own gate for a boy who wasn\'t hers. That was her, all the way through. Shut it behind you.' },
    // Lew Garth's cats (heldSide.ts): Ursel would have made you find the old charge. Gyda knows it.
    gFold: { text: 'Lew Garth and his twelve cats. Ursel read me the first Gatekeeper\'s charge once, years back. Shut against the dead, never against the living. Cats are living. Mostly.', next: 'gFold2' },
    gFold2: {
      text: 'I can open the gate for an hour while it\'s light, or pass them through the postern one at a time. Your say.',
      options: [
        { text: 'Open the gate for an hour.', next: 'gFoldGate' },
        { text: 'Use the postern. Keep the gate shut.', next: 'gFoldPostern' },
      ],
    },
    // (into The Last Fold's own ending, heldSide.ts: the hour's trolls or the night at the postern, then Lew pays)
    gFoldGate: {
      text: 'Noon, then. An hour, and I\'ll be in the gateway. The trolls will hear those hinges. You\'ll be outside with Lew.',
      options: [{ text: 'Open it.', effect: (g) => { g.setFlag('hdFold', 'gate'); g.setStage('hdFold', 'hour'); } }],
    },
    gFoldPostern: {
      text: 'The postern, tonight. One at a time, and I\'ll count them. Bring a coat.',
      options: [{ text: 'Tonight, then.', effect: (g) => { g.setFlag('hdFold', 'postern'); g.setStage('hdFold', 'night'); } }],
    },
    gFoldWait: { text: (g) => (at(g, 'hdFold') === 'hour' ? 'The gate\'s open. Keep them off the road, and off the cats.' : 'Tonight, at the postern. I\'ll be counting.') },
  },
};

// ================================================================ XLIV. FIFTH CAMP

const campEdda: DialogueTree = {
  start: (g) => (g.flag('camp5E') ? 'ce_again' : 'ce1'),
  nodes: {
    ce1: { text: 'I\'ve written her into the roll. Under the Gatekeepers, where they go. "Ursel Hale, forty years at the gate. Went out of it for a child of the camp, and kept it shut behind her." I made it short. She\'d have cut it shorter.', next: 'ce2' },
    ce2: { text: 'The Kneeling went back down the road at first light. Back to the barrow, to kneel where Pascall\'s men found them. They\'ll stay there now, I think, if nobody goes in again.', effect: (g) => g.setFlag('camp5E', 1) },
    ce_again: { text: 'Sleep. I\'ll sit up with the roll. Somebody should.' },
  },
};
const campWenna: DialogueTree = {
  start: (g) => (g.flag('camp5W') ? 'cw_again' : 'cw1'),
  nodes: {
    cw1: {
      text: (g) => (g.flag('wennaGrief') === 'alone'
        ? 'I walked the wall all day. Every one of them saluted me. Every one. They think I\'m her. I\'m not her.'
        : 'Tobin brought me a cup of something hot and stood there till I drank it. Ten years old. He knew whose glove it was.'),
      next: 'cw2',
    },
    cw2: { text: 'I\'ll write to Bryn. He should know he had an aunt, and that she was like this. I don\'t know how to put it in a letter.', options: [{ text: 'Tell him about the gate.', next: 'cw_gate' }, { text: 'Tell him about the Michaelmas place.', next: 'cw_place' }] },
    cw_gate: { text: 'The gate. Yes. That\'s the bit he\'ll understand. Hales understand gates.', effect: (g) => { g.compRapport('wenna', 2); g.setFlag('camp5W', 1); } },
    cw_place: { text: 'That she was the one the place was kept for. Yes. He\'ll cry. Good. One of us should do it properly.', effect: (g) => { g.compRapport('wenna', 3); g.setFlag('camp5W', 1); } },
    cw_again: { text: 'I\'ll take the first watch. I\'ll take it on the wall.' },
  },
};

// ================================================================ The chapters

const QUESTS: Record<string, QuestDef> = {
  [FELLS]: {
    id: FELLS, name: 'The Fells at Night', story: { chapter: 40, title: 'The Fells at Night', act: ACT }, next: [KNEEL, 'north'],
    notes: (g, s) => {
      if (s === 'wat') return 'The black for Hollow Fell is ready. Wat Aske is at Cold Harbour.';
      if (s === 'lay') return g.flag('lendBlack') === 'none' ? 'Wat has dug enough of the fell\'s own black for two barrows. The rest will take the winter.' : 'Sixty slabs came up from Callis. Lay the black back over the six stripped barrows on Hollow Fell, tonight.';
      return 'There\'s a light at Kingsbarrow, past Northgate\'s wall. Somebody is working there at night.';
    },
    objectives: (g, s) => {
      if (s === 'wat') return [{ text: 'Talk to Wat Aske', marker: 'wat_aske' }];
      if (s === 'lay') { const n = laid(g), k = toLay(g); return n >= k ? [{ text: 'Tell Wat', marker: 'wat_aske' }] : [{ text: `Lay the black back on the stripped barrows (${n}/${k})`, marker: LAY.find((l) => !g.flag(l.id))?.id }]; }
      return [];
    },
    marks: (g, s): Marks => (s === 'wat' || (s === 'lay' && laid(g) >= toLay(g)) ? { wat_aske: '?' } : {}),
    walk: { from: { quests: { storyLendBlack: 'done', [FELLS]: 'wat' }, flags: { lendBlack: 'tower' } } },
  },
  [KNEEL]: {
    id: KNEEL, name: 'The Kneeling Rise', story: { chapter: 41, title: 'The Kneeling Rise', act: ACT }, next: [POST, 'hold'],
    notes: (g, s) => {
      if (s === 'north') return 'A light at Kingsbarrow, at night. Ebba Platt\'s diggers' + '\' camp is beside the king\'s barrow.';
      if (s === 'camp') return 'Pascall\'s men broke into the Hall of the Kneeling for the king\'s guard\'s black. The Kneeling are up, and Ebba\'s camp of nineteen means to run for the wall.';
      return 'The road from Kingsbarrow is clear. Ebba\'s people are running for Northgate\'s postern.';
    },
    objectives: (g, s) => {
      if (s === 'north') return [{ text: 'Go to the diggers\' camp at Kingsbarrow', marker: 'ebba_thorne' }];
      if (s === 'camp') {
        const k = Math.min(6, killed(g, 'kneel'));
        if (ready(g)) return [{ text: 'Tell Ebba the camp can run', marker: 'ebba_thorne' }];
        return [{ text: `Clear the Kneeling off the road (${k}/6)`, done: k >= 6, marker: 'ebba_thorne' }, ...BREAK.map((b) => ({ text: b.task, done: !!g.flag(b.id), marker: b.id }))];
      }
      return [];
    },
    marks: (g, s): Marks => (s === 'north' || (s === 'camp' && ready(g)) ? { ebba_thorne: '?' } : {}),
    walk: { from: { quests: { [FELLS]: 'done', [KNEEL]: 'north' } } },
  },
  [POST]: {
    id: POST, name: 'The Postern', story: { chapter: 42, title: 'The Postern', act: ACT }, next: [GRIEF, 'morning'],
    notes: (g, s) => {
      if (s === 'hold') return 'Ebba\'s people are coming through Northgate\'s postern one at a time, and the Kneeling are coming down the road behind them. The slowest are still on the road: Maddy Platt with her ankle, Old Sim, and the mule, which won\'t fit.';
      if (s === 'last') return 'Every digger through but one. Ursel is at the postern.';
      if (s === 'bar') return 'Ursel has gone back up the road for Ebba\'s boy. When she pushes him through the postern, bar it. Whatever you hear.';
      return 'Ursel Hale went out of her own gate for a boy who wasn\'t hers, and I barred it behind her. Her sergeant, Gyda Thwaite, has the keys.';
    },
    objectives: (g, s) => {
      if (s === 'hold') {
        const k = Math.min(8, killed(g, 'postern'));
        return [{ text: `Hold the road at the postern (${k}/8)`, done: k >= 8, marker: 'ursel_post' }, ...SLOW.map((t) => ({ text: t.task, done: !!g.flag(t.id), marker: t.id }))];
      }
      if (s === 'last') return [{ text: 'Talk to Ursel at the postern', marker: 'ursel_post' }];
      if (s === 'bar') return [{ text: 'Bar the postern', marker: 'b5Bar' }];
      return [];
    },
    advance: (g, s) => (s === 'hold' && killed(g, 'postern') >= 8 && slowIn(g) >= 3 ? 'last' : null),
    marks: (_g, s): Marks => (s === 'last' ? { ursel_post: '?' } : {}),
    walk: { from: { quests: { [KNEEL]: 'done', [POST]: 'hold' }, flags: { 'comp:wenna:joined': 1 } } },
  },
  [GRIEF]: {
    id: GRIEF, name: 'What Wenna Does', story: { chapter: 43, title: 'What Wenna Does', act: ACT }, next: [CAMP, 'wall'],
    notes: (g, s) => (s === 'morning' ? 'The morning after. Wenna is sitting inside the gate, where Ursel used to sit.' : g.flag('wennaGrief') === 'stay' ? 'I sat with Wenna on Ursel\'s step until the town was awake.' : g.flag('wennaGrief') === 'told' ? 'I told Wenna it was my hand on the bar. She knew. She said not to carry it.' : 'I left Wenna on Ursel\'s step. She said she\'d find me.'),
    objectives: (_g, s) => (s === 'morning' ? [{ text: 'Find Wenna inside the gate', marker: 'wenna_wall' }] : []),
    marks: (_g, s): Marks => (s === 'morning' ? { wenna_wall: '?' } : {}),
    // Without Wenna, there is nobody on the step
    advance: (g, s) => (s === 'morning' && !joined(g, 'wenna') ? 'done' : null),
    walk: { from: { quests: { [POST]: 'done', [GRIEF]: 'morning' }, flags: { 'comp:wenna:joined': 1, urselDead: 1 } } },
  },
  [CAMP]: {
    id: CAMP, name: 'Fifth Camp', story: { chapter: 44, title: 'Fifth Camp', act: ACT }, next: ['storyDownStorey', 'letter'],
    notes: (_g, s) => (s === 'wall' ? 'A fire under the wall, inside the gate. Edda Rusk has brought the roll.' : s === 'camp' ? 'A fire under Northgate\'s wall, the night after.' : 'Ursel Hale is in the Gatekeepers\' roll. The Kneeling have gone back to their barrow.'),
    objectives: (g, s) => {
      if (s === 'wall') return [{ text: 'Go to the fire under the wall', marker: 'camp5Fire' }];
      if (s !== 'camp') return [];
      const o: { text: string; marker?: string; done?: boolean }[] = [{ text: 'Sit with Edda Rusk', done: !!g.flag('camp5E'), marker: 'camp5_edda' }];
      if (joined(g, 'wenna')) o.push({ text: 'Sit with Wenna', done: !!g.flag('camp5W'), marker: 'camp5_wenna' });
      o.push({ text: 'Sleep under the wall', marker: 'camp5Fire' });
      return o;
    },
    marks: (g, s): Marks => (s === 'camp' ? { ...(!g.flag('camp5E') ? { camp5_edda: '?' as const } : {}), ...(joined(g, 'wenna') && !g.flag('camp5W') ? { camp5_wenna: '?' as const } : {}) } : {}),
    advance: (g, s) => {
      if (s !== 'wall' || !g.compNear(FIRE.x, FIRE.z, 12)) return null;
      if (g.compActive()) g.compDismiss();
      return 'camp';
    },
    walk: { from: { quests: { [GRIEF]: 'done', [CAMP]: 'wall' }, flags: { 'comp:wenna:joined': 1, urselDead: 1 } }, auto: { wall: 'camp' } },
  },
};

const URSEL_LOOK = { skin: '#d8b8a0', eyes: '#5a6a7a', hair: '#8a7a6a', hairStyle: 2, tunic: '#3a4048', trim: '#b8a878', trousers: '#2a2a30', boots: '#1e1a16', shoulderPads: '#5a5a62', cape: '#2a3038', lashes: true, scar: true, build: 1.1, age: 0.6, frame: 'f' as const };
const inCamp = (g: GameApi) => at(g, CAMP) === 'camp';
/** Gyda's first night round, as you come to the fire (Tobin is there for it, and gone after). */
const firstRound = (g: GameApi) => (at(g, CAMP) === 'wall' || inCamp(g)) && !g.flag('scene:camp5Round');
// On the paved ramp inside the gate: the watch by the gate, Tobin a little down the ramp, and the bar of the postern
const WATCH_AT: [number, number] = [NG_GATE.x + 2.2, NG_GATE.z + 4.2], TOBIN_AT: [number, number] = [NG_GATE.x - 0.5, NG_GATE.z + 9.5];
const BAR: [number, number] = [IN.x + 0.6, IN.z + 0.3], BAR_FACE: [number, number] = [IN.x, NG_GATE.z];
const WATCH_COAT = { tunic: '#3a4048', trim: '#b8a878', trousers: '#2a2a30', boots: '#1e1a16', shoulderPads: '#5a5a62' };

export const ACT_FIVE_B: RegionContent = {
  id: 'actFiveB',
  npcs: [
    { land: 'morrow', id: 'ursel_post', name: 'Ursel Hale', title: 'Gatekeeper of Northgate', look: URSEL_LOOK, schedule: [{ from: 0, to: 24, at: [OUT.x + 1.6, OUT.z - 1], face: [OUT.x, OUT.z - 10], anim: 'idle' }], barks: ['One at a time!', 'Keep coming!'], when: (g) => at(g, POST) === 'hold' || at(g, POST) === 'last' },
    { land: 'morrow', id: 'wenna_wall', name: 'Wenna Hale', title: 'Once of the Toll Riders', look: COMPANIONS.wenna.look, schedule: [{ from: 0, to: 24, at: [NG_GATE.x + 1.5, NG_GATE.z + 6.5], face: [NG_GATE.x + 1.5, NG_GATE.z + 12], anim: 'idle' }], barks: [], when: (g) => at(g, GRIEF) === 'morning' && joined(g, 'wenna') },
    { land: 'morrow', id: 'ng_gatekeeper', name: 'Gyda Thwaite', title: 'Gatekeeper of Northgate', look: { skin: '#c8a888', hair: '#6a5a4a', hairStyle: 1, eyes: '#4a5a4a', tunic: '#3a4048', trim: '#b8a878', trousers: '#2a2a30', boots: '#1e1a16', shoulderPads: '#5a5a62', cape: '#2a3038', build: 1.15, age: 0.55, frame: 'f', lashes: true }, schedule: [{ from: 0, to: 24, at: [NG_GATE.x + 1.5, NG_GATE.z + 6.5], face: [NG_GATE.x + 1.5, NG_GATE.z + 12], anim: 'idle' }], barks: ['Shut it behind you.', 'Oil for the hinges. Where did she keep it.'], when: (g) => !!g.flag('urselDead') && at(g, GRIEF) !== 'morning' },
    { land: 'morrow', id: 'camp5_edda', name: 'Edda Rusk', title: 'Keeper of the Gatekeepers\' Archive', look: { skin: '#e0c0a8', hair: '#c8c4bc', hairStyle: 2, eyes: '#5a6a7a', tunic: '#4a4a5a', trim: '#a89878', trousers: '#3a3a42', boots: '#2a241e', frame: 'f', lashes: true, build: 0.9, age: 0.85 }, schedule: [{ from: 0, to: 24, at: [FIRE.x + 0.3, FIRE.z - 2.4], face: [FIRE.x, FIRE.z], anim: 'idle' }], barks: [], when: inCamp },
    { land: 'morrow', id: 'camp5_wenna', name: 'Wenna Hale', title: 'Once of the Toll Riders', look: COMPANIONS.wenna.look, schedule: [{ from: 0, to: 24, at: [FIRE.x - 2.3, FIRE.z + 1.2], face: [FIRE.x, FIRE.z], anim: 'idle' }], barks: [], when: (g) => inCamp(g) && joined(g, 'wenna') },
    { land: 'morrow', id: 'camp5_watch', name: 'Jory Birkett', title: 'The watch, Northgate', look: { skin: '#d8b49a', hair: '#4a3a2a', hairStyle: 0, facial: 1, eyes: '#4a5a6a', ...WATCH_COAT, build: 1.05, age: 0.35 }, schedule: [{ from: 0, to: 24, at: WATCH_AT, face: [NG_GATE.x, NG_GATE.z], anim: 'idle' }], barks: ['Gate’s shut.', 'Quiet out there tonight. I don’t like it quiet.'], when: (g) => at(g, CAMP) === 'wall' || inCamp(g) },
    { land: 'morrow', id: 'camp5_tobin', name: 'Tobin Platt', title: 'Ebba Platt’s boy', look: { skin: '#d8b090', hair: '#7a5a3a', hairStyle: 1, eyes: '#4a5a6a', tunic: '#5a5040', trim: '#6a5a40', trousers: '#3a3430', boots: '#2a2018', build: 0.8, height: 0.74, age: 0 }, schedule: [{ from: 0, to: 24, at: TOBIN_AT, face: [NG_GATE.x, NG_GATE.z], anim: 'idle' }], barks: [], when: firstRound },
  ],
  scenes: [
    {
      id: 'camp5Round', land: 'morrow', at: [NG_GATE.x + 2, NG_GATE.z + 9], r: 26, when: firstRound,
      beats: [
        { who: 'ng_gatekeeper', to: BAR, face: BAR_FACE, anim: 'yank', say: 'Bar’s home.' },
        { who: 'camp5_watch', face: 'ng_gatekeeper', anim: 'talk', say: (g) => (g.flag('lendBlack') === 'none'
          ? 'She always tried it twice. And there’s four barrows still open on the fell, so I’d try it three times.'
          : 'She always tried it twice. Every night, forty years. Black on the barrows or not.') },
        { who: 'ng_gatekeeper', face: BAR_FACE, anim: 'yank', say: 'Twice, then. Gate’s shut, and the postern’s barred!' },
        { who: 'camp5_watch', face: 'ng_gatekeeper', anim: 'salute', say: 'Heard, Gatekeeper.' },
        { who: 'camp5_tobin', to: [IN.x + 1.8, IN.z + 1.6], face: 'ng_gatekeeper', anim: 'talk', say: (g) => {
          const w = g.flag('wennaGrief');
          if (w === 'alone') return 'The lady walked the wall all day, and everybody saluted her. I did as well. Was that right?';
          if (w === 'stay' || w === 'told') return 'I took the lady on the step a hot cup, like you said. I stood there till she drank it.';
          return 'Mam says we’re sleeping in the barracks till we get a house. Is that all right?';
        } },
        { who: 'ng_gatekeeper', face: 'camp5_tobin', anim: 'talk', say: (g) => {
          const w = g.flag('wennaGrief');
          if (w === 'alone') return 'That was right. Ursel would have hated it, and it was still right. Bed, now. You can carry the lamp on the round tomorrow.';
          if (w === 'stay' || w === 'told') return 'Good lad. Bed, now. You can carry the lamp on the round tomorrow.';
          return 'It’s all right. Bed, now. You can carry the lamp on the round tomorrow.';
        } },
        { who: 'camp5_tobin', to: [NG_GATE.x - 0.5, NG_GATE.z + 32], anim: 'idle', wait: 0.3 },
      ],
    },
  ],
  dialogue: { ursel_post: urselPost, wenna_wall: wennaWall, ng_gatekeeper: gyda, camp5_edda: campEdda, camp5_wenna: campWenna },
  quests: QUESTS,
  readables: {
    kbFire: { title: 'The camp fire', body: 'You kick the fire apart and throw the wash water over it, and then the sand from the pail. The camp goes dark. Out on the road, something that was walking towards the light stops, and stands, and turns its head.', effect: (g) => g.setFlag('kbFire', 1) },
    kbSim: { title: 'Old Sim', body: 'Old Sim is asleep on his back with his boots on, the way diggers sleep. You shake him and he comes up swinging, then sees your face and the dark where the fire was, and understands without a word. He has his pick and his tin cup in his hands before you\'re out of the tent. Nothing else. "Never owned anything worth dying for," he says, much too loud.', effect: (g) => g.setFlag('kbSim', 1) },
    kbCart: { title: 'The cart', body: 'The mule doesn\'t want the shafts, and then it smells the road and wants them very much. You back it in and buckle it, and two of the diggers lift Maddy Platt into the bed with her ankle strapped to a shovel handle. She takes the reins. "I\'ve driven worse," she says, "but not much."', effect: (g) => g.setFlag('kbCart', 1) },
    ...Object.fromEntries(LAY.map((l) => [l.id, {
      title: 'The barrow',
      body: 'Slab by slab, over the crown, like a blanket: Wat hands them up off the cart and you set them, edge to edge. Before the last one is down, the ones round the barrow have stopped. They kneel in the heather, and then they lie down.',
      effect: (g: GameApi) => g.setFlag(l.id, 1),
    }])),
    b5Maddy: {
      title: 'Maddy Platt',
      body: 'Maddy Platt can\'t put her foot down, and the cart won\'t go through a door made for one. You take her on your back. She holds on round your neck and tells you where they are behind you, which is closer every time she says it. Ursel takes her at the door.',
      effect: (g) => g.setFlag('b5Maddy', 1),
    },
    b5Sim: {
      title: 'Old Sim',
      body: 'Old Sim has stopped in the road to fight, with his pick, because he is deaf and does not know how many there are. You take his arm and turn him round so he can see. He looks, and goes through the postern without another word.',
      effect: (g) => g.setFlag('b5Sim', 1),
    },
    b5Packs: {
      title: 'The mule',
      body: 'The mule will not fit through the postern, and knows it. You cut the packs off its back and hand them through: the camp\'s food, Ebba\'s tally book, a child\'s boots. Then you slap its rump and it goes off along the wall at a gallop, to find the main gate on its own.',
      effect: (g) => g.setFlag('b5Packs', 1),
    },
    b5Bar: {
      title: 'The postern',
      body: 'Ursel shoves the boy through the door into your arms, and her hand comes off his collar, and the door is open on the road and the Kneeling and her back.\n\n"Bar it!"\n\nYou put the bar across. It goes home with a sound you will hear for a long time.\n\nOn the far side of the door, for a little while, there is the Gatekeeper of Northgate keeping her gate. Then there is nothing.',
      effect: (g) => { g.setFlag('urselDead', 1); g.setStage(POST, 'done'); },
    },
    camp5Sleep: {
      title: 'Under the wall',
      body: (g) => `The fire burns under the wall, where the Gatekeepers have sat for three hundred years. ${joined(g, 'wenna') ? 'Wenna takes the first watch on the wall-walk, and is still there in the morning.' : ''}\n\nIn the morning there is a letter from Callis for you, sealed with the Assembly's two towers. The Old Tower has moved.`,
      effect: (g) => { if (inCamp(g)) g.setStage(CAMP, 'done'); },
    },
  },
  things: [
    ...BREAK.map((b) => ({ land: 'morrow' as const, id: b.id, x: b.x, z: b.z, y: KB_FLOOR, label: b.label, radius: 2.4, read: b.id, when: (g: GameApi) => at(g, KNEEL) === 'camp' && !g.flag(b.id) })),
    ...LAY.map((l, i) => ({ land: 'morrow' as const, id: l.id, x: l.x, z: l.z, label: 'Lay the black back over the barrow', radius: 2.6, read: l.id, when: (g: GameApi) => at(g, FELLS) === 'lay' && !g.flag(l.id) && i < toLay(g) })),
    ...SLOW.map((t) => ({ land: 'morrow' as const, id: t.id, x: t.x, z: t.z, label: t.label, radius: 2.2, read: t.id, when: (g: GameApi) => at(g, POST) === 'hold' && !g.flag(t.id) })),
    // (the gate's yard is paved up eight blocks over the hillside it stands on)
    { land: 'morrow', id: 'b5Bar', x: IN.x, z: NG_GATE.z + 8, y: Math.floor(heightAt(IN.x, NG_GATE.z + 8)) + 8, label: 'Bar the postern', radius: 3.6, read: 'b5Bar', when: (g) => at(g, POST) === 'bar' },
    { land: 'morrow', id: 'camp5Fire', x: FIRE.x, z: FIRE.z, label: 'Sleep under the wall', radius: 2.6, read: 'camp5Sleep', when: (g) => inCamp(g) && !!g.flag('camp5E') && (!joined(g, 'wenna') || !!g.flag('camp5W')) },
  ],
  spawns: [
    { land: 'morrow', tag: 'kneel', type: 'risen', at: [[KB_CAMP.x - 14, KB_CAMP.z + 10], [KB_CAMP.x - 8, KB_CAMP.z + 16], [KB_CAMP.x + 4, KB_CAMP.z + 18], [KB_CAMP.x - 18, KB_CAMP.z + 2], [KB_CAMP.x - 2, KB_CAMP.z + 22], [KB_CAMP.x + 10, KB_CAMP.z + 14]], when: (g) => at(g, KNEEL) === 'camp' },
    { land: 'morrow', tag: 'postern', type: 'risen', at: [[OUT.x - 6, OUT.z - 18], [OUT.x + 4, OUT.z - 20], [OUT.x - 2, OUT.z - 26], [OUT.x + 8, OUT.z - 14], [OUT.x - 10, OUT.z - 12], [OUT.x + 2, OUT.z - 32], [OUT.x - 8, OUT.z - 30], [OUT.x + 10, OUT.z - 24]], when: (g) => at(g, POST) === 'hold' },
  ],
  pieces: [
    { id: 'camp5Fire', kind: 'campfire', x: FIRE.x, z: FIRE.z, when: (g) => at(g, CAMP) === 'wall' || inCamp(g) },
    { id: 'camp5RollW', kind: 'bedroll', x: FIRE.x - 3.4, z: FIRE.z + 0.4, ry: 1.3, tint: '#2e3a4a', when: (g) => (at(g, CAMP) === 'wall' || inCamp(g)) && joined(g, 'wenna') },
    { id: 'camp5RollP', kind: 'bedroll', x: FIRE.x - 1.6, z: FIRE.z + 3.4, ry: 2.6, tint: '#7a3a2e', when: (g) => at(g, CAMP) === 'wall' || inCamp(g) },
  ],
  hooks: (D) => {
    hook(D, 'wat_aske', (g) => {
      const f = at(g, FELLS);
      if (f === 'wat') return 'b5w1';
      if (f === 'lay') return laid(g) >= toLay(g) ? 'b5wDone' : 'b5wWait';
      return undefined;
    }, watNodes);
    hook(D, 'ebba_thorne', (g) => {
      const k = at(g, KNEEL);
      if (k === 'north') return 'b5e1';
      if (k === 'camp') return ready(g) ? 'b5eRun' : 'b5eWait';
      return undefined;
    }, ebbaNodes);
  },
};
