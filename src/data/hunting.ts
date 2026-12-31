import type { ItemDef } from './items';
import type { EnemyDef, EnemyType } from './gameplay';
import type { CreatureKind, Palette } from '../entities/creatures';
import type { RegionId } from '../world/terrain';

// Hunting (owner 2026-12-31: "Build it"). The deer, hares and goats of the realm are game: they hear you coming and run,
// they don't fight, and what you get is what you skin (game/Hunting.ts). Get close (sneaking halves how far off they
// notice you), make it one clean blow, and the hide's whole; chase one half across the county hacking at it, and it isn't.
// Hunting is a skill like Mining: each country's game wants a level to skin well, and the leather it makes is worked at a
// joiner's bench into the coats below. In each of twelve countries there's a trophy beast as well: a trail to find and
// follow, the same one for everybody, and one of a new beast's every day.

export type QuarryId = 'q_rabbit' | 'q_hare' | 'q_roe' | 'q_fallow' | 'q_fendeer' | 'q_red' | 'q_hill' | 'q_goat' | 'q_whitehare' | 'q_keydeer' | 'q_ibex' | 'q_elk' | 'q_reindeer' | 'q_gazelle' | 'q_grey' | 'q_shag' | 'q_sallow';
export type TrophyBeastId = 'tb_crooked' | 'tb_parson' | 'tb_hollytree' | 'tb_puddle' | 'tb_whitehart' | 'tb_steeple' | 'tb_candle' | 'tb_oldgold' | 'tb_bellwether' | 'tb_needle' | 'tb_mourner' | 'tb_withy';

export interface Quarry {
  id: QuarryId; name: string; level: number; xp: number;
  hide: string; hides: number; meat?: string; meats?: number; antler?: boolean;
  model: CreatureKind; pal: Palette; scale: number;
  /** How far off it notices somebody walking up (half that if they're sneaking, half as much again at a run), and how fast it goes. */
  ear: number; speed: number;
  hp: number;
}
const Q = (id: QuarryId, name: string, level: number, xp: number, hide: string, hides: number, meat: string, meats: number, model: CreatureKind, pal: Palette, scale: number, ear: number, speed: number, hp: number, antler = false): Quarry =>
  ({ id, name, level, xp: xp * 3, hide, hides, meat, meats, antler, model, pal, scale, ear, speed, hp });

