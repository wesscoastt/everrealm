import type { DialogueTree, DNode, DOption, GameApi } from '../../game/api';
import { kr } from '../../world/corrie';
import { COURT } from '../../world/lazaret';
import { br } from '../../world/bellRocks';
import { atHouse, houseOf } from '../../world/murra';
import { BENCH, sh } from '../../world/saltHolm';
import { bi } from '../../world/brotherIsle';
import { ta } from '../../world/torAma';
import { utcDay, utcWeek } from '../calendar';
import { doneThisWeek, flock, inPen, ISLE, ISLE_DAYS, isleToday, isOn, SHEEP, type IsleId } from '../isleDays';
import { SYBRAND } from './ambryBanks';
import type { WorldThing } from '../places_regional';
import type { RegionContent, SetPiece } from './types';

// THE ISLES' OWN DAYS: what happens on each (data/isleDays.ts has the days).
//
//   Monday, the Lazaret     Airing Day: every blanket on the island goes out on the line, and gets hit
//   Tuesday, Murra          the Quiet: the furnaces are out, you whisper, and Beppa lets you make a string of three
//   Wednesday, Bell Rocks   the Long Wind: the light's wound for the week, and Tjitske counts (she's ten, and she skips)
//   Thursday, Salt Holm     Bench Day: a visitor gets a vote, on whatever it is this week
//   Friday, Corrie          the Friday Count: there really are that many sheep in the pen, and you really have to count them
//   Saturday, the Brothers  the Spares: the words nobody used all week go in a jar, and a visitor gets eleven
//   Sunday, Tor Ama         the Swap: Morning cooks for Evening, and somebody's got to carry it over before it goes cold

const f = (g: GameApi, k: string) => g.flag(k);
const on = (g: GameApi, id: IsleId) => isOn(g, id) && !doneThisWeek(g, id);
const today = () => utcDay();
/** Something begun today: a count of what you've done of it. */
const got = (g: GameApi, k: string) => f(g, k) === today();
function won(g: GameApi, id: IsleId): void {
  const d = ISLE[id], first = !f(g, 'isR:' + id);
  g.setFlag('isW:' + id, utcWeek()); g.addMarks(first ? 260 : 180); g.addXp('melee', first ? 4200 : 2600);
  if (first) g.setFlag('isR:' + id, 1);
  const n = (['lazaret', 'murra', 'bells', 'salt', 'corrie', 'brother', 'torama'] as IsleId[]).filter((k) => !!f(g, 'isR:' + k)).length;
  if (first && n === 7) { g.give('furn_ribbons'); g.toast('That’s all seven ribbons. Somebody’s tied them to a hoop for you, so they’ll blow about.'); }
  else if (first) g.toast(`They tie a ${d.ribbon} ribbon round your wrist. That’s ${n} of seven.`);
}

/** What you say to get at whatever else they had to say to you. */
const ELSE = 'I came about something else.';
type Add = { id: IsleId; npc: string; start: (g: GameApi) => string; nodes: Record<string, DNode>; first: string };

const BLANKETS = [
  { x: COURT.x0 + 28, z: COURT.z1 - 9.5, say: 'A great cloud of it. It smells of vinegar and somebody’s pipe.' },
  { x: COURT.x0 + 32.5, z: COURT.z1 - 9.5, say: 'Something flies out of the fold and goes over the wall. It was a slipper.' },
  { x: COURT.x0 + 37, z: COURT.z1 - 9.5, say: 'This one’s got a name sewn in the corner, very small, by somebody who meant to come back for it.' },
];
const beaten = (g: GameApi) => BLANKETS.filter((_, i) => got(g, 'isB' + i)).length;

const BEADS: [string, string][] = [['b', 'blue'], ['r', 'red'], ['g', 'green'], ['w', 'a clear one']];
const beads = (g: GameApi) => String(f(g, 'isBeads') ?? '');
const beadSay = (s: string) => (s === 'bbb' ? 'All blue. That’s the sea, that is. Or somebody who can’t make up their mind.' : s === 'rrr' ? 'Three reds. That’s a temper, my love.' : s === 'ggg' ? 'All green. Tonin does all green. He says it’s peas.' : s === 'www' ? 'Three clear ones. You can’t see it from here. You’d have to be told.'
  : s[0] === s[2] ? 'The same at both ends. You like to know where you are.' : new Set(s).size === 3 ? 'All different. That’s a week with something in it.' : 'Two the same, and one that isn’t. There’s always one.');
