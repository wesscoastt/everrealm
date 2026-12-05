import type { ItemDef } from './items';
import type { PetDef } from './pets';
import type { DayReward } from './calendar';

// THE CHARTER CALENDAR: the login rewards (owner 2026-12-04, "improve the daily rewards eso had some stand out
// items, so does swtor"). Every month of the year has its own calendar, the same for everyone, and each one is
// worth coming back for: twenty-four days to claim, one a day you play, and four of them stand out. Day 6 is the
// month's dye, day 12 a piece for your house that only that month gives, day 18 a pet, and day 24 the month's
// mount, which nothing else in the game gives. Twenty-four days in a month of thirty means you can miss a week and
// still get the mount, and in the month's last seven days you can take two a day to catch up.
//
// Looks only, as everything given away or sold is: the mounts keep the same pace as every other, the pets don't
// fight. The calendar comes round again the next year, so a mount missed is a mount waited for, not lost.

type Breed = NonNullable<NonNullable<ItemDef['mount']>['breed']>;

export interface MonthCalendar {
  /** The calendar's name, and one line about it. */
  name: string;
  line: string;
  dye: { color: string; name: string; desc: string };
  furn: { model: string; tint?: number; name: string; a: string; b: string; desc: string };
  pet: { kind: PetDef['kind']; pal: PetDef['pal']; scale: number; name: string; desc: string };
  mount: { name: string; coat: string; mane: string; cloth: string; breed?: Breed; glow?: boolean; desc: string };
}

