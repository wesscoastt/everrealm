import type { DialogueTree, GameApi } from '../../game/api';
import type { Appearance } from '../../entities/humanoid';
import type { ItemDef } from '../items';
import type { NpcDef } from '../npcs';
import type { ShopDef } from '../shops';
import type { Readable, RegionContent } from './types';

// VERANDAH AIRPORT (the owner's joke, 2026-11-05: "where flying mounts are bought"), and the tables outside the Arena.
//
// Jory Tamblyn runs the Airport. It has a field, a windsock, a board of departures and three griffins, and nothing has ever departed:
// they'll only take a rider over Serra (data/flight.ts). He sells them anyway, to people who are going there. The Arena's tables are
// Loveday Pender's, who does pasties, and Cubby Roe's, who'll sell you what the last loser had.

const look = (o: Partial<Appearance>): Appearance => ({ skin: '#d8a884', hair: '#6a4a2e', eyes: '#4a5a6a', trousers: '#3a3430', boots: '#2a1e14', trim: '#e8dcc0', ...o }) as Appearance;

/** Where he stands, the board, the birds and the strip they run up: the flat field north of the big house (world/sites.ts, 'ver-airport', puts up the rest). */
export const AIRPORT = { man: [-3078.5, 2362.5] as [number, number], face: [-3079, 2368] as [number, number], y: 24, board: { x: -3074.5, z: 2363.5 }, waits: [-3069.5, 2364.5] as [number, number], birds: [[-3064, 2358], [-3057, 2357], [-3051, 2359]] as [number, number][], strip: { x: -3068, z: 2353, len: 38 } };
/** The Arena's terrace: the owner's own stand and tables, with a cook in it, and Cubby's stall across from her (site 'ver-arena-tables'). */
export const ARENA_TABLES = { pasties: [-3211.5, 2238.5] as [number, number], pawn: [-3196.5, 2248.5] as [number, number], hob: [-3205.5, 2249.5] as [number, number], y: 36 };

const jory: DialogueTree = {
  start: (g) => (g.flag('airportMet') ? 'again' : 'a'),
  nodes: {
    a: { text: 'Welcome to Verandah Airport. Have you anything to declare? No? Nobody ever has. I’ve a drawer for it and everything.', effect: (g) => { g.setFlag('airportMet'); }, options: [
      { text: 'What’s an airport?', next: 'a1' },
      { text: 'When’s the next flight?', next: 'a2' },
      { text: 'What have you got for sale?', effect: (g) => g.openShop('airport') },
    ] },
    a1: { text: 'It’s like a port, only you miss the water. My lord named it. He laughed for about a week. Then he gave me a hat and a field, and nobody’s told me to stop.', next: 'a2' },
    a2: { text: 'Everything’s delayed. They’re lovely flyers, griffins, but they won’t carry a soul till they can smell Serra. North of the shoals they’ll walk. They’ll trot, if there’s fish.', next: 'a3' },
    a3: { text: 'So you buy one here, you ride it like a horse, and you take the ship. Then you’ve the only griffin on the boat that’s never been late.', options: [
      { text: 'Let’s see them, then.', effect: (g) => g.openShop('airport') },
      { text: 'Who’d teach me to fly it?', next: 'a4' },
      { text: 'I’ll walk.' },
    ] },
    a4: { text: (g: GameApi) => (g.flag('skyward') ? 'You’ve been up already. You’ve got the look. People who’ve been up keep checking where the edge of things is.' : 'Truus Bakker, at the eyrie above Stair, over in Serra. She’s taught everybody who’s any good. Tell her we’re running to time.') },
    again: { text: 'Boarding shortly. It’s been shortly since the harvest. What can I do for you?', options: [
      { text: 'What have you got for sale?', effect: (g) => g.openShop('airport') },
      { text: 'Who’d teach me to fly it?', next: 'a4' },
      { text: 'Has anything ever left?', next: 'b1' },
      { text: 'Safe travels, Jory.' },
    ] },
    b1: { text: 'A hat did, in the big wind. I put it on the board. DEPARTED. I stood and looked at that for an hour.' },
  },
};