const pick = (n: number): DOption[] => BEADS.map(([k, name]) => ({ text: name[0].toUpperCase() + name.slice(1) + '.', effect: (g: GameApi) => g.setFlag('isBeads', (n ? beads(g) : '') + k), next: n === 2 ? 'isB4' : `isB${n + 2}` }));

const VOTES: { q: string; yes: string; no: string; y: string; n: string }[] = [
  { q: 'Whether a cat that’s moved in with Geesje is now Geesje’s cat, or is still Jeltje’s, and eats at both.', yes: 'It’s Geesje’s cat.', no: 'It’s Jeltje’s cat.', y: 'Geesje’s. That’s four to four. The cat’s abstained. It’s under the Bench.', n: 'Jeltje’s, five to three. Geesje’s to send it back. She’s been told that four times, and so has the cat.' },
  { q: 'Whether you’re allowed to call it fog if you can see your feet.', yes: 'It’s fog.', no: 'That’s mist.', y: 'It’s fog. Good. That’s written down now, and nobody’s got to go to work in it.', n: 'Mist. They’ll be hopping. They’d all stopped in bed.' },
  { q: 'Whether Okke, who’s eight, should have a rake. He says he’s a grown man in everything but size.', yes: 'Let him have one.', no: 'He’s eight.', y: 'He can have one. A short one. Somebody go and tell him, and stand back.', n: 'He’s eight. It’s written down. He’ll be back next year, he’s been back every year since he could say it.' },
  { q: 'Whether to mend the hole in the chapel roof. It’s over the one pew. It’s Trijn’s pew. That’s me.', yes: 'Mend it.', no: 'Move the pew.', y: 'Mend it. Thank you. I’ve sat in that since October.', n: 'Move the pew. Well. Nobody thought of that. Forty years, and nobody thought of that.' },
  { q: 'Whether it’s stealing if the wind did it. It’s about a sheet.', yes: 'It’s stealing.', no: 'It’s the wind.', y: 'It’s stealing. The wind’s to give it back.', n: 'It’s the wind. She can keep it. She’s to stop hanging it out where we can all SEE it.' },
  { q: 'Whether to have a bell for dinner. We’ve got a bell. It’s whether to ring it.', yes: 'Ring it.', no: 'They’ll know when it’s dinner.', y: 'Ring it. Somebody’s got to go down and find the rope.', n: 'No bell. We’ll go on shouting. Hidde’s got a good shout.' },
];
const vote = () => VOTES[((utcWeek() % VOTES.length) + VOTES.length) % VOTES.length];

// (Each is eleven words. Count them. They do.)
const SPARES: { say: string; back: string }[] = [
  { say: '“Your soup is very good and nobody has ever told you.”', back: 'The Brother of the kitchen puts down his spoon. He goes outside. He’s only got two words left, so he saves them.' },
  { say: '“I could live here if it wasn’t for all the stairs.”', back: 'Eighteen heads nod. One of them holds up a slate that says YES, underlined.' },
  { say: '“What do you all do when somebody treads on your foot?”', back: 'Nobody says a word. The Abbot takes off his sandal, and shows you. They’ve all got steel toes.' },
  { say: '“There’s a wasp in the jar. I have let it out.”', back: 'Everybody looks at the ceiling. Then everybody leaves, quite fast, and very quietly.' },
];

const DISH_SECONDS = 45;
const carrying = (g: GameApi) => Number(f(g, 'isDish') ?? 0);
const hot = (g: GameApi) => Date.now() - carrying(g) < DISH_SECONDS * 1000;