/** January to December. */
export const CALENDARS: MonthCalendar[] = [
  {
    name: 'The Frost Calendar', line: 'The year turns over in the cold. Stay in by the fire, or don’t.',
    dye: { color: '#cfe0ea', name: 'Hoarfrost', desc: 'The white-blue of frost on a gate in the first hour of light.' },
    furn: { model: 'f_candelabra', name: 'Long Night candelabra', a: '#3a3a3e', b: '#cfe0ea', desc: 'Black iron, five candles. On the longest nights in the Held they leave one burning in the window till dawn, so the dead can see the way past the house and don’t come in.' },
    pet: { kind: 'rabbit', pal: { a: '#f4f2ee', b: '#e0dcd6', c: '#2a2420' }, scale: 0.95, name: 'Snow hare', desc: 'White from ears to feet but for the black tips of her ears. On snow she disappears. On a carpet she looks very pleased with herself.' },
    mount: { name: 'Snowdrift sabre', coat: '#e8ecee', mane: '#a8c8dc', cloth: '#2a3a4a', breed: 'sabre', desc: 'A fell cat out of the Held’s high winters, pale as a drift, with blue in her stripes. The herders say a white sabre is born in a hard year and brings the spring with her. They say a lot of things about sabres.' },
  },
  {
    name: 'The Plough Calendar', line: 'The ground is hard, the days are short, and the plough goes out anyway.',
    dye: { color: '#e8d8a8', name: 'Tallow', desc: 'The warm yellow-white of a rush light, or a farmhouse candle.' },
    furn: { model: 'f_spinning', tint: 3, name: 'First Furrow spinning wheel', a: '#8a6440', b: '#e8d8a8', desc: 'A spinning wheel with a plough-share carved on the treadle. In the Downs a girl who can spin a full bobbin between the first plough and supper has her pick of the boys at the dance. Most of them hide.' },
    pet: { kind: 'pig', pal: { a: '#e8b8a8', b: '#3a2a24', c: '#f4d8c8', breed: 'young' }, scale: 0.7, name: 'Plough-penny piglet', desc: 'A pink piglet with one black ear, bought for a penny at the plough fair because she wouldn’t stop following you. She still won’t.' },
    mount: { name: 'Furrow, the plough shire', coat: '#8a8a88', mane: '#e8e4dc', cloth: '#c8a050', breed: 'shire', desc: 'A dapple-grey shire with feet like buckets and a white mane plaited with straw for the plough blessing. He has ploughed a straight furrow for thirty springs and walks a straight line still, whatever’s in the way.' },
  },
  {
    name: 'The Hare Calendar', line: 'Wind in the hedges, hares in the fields, and everybody slightly mad.',
    dye: { color: '#8a6a48', name: 'Hare brown', desc: 'The brown of a March hare in the furrow, warm and flecked.' },
    furn: { model: 'f_settle', tint: 2, name: 'Windbreak settle', a: '#5a3c24', b: '#3e5a2e', desc: 'A high-backed settle with a green cushion, built tall enough to keep March off your neck. Sit in it by the hearth and the wind can howl all it likes.' },
    pet: { kind: 'rabbit', pal: { a: '#8a6a48', b: '#6a4a30', c: '#e8dcc0' }, scale: 1.15, name: 'Boxing hare', desc: 'A long-legged brown hare who stands up and boxes anything she thinks is in her way: other hares, chickens, your boots. She has never lost.' },
    mount: { name: 'March Wind', coat: '#7a4a2a', mane: '#1e1612', cloth: '#3e5a2e', breed: 'pied', desc: 'A bay and white piebald who has never once walked when he could run, and runs sideways in a high wind for the fun of it. He was sold at the Ansbury fair four times in one day. Everybody brought him back.' },
  },
  {
    name: 'The Rain Calendar', line: 'Rain on the roof, rain in the lanes, and the ditches all singing.',
    dye: { color: '#7a8490', name: 'Rain-cloud', desc: 'The soft grey-blue of a sky that has made its mind up.' },
    furn: { model: 'f_coatrack', name: 'Wet-day coat stand', a: '#5a3c24', b: '#7a8490', desc: 'A coat stand with a tin tray at its foot for the drips, and an oilskin hat on the top peg that belongs to nobody in the house.' },
    pet: { kind: 'duck', pal: { a: '#f4f2ee', b: '#e8a030', c: '#e8a030' }, scale: 1, name: 'Drizzle, the white duck', desc: 'A white duck with an orange bill who has strong feelings about rain, all of them good. She follows you into every puddle on the road, and some you would have walked round.' },
    mount: { name: 'Verdigris strider', coat: '#4a8a78', mane: '#c8783a', cloth: '#2a3a3a', breed: 'strider', desc: 'A clockwork strider from the Works, left out in the rain for a season by a maker who went home to the Kiln and forgot it. It went green, and it went on walking. The rain has got into its voice. It hums when it’s wet.' },
  },
  {
    name: 'The Garland Calendar', line: 'Blossom on the hedges, garlands on the doors, and dancing on every green.',
    dye: { color: '#f0c4cc', name: 'May blossom', desc: 'The pink-white of hawthorn in flower, the day before it falls.' },
    furn: { model: 'f_armchair', tint: 2, name: 'Bower chair', a: '#3e5a2e', b: '#f0c4cc', desc: 'A green wing chair, with a garland of silk blossom over its back that somebody pinned there one May and nobody has had the heart to take down.' },
    pet: { kind: 'cat', pal: { a: '#2a2420', b: '#d8803a', c: '#f4e4c8' }, scale: 1, name: 'Maybelle, the tortoiseshell', desc: 'Black, orange and cream in patches. She sleeps on garlands, eats ribbons and is loved by everybody, because she is very clear that she expects to be.' },
    mount: { name: 'Garland mare', coat: '#f4f0ea', mane: '#f0c4cc', cloth: '#3e5a2e', desc: 'A white mare with her mane plaited in pink and her tail tied with green, who carries the May Queen round the green every year and knows it. She walks in time to the pipes. She has opinions about the piper.' },
  },
  {
    name: 'The Long Light Calendar', line: 'The longest days. The sun barely sets and nobody wants to go to bed.',
    dye: { color: '#e8b838', name: 'Midsummer gold', desc: 'The gold of the light at ten at night, at the top of the year.' },
    furn: { model: 'f_globe', name: 'Sun-road globe', a: '#3a6a8a', b: '#e8b838', desc: 'A globe with a gold thread wound round it where the sun stands overhead at midsummer. A navigator’s piece. The thread misses the counties by a long way, and the navigator who made it never said why that mattered.' },
    pet: { kind: 'lizard', pal: { a: '#d8782a', b: '#e8d8a0', c: '#3a2a1e' }, scale: 0.45, name: 'Sun-basker', desc: 'An orange lizard from the Keys who lies on hot stones with his eyes shut and does not move until the sun does. Then he moves to the next stone.' },
    mount: { name: 'Highsun griffin', coat: '#e8b838', mane: '#f8f4ea', cloth: '#2a4a7a', breed: 'griffin', desc: 'A gold griffin from the Assembly’s eyries, hatched on the longest day of the year. The keepers say a midsummer griffin never sleeps till the sun does. In the counties, at midsummer, that’s not long.' },
  },
  {
    name: 'The Haysel Calendar', line: 'Hay in the fields, hay in the lofts, hay in everybody’s hair.',
    dye: { color: '#c8b860', name: 'New hay', desc: 'The green-gold of hay a day after cutting, before it goes pale.' },
    furn: { model: 'f_roundtable', name: 'Haymakers’ table', a: '#8a6440', b: '#c8b860', desc: 'A round table with a ring burnt into its middle where a pot of stew stood every haymaking for forty years. Twelve can eat at it if they’re hungry. At haysel they always are.' },
    pet: { kind: 'dog', pal: { a: '#1e1a18', b: '#f4eee4', c: '#1e1a18', breed: 'young' }, scale: 0.85, name: 'Haysel pup', desc: 'A black and white collie pup who is going to be a good sheepdog one day, and in the meantime herds hens, children and you.' },
    mount: { name: 'Haywain slabback', coat: '#8a7a5a', mane: '#c8b860', cloth: '#7a2a24', breed: 'slabback', desc: 'An ox from the Sunder, plated with the stone it grazes and slow as a summer afternoon. This one pulled the hay wain at Ansbury for nine summers and came home with a wreath on its horns every one of them.' },
  },
  {
    name: 'The Salt Calendar', line: 'Calm seas, long tides, and every boat in the counties out.',
    dye: { color: '#1e4a6a', name: 'Deep water', desc: 'The blue of the sea where the bottom drops away and the boat goes quiet.' },
    furn: { model: 'f_bunk', name: 'Ship’s bunks', a: '#5a3c24', b: '#1e4a6a', desc: 'Two bunks out of a Gullmouth packet, with the rail still on the top one so you don’t roll out in a swell. There is no swell in your house. Use the rail anyway.' },
    pet: { kind: 'cat', pal: { a: '#8a8a8e', b: '#f0ece4', c: '#5a5a5e' }, scale: 1.1, name: 'Bosun, the ship’s cat', desc: 'A grey and white tom with a torn ear and six toes on every foot, off the Fair Return. He has been round the world twice and was not impressed by either side of it.' },
    mount: { name: 'Undertow kelpie', coat: '#1e4a5a', mane: '#2a7a6a', cloth: '#14222a', breed: 'kelpie', glow: true, desc: 'A sea kelpie, not a mere one: dark as the water off the Gannet headland, weed in her mane, and a light in her that comes and goes like the glow on a night sea. She hates being dry. Ride her through the surf.' },
  },
  {
    name: 'The Harvest Calendar', line: 'Corn in, apples down, and the last sheaf carried home with a song.',
    dye: { color: '#9a4a24', name: 'Russet', desc: 'The red-brown of a russet apple, the kind that keeps till spring.' },
    furn: { model: 'f_sideboard', name: 'Harvest-home sideboard', a: '#5a3c24', b: '#9a4a24', desc: 'A sideboard with a bowl of russet apples on it, a corn dolly, and a jug for the harvest ale. The apples are real and you are allowed to eat them. Nobody does, because then it would look like any other sideboard.' },
    pet: { kind: 'chicken', pal: { a: '#e8a030', c: '#8a3a1e' }, scale: 0.75, name: 'Golden bantam', desc: 'A little gold cockerel with a red comb and a crow three times his size. He gleans the stubble, fights the geese and wakes the whole house an hour before anyone asked.' },
    mount: { name: 'Stubble stag', coat: '#c8a050', mane: '#e8d8a8', cloth: '#5a3a1e', breed: 'elk', desc: 'A stag the colour of a cut field, who comes down out of the woods at harvest to eat the gleanings, and this year came down a little too far and found he liked the farm. His antlers are the shape of a sheaf, nearly.' },
  },
  {
    name: 'The Lantern Calendar', line: 'Dark by supper. Lanterns in every window, and the old stories after.',
    dye: { color: '#e8782a', name: 'Lantern orange', desc: 'The orange of a candle seen through a turnip lantern.' },
    furn: { model: 'f_bookcase', name: 'Ghost-story bookcase', a: '#5a3c24', b: '#e8782a', desc: 'Five shelves of other people’s ghost stories, collected by a schoolmaster in Kelderby who didn’t believe in any of them and slept with a lamp lit for thirty years.' },
    pet: { kind: 'cat', pal: { a: '#141214', b: '#1e1a1a', c: '#e8b838' }, scale: 1, name: 'Soot', desc: 'A black cat with gold eyes. He sits in lanterns. Nobody knows how he gets in, or how he doesn’t catch fire, and he isn’t telling.' },
    mount: { name: 'Lantern kilncat', coat: '#1e1a1a', mane: '#ff8a30', cloth: '#3a1e14', breed: 'cat', glow: true, desc: 'A black great cat from the Kiln with a glow behind her eyes and in her stripes, like a lantern with the shutter half closed. The Kilnfolk bred her to see in the furnace dark. In the counties she sees in ordinary dark, and finds it funny.' },
  },
  {
    name: 'The Ember Calendar', line: 'Mist on the moors, fires in the hearths, and the year going quiet.',
    dye: { color: '#a8321e', name: 'Ember', desc: 'The red at the bottom of a fire banked for the night.' },
    furn: { model: 'f_bathtub', name: 'Ember-warm copper bath', a: '#b8683a', b: '#a8321e', desc: 'A copper slipper bath with a little iron brazier under its foot, so the water stays hot as long as you do. A November luxury. The rest of the year it’s a bath.' },
    pet: { kind: 'dog', pal: { a: '#8a8a8e', b: '#6a6a6e', c: '#e8e4dc' }, scale: 1.2, name: 'Mist, the grey lurcher', desc: 'A tall grey lurcher who goes out into the moor mist and comes back with nothing, every time, looking delighted. She is the colour of the mist. That might be why she likes it.' },
    mount: { name: 'Barrow-mist wyrm', coat: '#5a5a62', mane: '#c8d8e0', cloth: '#1e1e22', breed: 'wyrm', glow: true, desc: 'A young grave-wyrm that crawled up out of Kingsbarrow on a November night with the mist and didn’t go back down. Pale, cold to touch, and gentle as a dog. Old people cross the road from it. It doesn’t mind.' },
  },
  {
    name: 'The Midwinter Calendar', line: 'The year’s end. Holly on the doors, a fire in every grate, and the door open to anyone.',
    dye: { color: '#2e5a32', name: 'Holly', desc: 'The dark shining green of holly leaves in snow.' },
    furn: { model: 'f_cupboard', name: 'Midwinter pie safe', a: '#8a6440', b: '#2e5a32', desc: 'A pie safe with holly punched into its tin doors, and three mince pies on the shelf behind them, always, however many get eaten. Nobody in the house admits to filling it.' },
    pet: { kind: 'duck', pal: { a: '#f0ece4', b: '#e8a030', c: '#d8d0c4' }, scale: 1.3, name: 'Midwinter goose', desc: 'A big white goose who was bought for the midwinter table and talked her way out of it. Nobody remembers how. She guards the door now and hisses at the post.' },
    mount: { name: 'Holly drake', coat: '#1e3a24', mane: '#c8322a', cloth: '#e8e0d0', breed: 'drake', glow: true, desc: 'A dark green walking drake from the Glass Flats with red along his crest, and a warmth off him you can feel through a glove. The caravans run him at the head of the midwinter train, and all the children ride him once.' },
  },
];

