import type { DialogueTree, DNode, GameApi } from '../../game/api';
import { AX, AZ } from '../../world/ambry';
import { utcWeek } from '../calendar';
import { COURSES, coursesUp, domeClosed, STAGE } from '../dome';
import type { QuestDef } from '../quests';
import type { Appearance } from '../../entities/humanoid';
import { addOption, at, type Marks } from './kit';
import type { RegionContent } from './types';

// THE DOME, A TILE AT A TIME (docs/CONTINENT3.md "The cathedral builders"; how much of it's up is data/dome.ts).
//
//   dmTile, "The Underside". Every tile in Saint Ilse's dome has something written on the bottom of it, where nobody will ever see. Dirk Smeet's
//     laid eleven thousand and he's put his initials on every one, because he can't think of anything. There's a tile to go up with this course
//     that's his eleven thousand and first, and he wants to say something. You ask three people what they'd put, and he picks with your help
//     (`dmTileEnd` = 'weather' | 'name' | 'number'), and then you do one of your own.
//   Then the week's work: bring what the course wants, go up in the basket, write something, lay it. Once a week. `dmTiles` is what you've
//     written, one letter for each, and the tiles are really up there: the course goes on for everybody on the Monday.

const DIRK_LOOK = { skin: '#b07850', hair: '#e2c070', hairStyle: 0, tunic: '#a85a2a' } as Appearance;
const f = (g: GameApi, k: string) => g.flag(k);
const Q = 'dmTile';
const E = (g: GameApi) => f(g, 'dmTileEnd') as 'weather' | 'name' | 'number' | undefined;
const asked = (g: GameApi) => ['benno', 'hilde', 'saskia'].filter((k) => !!f(g, 'dmA:' + k)).length;
const laid = (g: GameApi) => String(f(g, 'dmTiles') ?? '');
/** Where the foot of the hoist is, and the boards at the top: where you step out, and the gap. */
const FOOT = { x: AX + 26.5, z: AZ + 66.5, y: 61 }, TOP = 61 + STAGE.up, OUT = { x: AX + STAGE.r0 + 2.5, z: AZ + 80.5, y: TOP }, GAP = { x: AX + STAGE.r0 + 0.5, z: AZ + 84.5, y: TOP };

/** What the course wants, a different thing each week for six weeks and then round again. */
const WANTS: { item: string; n: number; name: string; say: string }[] = [
  { item: 'pine_logs', n: 20, name: 'pine logs', say: 'Twenty of pine, to hold it up till it holds itself up. It’s the same with children.' },
  { item: 'cairn_stone', n: 5, name: 'cairn stone', say: 'Five of good stone, for the rib. The rib does the work. The tiles just get looked at.' },
  { item: 'iron_fittings', n: 5, name: 'iron fittings', say: 'Five iron fittings. There’s a chain goes right round inside, every third ring, and nobody’s ever going to know it’s there but you and me and the pigeons.' },
  { item: 'ship_cable', n: 3, name: 'ship cable', say: 'Three lengths of cable for the hoist. The last one’s gone a bit hairy. I noticed half way up.' },
  { item: 'bread', n: 16, name: 'loaves', say: 'Sixteen loaves. That’s a week’s dinners. Tiles don’t lay themselves, and we’ve asked.' },
  { item: 'pine_tar', n: 6, name: 'pine tar', say: 'Six of pine tar, to go under the bottom row. Water gets in anywhere. It’s got nothing else to do.' },
];
const want = () => WANTS[((utcWeek() % WANTS.length) + WANTS.length) % WANTS.length];
/** This week: nothing yet, brought, or laid. */
const week = (g: GameApi): 'none' | 'brought' | 'laid' => (Number(f(g, 'dmLaid') ?? -1) === utcWeek() ? 'laid' : Number(f(g, 'dmBrought') ?? -1) === utcWeek() ? 'brought' : 'none');
const SAYS = ['n', 'w', 's', 'd', 'x'];
const PUT: Record<string, string> = { n: '(Write your name.)', w: '(Write what the weather is.)', s: '(Write the name of somebody who can’t get up here.)', d: '(Write what you had for your dinner.)', x: '(Don’t write anything. Think it.)' };
const canLay = (g: GameApi) => at(g, Q) === 'lay' || (at(g, Q) === 'done' && week(g) === 'brought');

