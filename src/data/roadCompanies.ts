import type { Appearance, HeldItem } from '../entities/humanoid';
import type { CreatureKind, MountLook, Palette } from '../entities/creatures';

// Who goes about on the roads together (owner 2026-12-31: "make public roads feel alive with travellers"): carriers'
// wagons with their guards, drovers behind their sheep, pilgrims, families moving house, bands of adventurers, the
// mounted watch out between the towns. game/Roadfolk.ts walks them on the realm's clock, so everyone meets the same
// company on the same bend; game/RoadHalts.ts has the ones stopped on the verge. What they say is about their own
// road and their own day. {to} and {from} are the places this road runs between, the way they're going.

export type Land = 'counties' | 'morrow' | 'serra' | 'war';
type Rnd = () => number;

/** One of a company: how far behind the front they go, how far over from the middle of the road, and what they are. */
export interface Member {
  as: 'person' | 'rider' | 'wagon' | 'beast';
  gap: number;
  side: number;
  look?: Partial<Appearance>;
  held?: HeldItem;
  /** The horse, or the horse and wagon. */
  mount?: MountLook;
  beast?: { kind: CreatureKind; pal: Palette; size?: number };
  /** Carries a lantern after dark. */
  lamp?: boolean;
  /** Leads a pack pony. */
  pony?: { coat: string; mane: string; cloth: string };
  /** This one's own lines, where they'd not say what the rest do. */
  says?: string[];
}
export interface Company {
  id: string;
  lands: Land[];
  /** How often it's this one, against the others. */
  weight: number;
  speed: number;
  night?: boolean;
  lines: string[];
  crew: (r: Rnd, land: Land) => Member[];
}

const pick = <T>(r: Rnd, a: readonly T[]): T => a[Math.floor(r() * a.length)];
const CLOTH = ['#6a4a2a', '#4a5a3a', '#7a6a4a', '#5a3a2a', '#3a4a5a', '#8a7a5a', '#6a3a2a', '#7a5a3a', '#4a4a6a', '#7a3a3a'];
const HORSES: [string, string][] = [['#6a4a2a', '#2a1e14'], ['#3a2a1e', '#141010'], ['#c8b898', '#e8e0d0'], ['#8a6a4a', '#3a2a1e'], ['#5a5a5a', '#2a2a2a'], ['#a8783a', '#e8d8b0']];
const PAINT: Record<Land, string[]> = {
  counties: ['#7a2a24', '#2a5a3a', '#8a6a2a', '#5a4630'], morrow: ['#b8862a', '#2a4a6a', '#a8543a', '#5a4630'],
  serra: ['#2a4a7a', '#a83a2a', '#c89a3a', '#4a6a3a'], war: ['#4a4438', '#5a4630'],
};
const CANVAS = ['#e8dcc0', '#d8c8a0', '#c8d0c0', '#e0d0c0'];
/** A horse in the shafts of a cart, or of a wagon with a canvas tilt. */
export function wagonOf(r: Rnd, land: Land, kind: 'cart' | 'covered'): MountLook {
  const [coat, mane] = pick(r, HORSES), paint = pick(r, PAINT[land]);
  return { coat, mane, cloth: paint, breed: 'shire', seats: 5, wagon: { kind, bed: 0, paint, canvas: pick(r, CANVAS) } };
}
const saddle = (r: Rnd, cloth?: string): MountLook => { const [coat, mane] = pick(r, HORSES); return { coat, mane, cloth: cloth ?? pick(r, CLOTH) }; };
const sheep = (r: Rnd): Member['beast'] => ({ kind: 'sheep', pal: r() < 0.12 ? { a: '#4a443e', b: '#221e1a' } : {}, size: 0.94 + r() * 0.12 });
const cow = (r: Rnd): Member['beast'] => ({ kind: 'cow', pal: {}, size: 0.94 + r() * 0.1 });
const dog: Member['beast'] = { kind: 'dog', pal: {} };
/** Riding on the road for the watch: the Counties' blue, Morrow's white, Serra's red. */
const WATCH: Record<Land, [string, string]> = { counties: ['#2a4a8a', '#e0bd64'], morrow: ['#e8e4d8', '#2a3a6a'], serra: ['#8a2a2a', '#d8c08a'], war: ['#4a4a4a', '#b8a070'] };

const FAMILY = ['Everything we own\'s on that pony, and it still isn\'t much.', 'My sister\'s in {to}. She says there\'s work. She says a lot of things.', 'We left {from} before it was light. Nobody\'s slept.'];