export const QUARRY: Quarry[] = [
  Q('q_rabbit', 'Rabbit', 1, 22, 'rabbit_pelt', 1, 'raw_rabbit', 1, 'rabbit', {}, 1, 8, 6.4, 0.25),
  Q('q_roe', 'Roe deer', 1, 40, 'deerskin', 1, 'raw_venison', 1, 'deer', { a: '#a8723e', breed: 'roe' }, 0.9, 13, 7.4, 0.6, true),
  Q('q_hare', 'Brown hare', 6, 45, 'rabbit_pelt', 2, 'raw_rabbit', 1, 'rabbit', { a: '#8a6a48', b: '#c8b090' }, 1.35, 11, 7.6, 0.3),
  Q('q_fallow', 'Fallow deer', 10, 62, 'deerskin', 2, 'raw_venison', 1, 'deer', { a: '#b88a58', b: '#f0e4cc', breed: 'fallow' }, 1, 14, 7.6, 0.75, true),
  Q('q_fendeer', 'Fen deer', 14, 70, 'deerskin', 2, 'raw_venison', 1, 'deer', { a: '#7a5a3a', b: '#c0a888', breed: 'roe' }, 0.75, 15, 7.8, 0.55),
  Q('q_red', 'Red deer', 18, 85, 'deerskin', 3, 'raw_venison', 2, 'deer', { a: '#9a4e2a', b: '#e0c8a0', breed: 'stag' }, 1.12, 15, 7.7, 0.95, true),
  Q('q_hill', 'Hill deer', 26, 110, 'hart_hide', 1, 'raw_venison', 2, 'deer', { a: '#6e5440', b: '#c8b8a0', breed: 'stag' }, 1.15, 16, 7.8, 1, true),
  Q('q_goat', 'Clinker goat', 34, 130, 'hart_hide', 2, 'raw_venison', 1, 'deer', { a: '#4a4440', b: '#8a8078', c: '#2a2420', breed: 'ibex' }, 0.95, 15, 7.8, 0.9),
  Q('q_whitehare', 'White hare', 36, 125, 'hart_hide', 1, 'raw_rabbit', 2, 'rabbit', { a: '#eef2f4', b: '#d8e0e6' }, 1.4, 13, 8, 0.35),
  Q('q_keydeer', 'Key deer', 40, 145, 'hart_hide', 2, 'raw_venison', 1, 'deer', { a: '#c08a54', b: '#f4e8d0', breed: 'roe' }, 0.68, 14, 7.9, 0.6),
  Q('q_ibex', 'Quarry ibex', 46, 165, 'hart_hide', 3, 'raw_venison', 1, 'deer', { a: '#b09468', b: '#efe2c4', c: '#5a4a38', breed: 'ibex' }, 1.05, 16, 7.9, 1),
  Q('q_elk', 'Amber elk', 52, 190, 'elk_hide', 1, 'raw_venison', 3, 'deer', { a: '#6a4426', b: '#b08a5a', breed: 'elk' }, 1.45, 15, 7.7, 1.5, true),
  Q('q_reindeer', 'Reindeer', 58, 205, 'elk_hide', 2, 'raw_venison', 2, 'deer', { a: '#8a7c6c', b: '#efeae0', breed: 'elk' }, 1.15, 15, 7.8, 1.1, true),
  Q('q_gazelle', 'Glass gazelle', 68, 235, 'pale_hide', 1, 'raw_venison', 1, 'deer', { a: '#d8c49a', b: '#fbf6e8', c: '#2a2420', breed: 'gazelle' }, 0.9, 18, 8.3, 0.7),
  Q('q_grey', 'Grey hart', 75, 255, 'pale_hide', 1, 'raw_venison', 2, 'deer', { a: '#8c8c90', b: '#d4d4d6', breed: 'stag' }, 1.15, 17, 8, 1.1, true),
  Q('q_shag', 'Shag stag', 80, 270, 'pale_hide', 2, 'raw_venison', 2, 'deer', { a: '#4a3a30', b: '#8a7460', breed: 'elk' }, 1.35, 16, 7.9, 1.4, true),
  Q('q_sallow', 'Sallow stag', 86, 290, 'pale_hide', 2, 'raw_venison', 2, 'deer', { a: '#7a7a58', b: '#d0d4a8', c: '#8aa05a', breed: 'stag' }, 1.2, 17, 8.1, 1.1, true),
];
export const QUARRY_OF = Object.fromEntries(QUARRY.map((q) => [q.id, q])) as Record<QuarryId, Quarry>;

/** What there is to hunt in each country: the first is the commonest. (Nothing on the Forgotten Kingdom, and nothing in a town.) */
export const REGION_GAME: Partial<Record<RegionId, QuarryId[]>> = {
  greenwake: ['q_roe', 'q_rabbit', 'q_roe'], crownroad: ['q_fallow', 'q_rabbit', 'q_hare'], brambledeep: ['q_red', 'q_red', 'q_rabbit'], verandah: ['q_hare', 'q_fallow', 'q_rabbit'],
  redstone: ['q_hare'], starfall: ['q_hill'], gannet: ['q_hare', 'q_rabbit'], wrath: ['q_fendeer', 'q_hare'], tolmen: ['q_hill', 'q_hill', 'q_hare'], inkholm: ['q_rabbit', 'q_hare'],
  kell: ['q_goat'], sickle: ['q_whitehare'], keys: ['q_keydeer'], glades: ['q_keydeer', 'q_keydeer', 'q_hare'], amberwold: ['q_elk', 'q_elk', 'q_hare'], bright: ['q_ibex', 'q_hare'], sunder: ['q_ibex', 'q_reindeer'],
  vikings: ['q_reindeer'], glassflats: ['q_gazelle'], greywaste: ['q_grey'], held: ['q_shag'], debatable: ['q_reindeer', 'q_hare'],
  shingle: ['q_grey', 'q_hare'], sallow: ['q_sallow', 'q_sallow', 'q_hare'], hill: ['q_sallow', 'q_hare'], shelves: ['q_shag', 'q_goat'], cane: ['q_hare', 'q_sallow'], pitch: ['q_sallow'], burnt: ['q_goat'],
};