const ADDS: Add[] = [
  { id: 'lazaret', npc: 'lz_tjerk', first: 'isA', start: (g) => (beaten(g) === 3 ? 'isD' : beaten(g) || got(g, 'isGo') ? 'isC' : 'isA'), nodes: {
    isA: { text: 'It’s Monday. It’s Airing Day. For two hundred years there wasn’t a blanket came off this island, they burned them. So when they stopped burning them, somebody said, well, we’d better hang them out, then. Now it’s the best day of the week. You get to hit things.', options: [
      { text: 'What can I hit?', effect: (g) => g.setFlag('isGo', today()), next: 'isB' },
    ] },
    isB: { text: 'Those three, on the south side of the court. Hard as you like. Think of somebody.' },
    isC: { text: (g) => `There’s ${3 - beaten(g)} still to do. Lieve’s got a very good arm. She thinks of the Council.` },
    isD: { text: 'Look at the state of you. You’re grey. That’s forty days’ worth, that is, times however many. Here, that’s for doing it. It’s white. It won’t stay white.', effect: (g) => won(g, 'lazaret') },
  } },
  { id: 'murra', npc: 'mu_beppa', first: 'isA', start: () => 'isA', nodes: {
    isA: { text: 'Shh. It’s Tuesday. All the fires are out, my love. It’s the one day. You can hear the glass cooling. It goes tink. There. That was one of Berto’s.', options: [
      { text: '(Whisper.) What do people do?', next: 'isA2' },
    ] },
    isA2: { text: 'They sit about. They find out what their wives sound like. I let people make a string, if they’re quiet. It’s three beads. You don’t get to swap them after.', options: [{ text: '(Whisper.) I’d like to.', next: 'isB1' }] },
    isB1: { text: 'First one, then. That’s the one that’ll be nearest you.', options: pick(0) },
    isB2: { text: 'And the middle. Nobody ever thinks about the middle.', options: pick(1) },
    isB3: { text: 'And the last. That’s the one other people see.', options: pick(2) },
    isB4: { text: (g) => beadSay(beads(g)), next: 'isB5' },
    isB5: { speaker: 'narrator', text: 'She ties it off, and bites the thread. Somewhere down the Row, something goes tink, and you both wait to see if there’s another one.', effect: (g) => won(g, 'murra') },
  } },
  { id: 'bells', npc: 'br_tjitske', first: 'isA', start: () => 'isA', nodes: {
    isA: { text: 'It’s WEDNESDAY. It’s the Long Wind. The light runs on a weight, and on Wednesdays they wind it right up to the top, and it’s forty turns, and I do the counting. You’ve got to have somebody check me. It was Uncle Harke, but he and Bauke only do it in their heads now.', options: [
      { text: 'I’ll check you.', next: 'isB' },
    ] },
    isB: { text: 'One, two, three, four, five, six, seven, eight, nine, ten, eleven, twelve, fourteen!', options: [
      { text: 'You missed thirteen.', next: 'isC' },
      { text: 'Very good. Go on.', next: 'isX' },
    ] },
    isC: { text: 'I didn’t MISS it. It’s bad luck on a rock. We go round it. Fifteen, sixteen, seventeen, eighteen, nineteen, twenty, twenty-one, twenty-two, twenty-three, twenty-four, twenty-five, twenty-six, twenty-seven, twenty-seven, twenty-eight!', options: [
      { text: 'Lovely. Go on.', next: 'isX' },
      { text: 'That was two twenty-sevens.', next: 'isD' },
    ] },
    isD: { text: 'That’s to make up for the thirteen. Twenty-nine, thirty, thirty-one, thirty-two, thirty-three, thirty-four, thirty-five, thirty-six, thirty-seven, thirty-eight, thirty-nine, forty!', options: [
      { text: 'You missed one there, too.', next: 'isE' },
      { text: 'That one was right.', next: 'isF' },
    ] },
    isE: { text: 'I did NOT! I did that one perfectly! Ask me which. You can’t, can you? You weren’t listening. You go back to the beginning.', next: 'isB' },
    isX: { text: 'HA! No! I did one wrong on purpose and you didn’t notice! That’s how ships get wrecked! Start again.', next: 'isB' },
    isF: { speaker: 'narrator', text: 'Up at the top of the tower something heavy goes clunk, and stays up. Tjitske listens to it with her hands on her hips, just like her dad.', next: 'isG' },
    isG: { text: 'That’s a week. That’s all the ships for a week. You can have a red one, it’s the same red as the door.', effect: (g) => won(g, 'bells') },
  } },
  { id: 'salt', npc: 'sh_trijn', first: 'isA', start: () => 'isA', nodes: {
    isA: { text: 'Bench Day. There’s seven of us and one of us doesn’t say much, so it comes out even more than you’d like. On a Thursday we have a visitor. You’ll do. It has to be somebody who doesn’t know anything about it.', options: [
      { text: 'What’s the question?', next: 'isB' },
    ] },
    isB: { text: () => vote().q, options: [
      { text: () => vote().yes, next: 'isY' },
      { text: () => vote().no, next: 'isN' },
    ] },
    isY: { text: () => vote().y, next: 'isZ' },
    isN: { text: () => vote().n, next: 'isZ' },
    isZ: { text: 'It’s the law now. Take a ribbon. It’s blue because that’s what there was.', effect: (g) => won(g, 'salt') },
  } },
  { id: 'corrie', npc: 'kr_peigi', first: 'isA', start: () => 'isA', nodes: {
    isA: { text: 'It’s Friday, so it’s the Friday Count. I bring some down off the hill, whichever’ll come, and a visitor counts them, and then I count them, and then we see. They’re in the pen there. Have a good look. They move about.', options: [
      ...[11, 12, 13, 14, 15, 16, 17].map((n): DOption => ({ text: `${['Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen'][n - 11]}.`, next: n === flock() ? 'isY' : 'isN' })),
      { text: 'I’ll go and count.' },
    ] },
    isN: { text: 'Is it? Hm. No. No, I don’t think it is. Did you count the one behind the one? There’s always one behind the one.' },
    isY: { text: 'That’s what I make it. Oh, that’s a relief. That’s the first time in a month anybody’s made it what I make it. I’d begun to think it was the sheep.', effect: (g) => won(g, 'corrie') },
  } },
  { id: 'brother', npc: 'bi_wendel', first: 'isA', start: () => 'isA', nodes: {
    isA: { speaker: 'narrator', text: 'Wendel’s got a big glass jar under one arm, full of folded paper. He holds up the slate. It says: SATURDAY. SPARES.', next: 'isA2' },
    isA2: { speaker: 'narrator', text: 'He rubs it out and writes for a while. ALL THE WORDS NOBODY USED THIS WEEK. YOU CAN HAVE ELEVEN. He rubs that out, too. EVERYBODY LISTENS. He looks quite worried about it for you.', options: [
      ...SPARES.map((s, i): DOption => ({ text: s.say, next: 'isS' + i })),
      { text: '(You’ll need to think about it.)' },
    ] },
    ...Object.fromEntries(SPARES.map((s, i) => ['isS' + i, { speaker: 'narrator' as const, text: s.back, next: 'isZ' }])),
    isZ: { speaker: 'narrator', text: 'Wendel ties a yellow ribbon on you. The slate says: THAT WAS A GOOD ONE. Then, smaller: LAST WEEK IT WAS A MAN ASKING FOR THE TOILET.', effect: (g) => won(g, 'brother') },
  } },
  { id: 'torama', npc: 'ta_areti', first: 'isA', start: (g) => (carrying(g) && hot(g) ? 'isC' : carrying(g) ? 'isB2' : 'isA'), nodes: {
    isA: { text: 'It’s Sunday. It’s the Swap. Morning cooks for Evening, and Evening cooks for Morning. It’s meant to bring us together. It does. We all stand about together saying it wants salt. Will you take this over to Fotini?', options: [
      { text: 'Give it here.', next: 'isB' },
      { text: 'Not just now.' },
    ] },
    isB: { text: 'Both hands. It’s got to get there HOT. If it’s cold she’ll say I sent it cold. You’ve got less than a minute. Go on! Don’t stand there looking at it!', effect: (g) => g.setFlag('isDish', Date.now()) },
    isB2: { text: 'It went cold, didn’t it? I can hear her from here. I’ve done another. Both hands. GO.', effect: (g) => g.setFlag('isDish', Date.now()) },
    isC: { text: 'What are you doing here? GO!' },
  } },
];
/** The other end of the Swap. */
const FOTINI: Record<string, DNode> = {
  isH: { speaker: 'narrator', text: 'Fotini lifts the lid. The steam comes up. She looks at it, and she looks across the water at the other side.', next: 'isH2' },
  isH2: { text: 'It’s hot. Hm. It’s good. DON’T tell her I said so. Tell her it wants lemon. Here, you ran all that way with it, have a ribbon. It’s pink. Pink’s both of us.', effect: (g) => { g.setFlag('isDish', 0); won(g, 'torama'); } },
  isK: { text: 'It’s cold. She’s sent it cold. She’s done it on purpose. Go back and tell her I want a hot one, and that I’m not surprised.' },
};