export const COMPANIES: Company[] = [
  {
    id: 'carrier', lands: ['counties', 'morrow', 'serra'], weight: 4, speed: 1.75,
    lines: ['Keep to the side, there\'s another wagon behind me.', '{to} by dark, if this horse feels like it.', 'Barrels, nails and a harpsichord. Don\'t ask me who it\'s for.', 'I\'ve driven this road twenty years, and it\'s been mended twice.', 'They pay me by the load, so I load it.'],
    crew: (r, land) => {
      const guard = (gap: number): Member => ({ as: 'person', gap, side: 0.7, held: 'sword', lamp: true, look: { top: 4, shoulderPads: '#7a7a7a', hat: r() < 0.5 ? 'coif' : 'hood', shoes: 1, trousers: '#3a3a3e' },
        says: ['Nothing\'s touched this wagon since I took the job. I\'d like to keep it that way.', 'Walk alongside if you want the company. Just keep your hands off the goods.', 'I used to guard a bank. This is better. There\'s weather.'] });
      return [
        guard(0),
        { as: 'wagon', gap: 7, side: 1.5, lamp: true, mount: wagonOf(r, land, 'covered'), look: { top: 6, hat: 'wide', apron: r() < 0.4 } },
        { as: 'wagon', gap: 17, side: 1.5, lamp: true, mount: wagonOf(r, land, r() < 0.5 ? 'covered' : 'cart'), look: { top: 6, hat: 'cap' } },
        guard(22),
      ];
    },
  },
  {
    id: 'farmcart', lands: ['counties', 'morrow', 'serra'], weight: 4, speed: 1.6,
    lines: ['Cabbages. Take one, if you want. Please.', 'Market\'s in {to}. We\'ll be the last ones there again.', 'Mind the back end, she swings out.', 'It rained on the hay, so now it\'s cheap hay.'],
    crew: (r, land) => [
      { as: 'wagon', gap: 0, side: 1.5, mount: wagonOf(r, land, 'cart'), look: { top: 6, hat: r() < 0.6 ? 'straw' : 'flatcap' } },
      { as: 'person', gap: 4.6, side: 1, look: { top: 6, hat: 'kerchief', apron: true } },
      { as: 'beast', gap: 6, side: 0.2, beast: dog },
    ],
  },
  {
    id: 'flock', lands: ['counties', 'serra'], weight: 3, speed: 1.35,
    lines: ['Go round, they\'ll shift. Mostly.', 'Forty left {from}. If I count thirty-nine I\'ll weep.', 'That one at the front isn\'t leading. She\'s lost.', 'The dog does the work. I just walk behind and take the money.'],
    crew: (r) => [
      ...[[0, 1.2], [1.3, 0.2], [1.8, 1.9], [3, 1.1], [3.7, 0], [4.4, 2], [5.4, 0.9]].map(([gap, side]): Member => ({ as: 'beast', gap: gap + r() * 0.5, side: side + r() * 0.3, beast: sheep(r) })),
      { as: 'person', gap: 8, side: 1, look: { top: 6, hat: 'wide', cape: '#6a5a42', shoes: 1 } },
      { as: 'beast', gap: 7, side: 2.3, beast: dog },
    ],
  },
  {
    id: 'cattle', lands: ['counties', 'morrow', 'serra'], weight: 2, speed: 1.3,
    lines: ['Don\'t stand in front of the big one.', 'Three cows, two buyers, and both of them liars.', 'They\'d walk to {to} on their own if there was grass at the end of it.'],
    crew: (r) => [
      { as: 'person', gap: 0, side: 1, look: { top: 6, hat: 'flatcap', shoes: 1 } },
      { as: 'beast', gap: 2.8, side: 1.1, beast: cow(r) }, { as: 'beast', gap: 5.4, side: 0.4, beast: cow(r) }, { as: 'beast', gap: 6.6, side: 2, beast: cow(r) },
      { as: 'person', gap: 9.2, side: 1.2, look: { top: 6, hat: 'hood', shoes: 1 } },
    ],
  },
  {
    id: 'pilgrims', lands: ['counties', 'morrow', 'serra'], weight: 3, speed: 1.45, night: true,
    lines: ['We say the names of the dead at every milestone. It passes the time.', 'She walks at the front because she\'s the only one who can read a map.', 'My feet gave up yesterday. I\'m walking on stubbornness.', 'You\'re welcome to walk with us. There\'s singing, I\'m afraid.'],
    crew: (r) => {
      const cape = pick(r, ['#8a7a5a', '#6a6a72', '#7a5a4a']);
      return [[0, 0.8], [2, 1.7], [2.6, 0.4], [4.6, 1.3], [6.4, 0.7]].slice(0, 3 + Math.floor(r() * 3)).map(([gap, side], i): Member => ({ as: 'person', gap, side, lamp: i === 0, look: { top: 2, cape, hat: r() < 0.7 ? 'hood' : 'pilgrim', tunic: cape } }));
    },
  },
  {
    id: 'family', lands: ['counties', 'morrow', 'serra'], weight: 3, speed: 1.4,
    lines: FAMILY,
    crew: (r) => [
      { as: 'person', gap: 0, side: 1.4, look: { frame: 'm', top: 6, hat: 'cap' }, pony: { coat: pick(r, HORSES)[0], mane: '#2a1e14', cloth: pick(r, CLOTH) } },
      { as: 'person', gap: 0.6, side: 0.3, look: { frame: 'f', lashes: true, facial: 0, top: 3, hat: 'kerchief' } },
      { as: 'person', gap: 2.2, side: 0.1, look: { height: 0.66, build: 0.86, facial: 0, age: 0, top: 6, hat: 'none' }, says: ['Are you a real knight?', 'I\'m not tired. I\'m just walking slow.', 'We had to leave the cat with Mrs Pugh.', 'I\'ve counted nine horses. You make ten if you\'ve got one.'] },
    ],
  },
  {
    id: 'band', lands: ['counties', 'morrow', 'serra'], weight: 3, speed: 1.9, night: true,
    lines: ['We\'re not lost. She\'s lost, and we\'re following her.', 'We split the pay four ways. There\'s three of us. Nobody can explain it.', 'If it\'s about the inn in {from}, we paid for the table.', 'I had a better sword than this. It\'s at the bottom of a well.', 'We\'ve been down three holes this week, and I\'ve lost the feeling in one knee.'],
    crew: (r) => [
      { as: 'person', gap: 0, side: 1, held: 'sword', lamp: true, look: { top: 4, shoulderPads: '#8a8e94', cape: pick(r, CLOTH), shoes: 1, gloves: '#4a3a2a' } },
      { as: 'person', gap: 1.4, side: 0.1, held: 'bronzeSword', look: { top: 3, hat: 'cowl', cape: pick(r, CLOTH), shoes: 1 } },
      { as: 'person', gap: 2.4, side: 1.7, held: 'hatchet', look: { top: 4, hat: 'horned', shoes: 1 } },
    ],
  },
  {
    id: 'patrol', lands: ['counties', 'morrow', 'serra'], weight: 2, speed: 2.6, night: true,
    lines: ['Road\'s clear as far as {from}. Beyond that I couldn\'t tell you.', 'If you\'re robbed, tell us. If you\'re robbing, don\'t.', 'We ride to {to} and back. Every day. He hums.', 'Stay on the road and somebody\'ll find you. That\'s most of what a road\'s for.'],
    crew: (r, land) => {
      const [tunic, trim] = WATCH[land], look: Partial<Appearance> = { tunic, trim, cape: tunic, top: 4, shoulderPads: '#8a8e94', hat: 'coif', hatColor: '#9aa0a6', trousers: '#3a3a3e', shoes: 1 };
      return [{ as: 'rider', gap: 0, side: 0.7, held: 'sword', lamp: true, look, mount: saddle(r, tunic) }, { as: 'rider', gap: 1.2, side: 2.3, held: 'sword', look, mount: saddle(r, tunic) }];
    },
  },
  {
    id: 'waits', lands: ['counties', 'morrow', 'serra'], weight: 2, speed: 1.5,
    lines: ['We\'re booked for a wedding in {to}. They\'ve only paid for the sad songs.', 'He knows four tunes. He\'ll tell you it\'s nine.', 'Last night they threw bread. Good bread. We\'re going back.'],
    crew: (r) => [[0, 1.2], [1.6, 0.3], [2.6, 1.8]].map(([gap, side]): Member => ({ as: 'person', gap, side, look: { top: 3, hat: pick(r, ['feathered', 'beret', 'feathered'] as const), tunic: pick(r, ['#a83a3a', '#2a6a6a', '#c89a3a', '#5a3a7a']), cape: pick(r, ['#2a4a7a', '#7a2a4a', '#3a5a2a']) } })),
  },
  {
    id: 'hands', lands: ['counties', 'morrow', 'serra'], weight: 3, speed: 1.7,
    lines: ['They said there was work at {from}. There was, for about a day.', 'You hiring? No. You\'ve got the look of someone else who isn\'t hiring.', 'Give me a wall to build and I\'m happy. It\'s the walking between walls.', 'Whoever gets to {to} first gets the good bunks.'],
    crew: (r) => [[0, 1], [1.5, 0.1], [2.1, 1.7], [3.8, 0.8]].slice(0, 2 + Math.floor(r() * 3)).map(([gap, side], i): Member => ({ as: 'person', gap, side, held: (['pickaxe', 'hammer', 'hatchet', 'none'] as const)[i], look: { top: 6, hat: pick(r, ['cap', 'flatcap', 'kerchief', 'straw'] as const), shoes: 1 } })),
  },
  {
    id: 'packtrain', lands: ['morrow', 'serra'], weight: 3, speed: 1.6,
    lines: ['Salt going out, wine coming back. I prefer the coming back.', 'Don\'t pat that one. Pat this one.', 'Water first, then money. Anyone who says it the other way hasn\'t crossed the Flats.'],
    crew: (r) => [0, 5.2, 10.4].map((gap): Member => ({ as: 'person', gap, side: 1.2, look: { top: 2, hat: r() < 0.6 ? 'hood' : 'kerchief', cape: pick(r, CLOTH) }, pony: { coat: pick(r, HORSES)[0], mane: '#2a1e14', cloth: pick(r, ['#b8862a', '#a8543a', '#2a4a6a']) } })),
  },
  {
    id: 'supply', lands: ['war'], weight: 3, speed: 1.6, night: true,
    lines: ['Bread and arrows. They always want the arrows first.', 'Whose mill is it today? I\'d like to know before I get there.', 'I don\'t have a side. I have a cart.', 'Keep your voice down till we\'re past the ridge.'],
    crew: (r, land) => [
      { as: 'person', gap: 0, side: 0.8, held: 'sword', lamp: true, look: { top: 4, hat: 'coif', shoulderPads: '#6a6a6a', shoes: 1 } },
      { as: 'wagon', gap: 7, side: 1.5, mount: wagonOf(r, land, 'covered'), look: { top: 6, hat: 'hood' } },
      { as: 'person', gap: 12, side: 0.8, held: 'sword', look: { top: 4, hat: 'coif', shoulderPads: '#6a6a6a', shoes: 1 } },
    ],
  },
  {
    id: 'names', lands: ['war'], weight: 2, speed: 1.5,
    lines: ['We live here. People forget that.', 'That\'s the third time this month they\'ve burned my gate. I\'ve stopped painting it.', 'If you win, will you mend the bridge? The last lot said they would.'],
    crew: (r) => [[0, 1.1], [1.4, 0.2], [2.8, 1.4]].map(([gap, side]): Member => ({ as: 'person', gap, side, look: { top: 2, hat: pick(r, ['hood', 'kerchief', 'none'] as const), cape: '#5a5a4a' } })),
  },
];

