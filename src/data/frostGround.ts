import type { ItemDef } from './items';

// The Frostfair's ground at Hollin Ford: the same meadow the Wake Fair has in October, while the Frostfair's on
// (data/festivals.ts). A great fir with presents under it, a pond to skate on, a table of handbells, a snowball range,
// the toymaker's stall and a fire with something hot over it. game/FrostGround.ts builds it and runs the games; the
// people are in data/content/frostground.ts.

/** The meadow's corners, and the gate in its north side. */
export const GROUND = { x: 234, z: 213, x0: 216, z0: 199, x1: 253, z1: 228, gate: 232 };
/** The great fir. */
export const FIR = { x: 238.5, z: 208.5, h: 13 };
/** The pond: an ellipse of ice let into the meadow. */
export const POND = { x: 228.5, z: 220.5, rx: 7, rz: 6 };
export const onPond = (x: number, z: number, k = 1): boolean => ((x - POND.x) / (POND.rx * k)) ** 2 + ((z - POND.z) / (POND.rz * k)) ** 2 < 1;

export type FrostGame = 'bells' | 'skate' | 'snow';
/** Where each game's played from. */
export const STANDS: Record<FrostGame, { x: number; z: number; ry: number; stand: [number, number] }> = {
  bells: { x: 247, z: 203.6, ry: 0, stand: [247, 205.6] },
  skate: { x: 236.6, z: 217.4, ry: -Math.PI / 2, stand: [235.6, 219.6] },
  snow: { x: 250.6, z: 219.5, ry: -Math.PI / 2, stand: [242.6, 219.5] },
};
export const TOYSTALL = { x: 224.5, z: 202.8, ry: 0 };
export const DRINKS = { x: 219.6, z: 210, ry: Math.PI / 2 };
/** Heaps of snow to make snowballs from. */
export const HEAPS: [number, number][] = [[230.5, 203.5], [221.5, 214.2], [240.5, 225.4], [244.6, 211]];

export const FROST_GAMES: Record<FrostGame, { name: string; how: string }> = {
  bells: { name: 'The Handbells', how: 'Four bells, four keys: ring each one as it comes down to the line. D F J K, or 1 to 4, or tap the bells.' },
  skate: { name: 'Bells on the Ice', how: 'Forty-five seconds. Skate to each bell as it lights. Ice is slow to start on and slower to stop on.' },
  snow: { name: 'The Snowball Range', how: 'Forty seconds. Point and click to throw. Snowmen score one, two or three by how far back they stand, and the one in the crown scores five.' },
};
/** Goes a day at each that win pennies. They\'re free, and after that they\'re for the fun of it. */
export const FROST_PLAYS = 3;
export const SECONDS: Record<Exclude<FrostGame, 'bells'>, number> = { skate: 45, snow: 40 };

/** What a score wins, before the company's extra (one more for each person near you, up to three). For the bells the score is a percentage. */
export function frostPrize(game: FrostGame, score: number): number {
  const steps = game === 'bells' ? [95, 80, 55, 25] : game === 'skate' ? [17, 12, 7, 2] : [42, 28, 15, 4];
  return score >= steps[0] ? 8 : score >= steps[1] ? 5 : score >= steps[2] ? 3 : score >= steps[3] ? 1 : 0;
}