const loveday: DialogueTree = { start: () => 'a', nodes: { a: { text: 'Sit anywhere that’s dry. Pasties are hot, the cider isn’t. If you’re fighting, eat after. I’ve told them all, and I’ve mopped up after the ones who knew better.', options: [
  { text: 'What have you got?', effect: (g) => g.openShop('arena_food') },
  { text: 'Who’s good at the moment?', next: 'b' },
  { text: 'I’ll sit down.' },
] }, b: { text: 'I don’t watch the fighting. I watch who comes out hungry. It’s the winners who can’t eat, you know. They sit there looking at their hands.' } } };
const ysella: DialogueTree = { start: (g) => (g.flag('ysellaMet') ? 'c' : 'a'), nodes: {
  a: { text: 'Are you for the Callis flight? I’m for the Callis flight. I came early, to be sure of a seat.', effect: (g) => { g.setFlag('ysellaMet'); }, options: [{ text: 'How early?', next: 'b' }, { text: 'There’s a ship to Callis, you know.', next: 'b2' }, { text: 'Good luck.' }] },
  b: { text: 'April.' },
  b2: { text: 'I get seasick.' },
  c: { text: (g) => (g.flag('skyward') ? 'He says you’ve been up. Is there a window seat? Don’t tell me. I like to have something to look forward to.' : 'No news. He brings me tea, and tells me it’s been delayed, and he’s always so sorry. It’s the best holiday I’ve had.') },
} };
const hob: DialogueTree = { start: (g) => (Number(g.flag('n:bouts') ?? 0) > 0 ? 'w' : 'a'), nodes: {
  a: { text: 'I’ve packed it in. Fighting. That was my last one. I’ve sold my gloves and everything.', options: [{ text: 'How did it go?', next: 'b' }, { text: 'To Cubby?', next: 'c' }, { text: 'I bought these. They’ve your name in.', next: 'g', cond: (g) => g.count('hob_gloves') > 0 }, { text: 'Well done, Hob.' }] },
  w: { text: 'I saw you on the sand. You keep your left down. I’d show you, only I’ve packed it in.', options: [{ text: 'Your last fight?', next: 'b' }, { text: 'You sold Cubby your gloves?', next: 'c' }, { text: 'I bought these. They’ve your name in.', next: 'g', cond: (g) => g.count('hob_gloves') > 0 }, { text: 'I’ll watch my left.' }] },
  b: { text: 'I lost to a baker. She was very nice about it. She said I’d good shoulders, and did I want work.' },
  g: { text: 'You never. You did. Oh, feel that, they’re still warm from the table. Are you sure?', options: [{ text: 'They’re yours.', effect: (g) => { g.take('hob_gloves', 1); if (!g.flag('hobGloves')) { g.addMarks(25); g.addXp('melee', 260); } g.setFlag('hobGloves', Number(g.flag('hobGloves') ?? 0) + 1); }, next: 'g2' }, { text: 'On second thoughts, I like them.' }] },
  g2: { text: (g) => (Number(g.flag('hobGloves') ?? 0) > 1 ? 'Again! I only sold them because I was sure. Right. Thursday. Put me down for Thursday.' : 'I’m not fighting, mind. I’ll only put them on. Who’s on, Thursday?') },
  c: { text: 'He gave me six marks. They were lovely gloves. I’ve been over to look at them twice.' },
} };
const cubby: DialogueTree = { start: () => 'a', nodes: { a: { text: 'Everything on this table was somebody’s lucky something. I don’t say how lucky. Have a look, pick it up, it’s all been cleaned.', options: [
  { text: 'Let’s see it.', effect: (g) => g.openShop('arena_goods') },
  { text: 'Where’d you get it?', next: 'b' },
  { text: 'Good day.' },
] }, b: { text: 'They sell it me on the way out. “I’m done with fighting, Cubby.” Then they’re back on Thursday, and I sell it them again. I’ve had one pair of gloves nine times.' } } };

export const FLYERS = [
  { id: 'mount_griffin_copper', name: 'Airport griffin', breed: 'griffin' as const, coat: '#b8743e', mane: '#7ab8a4', cloth: '#f0ece4', desc: 'Copper, going green at the feathers, like everything on Verandah that’s left out. It has a luggage label on, and won’t have it off.' },
  { id: 'mount_gull_tripper', name: 'Day-trip gull', breed: 'gull' as const, coat: '#f6f4ee', mane: '#c83a2a', cloth: '#f0ece4', desc: 'Red and white in the wing, to match the windsock. It’ll carry you over the sea or take the food out of your hand, and it doesn’t see why it should choose.' },
];
const items: ItemDef[] = [
  ...FLYERS.map((m) => ({ id: m.id, name: m.name, kind: 'collectible', rarity: 'epic', stack: false, value: 0, icon: { shape: 'shoe', a: m.coat, b: m.cloth }, mount: { coat: m.coat, mane: m.mane, cloth: m.cloth, breed: m.breed }, desc: m.desc, stats: 'From: Jory Tamblyn, at Verandah Airport. Use it, or press G, to ride. It flies, in Serra, once you’ve been taught to at the eyrie above Stair.' } as unknown as ItemDef)),
];

items.push({ id: 'hob_gloves', name: 'Lucky gloves', kind: 'collectible', rarity: 'uncommon', stack: false, value: 6, icon: { shape: 'gloves', a: '#8a5a34', b: '#c8a050' }, desc: 'Good brown leather, worn at the knuckle. H. TREEN is inked inside the cuff, crossed out, and inked in again. Nine times.' } as unknown as ItemDef);