/** Follow it here, a day at a time. `type` is its creature; `head` what's mounted on the wall after. */
export interface TrophyBeast {
  id: TrophyBeastId; name: string; region: RegionId; level: number; of: QuarryId; pal: Palette; scale: number;
  /** What the first sign says when you kneel by it, and what they tell of it. */
  sign: string; tale: string; mount: [string, string];
}
const T = (id: TrophyBeastId, name: string, region: RegionId, level: number, of: QuarryId, pal: Palette, scale: number, sign: string, tale: string, mount: [string, string]): TrophyBeast => ({ id, name, region, level, of, pal, scale, sign, tale, mount });
export const TROPHY_BEASTS: TrophyBeast[] = [
  T('tb_crooked', 'Crooked Tom', 'greenwake', 1, 'q_roe', { a: '#c08848', b: '#f4e8d0', breed: 'stag' }, 1.25, 'One of these prints is turned in. He limps on the near fore.', 'He’s been in every kitchen garden from Hollin Ford to the Lantern. He limps when he’s watched.', ['Crooked Tom, mounted', 'He looks pleased with himself. He’s earned it.']),
  T('tb_parson', 'The Parson', 'crownroad', 10, 'q_fallow', { a: '#1e1c1c', b: '#f4f0e8', breed: 'fallow' }, 1.35, 'Black hair on the thorn, and one white one.', 'A black buck with a white collar. He stands on the church path on Sundays, and nobody likes to push past.', ['The Parson, mounted', 'Black, with the white collar. People lower their voices in front of him.']),
  T('tb_hollytree', 'Holly Tree', 'brambledeep', 18, 'q_red', { a: '#7a3a20', b: '#c8a880', c: '#5a6a3a', breed: 'elk' }, 1.45, 'He’s rubbed this trunk down to the wood, higher than you can reach.', 'He went into the holly to scratch, eight winters back, and a good deal of it came away with him. It’s still growing.', ['Holly Tree, mounted', 'Water it at Midwinter. There’ll be berries.']),
  T('tb_puddle', 'Puddle', 'wrath', 14, 'q_fendeer', { a: '#5a4a3a', b: '#a89878', breed: 'stag' }, 1.2, 'These go straight into the water and come out the other side, forty yards on.', 'She’s been chased by every dog on the Levels. She waits in the reeds with her nose out until they go home.', ['Puddle, mounted', 'There was a frog in her ear. It’s been let go.']),
  T('tb_whitehart', 'The White Hart', 'starfall', 26, 'q_hill', { a: '#f4f2ec', b: '#ffffff', c: '#d8c8a0', breed: 'stag' }, 1.4, 'There’s frost in the print, and nowhere else.', 'There’s an inn named for him in every county. This is the actual one.', ['The White Hart, mounted', 'White from ears to feet. Eleven innkeepers have asked what you want for it.']),
  T('tb_steeple', 'Steeple', 'tolmen', 26, 'q_hill', { a: '#5a4a40', b: '#a89880', breed: 'elk' }, 1.5, 'The stride’s longer than you are.', 'You see the antlers first, over the hill, and think it’s a dead tree. Then it looks at you.', ['Steeple, mounted', 'You’ll need a higher ceiling.']),
  T('tb_candle', 'Candle Nan', 'kell', 34, 'q_goat', { a: '#2a2422', b: '#e86a2a', c: '#f0a040', breed: 'ibex' }, 1.4, 'The grass is singed where she’s lain.', 'She sleeps on the warm rock by the vents. The tips of her horns glow for an hour after she gets up.', ['Candle Nan, mounted', 'The horns stay warm. The cat’s been asleep on her since Tuesday.']),
  T('tb_oldgold', 'Old Gold', 'amberwold', 52, 'q_elk', { a: '#c88a2a', b: '#f0d8a0', c: '#f0b840', breed: 'elk' }, 1.75, 'A leaf’s stuck in the print. It’s been stood on so hard that it’s part of the ground.', 'He walks through the Amberwold in the autumn and you can’t see him. It’s always autumn in the Amberwold.', ['Old Gold, mounted', 'He goes with anything, so long as it’s orange.']),
  T('tb_bellwether', 'Bellwether', 'bright', 46, 'q_ibex', { a: '#efe2c4', b: '#ffffff', c: '#c8a050', breed: 'ibex' }, 1.45, 'You can hear a bell, a long way off. It stops when you do.', 'Somebody hung a bell on her when she was a kid. She’s learned to walk without ringing it.', ['Bellwether, mounted', 'The bell still works. It rings when someone lies.']),
  T('tb_needle', 'Needle', 'glassflats', 68, 'q_gazelle', { a: '#fbf6e8', b: '#ffffff', c: '#7ac8e8', breed: 'gazelle' }, 1.25, 'Four prints, then nothing for nine yards. Then four prints.', 'She’s run the Flats end to end between one bell and the next. There’s a man at Lattimer’s Halt who had a bet on it.', ['Needle, mounted', 'She’s looking at the door. She always will be.']),
  T('tb_mourner', 'The Mourner', 'greywaste', 75, 'q_grey', { a: '#5c5c64', b: '#e8e8ec', breed: 'elk' }, 1.55, 'He’s stood here a long while. The ground’s worn in four places.', 'He goes round the graves in the Greywaste, one at a time, and stands at each. Nobody’s told him it’s not his job.', ['The Mourner, mounted', 'It seemed wrong, afterwards. You keep fresh flowers under him.']),
  T('tb_withy', 'Withy Jack', 'sallow', 86, 'q_sallow', { a: '#6a7a44', b: '#d8e0a8', c: '#a8c870', breed: 'elk' }, 1.6, 'There are shoots coming up in the prints, in order of how old they are.', 'He’s half willow by now. In spring the birds nest in him, and he walks very carefully until June.', ['Withy Jack, mounted', 'He came into leaf in March. It’s a good spot for him, near the window.']),
];
export const TROPHY_OF = Object.fromEntries(TROPHY_BEASTS.map((t) => [t.id, t])) as Record<TrophyBeastId, TrophyBeast>;

