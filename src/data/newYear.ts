import type { ItemDef } from './items';

// LETTING THE YEAR IN (owner 2026-12-31: "add a new year event for when the year changes with fireworks across all cities and have people
// celebrating and watching and you can see them from the distance with all kinds and have some everrealm themed").
//
// No two clocks in the realm have ever agreed, and nobody would give way. So the year's let in every hour, on the hour, for two days,
// until everybody's had it: which is also how it comes to be midnight on the stroke for whoever's playing, wherever they are. A minute
// before the hour the light goes, whatever time the realm thinks it is (world/clock.ts reads yearHour); the last ten seconds are counted
// down; then every city in the world goes up at once (game/NewYear.ts, game/Fireworks.ts). It's all worked out from the realm's clock, so
// everybody in a square is watching the same sky. Then, for the week after, every night at ten (nightShow).

const H = 3_600_000, MIN = 60_000;
/** How long a show is, how long the dusk before it and the dawn after it take. */
export const SHOW = 6 * MIN, DUSK = 60_000, DAWN = 75_000;

/** The year being let in, if it's the season for it: the whole of the last day of the year and the first, by anybody's clock. */
export function yearTurning(now: number): number | null {
  const d = new Date(now), y = d.getUTCFullYear(), jan = Date.UTC(y, 0, 1), next = Date.UTC(y + 1, 0, 1);
  if (now < jan + 34 * H) return y;
  if (now >= next - 26 * H) return y + 1;
  return null;
}
/** One show: when it starts, how far into it we are (seconds; before it, less than nothing), how long it goes on, and whether it's the year being let in. */
export interface Show { at: number; t: number; secs: number; eve: boolean }
/** The show that's on (or just over), or the next. On the turn of the year it's every hour; after that, ten at night by the realm's clock. */
export function showAt(now: number): Show | null {
  if (yearTurning(now) !== null) {
    const last = Math.floor(now / H) * H, at = now - last < SHOW + DAWN ? last : last + H;
    if (yearTurning(at) !== null) return { at, t: (now - at) / 1000, secs: SHOW / 1000, eve: true };
  }
  return nightShow(now);
}
/** How long the ones in the week after are: from ten till one, realm time, which is three minutes of anybody else's. */
export const NIGHT = 3 * MIN;
/**
 * The first week (owner 2026-12-31: "have it happen maybe through the next week of the new year too at night time in game"). Nobody orders
 * the right number of rockets. So till the eighth of January every city lets off what it's got left, every night at ten.
 */
function nightShow(now: number): Show | null {
  const DAY = 24 * MIN, first = Math.floor((now - 22 * MIN) / DAY) * DAY + 22 * MIN, at = now - first < NIGHT + 45_000 ? first : first + DAY;
  const d = new Date(at), jan = Date.UTC(d.getUTCFullYear(), 0, 1);
  return yearTurning(at) === null && at > jan && at < jan + 8 * 24 * H ? { at, t: (now - at) / 1000, secs: NIGHT / 1000, eve: false } : null;
}
/** What hour the sky's to say it is round about a show, given what it would have been; null when it's nobody's business. */
export function yearHour(now: number, hour: number): number | null {
  const s = showAt(now); if (!s?.eve) return null;
  const ms = s.t * 1000;
  if (ms < -DUSK || ms > SHOW + DAWN) return null;
  // (to midnight by the shorter way round, held there, and back)
  const held = Math.max(0, Math.min(SHOW, ms)) / SHOW, dark = held * 1.6;
  const k = ms < 0 ? 1 + ms / DUSK : ms > SHOW ? 1 - (ms - SHOW) / DAWN : 1, e = k * k * (3 - 2 * k);
  let d = dark - hour; if (d > 12) d -= 24; if (d < -12) d += 24;
  return (((hour + d * e) % 24) + 24) % 24;
}