function lay(g: GameApi, k: string): void {
  g.setFlag('dmTiles', laid(g) + k); g.setFlag('dmLaid', utcWeek());
  if (at(g, Q) === 'lay') { g.setStage(Q, 'back'); return; }
  const n = laid(g).length; g.addMarks(320); g.addXp('melee', 4200);
  if (n === 4) { g.give('furn_dometile'); g.toast('Dirk’s put one aside for you. It’s got your writing on the bottom.'); }
}

/** Up on the boards, with the nail: what do you put? */
const tile: DialogueTree = {
  start: () => 'a',
  nodes: {
    a: { speaker: 'narrator', text: 'There’s a gap in the row, just the one, with the mortar already in it. You can see right over the wall from here, and the river, and somebody hanging a carpet out on the Far Bank. The tile’s cold and a bit wet. You turn it over. You’ve got a nail.', options: [
      ...(SAYS).map((k) => ({ text: PUT[k], cond: canLay, effect: (g: GameApi) => lay(g, k), next: 'z' })),
      { text: '(Not yet.)' },
    ] },
    z: { speaker: 'narrator', text: 'You press it down with both hands, and count ten, and it stays. It looks like all the others.' },
  },
};

const nodes: Record<string, DNode> = {
  dt1: { text: 'Course by course. A course is a ring, right round, and we do one a week. I lay them, and there’s a thing that goes with it that they don’t tell visitors. Turn one over.', next: 'dt2' },
  dt2: { speaker: 'narrator', text: 'It’s a roof tile. On the bottom, scratched in while the clay was wet, it says D.S.', next: 'dt3' },
  dt3: { text: 'You write something on the underside. Everyone who’s ever laid one has done it, a hundred and forty years of them. It goes face down in the mortar, and that’s it, nobody’ll read it till the place falls down. Women’s names, mostly. There’s a joke about a bishop goes nearly all the way round the third ring.', next: 'dt4' },
  dt4: { text: 'I’ve laid eleven thousand. And I’ve put D.S. on every one, because when I’ve got the nail in my hand I can’t think of a thing. The next’s eleven thousand and one. I’d like to say something, for once. What do people say?', options: [
    { text: 'I’ll ask about. Who’d know?', effect: (g) => { g.setStage(Q, 'ask'); }, next: 'dt5' },
    { text: 'D.S. is all right.', next: 'dt6' },
  ] },
  dt5: { text: 'Ask Benno, he’s on the door inside. And Mother Hilde with the book, she’s had more to do with names than anybody. And ask Saskia, down in the yard. She’ll say something clever.' },
  dt6: { text: 'It’s all right. It’s all right eleven thousand times.' },
  dw: { text: (g) => `Did you ask them? ${3 - asked(g) === 1 ? 'There’s one left' : `There’s ${3 - asked(g)} left`}. I’ve got the nail here. I’m not rushing you.` },
  dc1: { text: 'Go on, then. What did they say?', next: 'dc2' },
  dc2: { speaker: 'narrator', text: 'You tell him all three. He writes them on the side of a bucket, in chalk, so he can look at them.', next: 'dc3' },
  dc3: { text: 'They’re all good. That’s no help. What would you do?', options: [
    { text: '“Benno’s. Put what the weather was.”', next: 'da1', moral: { id: 'dmTile:weather', a: 0, tr: { honesty: 1 }, npc: { tp_dirk: 10, tp_benno: 10 } } },
    { text: '“Mother Hilde’s. Put somebody who can’t get up there.”', next: 'db1', moral: { id: 'dmTile:name', a: 2, tr: { compassion: 2 }, npc: { tp_dirk: 15, tp_hilde: 10 } } },
    { text: '“Saskia’s. Put the right number.”', next: 'dn1', moral: { id: 'dmTile:number', a: 1, tr: { honesty: 2 }, npc: { tp_dirk: 10, tp_saskia: 10 } } },
  ] },
  da1: { speaker: 'narrator', text: 'He looks at the sky for a good while. Then he writes, “Wind from the west. Bit of sun about ten. You could see the sea.”', next: 'dz1', effect: (g) => { g.setFlag('dmTileEnd', 'weather'); g.setStage(Q, 'lay'); } },
  db1: { speaker: 'narrator', text: 'He writes “Berthe Smeet”, very neatly, and blows the dust off. “My mum,” he says. “She’s got a knee. She’s never been higher than a chair. She’ll be the highest woman in Ambry.”', next: 'dz1', effect: (g) => { g.setFlag('dmTileEnd', 'name'); g.setStage(Q, 'lay'); } },
  dn1: { speaker: 'narrator', text: 'He writes “23, not 22”. He thinks, and puts under it, “Ask Saskia.” He thinks again, and rubs his finger over the D.S. he’d started, out of habit.', next: 'dz1', effect: (g) => { g.setFlag('dmTileEnd', 'number'); g.setStage(Q, 'lay'); } },
  dz1: { text: 'There. That’s going up. And this one’s for you. You can’t ask three people and not do one. Get in the basket, it’s just here, and don’t look at the rope. Then there’s a gap at the top on the east side, you’ll see it. Write what you like. Nobody’ll know.' },
  dl: { text: 'It’s still wet. Get in the basket, and go up, and find the gap. If you drop it, shout.' },
  dk1: { text: 'You’re down. What did you put? No, don’t tell me. That’s the point of it, isn’t it? I nearly spoiled it.', next: 'dk2' },
  dk2: { text: 'We do a course a week, and there’s always something it wants. If you’re passing, and you’ve got your hands free, come and do another. You can’t miss us. We’re the only thing up there.', effect: (g) => { g.addMarks(260); g.addXp('melee', 5000); g.setStage(Q, 'done'); } },
  dv0: { text: (g) => (domeClosed() ? (week(g) === 'laid' ? 'That’s yours on for the week. There’s always one loose. There’ll be one loose when we’re all dead.' : `It’s finished. I still come up. There’s always one loose. ${want().say}`)
    : week(g) === 'laid' ? `That’s yours on for the week. There’s ${coursesUp()} courses up, out of ${COURSES}. The next one goes on Monday.` : week(g) === 'brought' ? 'There’s your tile, it’s wet. Up you go. Write what you like.' : `We’re on course ${Math.min(COURSES, coursesUp())} of ${COURSES}. ${want().say}`), options: [
    { text: () => `Here you are. (${want().n} ${want().name})`, cond: (g) => week(g) === 'none' && g.count(want().item) >= want().n, effect: (g) => { const w = want(); g.take(w.item, w.n); g.setFlag('dmBrought', utcWeek()); }, next: 'dv1' },
    { text: 'How many of mine are up there?', cond: (g) => laid(g).length > 0, next: 'dv2' },
    { text: 'I’ll be back.' },
  ] },
  dv1: { text: 'That’ll do it. Here’s your tile. Get in the basket. Mind the edge at the top, there’s a lot of it.' },
  dv2: { text: (g) => { const s = laid(g), n = s.length, last = s[n - 1]; return `${n === 1 ? 'One' : n}. I don’t read them. But you were up there a while on the last one, so I don’t think you put ${last === 'x' ? 'much' : 'nothing'}.`; }, next: 'dv0' },
};