/** Its items: the dye, the house piece, the pet and the mount, for month m (0 to 11). */
export const calItem = {
  dye: (m: number) => `cal_dye_${m}`,
  furn: (m: number) => `cal_furn_${m}`,
  pet: (m: number) => `pet_cal_${m}`,
  mount: (m: number) => `cal_mount_${m}`,
};
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const from = (m: number, day: number) => `The Charter Calendar: day ${day} of ${CALENDARS[m].name}, each ${MONTHS[m]}.`;

export const CALENDAR_PETS: Record<string, PetDef> = Object.fromEntries(CALENDARS.map((c, m) => [`cal_${m}`, { id: `cal_${m}`, name: c.pet.name, kind: c.pet.kind, pal: c.pet.pal, scale: c.pet.scale }]));

export const CALENDAR_ITEMS: ItemDef[] = CALENDARS.flatMap((c, m): ItemDef[] => [
  { id: calItem.dye(m), name: c.dye.name + ' dye', kind: 'collectible', rarity: 'rare', stack: false, value: 0, icon: { shape: 'gel', a: c.dye.color }, desc: c.dye.desc, dye: { color: c.dye.color, name: c.dye.name },
    stats: `${from(m, 6)} Use it to add this colour to your wardrobe for good: every cloth, trim, cloak and hat swatch in Change look.` },
  { id: calItem.furn(m), name: c.furn.name, kind: 'collectible', rarity: 'rare', stack: true, value: 0, icon: { shape: 'log', a: c.furn.a, b: c.furn.b }, desc: c.furn.desc, furn: { model: c.furn.model, tint: c.furn.tint ?? 0 },
    stats: `${from(m, 12)} Furniture: set it down in a house of your own.` } as ItemDef,
  { id: calItem.pet(m), name: c.pet.name, kind: 'collectible', rarity: 'epic', stack: false, value: 0, icon: { shape: 'bag', a: c.pet.pal.a ?? '#888888', b: c.pet.pal.c ?? c.pet.pal.b ?? c.pet.pal.a }, pet: `cal_${m}`, desc: c.pet.desc,
    stats: `${from(m, 18)} Use it to add this pet to your wardrobe for good: call it under Pet with Change look. Looks only.` },
  { id: calItem.mount(m), name: c.mount.name, kind: 'collectible', rarity: 'legendary', stack: false, value: 0, icon: { shape: 'shoe', a: c.mount.coat, b: c.mount.cloth },
    mount: { coat: c.mount.coat, mane: c.mount.mane, cloth: c.mount.cloth, ...(c.mount.breed ? { breed: c.mount.breed } : {}), ...(c.mount.glow ? { glow: true } : {}) }, desc: c.mount.desc,
    stats: `${from(m, 24)} Use it, or press G, to ride. Every mount keeps the same pace.` },
]);