/** Where they go up from, and where people stand to watch: beside the town, and in the middle of it. `own`: what's theirs, that nobody else sends up. */
export interface FireTown { id: string; name: string; x: number; z: number; stand: [number, number]; /** Which way they look from there (24ths of a turn round from east): over the lowest roofs. */ aim?: number; colours: string[]; own: string[]; style: ShowStyle; show: string }
/** How a city goes about it (game/NewYear.ts showOf): no two neighbours do it the same way. */
export type ShowStyle = 'guild' | 'harbour' | 'foundry' | 'snow' | 'parish' | 'parade' | 'dance' | 'glass' | 'triumph'
export const TOWN_COLOURS = { charter: ['#ff3a1c', '#ffb428', '#ffe08a'], sea: ['#1c8cff', '#38e0ff', '#ffe08a'], works: ['#ff6a10', '#ffc020', '#ff2a14'], snow: ['#6aa8ff', '#d8ecff', '#3a6aff'], copper: ['#18e098', '#ff8428', '#ffe08a'], assembly: ['#3a50ff', '#ffc428', '#e0e8ff'], reed: ['#5ae028', '#ffd04a', '#1cd090'], red: ['#ff2030', '#ffc02c', '#ff5a90'], serra: ['#ff3a98', '#ffc02c', '#8a4aff'], glass: ['#28e4ff', '#a04aff', '#e8f4ff'] };

/**
 * Pictures in sparks: a letter's a colour (INK), a dot's nothing. They're turned to face whoever's looking, so everyone in the square sees
 * the griffin and nobody gets the edge of it.
 */
