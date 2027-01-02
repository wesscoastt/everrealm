import type { RegionId } from '../world/terrain';
import { REGION_INFO } from '../world/terrain';
import { DEEDS } from '../../server/chronicleKinds.mjs';
import { FEATS } from './feats';
import { PROJECT_BY_ID } from './projects';
import { SIDE, type Side } from './war';
import { COUNCILS, outcome } from './councils';

// The Chronicle of the Realm (docs/LIVING_WORLD.md, milestone 6; the facts are kept by server/chronicle.mjs). What's in it comes three ways, and the book keeps
// them apart: what's known, and who did it; what people are saying, which grows; and old accounts, where two people who were asked said two different things.

export interface Entry { k: string; at: number; q?: string; won?: string; a?: number; b?: number; name?: string; f?: string; n?: number; old?: boolean; p?: string; stage?: number; by?: string[]; id?: string; guild?: string; lb?: number; fish?: string; ev?: string; o?: string; s?: number[]; w?: string; land?: string }
export const CLERK = 'Winifred Askew';

// ---- What's known

/** A deed, as it'd follow "was the first in the realm to". Most are the feat's own words; these don't turn round well by themselves. */
const SAID: Record<string, string> = {
  mannersAll: 'be counted one of their own in all fifteen towns, for saying hello properly', friend12: 'have twelve people who’d call them a friend', rock: 'leave Skua Rock without being let out', warWon: 'come home from the Debatable Land on the winning side',
  domeTiles: 'lay twelve tiles on Saint Ilse’s dome, and to say what’s written under them to nobody', beastsCounties: 'meet every creature in the Charter Counties', beastsMorrow: 'meet every creature in Morrow', books: 'find and read twenty of the books left lying about the counties',
  svCrown10: 'be crowned ten times on the isle', kills5000: 'win five thousand fights', emotesAll: 'do every dance, bow and rude sign there is', calendarYear: 'keep the Charter Calendar for a whole year', festBosses: 'put down all seven of the fairs’ creatures',
  chart: 'fill in sixteen hundred squares of the map', freewater: 'sink another captain on the open water', storms: 'sit out five storms at sea', givenall: 'give something to the building in all eight towns', skyAll: 'see all eight things the weather brings out',
  signed20: 'sell twenty pieces with their own name cut in', trophies: 'follow all twelve of the great beasts to the end of the trail', tilesAll: 'hold every Quarters tile there is', waymarks: 'wake every waymark in the counties',
};
/** What the clerk's put beside some of them. */
const ASIDE: Record<string, string> = {
  friend12: 'I have three.', books: 'I should like to meet them.', emotesAll: 'I asked for the rude one to be shown to me. I won’t describe it.', rock: 'The gaoler says the door was locked the whole time. So it was.', domeTiles: 'I asked. They wouldn’t.', kills5000: 'I’ve put this down in a small hand.',
  giant1: 'I have seen it. There’s a family living in the rind.', calendarYear: 'This is the only entry I’ve ever envied.', tasks: 'Somebody had to, and for once somebody did.', storms: 'Once would do for most people.', quests100: 'They must be very tired.', showCup: 'There’s been a complaint about the marrow.',
  mannersAll: 'I was raised in one town, and they still correct me.', craft1000: 'A thousand of anything is a lot to find room for.', bosses: 'The Glassmother’s eye is in a jar in my office. It was sent without a note.', chart: 'The blank part of my wall is getting smaller. I miss it a little.', skyAll: 'I’ve only ever seen rain.',
};
const ORDER = ['first', 'second', 'third'];
function deedSaid(f: string): string {
  if (SAID[f]) return SAID[f];
  const d = (FEATS.find((q) => q.id === f)?.desc ?? '').split(/\. |\.$/)[0]; return d.charAt(0).toLowerCase() + d.slice(1).replace(/\byour\b/g, 'their');
}
const join = (l: string[]): string => (l.length < 2 ? l[0] ?? 'somebody' : `${l.slice(0, -1).join(', ')} and ${l.at(-1)}`);
export interface Names { item(id: string): string; event(id: string): string | null }
/** An entry in words: the line, and what the clerk's put beside it. Null when there's nothing to say of it. */
export function told(e: Entry, n: Names): { text: string; aside?: string } | null {
  switch (e.k) {
    case 'deed': { const d = deedSaid(e.f ?? ''); if (!d) return null; return e.old ? { text: `${e.name} managed to ${d}. It was done before this book was opened, so I can’t say on what day.` } : { text: `${e.name} was the ${ORDER[(e.n ?? 1) - 1] ?? 'next'} in the realm to ${d}.`, aside: e.n === 1 ? ASIDE[e.f ?? ''] : undefined }; }
    case 'built': { const p = PROJECT_BY_ID[e.p ?? '']; if (!p) return null; const s = p.stages[(e.stage ?? 1) - 1]; if (!s) return null; return { text: `${p.town}: ${s[1].charAt(0).toLowerCase() + s[1].slice(1)}${e.stage === p.stages.length ? '' : `, for ${p.name.replace(/^The /, 'the ')}`}. ${join(e.by ?? [])} gave the most.` }; }
    case 'named': return { text: `${e.name} found ${n.item(e.id ?? '').replace(/^(The|A) /, (m) => m.toLowerCase())}, number ${e.n} of the few there are.` };
    case 'hall': return { text: `${e.guild} took a hall on Hall Row, in Ansbury.` };
    case 'catch': return { text: `${e.name} weighed in a ${e.fish} of ${e.lb} lb, the heaviest this book’s seen.`, aside: 'It was weighed twice. I asked.' };
    case 'turn': { const v = n.event(e.ev ?? ''); return v ? { text: `${e.n} people turned out for “${v}”, and saw it through.` } : null; }
    case 'war': { const o = [...(e.o ?? '')] as Side[], s = e.s ?? []; if (o.length !== 3) return null; return { text: `The ${nth(e.n ?? 1)} campaign in the Debatable Land ended. ${SIDE[o[0]].name.replace(/^t/, 'T')} had the best of it: ${s[0].toLocaleString()}, to ${s[1].toLocaleString()} for ${SIDE[o[1]].name} and ${s[2].toLocaleString()} for ${SIDE[o[2]].name}.`, aside: 'I wrote to the people who live there, and asked what they’d like put down. They said to put that it rained.' }; }
    case 'vote': { const q = COUNCILS[String(e.q)], w = e.won === 'b' ? 'b' : 'a'; return q ? { text: `${outcome(q, w)}, by ${Math.max(e.a ?? 0, e.b ?? 0)} hands to ${Math.min(e.a ?? 0, e.b ?? 0)}.` } : null; }
    default: return null;
  }
}
const nth = (n: number): string => ['', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth'][n] ?? `${n}th`;

// ---- What people are saying. It's told once as it happened, or near it. After a day it's grown, and after four it's got away from everybody.

const TALES: Record<string, [string, string, string]> = {
  stole: ['Somebody’s lighter by a few things in {land}. Nobody saw who.', 'They cleaned out a whole house in {land}. They took the doors.', 'There’s a gang in {land}, forty strong. They took a street.'],
  night: ['Somebody was stood in a kitchen in {land}, at night, and it wasn’t their kitchen.', 'There’s a ghost in a kitchen in {land}. It knocked a pan over and said sorry.', 'The ghost in {land} does the washing-up. People are leaving their doors open.'],
  pockets20: ['There’s somebody about who could have your purse while you’re looking at it.', 'They had the watch’s purse. All of the watch.', 'They had the Speaker’s trousers. She was sitting.'],
  golfAce: ['Somebody at Old Money got the ball in the hole with one hit.', 'They got it in with one hit, backwards.', 'They got it in with one hit, and they weren’t even playing.'],
  buggySunk: ['Somebody’s driven three of the steam buggies into the lake at Much Better.', 'There are nine buggies in that lake. The fish use them.', 'There’s a queue, under the water. One of the fish has been fined.'],
  mbFell: ['Somebody fell out of the sky at Much Better, and got up, and asked where the food was.', 'Somebody falls out of the sky at Much Better every day. They’ve put a cushion out.', 'If you stand on the cushion, you go back up.'],
  touched: ['Somebody got near enough to one of the great beasts to put a hand on it, and then they just went home.', 'It followed them. It’s been sleeping in the yard.', 'They’re to be married in the spring.'],
  earwig: ['There’s somebody who stands behind you while you’re talking. They never say anything.', 'They write it down. They’ve got a book.', 'They know about the cheese.'],
  danceBand: ['There was dancing in the street, and nobody knows what for.', 'They danced till the morning, and the watch joined in.', 'They’re still going. They’ve got to Gullmouth.'],
  hpFire: ['Somebody at Basket Ball got so hot that the ball caught fire.', 'The player caught fire. They scored.', 'The whole court went up. It finished a draw.'],
  corvoQuiet: ['Somebody walked through the Corvo counting house at night, and nobody counted them.', 'They moved everything in it three inches to the left.', 'The Corvos have moved everything back, and now it’s wrong.'],
};
const DAY = 86_400_000;
export function tale(e: Entry, now: number): string | null { const t = TALES[e.w ?? '']; if (!t) return null; const d = (now - e.at) / DAY; return t[d < 1 ? 0 : d < 4 ? 1 : 2].replaceAll('{land}', REGION_INFO[e.land as RegionId]?.name.replace(/^The /, 'the ') ?? 'one of the towns'); }
export const TALE_KINDS = Object.keys(TALES);

// ---- Old accounts: the book asked twice

export interface Account { id: string; land: RegionId; when: string; title: string; /** What was written down. */ book: string; /** Who else was asked, and what they said. */ who: string; said: string; aside?: string }
export const ACCOUNTS: Account[] = [
  { id: 'builders', land: 'brambledeep', when: 'About eight hundred years ago', title: 'The people before', book: 'A people lived in the Hagworm and the Raddle, and mined crystal there. They left drawings and sums, and no writing. Nobody knows what they called themselves.', who: 'A charcoal burner in the Hagworm', said: 'They called themselves “us”. Everybody does.' },
  { id: 'northgate', land: 'greywaste', when: 'About three hundred years ago', title: 'The wall at Northgate', book: 'The wall was finished in the year it was planned to be.', who: 'A mason at Northgate', said: 'It’s thirty strides short. You can go and look. It’s been thirty strides short for three hundred years.', aside: 'I went and looked.' },
  { id: 'priory', land: 'inkholm', when: 'About three hundred years ago', title: 'Corra Priory', book: 'The brothers of Corra closed their priory because the winters were hard.', who: 'The ferryman at Gillsby', said: 'The brothers didn’t close it. Nobody came out to close it.' },
  { id: 'westhorn', land: 'sickle', when: 'In the old kingdom’s last years', title: 'The bell at Westhorn', book: 'The tower at Westhorn was given up when the sea reached the door.', who: 'A woman at Hookness', said: 'She was still ringing it. My gran’s gran heard it from the beach. It rang till it was under.', aside: 'I’ve asked for this entry to be changed. They say there isn’t room.' },
  { id: 'holmsey', land: 'starfall', when: 'A hundred and twelve years ago', title: 'The parish of Holmsey', book: 'Holmsey was lost to the sea at Twelfth Night, in a great storm.', who: 'A man who mends nets under the Gulf Cliffs', said: 'There wasn’t any storm. It was a still night. That’s what frightened them.' },
  { id: 'cow', land: 'brambledeep', when: 'About two hundred years ago', title: 'The Quarrel', book: 'Nether Quarrel’s two halves fell out over the line of a boundary.', who: 'Both halves of Nether Quarrel', said: 'It was a cow.', aside: 'I’ve three descriptions of the cow. They don’t agree, either.' },
  { id: 'names', land: 'debatable', when: 'Four hundred and six years ago', title: 'Whose land it is', book: 'It was settled, by treaty, whose land the Debatable Land is.', who: 'A woman at Threap', said: 'Is that right? Nobody’s ever said. Whose?' },
  { id: 'pike', land: 'greenwake', when: 'Sixty years ago', title: 'The low summer at Hollin Ford', book: 'The Wend ran so low that you could walk it in your shoes. Nothing else happened.', who: 'Pell Garrow', said: 'Something else happened. I’m not telling the book about it. It was this long.' },
  { id: 'mast', land: 'keys', when: 'Forty years ago', title: 'The inn at Saltpenny', book: 'The brig Curlew ran up the beach at Saltpenny in a gale, and was made into an inn.', who: 'Somebody at the bar', said: 'It was an inn by suppertime. It was before they’d got everybody off.' },
  { id: 'turnpike', land: 'crownroad', when: 'Twelve years ago', title: 'The paving of the Turnpike', book: 'The Charter paved the road from Hollin Ford to the coast, for everybody’s good.', who: 'A carter at Ansbury', said: 'And who’s paying for it? Ask it that. Ask the book.', aside: 'I asked the book. It’s in another book.' },
  { id: 'pumpkin', land: 'greenwake', when: 'Six years ago', title: 'The first pumpkins', book: 'A ship from Morrow brought pumpkin seed into Gullmouth, and Hollin Ford took it up.', who: 'A farmer at Hollin Ford', said: 'We thought they were for throwing. We’d a lovely winter.' },
  { id: 'lamps', land: 'amberwold', when: 'Nobody’s sure', title: 'The painted doors of Branchley', book: 'Before the long nights, the people of Branchley paint their doorposts with the dust of moths, so they can find their way home.', who: 'A child at Branchley', said: 'It’s so the doors can find us.' },
];
export const deedKinds = new Set<string>(DEEDS);