// ================================================================ The flags out, the sheep and the blankets

const flags = (id: IsleId, p: { x: number; z: number; y: number }, ry: number): SetPiece => ({ id: 'isFlags_' + id, kind: 'isleflags', x: p.x, z: p.z, y: p.y, ry, tint: ISLE[id].colour, when: (g) => isOn(g, id) });
const beadDoor = atHouse(houseOf('beads'), -3.4, 0);
const PIECES: SetPiece[] = [
  flags('lazaret', { x: COURT.x0 + 32.5, z: COURT.z1 - 5.5, y: 22 }, 0),
  flags('murra', beadDoor, Math.PI / 2), flags('bells', br(-6.8, 21.5), 0), flags('salt', sh(BENCH.u, BENCH.v + 5.5), 0), flags('corrie', kr(20.5, 31.5), 0), flags('brother', bi(-3, 21.5), 0), flags('torama', ta(0.5, 84), 0),
  ...BLANKETS.map((b, i): SetPiece => ({ id: 'isBlanket' + i, kind: 'blanketline', x: b.x, z: b.z, y: 22, ry: 0, tint: ['#8a9ab0', '#a87a6a', '#c8b88a'][i], when: (g) => isOn(g, 'lazaret') })),
  ...SHEEP.map((i): SetPiece => { const p = kr(16.9 + (i % 5) * 1.95 + ((i * 37) % 7) * 0.06, 21.8 + Math.floor(i / 5) * 1.85 + ((i * 23) % 5) * 0.08); return { id: 'isSheep' + i, kind: 'sheep', x: p.x, z: p.z, y: p.y, ry: i * 2.1, when: (g) => isOn(g, 'corrie') && inPen(i) }; }),
];
const things: WorldThing[] = BLANKETS.map((b, i) => ({ land: 'serra', id: 'isHit' + i, x: b.x, z: b.z + 1, y: 22, label: 'Hit the blanket', radius: 1.9, look: 'none', when: (g) => on(g, 'lazaret') && got(g, 'isGo') && !got(g, 'isB' + i), use: (g: GameApi) => { g.setFlag('isB' + i, today()); g.toast(b.say); } }));

