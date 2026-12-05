import type { DNode, DialogueTree, GameApi } from '../../game/api';
import type { NpcDef } from '../npcs';
import type { QuestDef } from '../quests';
import { at, type Marks } from './kit';
import type { RegionContent } from './types';
import { AX, AZ } from '../../world/ambry';

// THE CORVO JOB (docs/HEIST.md; OWED 4x, the roadmap's January): the heist on the Corvo counting house, planned from
// Nanne Corsini's safe house in the old drying loft at the tanyard on the Far Bank (world/sites.ts, buildAmbryFarBank).
//
// cjPlan (Nanne), "The Corvo Job": Nanne kept the Corvo vault for twenty-two years, until she refused to sign for a
// sealed delivery she wasn't allowed to see, and looked anyway. She wants it out of the vault. You join the crew.
//
// The setup jobs, one at a time from Nanne's board, each a flag on the board ('cj:key', 'cj:plans', 'cj:rota',
// 'cj:cloth', 'cj:boat') that the run reads:
//   cjKey, "Wax and a Key": Master Joos Ruys's key to the clock tower stair, pressed in wax.
//     'ruys'  ask Ruys (ambryPiazza.ts). If you told him the truth in "Two Minutes Fast", he can be asked to look the
//             other way. Otherwise:
//     'nico'  Nico at the fountain falls in for the silver coin he can't reach, and Ruys runs to pull him out.
//     'back'  the wax to Nanne.
//   cjPlans, "The Builders’ Book": Abel Fyfe rebound the counting house's builders' book forty years ago and kept a
//   copy. His price is one night's printing with no Watch on the Rope Walk.
//     'abel'    ask Abel (ambryFarBank.ts).
//     'supper'  the Watch finish their night round at the Last Mile: Marjolein keeps them there all night, for nothing
//               if you found Hendrik for her ("The Dog at the Last Mile"), or for 60 marks of supper and ale.
//     'print'   back to Abel, and the night at the press.
//     'back'    the book to Nanne.
// The other three jobs follow (docs/HEIST.md, build order 2).

const PLAN = 'cjPlan';
const KEY = 'cjKey';
const PLANS = 'cjPlans';
const P = (dx: number, dz: number): [number, number] => [AX + dx, AZ + dz];

// ---- Where she stands: in the loft, in front of the board (the loft floor stands at 35)
const NANNE = P(174.5, 402.5);

const LOOK = {
  nanne: { frame: 'f' as const, skin: '#e0b494', hair: '#a8a098', hairStyle: 5, eyes: '#3a3a3e', tunic: '#5a5a5e', trim: '#2a2a2e', shirt: '#e8e0d0', trousers: '#2a2a2e', boots: '#1e1a16', gloves: '#2a2a2e', lashes: true, build: 0.9, age: 0.62 },
};
const stand = (p: [number, number], face: [number, number], y?: number) => [{ from: 0, to: 24, at: p, face, anim: 'idle' as const, ...(y !== undefined ? { y } : {}) }];

const npcs: NpcDef[] = [
  { land: 'serra', id: 'cj_nanne', name: 'Nanne Corsini', title: 'Once keeper of the Corvo vault', look: LOOK.nanne, schedule: stand(NANNE, [NANNE[0], NANNE[1] - 4], 35),
    barks: ['Wipe your feet. Not for me. For the chalk.', 'Twenty-two years. I could walk it blind.', 'The key, the plans, the rota, the cloth, the boat.'] },
];

/** The setup jobs that can be done now (the rest are still being arranged). */
const LIVE = ['cj:key', 'cj:plans'];
/** What the board says of each setup job. */
const BOARD: [string, string, string][] = [
  ['cj:key', 'The key', 'the clock tower stair'],
  ['cj:plans', 'The plans', 'the builders’ book'],
  ['cj:rota', 'The rota', 'the night guard'],
  ['cj:cloth', 'The cloth', 'four clerks’ gowns'],
  ['cj:boat', 'The boat', 'the getaway'],
];
const boardText = (g: GameApi) => BOARD.map(([f, name, what]) => `${name}, ${what}: ${g.flag(f) ? 'done' : LIVE.includes(f) ? 'not yet' : 'still being arranged'}.`).join(' ');