// ---- The twenty-four days
const many = (id: string, n: number) => Array.from({ length: n }, () => id);
/** Food and drink that does something (a buff while you play), turned round month by month. */
const FOOD = ['cloudberry_jam', 'char_glaze', 'fishermans_pie', 'hall_supper', 'bilberry_tart', 'pike_broth'];
const DRINK = ['tonic_vigour', 'draught_wind', 'spirit_ember', 'bilberry_cordial'];
export const LOGIN_DAYS = 24;
/** The days that stand out, and what each is. */
export const STANDOUT_DAYS: Record<number, 'dye' | 'furn' | 'pet' | 'mount'> = { 6: 'dye', 12: 'furn', 18: 'pet', 24: 'mount' };

/** Month m's calendar: twenty-four days, the standouts on 6, 12, 18 and 24. */
export function loginTrack(m: number): DayReward[] {
  const f = (k: number) => FOOD[(m + k) % FOOD.length], d = (k: number) => DRINK[(m + k) % DRINK.length];
  const c = CALENDARS[m];
  return [
    { marks: 25 }, { items: many(f(0), 2) }, { items: many('silver_ore', 3) }, { items: many(d(0), 2) }, { marks: 40 },
    { items: [calItem.dye(m)], label: c.dye.name + ' dye' },
    { items: ['star_crystal'] }, { items: many(f(1), 3) }, { marks: 50 }, { items: many(d(1), 3) }, { items: many('elder_logs', 5) },
    { items: [calItem.furn(m)], label: c.furn.name },
    { marks: 60 }, { items: many(f(2), 3) }, { items: many('star_crystal', 2) }, { items: many(d(2), 3) }, { marks: 75 },
    { items: [calItem.pet(m)], label: c.pet.name },
    { items: many(f(3), 4) }, { items: many('silver_ore', 5) }, { marks: 100 }, { items: many(d(3), 4) }, { items: many('star_crystal', 3) },
    { items: [calItem.mount(m)], label: c.mount.name },
  ];
}