const LIST_AT = { x: SYBRAND[0] + 7, z: SYBRAND[1], y: 19 };
/** The list, nailed up on the quay at Ambry Mouth. */
const list = (g: GameApi) => [
  `It’s ${isleToday().day}. Today it’s ${isleToday().isle}: ${isleToday().name}.`,
  ...ISLE_DAYS.map((d) => `${d.day}: ${d.isle}, ${d.name}.${f(g, 'isR:' + d.id) ? ` (${d.ribbon[0].toUpperCase()}${d.ribbon.slice(1)} ribbon: got it.)` : ''}`),
  'Somebody’s written underneath, in pencil: “I went to Corrie on a Tuesday and it was just some sheep.”',
].join('\n\n');
things.push({ land: 'serra', id: 'isList', ...LIST_AT, label: 'Read the packet’s list of days', radius: 2.6, read: 'isList', look: 'none' });
PIECES.push({ id: 'isListSign', kind: 'sign', x: LIST_AT.x, z: LIST_AT.z, y: LIST_AT.y, ry: 0, words: ['THE ISLES', 'and when to go'], when: () => true });

export const ISLE_DAY_CONTENT: RegionContent = {
  id: 'isleDays', pieces: PIECES, things, readables: { isList: { title: 'The Isles, and When to Go', body: list } },
  hooks: (D) => {
    for (const a of ADDS) {
      const T: DialogueTree = D[a.npc], start = T.start, was = Object.keys(T.nodes), nodes = { ...a.nodes };
      // (from the first thing they say you can get to whatever they'd have said on any other day)
      nodes[a.first] = { ...nodes[a.first], options: [...(nodes[a.first].options ?? []), ...was.map((id): DOption => ({ text: ELSE, next: id, cond: (g) => start(g) === id }))] };
      if (nodes[a.first].next && a.nodes[a.first].next) { const go = a.nodes[a.first].next!; nodes[a.first] = { ...nodes[a.first], next: undefined, options: [{ text: '(Go on.)', next: go }, ...nodes[a.first].options!] }; }
      Object.assign(T.nodes, nodes);
      T.start = (g) => (on(g, a.id) ? a.start(g) : start(g));
    }
    const F = D.ta_fotini, start = F.start; Object.assign(F.nodes, FOTINI);
    F.start = (g) => (on(g, 'torama') && carrying(g) ? (hot(g) ? 'isH' : 'isK') : start(g));
  },
};