const quests: Record<string, QuestDef> = {
  [Q]: {
    id: Q, name: 'The Underside', region: 'hill', depth: 'quest',
    notes: (g, s) => (s === 'ask' ? 'Everyone who lays a tile on Saint Ilse’s dome writes something on the bottom, where nobody will ever read it. Dirk Smeet’s laid eleven thousand and he’s only ever put his initials. He wants to know what other people would say.'
      : s === 'lay' ? 'Dirk’s written his. He’s given me one of my own to put up. The basket’s at the foot of the scaffold, on the east side of the drum.' : s === 'back' ? 'My tile’s in the dome, face down. I should tell Dirk I’m still alive.'
        : `There’s a tile of mine in Saint Ilse’s dome, and nobody knows what it says. Dirk’s says ${E(g) === 'weather' ? 'what the weather was' : E(g) === 'name' ? 'his mum’s name' : '“23, not 22”'}.`),
    objectives: (g, s) => (s === 'ask' ? (asked(g) === 3 ? [{ text: 'Tell Dirk what they said', marker: 'tp_dirk' }] : [{ text: 'Ask Benno, inside the cathedral', done: !!f(g, 'dmA:benno'), marker: 'tp_benno' }, { text: 'Ask Mother Hilde, at the baptistery', done: !!f(g, 'dmA:hilde'), marker: 'tp_hilde' }, { text: 'Ask Saskia Mol, on the tracing floor', done: !!f(g, 'dmA:saskia'), marker: 'tp_saskia' }])
      : s === 'lay' ? [{ text: 'Go up in the basket and lay your tile', marker: 'dmBasket' }] : s === 'back' ? [{ text: 'Go back down to Dirk', marker: 'tp_dirk' }] : []),
    marks: (g, s): Marks => (s === 'ask' ? (asked(g) === 3 ? { tp_dirk: '?' } : { ...(f(g, 'dmA:benno') ? {} : { tp_benno: '?' }), ...(f(g, 'dmA:hilde') ? {} : { tp_hilde: '?' }), ...(f(g, 'dmA:saskia') ? {} : { tp_saskia: '?' }) } as Marks) : s === 'back' ? { tp_dirk: '?' } : {}),
    walk: { cast: ['tp_dirk', 'tp_benno', 'tp_hilde', 'tp_saskia', 'dm_tile'], from: { quests: { tpCurve: 'done' }, flags: { tpCurve: 'quiet' } } },
  },
};