const nanneNodes: Record<string, DNode> = {
  nc1: { speaker: 'narrator', text: 'The loft smells of the tanyard, like everything here. Somebody has swept it. On the boards, in chalk, a building is drawn floor by floor, with arrows and times and names. A woman of about sixty in a good grey coat gone shiny at the elbows stands in front of it with the chalk in her hand.', next: 'nc2' },
  nc2: { text: 'You came up the stair, so you’re a tanner, or you’re interested. You aren’t a tanner. Nanne Corsini. For twenty-two years I kept the Corvo vault. I know every lock in it, every guard by name, and where each of them likes to stand when he thinks nobody’s counting.', next: 'nc3' },
  nc3: { text: 'In the spring a delivery came down into the vault under seal, and I was told to sign the vault book for it without looking. I looked. I didn’t sign. They put me out the same week, with a pension I keep as long as I keep quiet.', next: 'nc4' },
  nc4: { text: 'I’m going to take it back out. Whatever the Corvo would turn out a keeper of twenty-two years to hide. And as much coin as we can carry, which I’m told is the part most people like.', next: 'nc5' },
  nc5: { text: 'Not tonight. A job like this is done before it’s done. A key. The plans. The guard’s rota. The right clothes. A boat. Each of those makes the night easier. I need people the city trusts, and the city seems to trust you.', options: [
    { text: 'I’m in.', effect: (g) => g.setStage(PLAN, 'done') },
    { text: 'Not yet.' },
  ] },
  board: { text: (g: GameApi) => `Here’s the board. ${boardText(g)}`, options: [
    { text: 'Tell me about the key.', cond: (g: GameApi) => !at(g, KEY), next: 'key1' },
    { text: 'About the key.', cond: (g: GameApi) => at(g, KEY) === 'ruys' || at(g, KEY) === 'nico', next: 'keyWait' },
    { text: 'I have the wax.', cond: (g: GameApi) => at(g, KEY) === 'back', next: 'keyBack' },
    { text: 'Tell me about the plans.', cond: (g: GameApi) => !at(g, PLANS), next: 'pl1' },
    { text: 'About the plans.', cond: (g: GameApi) => ['abel', 'supper', 'print'].includes(at(g, PLANS) ?? ''), next: 'plWait' },
    { text: 'I have the builders’ book.', cond: (g: GameApi) => at(g, PLANS) === 'back', next: 'plBack' },
    { text: 'What about the others?', next: 'others' },
    { text: 'Good day.' },
  ] },
  key1: { text: 'The clock tower on the Piazza has a stair inside it that goes down into the counting house, the clerks’ way up to wind the clock. One key. Master Joos Ruys wears it on a cord round his neck and has done for forty years.', next: 'key2' },
  key2: { text: 'I don’t need the key. I need its shape. Press it into this, both sides, and bring it back. Ruys is a decent old man. I’d rather he never knew. Do it however you can.', options: [
    { text: 'I’ll get the shape of it.', effect: (g) => { g.give('cj_wax', 1); g.setStage(KEY, 'ruys'); } },
    { text: 'Later.' },
  ] },
  keyBack: { speaker: 'narrator', text: (g: GameApi) => (g.flag('cj:keyHow') === 'lent'
    ? 'Nanne turns the wax to the light. “Clean. Both sides. He let you, didn’t he? He’d have done it for nobody else.” She writes something on the board and rubs out something else.'
    : 'Nanne turns the wax to the light. “Clean. Both sides. A boy in the fountain. I heard it from here, I think.” She writes something on the board and rubs out something else.'), next: 'keyBack2' },
  keyBack2: { text: 'I’ll have it cut tonight, by someone who doesn’t ask. That’s the way in, if we go in quietly. The rest of the board is coming. Come back when there’s more chalk on it.', options: [
    { text: 'Good.', effect: (g) => { g.take('cj_wax', 1); g.setFlag('cj:key', 1); g.addMarks(40); g.setStage(KEY, 'done'); } },
  ] },
  others: { text: 'The rota, the cloth and the boat each need somebody I’m still talking to. When they’re ready, they go on the board.' },
  pl1: { text: 'When the counting house was built, the builders drew every floor, wall and drain of it in a book for the Corvo. Forty years ago the book came apart, and the Corvo sent it out to be rebound, to a young bookbinder on the Far Bank.', next: 'pl2' },
  pl2: { text: 'He copied every page before he sent it back. He has never told anybody, so of course everybody knows. Abel Fyfe, on the Rope Walk. He’ll want something for it. Abel always wants something, and it’s never money.', options: [
    { text: 'I’ll talk to Abel.', effect: (g) => g.setStage(PLANS, 'abel') },
    { text: 'Later.' },
  ] },
  plWait: { text: (g: GameApi) => {
    const s = at(g, PLANS);
    if (s === 'abel') return 'Abel Fyfe, the bookbinder on the Rope Walk. Ask him about the builders’ book.';
    if (s === 'supper') return 'Abel wants a night without the Watch on the Rope Walk? Then the Watch need somewhere better to be. Where do they finish their round?';
    return 'The Watch are taken care of? Then Abel has a night’s printing to do. Go and help him turn the press.';
  } },
  plBack: { speaker: 'narrator', text: 'Nanne opens the book on the table and turns the pages slowly: the counting floor, the vault stair, the drains, the walls marked in their thicknesses. She stops at one page for a long time, then rubs out half the board and draws it again.', next: 'plBack2' },
  plBack2: { text: 'Forty years, and they’ve moved nothing but the furniture. The guards walk the counting floor with lanterns, and now I can tell you where every one of them walks. And the vault lock. Half of it’s in here. Abel never could leave a thing alone.', options: [
    { text: 'Good.', effect: (g) => { g.take('cj_book', 1); g.setFlag('cj:plans', 1); g.addMarks(40); g.setStage(PLANS, 'done'); } },
  ] },
  keyWait: { text: (g: GameApi) => (at(g, KEY) === 'ruys'
    ? 'Joos Ruys, under the clock on the Piazza. The key’s on a cord round his neck. However you can.'
    : 'Ruys won’t take his eyes off you for long. If you can’t ask, find something that will make him run.') },
};
const nanne: DialogueTree = {
  start: (g) => {
    return at(g, PLAN) !== 'done' ? 'nc1' : 'board';
  },
  nodes: nanneNodes,
};