/** As creatures: written at level 10 and met at yours, like everything else. They've no marks and give no Melee to speak of. */
const foe = (type: EnemyType, name: string, model: CreatureKind, palette: Palette, scale: number, hp: number, speed: number, ear: number, trophy = false): EnemyDef => ({
  type, name, model, palette, scale, level: 10, hp: Math.round(hp * 100), damage: 9, speed, aggro: 0, leash: 70, attack: 'charge', windup: 1.1, range: 5, cooldown: 2.6,
  game: { ear, bay: trophy || undefined }, xp: trophy ? 60 : 3, elite: trophy || undefined, loot: [], marks: [0, 0], respawn: 240,
});
export const QUARRY_FOES = Object.fromEntries([
  ...QUARRY.map((q) => [q.id, foe(q.id, q.name, q.model, q.pal, q.scale, q.hp, q.speed, q.ear)]),
  ...TROPHY_BEASTS.map((t) => { const q = QUARRY_OF[t.of]; return [t.id, foe(t.id, t.name, q.model, t.pal, t.scale, 5, q.speed, q.ear + 3, true)]; }),
]) as Record<QuarryId | TrophyBeastId, EnemyDef>;
export const isQuarry = (type: string): boolean => type.startsWith('q_') || type.startsWith('tb_');

// ---------------------------------------------------------------- What it gives
/** Its hide's whole when it went down without a chase: more of them, and a perfect one now and then. */
export const CLEAN = { hides: 1, perfect: 0.09, ragged: 0.015, xp: 1.5 };

const mat = (id: string, name: string, value: number, rarity: ItemDef['rarity'], shape: ItemDef['icon']['shape'], a: string, b: string | undefined, desc: string): ItemDef => ({ id, name, kind: 'material', rarity, stack: true, value, icon: { shape, a, b }, desc });
const food = (id: string, name: string, value: number, rarity: ItemDef['rarity'], a: string, heal: number, desc: string, buff?: ItemDef['buff'], stats?: string): ItemDef =>
  ({ id, name, kind: 'food', rarity, stack: true, value, icon: { shape: buff?.slot === 'drink' ? 'gel' : 'cooked', a, b: '#e8dcc0' }, heal, buff, desc, stats: stats ?? `Restores ${heal} health.` });