/** Old carols, for the bells: each note a pitch (MIDI) and how many beats it rings. */
export interface Carol { id: string; name: string; bpm: number; notes: [number, number][] }
const deck: [number, number][] = [[79, 1.5], [77, 0.5], [76, 1], [74, 1], [72, 1], [74, 1], [76, 1], [72, 1], [74, 0.5], [76, 0.5], [77, 0.5], [74, 0.5], [76, 1.5], [74, 0.5], [72, 1], [71, 1], [72, 2]];
const wence: [number, number][] = [[67, 1], [67, 1], [67, 1], [69, 1], [67, 1], [67, 1], [62, 2], [64, 1], [62, 1], [64, 1], [66, 1], [67, 2], [67, 2]];
const rest: [number, number][] = [[64, 1], [71, 1], [71, 1], [69, 1], [67, 1], [66, 1], [64, 1], [62, 1], [64, 1], [66, 1], [67, 1], [69, 1], [71, 3]];
export const CAROLS: Carol[] = [
  { id: 'jingle', name: 'Jingle Bells', bpm: 168, notes: [[64, 1], [64, 1], [64, 2], [64, 1], [64, 1], [64, 2], [64, 1], [67, 1], [60, 1.5], [62, 0.5], [64, 4], [65, 1], [65, 1], [65, 1.5], [65, 0.5], [65, 1], [64, 1], [64, 1], [64, 1], [64, 1], [62, 1], [62, 1], [64, 1], [62, 2], [67, 2],
    [64, 1], [64, 1], [64, 2], [64, 1], [64, 1], [64, 2], [64, 1], [67, 1], [60, 1.5], [62, 0.5], [64, 4], [65, 1], [65, 1], [65, 1.5], [65, 0.5], [65, 1], [64, 1], [64, 1], [64, 1], [67, 1], [67, 1], [65, 1], [62, 1], [60, 4]] },
  { id: 'wenceslas', name: 'Good King Wenceslas', bpm: 132, notes: [...wence, ...wence, [74, 1], [72, 1], [71, 1], [69, 1], [71, 1], [69, 1], [67, 2], [64, 1], [62, 1], [64, 1], [66, 1], [67, 2], [67, 2], [62, 1], [62, 1], [64, 1], [66, 1], [67, 1], [67, 1], [69, 2], [74, 1], [72, 1], [71, 1], [69, 1], [67, 2], [72, 2], [67, 4]] },
  { id: 'holly', name: 'The Holly and the Ivy', bpm: 126, notes: [[67, 1], [67, 0.5], [67, 0.5], [67, 1], [76, 1], [74, 1], [71, 1.5], [67, 0.5], [67, 0.5], [67, 0.5], [67, 1], [76, 1], [74, 3], [74, 0.5], [72, 0.5], [71, 0.5], [69, 0.5], [67, 1], [71, 0.5], [71, 0.5], [64, 0.5], [64, 0.5], [62, 1], [67, 0.5], [69, 0.5], [71, 0.5], [72, 0.5], [71, 1], [69, 1], [67, 3]] },
  { id: 'deck', name: 'Deck the Hall', bpm: 150, notes: [...deck, ...deck, [79, 1.5], [77, 0.5], [76, 1], [74, 1], [72, 1], [74, 1], [76, 1], [72, 1], [81, 0.5], [81, 0.5], [81, 0.5], [81, 0.5], [79, 1.5], [77, 0.5], [76, 1], [74, 1], [72, 3]] },
  { id: 'restye', name: 'God Rest You Merry', bpm: 144, notes: [...rest, ...rest, [71, 1], [72, 1], [69, 1], [71, 1], [72, 1], [74, 1], [76, 1], [71, 1], [69, 1], [67, 1], [64, 1], [66, 1], [67, 1], [69, 3], [67, 1], [69, 1], [71, 2], [72, 1], [71, 1], [71, 1], [69, 1], [67, 1], [66, 1], [64, 4]] },
];
/** Which of the four bells each note's on: the tune's own shape, low to high, and never the same bell for a different note next to it. */
export function carolLanes(c: Carol): number[] {
  const all = [...new Set(c.notes.map((n) => n[0]))].sort((a, b) => a - b);
  const out: number[] = [];
  c.notes.forEach(([m], i) => {
    let lane = Math.min(3, Math.floor((all.indexOf(m) / all.length) * 4));
    if (i && m !== c.notes[i - 1][0] && lane === out[i - 1]) lane = m > c.notes[i - 1][0] ? Math.min(3, lane + 1) : Math.max(0, lane - 1);
    out.push(lane);
  });
  return out;
}