const quests: Record<string, QuestDef> = {
  [PLAN]: {
    id: PLAN, name: 'The Corvo Job', region: 'hill', depth: 'quest',
    notes: (g, s) => (s === 'done'
      ? `Nanne Corsini, once keeper of the Corvo vault, is planning to rob it from a loft at the tanyard on Ambry’s Far Bank. I’m in her crew. The board: ${boardText(g)}`
      : 'A woman in the old drying loft at the tanyard on Ambry’s Far Bank is asking for people who can keep a secret.'),
    objectives: () => [],
    marks: (_g, s): Marks => (!s ? { cj_nanne: '!' } : {}),
    walk: { cast: ['cj_nanne'] },
  },
  [KEY]: {
    id: KEY, name: 'Wax and a Key', region: 'hill', depth: 'quest',
    notes: (g, s) => {
      if (s === 'ruys') return 'Nanne Corsini needs the shape of the key to the Corvo clock tower stair, pressed in wax. Master Joos Ruys wears it round his neck, under his clock on the Piazza Nova.';
      if (s === 'nico') return 'Joos Ruys won’t let the key out of his sight. Nico, the boy who fishes coins out of the Lisse fountain, might give him a reason to run.';
      if (s === 'back') return 'I have the key’s shape in wax. I should take it back to Nanne Corsini at the loft.';
      return g.flag('cj:keyHow') === 'lent' ? 'Joos Ruys looked the other way while I pressed his key. Nanne is having it cut.' : 'Nico fell in the fountain, Ruys ran, and I pressed his key. Nanne is having it cut.';
    },
    objectives: (_g, s) => (s === 'ruys' ? [{ text: 'Get the shape of Joos Ruys’s key', marker: 'pn_ruys' }]
      : s === 'nico' ? [{ text: 'Talk to Nico at the Lisse fountain', marker: 'pn_nico' }]
        : s === 'back' ? [{ text: 'Take the wax to Nanne Corsini', marker: 'cj_nanne' }] : []),
    marks: (g, s): Marks => (!s && at(g, PLAN) === 'done' ? { cj_nanne: '!' } : s === 'ruys' ? { pn_ruys: '?' } : s === 'nico' ? { pn_nico: '?' } : s === 'back' ? { cj_nanne: '?' } : {}),
    walk: { cast: ['cj_nanne', 'pn_ruys', 'pn_nico'], from: { quests: { [PLAN]: 'done', pnClock: 'done' }, flags: { pnClock: 'true' } } },
  },
  [PLANS]: {
    id: PLANS, name: 'The Builders’ Book', region: 'hill', depth: 'quest',
    notes: (g, s) => {
      if (s === 'abel') return 'Nanne Corsini says Abel Fyfe, the bookbinder on the Rope Walk on Ambry’s Far Bank, kept a copy of the Corvo counting house’s builders’ book when he rebound it forty years ago. He’ll want something for it.';
      if (s === 'supper') return 'Abel Fyfe will give me his copy of the builders’ book for one night’s printing with no Watch on the Rope Walk. The Watch finish their night round at the Last Mile. Marjolein Dekker might keep them there.';
      if (s === 'print') return 'The Watch will spend the night at the Last Mile. I should go back to Abel Fyfe for the night’s printing.';
      if (s === 'back') return 'I have Abel Fyfe’s copy of the counting house’s builders’ book. I should take it to Nanne Corsini at the loft.';
      return g.flag('cj:plansHow') === 'owed' ? 'Marjolein kept the Watch at the Last Mile all night for nothing, the Gazette went out, and Nanne has the builders’ book.' : 'I paid for the Watch’s supper at the Last Mile, the Gazette went out, and Nanne has the builders’ book.';
    },
    objectives: (_g, s) => (s === 'abel' ? [{ text: 'Ask Abel Fyfe about the builders’ book', marker: 'fb_abel' }]
      : s === 'supper' ? [{ text: 'Keep the Watch off the Rope Walk for a night', marker: 'fb_marjolein' }]
        : s === 'print' ? [{ text: 'Help Abel Fyfe with the night’s printing', marker: 'fb_abel' }]
          : s === 'back' ? [{ text: 'Take the builders’ book to Nanne Corsini', marker: 'cj_nanne' }] : []),
    marks: (g, s): Marks => (!s && at(g, PLAN) === 'done' ? { cj_nanne: '!' } : s === 'abel' || s === 'print' ? { fb_abel: '?' } : s === 'supper' ? { fb_marjolein: '?' } : s === 'back' ? { cj_nanne: '?' } : {}),
    walk: { cast: ['cj_nanne', 'fb_abel', 'fb_marjolein'], from: { quests: { [PLAN]: 'done', fbDog: 'done' } } },
  },
};

export const CORVO_JOB_CONTENT: RegionContent = {
  id: 'corvoJob',
  items: [
    { id: 'cj_wax', name: 'A cake of wax', kind: 'quest', rarity: 'uncommon', stack: false, value: 0, icon: { shape: 'bread', a: '#e8d070', b: '#c8a840' },
      desc: 'Beeswax in a tin, softened by the warmth of your hand. Press a key into it, both sides, and a locksmith who doesn’t ask questions can do the rest.' },
    { id: 'cj_book', name: 'The builders’ book, copied', kind: 'quest', rarity: 'rare', stack: false, value: 0, icon: { shape: 'book', a: '#5a4a3a', b: '#c8b890' },
      desc: 'Every floor, wall and drain of the Corvo counting house, copied by hand by a young bookbinder forty years ago, page by page, before he sent the original back. The vault lock is drawn on the last page, half finished.' },
  ],
  npcs, quests, shops: {},
  dialogue: { cj_nanne: nanne },
};