export const INK: Record<string, string> = { r: '#ff2414', o: '#ff7a10', y: '#ffc428', g: '#3ad024', t: '#14d0a0', b: '#1c78ff', v: '#8a40ff', p: '#ff4a98', w: '#d8c8a0', n: '#c86a1c', c: '#38d4ff', d: '#b01c14' };
export const PICTURES: Record<string, { name: string; art: string[] }> = {
  griffin: { name: 'a griffin', art: [
    '..........ww....................',
    '.........www..........nn.n......',
    '........wwww.........nnnnn......',
    '.......wwwww........nnnwnnyy....',
    '......wwwwww........nnnnnyyyy...',
    '.....wwwwwwww.......wnnnnn..y...',
    '....wwwwwwwww......wwnnn........',
    '...wwwowwwwwww....wwwnn.........',
    '..wwwowwwowwwww..wwwwww.........',
    '.wwwowwwowwwwwwwwwwwwww....yy...',
    '....wwwowwwowwwwwwwwwwwnnnnny...',
    '......wwwowwwwwwnnnwwwnnnnny....',
    '.........wwwwnnnnnnnnnnn........',
    '..o.......nnnnnnnnnnnnnnn..yy...',
    '.ooo.....nnnnnnnnnnnn..nnnnny...',
    '.oo....nnnnnnnnnnn.......nnny...',
    '..n...nnnnnnnn..................',
    '..nn.nnnnn.nnn..................',
    '...nnnnn....nnn.................',
    '........nnnnnn..................',
    '.......yyyyy....................',
  ] },
  hen: { name: 'a hen. Nobody turns the hen', art: [
    '..........rr....',
    '..........rrr...',
    'nn.......nnnn...',
    'nnn......nnwnyy.',
    'nnnn.....nnnny..',
    '.nnnn...nnnnr...',
    '.nnnnnnnnnnnr...',
    '..nnnnnnnnnnn...',
    '..nnooooonnnn...',
    '..nnnooonnnn....',
    '...nnnnnnnn.....',
    '....nnnnnn......',
    '..yyyyyyyyyy....',
    '.y.yy.yy.yy.y...',
  ] },
  dragon: { name: 'the Old Mother', art: [
    '......rr..............................',
    '.....rddr.......r.....................',
    '....rdddr......rdr....................',
    '...rddddr.....rddr..........r.r.......',
    '..rdddddr....rdddr.........rrrr.......',
    '.rddddddr...rddddr........rrrrrrr.....',
    '.rdddddddr.rdddddr.......rrrryrrrrr...',
    'rdddddddddrrdddddr......rrrrrrrrrrrr..',
    'rddr.rddrdddddddrr.....rrrrr..wrww....',
    'rr....rr.rdddrrrrrr...rrrrr...........',
    'r......r..rrrrrrrrrr.rrrrr............',
    '.........rrrrrrrrrrrrrrrr.............',
    '........rrrrooooorrrrrrr..............',
    'r......rrrrooooooorrrr................',
    'rr....rrrrrrooooorrr..................',
    '.rr..rrrrrrrr..rrrr...................',
    '..rrrrrrr.rrr..rrr....................',
    '...rrrrr..rrrr..rrr...................',
    '..........yyyy..yyyy..................',
  ] },
  crown: { name: 'the crown', art: [
    '.r.....r.....r.',
    '.y.....y.....y.',
    '.yy...yyy...yy.',
    '.yyy.yyyyy.yyy.',
    '.yyyyyyyyyyyyy.',
    '.yyyyyyyyyyyyy.',
    '.yryybyyygyyry.',
    '.yyyyyyyyyyyyy.',
  ] },
  lantern: { name: 'a Wake lantern', art: [
    '....nnn....',
    '...n...n...',
    '...n...n...',
    '..nnnnnnn..',
    '.nyyyyyyyn.',
    '.nyyoooyyn.',
    '.nyoowooyn.',
    '.nyoowooyn.',
    '.nyoowooyn.',
    '.nyyoooyyn.',
    '.nyyyyyyyn.',
    '..nnnnnnn..',
    '...nnnnn...',
  ] },
  ship: { name: 'a ship, with all her sail set', art: [
    '........r.........',
    '.....w..nw........',
    '....ww..nwww......',
    '...www..nwwww.....',
    '..wwww..nwwwww....',
    '..wwww..nwwwww....',
    '...www..nwwwww....',
    '.nnnnnnnnnnnnnnnn.',
    '..nnyynnyynnyynn..',
    '...nnnnnnnnnnnn...',
    'bb..nnnnnnnnnn..bb',
    '.bbbbb.bbbb.bbbbb.',
    '...bbb..bb...bb...',
  ] },
  oak: { name: 'the Moot Oak', art: [
    '......gggg......',
    '...ggggggggg....',
    '..gggyggggggg...',
    '.gggggggyggggg..',
    '.ggyggggggggggg.',
    'gggggggggggyggg.',
    '.gggggyggggggg..',
    '..ggggnggngggg..',
    '....g.nnnn.g....',
    '......nnn.......',
    '......nnn.......',
    '......nnn.......',
    '.....nnnnn......',
    '...nn.n.n.nn....',
  ] },
  turtle: { name: 'Gammer, with her village on', art: [
    '......r...r.......',
    '.....rrr.rrr......',
    '.....www.www......',
    '...gggggggggg.....',
    '..gggygggyggggg...',
    '.gggggggggggggg.tt',
    '.ggygggyggggyggttt',
    '.ttttttttttttttttw',
    '..ttttttttttttttt.',
    '.ttt..tt..tt.ttt..',
    '.tt...........tt..',
  ] },
  lute: { name: 'a fiddle', art: [
    '.............nnn',
    '............nnn.',
    '...........yy...',
    '..........yy....',
    '.........yy.....',
    '...ooo..yy......',
    '..ooooyyy.......',
    '..oooyyoo.......',
    '...oyyoo........',
    '....yyoo........',
    '..oowwooo.......',
    '.ooowwooo.......',
    '.oodyyooo.......',
    '.oooooo.........',
    '..oooo..........',
  ] },
  trout: { name: 'the one Dave says got away', art: [
    '.......cc.........',
    '......cccc........',
    'c...bbbbbbbbbb....',
    'cc.bbbbbbbbbbbbb..',
    'cccbbcbbcbbcbbwbb.',
    '.ccbbbbbbbbbbbbbbb',
    'cccwwwwwwwwwwwww..',
    'cc..wwwwwwwwww....',
    'c......cc..c......',
  ] },
  sword: { name: 'a sword', art: [
    '..........cc',
    '.........ccw',
    '........ccw.',
    '.......ccw..',
    '......ccw...',
    '.....ccw....',
    '.y..ccw.....',
    '.yyccw......',
    '..yyw.......',
    '..nyyy......',
    '.nn..yy.....',
    'rn..........',
  ] },
  heart: { name: 'a heart', art: [
    '..rrr...rrr..',
    '.rrrrr.rrrrr.',
    'rrprrrrrrrrrr',
    'rprrrrrrrrrrr',
    'rrrrrrrrrrrrr',
    '.rrrrrrrrrrr.',
    '..rrrrrrrrr..',
    '...rrrrrrr...',
    '....rrrrr....',
    '.....rrr.....',
    '......r......',
  ] },
  comet: { name: 'the Kettle, coming down', art: [
    '............yyyy',
    '..........yyoooy',
    '........yyooooy.',
    '......yyoooyyy..',
    '....vvoooyy.....',
    '...vvvvoy.......',
    '..vvwwvv........',
    '.vvwwwwv........',
    '.vvwwwvv........',
    '..vvvvv.........',
  ] },
  sheep: { name: 'King Shep', art: [
    '.........y.y.y',
    '.........yyyyy',
    '..wwwwww..nnn.',
    '.wwwwwwwwnnwnn',
    'wwwwwwwwwnnnnn',
    'wwwwwwwwww.nn.',
    'wwwwwwwwww....',
    '.wwwwwwww.....',
    '..n.n..n.n....',
    '..n.n..n.n....',
  ] },
};
/** The letters it takes to say what's needed. */
export const FONT: Record<string, string> = {
  0: '01110 10001 10011 10101 11001 10001 01110', 1: '00100 01100 00100 00100 00100 00100 01110', 2: '01110 10001 00001 00010 00100 01000 11111', 3: '11110 00001 00001 01110 00001 00001 11110',
  4: '00010 00110 01010 10010 11111 00010 00010', 5: '11111 10000 11110 00001 00001 10001 01110', 6: '00110 01000 10000 11110 10001 10001 01110', 7: '11111 00001 00010 00100 01000 01000 01000',
  8: '01110 10001 10001 01110 10001 10001 01110', 9: '01110 10001 10001 01111 00001 00010 01100',
  E: '11111 10000 10000 11110 10000 10000 11111', V: '10001 10001 10001 10001 10001 01010 00100', R: '11110 10001 10001 11110 10100 10010 10001', A: '01110 10001 10001 11111 10001 10001 10001',
  L: '10000 10000 10000 10000 10000 10000 11111', M: '10001 11011 10101 10101 10001 10001 10001', H: '10001 10001 10001 11111 10001 10001 10001', P: '11110 10001 10001 11110 10000 10000 10000',
  Y: '10001 10001 01010 00100 00100 00100 00100', N: '10001 11001 10101 10011 10001 10001 10001', W: '10001 10001 10001 10101 10101 11011 10001',
};
/** Every city sends these up; its own come on top. */
export const COMMON_PICTURES = ['griffin', 'dragon', 'crown', 'lantern', 'ship', 'oak', 'turtle', 'hen', 'sword', 'heart', 'comet', 'trout', 'lute', 'sheep'];