/** The presents under the great fir: one a day, and your first visit gets the first whatever the date is. */
export const PRESENTS: { items: [string, number][]; says: string }[] = [
  { items: [['roast_chestnuts', 3], ['frost_penny', 5]], says: 'A twist of chestnuts, still warm. The label says FOR WHOEVER COMES FIRST.' },
  { items: [['frost_penny', 12]], says: 'A stocking with a dozen pennies in the toe, and an orange somebody has already eaten.' },
  { items: [['costume_jumper', 1]], says: 'A jumper. It has a deer on it, or possibly a dog. It was meant kindly.' },
  { items: [['furn_x_parcels', 1]], says: 'You unwrap it and it\'s more parcels.' },
  { items: [['mince_pie', 3]], says: 'Three mince pies in a clean cloth, with a note: DON\'T COUNT THEM, THERE WERE FOUR.' },
  { items: [['frost_penny', 20]], says: 'It rattles. It\'s very good at rattling. Twenty pennies.' },
  { items: [['furn_x_sledge', 1]], says: 'You could tell it was a sledge. Nobody has ever wrapped a sledge so it didn\'t look like a sledge.' },
  { items: [['gingerbread', 3], ['frost_penny', 10]], says: 'Gingerbread people. One has your hair.' },
  { items: [['dye_firgreen', 1], ['mulled_posset', 1]], says: 'A little pot of green, sealed with wax, and something hot to go with it.' },
  { items: [['furn_x_globe', 1]], says: 'You shake it before you\'ve got the paper off, and there\'s a snowstorm.' },
  { items: [['frost_penny', 30]], says: 'It\'s heavy for its size, and it isn\'t a brick. You checked.' },
  { items: [['mount_reindeer', 1]], says: 'The last label only says LOOK BEHIND YOU. There\'s a reindeer, and she\'s eating the ribbon.' },
];
/** And once you've had all twelve. */
export const PRESENT_AFTER: [string, number][] = [['frost_penny', 8]];

/** The toymaker's runaways (data/content/frostground.ts): where each has got to, and which way it was walking when it ran down. */
export const TOYS: { id: string; kind: 'drummer' | 'goose' | 'bear'; x: number; z: number; ry: number }[] = [
  { id: 'xtDrummer', kind: 'drummer', x: 230.4, z: 194.6, ry: -Math.PI / 2 },
  { id: 'xtGoose', kind: 'goose', x: 219.5, z: 189.4, ry: -Math.PI / 2 },
  { id: 'xtBear', kind: 'bear', x: 206.5, z: 195.5, ry: -2.2 },
];
/** Hepzibah Trundle's door, on the west bank, and the bench where she's lined them up with their faces to the wall. */
export const HEPZIBAH = { at: [201.4, 198.2] as [number, number], face: [201.4, 194] as [number, number], bench: [203.6, 199.2] as [number, number] };

const food = (id: string, name: string, a: string, heal: number, buff: ItemDef['buff'], desc: string, stats: string): ItemDef =>
  ({ id, name, kind: 'food', rarity: 'uncommon', stack: true, value: 4, icon: { shape: 'bread', a }, heal, buff, desc, stats });
const costume = (id: string, name: string, a: string, b: string, desc: string): ItemDef =>
  ({ id: 'costume_' + id, name, kind: 'collectible', rarity: 'epic', stack: false, value: 0, icon: { shape: 'chest', a, b }, desc, costume: id, stats: 'Use it to add it to your wardrobe for good, and wear it at once if you like (/costume changes or takes it off later). It goes over your clothes and armour; looks only.' });
const decor = (id: string, name: string, a: string, b: string, desc: string): ItemDef =>
  ({ id: 'furn_' + id, name, kind: 'collectible', rarity: 'uncommon', stack: true, value: 0, icon: { shape: 'log', a, b }, desc, furn: { model: id }, stats: 'Furniture: set it down in a house of your own' });