/** Someone passing someone else on the road, and what they get back. */
export const PASSING: [string, string][] = [
  ['Morning.', 'Is it?'],
  ['What\'s it like ahead?', 'Muddy. Then steep.'],
  ['Seen a grey horse, no rider?', 'No. Seen a rider, no horse.'],
  ['Any trouble on the road?', 'None that stopped us.'],
  ['You\'ve dropped a glove.', 'It isn\'t mine. I\'ve been looking at it too.'],
  ['How far to the next inn?', 'Far enough to need it.'],
  ['Still walking, then?', 'Still walking.'],
  ['Safe road.', 'And you.'],
  ['Tell them I\'ll be late.', 'They know.'],
  ['Is that your dog?', 'It is today.'],
  ['Did you ever get paid for that?', 'Don\'t. He\'s listening.'],
  ['Your wheel\'s squeaking.', 'I know. It\'s how my wife hears me coming.'],
];
/** Said where a gang has a camp off the road ({camp}: data/outlawCamps.ts). */
export const CAMP_TALK = ['They\'re back at {camp}. We went by with our heads down.', 'Don\'t light a fire near {camp}. There\'s a gang living in it.', 'My cousin lost his purse and his boots to that lot at {camp}. Mostly he misses the boots.'];
/** A wagon with somebody stood in its way. */
export const IN_THE_WAY = ['Mind yourself! She doesn\'t stop quick.', 'Are you going to move, or shall I unpack?', 'Road\'s wide enough for the both of us. Just.', 'Take your time. It\'s only fish.'];