/** What people say while they're waiting, on the stroke, and while it's going on. */
export const SAID = {
  wait: ['Is that it? Is it now?', 'It’s never now. It’s in a minute.', 'I can’t feel my feet. Don’t you dare go in.', 'Who’s got the bottle?', 'Dad, which one’s the year?', 'Same as last year, I expect. I hope so. I liked it.', 'You’ll want your hands over your ears.', 'My gran saw the year in from this very spot. She complained as well.'],
  stroke: ['Happy New Year!', 'HAPPY NEW YEAR!', 'It’s in! Shut the door behind it!', 'Come here, you.', 'Happy New Year! Who are you? Never mind!'],
  during: ['Oh, that’s a good one.', 'Oooh.', 'Was that a hen?', 'It’s a griffin. No, it’s gone. It was a griffin.', 'That one went right through me.', 'The dog’s under the bed. I nearly joined him.', 'They’ve started at the next town. Look, over there!', 'I’m going to be nicer this year. Not to you.', 'I said I’d give up pies. It’s been two minutes.', 'That’s my cousin letting them off. He’s only the one eyebrow.', 'You can see it from the sea, they say.', 'I’m not crying. It’s the smoke.'],
  after: ['Well. That’s that, then. Good year, everybody.', 'I liked last year’s better. I say that every year.', 'Mind the sticks when they come down.', 'I’ve gone deaf. It’s lovely.'],
};

export const ROCKET = 'year_rocket';
/** A box of them stands in every city, and it's good for this many a show. */
export const ROCKETS = 6;
export const NEW_YEAR_ITEMS: ItemDef[] = [
  { id: ROCKET, name: 'New Year rocket', kind: 'consumable', rarity: 'uncommon', stack: true, value: 1, icon: { shape: 'torch', a: '#c8402e', b: '#ffd852' }, desc: 'A stick, a paper case, and a good deal of somebody’s confidence. You don’t know what’s in it till it’s gone up.', stats: 'Use it out of doors. Everybody near you sees it.' } as unknown as ItemDef,
];