const LINES: [string, string, string, DNode['next'], Record<string, DNode>][] = [
  ['tp_benno', 'benno', 'If you could write something where nobody would ever read it, what would you put?', 'dmB', {
    dmB: { text: '“Shut the door.” No. No, I’ll tell you what I’d put. I’d put what the weather was. There’s four hundred books in the bishop’s library and not one of them says if it was a nice day.', effect: (g) => { g.setFlag('dmA:benno', 1); } },
  }],
  ['tp_hilde', 'hilde', 'If you could write something where nobody would ever read it, what would you put?', 'dmH', {
    dmH: { text: 'A name. Not mine, I’ve seen mine. I’d put somebody who’d never get up there by themselves. There’s babies in this book who were only ever in one room. I’d put one of them up in the sun.', effect: (g) => { g.setFlag('dmA:hilde', 1); } },
  }],
  ['tp_saskia', 'saskia', 'If you could write something where nobody would ever read it, what would you put?', 'dmS', {
    dmS: { text: 'Twenty-three, not twenty-two. If it all comes down in a thousand years and they’ve got to do it again, I’d like them to get it right. I don’t need them to know who told them. Well. I wouldn’t mind.', effect: (g) => { g.setFlag('dmA:saskia', 1); } },
  }],
];

export const DOME_TILES: RegionContent = {
  id: 'domeTiles', quests, dialogue: { dm_tile: tile },
  things: [
    { land: 'serra', id: 'dmBasket', x: FOOT.x, z: FOOT.z, y: FOOT.y, label: 'Go up in the basket', radius: 2.2, look: 'hoist', when: (g) => canLay(g) || !!laid(g), use: (g: GameApi) => g.ride(OUT.x, OUT.y, OUT.z, 'It goes up in jerks. You look at the rope. You weren’t going to look at the rope.') },
    { land: 'serra', id: 'dmDown', x: OUT.x, z: OUT.z - 2, y: OUT.y, label: 'Go down in the basket', radius: 1.6, look: 'hoist', use: (g: GameApi) => g.ride(FOOT.x, FOOT.y, FOOT.z + 2, 'It’s quicker going down.') },
    { land: 'serra', id: 'dmGap', x: GAP.x, z: GAP.z, y: GAP.y, label: 'Lay your tile', radius: 1.8, look: 'gap', when: canLay, use: (g: GameApi) => g.playScene('dm_tile', { name: 'The dome', title: 'Course ' + Math.min(COURSES, coursesUp()), look: DIRK_LOOK }) },
  ],
  hooks: (D) => {
    const n = D.tp_dirk.nodes, start = D.tp_dirk.start; Object.assign(n, nodes);
    D.tp_dirk.start = (g) => { const s = at(g, Q); return at(g, 'tpCurve') === 'ribs' ? start(g) : s === 'ask' ? (asked(g) === 3 ? 'dc1' : 'dw') : s === 'lay' ? 'dl' : s === 'back' ? 'dk1' : s === 'done' ? 'dv0' : start(g); };
    for (const id of ['dsHi', 'dsAfter']) n[id] = { ...n[id], options: [{ text: 'How do you lay a dome?', next: 'dt1', cond: (g) => !at(g, Q) }, { text: 'Mind the pigeons.' }] };
    for (const [npc, k, ask, next, add] of LINES) {
      Object.assign(D[npc].nodes, add); const opt = { text: ask, next: next as string, cond: (g: GameApi) => at(g, Q) === 'ask' && !f(g, 'dmA:' + k) }, N = D[npc].nodes;
      if (npc !== 'tp_saskia') { addOption(D, npc, 'hi', opt); continue; }
      // (Saskia's four ends to her own story, and before it: any of them will do to ask her on)
      for (const id of ['smHi', 'smDown', 'smQuiet', 'smCanon', 'smWait']) if (N[id]) N[id] = { ...N[id], options: [opt, ...(N[id].options ?? [{ text: 'I’ll keep off the lines.' }])] };
    }
  },
};