export const HUNT_ITEMS: ItemDef[] = [
  mat('rabbit_pelt', 'Rabbit pelt', 4, 'common', 'pelt', '#a89478', undefined, 'Soft, and about the size of your hand. You’ll want several.'),
  mat('deerskin', 'Deerskin', 9, 'common', 'pelt', '#a8723e', '#e8d4b4', 'Thin, strong, and it stretches the way you’d like it to.'),
  mat('hart_hide', 'Hart hide', 20, 'uncommon', 'pelt', '#6e5440', '#c8b8a0', 'Off the hill. Thicker than deerskin, with a lot of weather in it.'),
  mat('elk_hide', 'Elk hide', 34, 'uncommon', 'pelt', '#6a4426', '#b08a5a', 'It takes two people to fold.'),
  mat('pale_hide', 'Pale hide', 52, 'rare', 'pelt', '#cfc8b4', '#8c8c90', 'It takes whatever colour you show it and keeps it for good.'),
  mat('perfect_hide', 'Perfect hide', 120, 'epic', 'pelt', '#f0d8a0', '#c88a2a', 'Not a scar, not a thorn, not a tick. Tanners will tell you about the one they saw.'),
  mat('antler', 'Antler', 14, 'common', 'fang', '#d8c8a0', undefined, 'They drop them every winter and grow another pair. It must be nice.'),
  mat('raw_rabbit', 'Rabbit, dressed', 4, 'common', 'fish', '#d88a7a', '#f0c8b8', 'Ready for a pot. Small bones, so mind.'),
  mat('raw_venison', 'Venison', 9, 'common', 'fish', '#8a2e2a', '#d8a090', 'Dark, lean and better in three days than it is now.'),
  mat('leather', 'Leather', 24, 'common', 'pelt', '#8a5a32', '#5a3a22', 'Deerskin, oak bark and patience. Mostly patience.'),
  mat('hart_leather', 'Hart leather', 52, 'uncommon', 'pelt', '#6a4630', '#3a2418', 'It creaks for a week, and then it’s yours.'),
  mat('elk_leather', 'Elk leather', 88, 'uncommon', 'pelt', '#54341e', '#c88a4a', 'A knife skids on it. So does rain.'),
  mat('pale_leather', 'Pale leather', 130, 'rare', 'pelt', '#e0d8c4', '#a8a090', 'It’s cold to the touch until it knows you.'),
  // From the pot
  food('roast_rabbit', 'Roast rabbit', 9, 'common', '#b8743a', 35, 'On a stick, over a fire, with your sleeves on. That’s all there is to it.'),
  food('rabbit_stew', 'Rabbit stew', 18, 'common', '#9a5a2e', 55, 'Rabbit, wild garlic, and whatever else was in the pot.', { slot: 'food', regen: 0.15, mins: 30 }, 'Restores 55 health. Stamina comes back 15% faster for 30 minutes.'),
  food('venison_steak', 'Venison steak', 22, 'common', '#6a2e1e', 85, 'Hot pan, two minutes, turn it once, and leave it alone.'),
  food('venison_pie', 'Venison pie', 60, 'uncommon', '#c89048', 110, 'There’s a pastry antler on the lid. It’s for the cook.', { slot: 'food', hp: 0.12, mins: 45 }, 'Restores 110 health. 12% more health for 45 minutes.'),
  food('hunters_pot', 'Hunter’s pot', 95, 'rare', '#7a3a24', 140, 'Venison, rabbit, chanterelles and a night’s patience. It feeds four or one hunter.', { slot: 'food', hp: 0.1, power: 0.04, mins: 45 }, 'Restores 140 health. 10% more health and 4% harder blows for 45 minutes.'),
  // Trophies for the wall
  ...([['roe', 'Buck’s head, mounted', 'roe', '#a8723e', '#6a5038', 'Not a famous one. He was only having his breakfast.'], ['stagh', 'Stag’s head, mounted', 'stag', '#8a4a2a', '#6a5038', 'Every inn has one, and now so do you.'], ['elkh', 'Elk’s head, mounted', 'elk', '#6a4426', '#8a6a48', 'It sticks out a long way. Hang it where nobody runs.']] as const)
    .map(([id, name, horn, a, b, desc]): ItemDef => ({ id: 'mount_' + id, name, kind: 'collectible', rarity: 'uncommon', stack: true, value: 60, icon: { shape: 'pelt', a, b }, furn: { model: `head:deer:${a}:${b}:${horn}` }, desc, stats: 'A wall mount: set it on a wall of a house of your own (Arrange your house).' })),
  ...TROPHY_BEASTS.map((t): ItemDef => ({ id: 'mount_' + t.id, name: t.mount[0], kind: 'collectible', rarity: 'epic', stack: true, value: 0, icon: { shape: 'pelt', a: t.pal.a!, b: t.pal.b }, furn: { model: `head:deer:${t.pal.a}:${t.pal.c ?? '#7a6248'}:${t.pal.breed}:${t.pal.b}` }, desc: t.mount[1], stats: 'A wall mount: set it on a wall of a house of your own (Arrange your house).' })),
  { id: 'pack_hunter', name: 'Hunter’s frame pack', kind: 'collectible', rarity: 'epic', stack: false, value: 600, icon: { shape: 'bag', a: '#7a4e2a', b: '#e8d4b4' }, pack: { slots: 24, look: 7 }, desc: 'Perfect hide over an antler frame, with loops for a brace of rabbits. It sits so well that you forget it, and sit down on it.', stats: 'Use it to strap it on: your pack holds 24 more things for good.' },
];