/** The fair's own things (merged into ITEMS through data/content/frostground.ts). */
export const FROST_ITEMS: ItemDef[] = [
  food('mince_pie', 'Mince pie', '#c8904a', 50, { slot: 'food', hp: 0.08, mins: 30 }, 'Short crust, a star on the lid, and more brandy than the baker will admit to.', 'Restores 50 health; 8% more health for 30 minutes.'),
  food('gingerbread', 'Gingerbread', '#a8622a', 45, { slot: 'food', regen: 0.15, mins: 30 }, 'Cut in the shape of a person, iced by a child. Most people start with the feet.', 'Restores 45 health; stamina back 15% faster for 30 minutes.'),
  { id: 'mulled_posset', name: 'Hot posset', kind: 'food', rarity: 'uncommon', stack: true, value: 5, icon: { shape: 'gel', a: '#e8d0a0', b: '#b0202a' }, heal: 30, buff: { slot: 'drink', power: 0.05, hp: 0.05, mins: 12 }, desc: 'Milk, honey, ale and nutmeg out of the pan by the pond. It\'s for the cold. Everyone says so.', stats: 'Restores 30 health; blows 5% harder and 5% more health for 12 minutes.' },
  { id: 'dye_firgreen', name: 'Fir green dye', kind: 'collectible', rarity: 'rare', stack: false, value: 0, icon: { shape: 'gel', a: '#24482f' }, desc: 'The dark green at the middle of the tree, where the lights don\'t reach.', dye: { color: '#24482f', name: 'Fir green' }, stats: 'Use it to add this colour to your wardrobe for good: every cloth, trim, cloak and hat swatch in Change look.' },
  costume('fatherxmas', 'Father Christmas\'s coat', '#b0202a', '#f4f8fc', 'Red wool, white fleece and a belt with a lot of holes in it. Whoever wears it is asked for things all day.'),
  costume('toysoldier', 'Toy soldier costume', '#b0202a', '#e0b040', 'Scarlet, with brass buttons painted on. The trick is not to bend your knees.'),
  costume('snowfolk', 'Snowman costume', '#f4f8fc', '#e87a2a', 'Quilted fleece, three coal buttons and a carrot on a string. Warm as toast, and nobody believes you.'),
  costume('jumper', 'The jumper', '#2f5a3a', '#f4f8fc', 'Knitted by somebody\'s aunt from a picture somebody described to her. You have to wear it at least once.'),
  decor('x_tree', 'Christmas tree', '#2f5a3a', '#ffd870', 'A fir in a pot, dressed and lit, with a few parcels round the foot of it. Drops needles till March.'),
  decor('x_mantel', 'Stockings on a chimneypiece', '#8a5a48', '#b0202a', 'A brick chimneypiece with the fire lit, greenery along the shelf and four stockings. The third one is optimistic.'),
  decor('x_snowman', 'Indoor snowman', '#f4f8fc', '#1c1a1c', 'Packed wool on a stand, so he keeps. People will tell you there\'s a snowman in your house.'),
  decor('x_soldier', 'Wooden soldier', '#b0202a', '#e0b040', 'As tall as a child and painted for parade. The jaw works. Keep fingers out of it.'),
  decor('x_deer', 'Willow deer', '#8a6238', '#ffd890', 'Woven at the ford from last year\'s withies and wound with lights.'),
  decor('x_sledge', 'Laden sledge', '#8a2a22', '#e0b040', 'A child\'s sledge with somebody\'s Christmas tied on it.'),
  decor('x_parcels', 'Pile of parcels', '#b0202a', '#2f5a3a', 'Nine parcels, all empty. They\'re for the look of the thing.'),
  decor('x_globe', 'Snow globe', '#cfe8f4', '#e0b040', 'A blown-glass ball on a turned stand. It has the great fir in it, a house, and a snowman no bigger than your thumb.'),
  { id: 'mount_reindeer', name: 'Frostfair reindeer', kind: 'collectible', rarity: 'epic', stack: false, value: 0, icon: { shape: 'shoe', a: '#8a6a4e', b: '#b0202a' }, mount: { coat: '#8a6a4e', mane: '#e8e0d4', cloth: '#b0202a', glow: true, breed: 'elk' }, desc: 'Came down with the first snow and stopped at the fair for the carrots. She goes no faster than a horse. She just looks as if she could.', stats: 'A festival mount. Use it, or press G, to ride. Every mount keeps the same pace.' },
  { id: 'pet_windup_goose', name: 'Trundle\'s wind-up goose', kind: 'collectible', rarity: 'epic', stack: false, value: 0, icon: { shape: 'bag', a: '#f0ece0', b: '#e0b040' }, pet: 'windup_goose', desc: 'He carved it and she made it go. Nineteen turns of the key and it\'ll follow you to the sea. It bites, a bit. Hepzibah says that\'s how you know it\'s a goose.', stats: 'Use it to add it to your pets for good. Change pets under Pet with Change look.' },
];