const readables: Record<string, Readable> = {
  airportBoard: { title: 'Departures', body: (g) => `VERANDAH AIRPORT\nDEPARTURES\n\nSTAIR . . . . . . DELAYED (griffin asleep)\nCALLIS . . . . . DELAYED (griffin won’t)\nANSBURY . . . . . DELAYED (griffin has seen a rabbit)\nMY HAT . . . . . . DEPARTED\n\nARRIVALS\n\n${g.flag('skyward') ? 'You. On foot. You of all people.' : 'You. On foot.'}\n\nPassengers are asked not to feed the staff.` },
};

const who = (id: string, name: string, title: string, lk: Appearance, p: [number, number], to: [number, number], y: number, barks: string[]): NpcDef => ({ id, name, title, look: lk, schedule: [{ from: 0, to: 24, at: p, face: to, anim: 'idle', y }], barks }) as NpcDef;

export const AIRPORT_CONTENT: RegionContent = {
  id: 'airport', items, readables,
  npcs: [
    who('air_jory', 'Jory Tamblyn', 'Runs the Airport', look({ hair: '#a8623a', hairStyle: 1, facial: 1, tunic: '#2a4a6a', trim: '#e0b850', hat: 'cap', hatColor: '#2a4a6a', trousers: '#2a2a34', build: 0.95, age: 0.35 }), AIRPORT.man, AIRPORT.face, AIRPORT.y, ['Boarding shortly.', 'Mind the wings. Mind the other end, as well.', 'All departures are delayed.']),
    who('arn_loveday', 'Loveday Pender', 'Pasties, by the Arena', look({ frame: 'f', skin: '#c88a66', hair: '#3a2418', hairStyle: 3, tunic: '#8a4a3a', apron: true, lashes: true, build: 1.12, age: 0.5 }), ARENA_TABLES.pasties, [-3211, 2246], ARENA_TABLES.y, ['Hot pasties! Eat after, not before!', 'That table’s dry.']),
    who('air_ysella', 'Ysella Nance', 'Waiting for a flight', look({ frame: 'f', skin: '#e8c0a0', hair: '#b8b0a8', hairStyle: 5, tunic: '#6a5a7a', trim: '#e8dcc0', hat: 'wide', hatColor: '#d8c8a0', cape: '#4a5a6a', age: 0.72 }), AIRPORT.waits, [-3064, 2356], AIRPORT.y, ['Was that ours?', 'I’ve my sandwiches, if it’s a long one.', 'They all look very well.']),
    who('arn_hob', 'Hob Treen', 'Has packed it in', look({ skin: '#c88a66', hair: '#3a2418', hairStyle: 2, facial: 2, tunic: '#7a3a2a', trim: '#3a2a20', build: 1.15, age: 0.3 }), ARENA_TABLES.hob, [-3200, 2249], ARENA_TABLES.y, ['That was my last one. Definitely.', 'Did you see the gloves? On his table?']),
    who('arn_cubby', 'Cubby Roe', 'Second-hand luck', look({ skin: '#e2b894', hair: '#9a948c', hairStyle: 0, facial: 3, tunic: '#5a5a3a', trim: '#c8a050', hat: 'cap', hatColor: '#4a3a2a', build: 1.05, age: 0.66 }), ARENA_TABLES.pawn, [-3204, 2248], ARENA_TABLES.y, ['Lucky gloves! Nine careful owners!', 'One man’s last fight.']),
  ],
  dialogue: { air_jory: jory, arn_loveday: loveday, arn_cubby: cubby, air_ysella: ysella, arn_hob: hob },
  shops: {
    airport: { id: 'airport', name: 'Verandah Airport', owner: 'air_jory', stock: [{ item: 'mount_griffin_copper', price: 18000 }, { item: 'mount_gull_tripper', price: 16000 }, { item: 'feather_token', price: 60 }], buyRate: () => 0.3, footer: () => 'Fliers fly in Serra, once you’ve been taught at the eyrie above Stair' } as ShopDef,
    arena_food: { id: 'arena_food', name: 'Loveday’s tables', owner: 'arn_loveday', stock: [{ item: 'mutton_pie', price: 11 }, { item: 'leek_pie', price: 9 }, { item: 'bread_cheese', price: 4 }, { item: 'hollin_cider', price: 4 }, { item: 'mulled_cider', price: 5 }], buyRate: () => 0.2, footer: () => 'Eat after' } as ShopDef,
    arena_goods: { id: 'arena_goods', name: 'Second-hand luck', owner: 'arn_cubby', stock: [{ item: 'hob_gloves', price: 48 }, { item: 'tonic_vigour', price: 60 }, { item: 'draught_wind', price: 60 }], buyRate: () => 0.55, footer: () => 'Cubby pays a little over half for anything, and asks no questions' } as ShopDef,
  },
  things: [{ id: 'airportBoard', x: AIRPORT.board.x, z: AIRPORT.board.z, y: AIRPORT.y, label: 'Read the departures', radius: 2.6, read: 'airportBoard' }],
};
