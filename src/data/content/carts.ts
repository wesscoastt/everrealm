import type { DialogueTree, GameApi } from '../../game/api';
import type { ItemDef } from '../items';
import type { NpcDef } from '../npcs';
import type { ShopDef } from '../shops';
import type { RimStyle } from '../../entities/voxmounts';
import type { RegionContent } from './types';

// CARTS (owner 2026-12-03: "players need to be able to get carts they can pull on their mount, it can hold players
// or items. and you buy it from a guy named poll boll, and you can buy swangas (the houston car rims) for your cart
// rims"). A cart hitches behind whatever horse or beast you ride: use it from the pack to hitch it, and again to
// unhitch. Hitched, your group rides on its benches and its bed holds goods, as a wagon's does (content/wagons.ts),
// and it stands with your horse where you leave her. Poll Boll builds them in the yard by Ansbury Stables, and fits
// the rims he calls swangas (entities/voxmounts.ts swanga): chrome wire wheels on whitewall tyres, poking out past
// the tyre, the way they do on the slabs in Houston. Once you've bought a set of rims they're yours for good; Poll
// changes them over for nothing.

/** What a cart is: the wagon behind, how many ride, and how many kinds of goods its bed holds. */
export interface CartDef { wagon: { kind: 'cart' | 'covered'; paint: string; canvas?: string }; seats: number; bed: number }

const cart = (id: string, name: string, rarity: ItemDef['rarity'], c: CartDef, desc: string): ItemDef => ({
  id, name, kind: 'collectible', rarity, stack: false, value: 0, icon: { shape: 'wheel', a: c.wagon.paint, b: c.wagon.canvas ?? '#8a5a32' }, cart: c, desc,
  stats: `A cart to hitch behind your mount: use it to hitch it, and again to unhitch. Seats ${c.seats}: you on the box and ${c.seats - 1} of your group on the benches. The bed holds ${c.bed} kinds of goods. A loaded cart rolls a little slower than a horse alone.`,
});
const rims = (style: RimStyle, name: string, a: string, desc: string): ItemDef => ({
  id: 'rims_' + style, name, kind: 'collectible', rarity: style === 'r84gold' ? 'epic' : 'rare', stack: false, value: 0, icon: { shape: 'wheel', a, b: '#f4f2ec' }, rims: style, desc,
  stats: 'Use it to fit them to your cart (and any cart you hitch after), for good. Poll Boll changes your rims over for nothing whenever you like.',
});

export const CART_ITEMS: ItemDef[] = [
  cart('cart_open', 'Open cart', 'uncommon', { wagon: { kind: 'cart', paint: '#2e4a7a' }, seats: 3, bed: 12 },
    'Poll\'s plainest: four wheels, a bed, a bench across the back. "Nothing wrong with plain," he says. "Plain is where you start."'),
  cart('cart_candy', 'Candy cart', 'rare', { wagon: { kind: 'cart', paint: '#b0101e' }, seats: 3, bed: 16 },
    'An open cart in Poll\'s candy red, laid on coat after coat until you can see your face in the tailboard.'),
  cart('cart_tilt', 'Purple tilt cart', 'rare', { wagon: { kind: 'covered', paint: '#5a1e8a', canvas: '#f0e4c8' }, seats: 5, bed: 24 },
    'Candy purple under a cream canvas tilt. Four friends in the back out of the rain, and room for what you dug up.'),
  cart('cart_rootbeer', 'Root-beer wagon', 'epic', { wagon: { kind: 'covered', paint: '#5a2a12', canvas: '#c8904a' }, seats: 5, bed: 30 },
    'Poll\'s best: root-beer brown under a canvas the colour of peanut butter. He built it for himself and then somebody offered him enough.'),
  rims('r83', '83s', '#dfe3ea', 'Chrome wire wheels on whitewall tyres with a gold stripe, the spokes running out to a hub that pokes past the tyre a hand\'s width, with a two-bar knock-off on the end.'),
  rims('r84', 'Swangas', '#dfe3ea', 'The 84s: they poke out twice as far as the 83s, with a three-bar spinner, and they swing wide on a corner. Poll\'s favourite. "They swang," he says, which is where the name comes from.'),
  rims('r84gold', 'Gold swangas', '#e8b830', 'Swangas in gold and chrome: the hub, the spinner and every other spoke in gold. People will hear you coming and turn round to look.'),
  rims('blades', 'Blades', '#dfe3ea', 'Two long flat chrome blades turning on the end of the poke. They catch the light every time they come round.'),
];

const STABLE: [number, number] = [619.5, 306.5];

const npcs: NpcDef[] = [
  { id: 'poll_boll', name: 'Poll Boll', title: 'Cartwright, rims fitted', schedule: [{ from: 0, to: 24, at: STABLE, face: [619.5, 310], anim: 'idle' }],
    look: { frame: 'm', skin: '#7a4a2e', hair: '#141210', hairStyle: 3, facial: 4, eyes: '#3a2a1a', tunic: '#5a1e8a', trim: '#e8b830', shirt: '#f4f0e8', trousers: '#2a2430', boots: '#1e1a16', hat: 'cap', hatColor: '#5a1e8a', earring: '#e8b830', apron: true, build: 1.12, age: 0.45 },
    barks: ['Slow down. Let them look at you.', 'Candy paint, swangas, whitewalls. That\'s a cart.', 'Plain wheels? On that? No.'] },
];

const STYLES: [RimStyle | null, string][] = [[null, 'the plain wheels'], ['r83', 'the 83s'], ['r84', 'the swangas'], ['r84gold', 'the gold swangas'], ['blades', 'the blades']];

const poll: DialogueTree = {
  start: (g) => (g.flag('pollMet') ? 'back' : 'p1'),
  nodes: {
    p1: { text: 'Poll Boll. I build carts, and I fit wheels on them people stop in the road to look at. You ride, I take it?', effect: (g) => g.setFlag('pollMet', true), next: 'p2' },
    p2: { text: 'A cart goes behind whatever you ride: horse, elk, the big slow lizards out east, I don\'t judge. Hitch it up and your friends ride in the back and your ore rides in the bed. Get down and it waits with your horse.', next: 'p3' },
    p3: { text: 'And the wheels. Anybody can sell you a cart. I sell you swangas: chrome wire wheels that poke out past the tyre, whitewalls with a gold stripe. Where I grew up we put them on everything that rolled.',
      options: [{ text: 'Where did you grow up?', next: 'where' }, { text: 'Show me the carts and the wheels.', effect: (g) => g.openShop('poll_boll') }, { text: 'Change my rims over.', next: 'swap' }, { text: 'Goodbye.' }] },
    where: { text: 'A long way south and a long time ago, in a hot flat town full of wide roads. People drove slow on purpose there, so you could see them. I came north with a bag of spokes and a lot of opinions.',
      options: [{ text: 'Show me the carts and the wheels.', effect: (g) => g.openShop('poll_boll') }, { text: 'Goodbye.' }] },
    back: { text: (g) => (g.flag('cartRims') ? 'There it is. Every head on the road turned, I bet.' : 'Still on plain wheels? Come on.'),
      options: [{ text: 'Show me the carts and the wheels.', effect: (g) => g.openShop('poll_boll') }, { text: 'Change my rims over.', next: 'swap' }, { text: 'Goodbye.' }] },
    swap: { text: (g) => (STYLES.some(([s]) => s && g.flag('rimsOwn:' + s)) ? 'Which ones? I\'ll have them on before you\'ve finished asking.' : 'You\'ve no rims to change to yet. Buy a set and I\'ll fit them for nothing.'),
      options: [
        ...STYLES.map(([s, name]) => ({
          text: `Put ${name} on.`,
          cond: (g: GameApi) => (s === null || !!g.flag('rimsOwn:' + s)) && (g.flag('cartRims') ?? null) !== s,
          effect: (g: GameApi) => { g.setFlag('cartRims', s); g.toast(s ? `Poll fits ${name}. He steps back to look, and nods.` : 'Poll takes them off, slowly, as if it hurts him.'); },
        })),
        { text: 'Leave them as they are.' },
      ] },
  },
};

const shop: ShopDef = { id: 'poll_boll', name: 'Poll Boll\'s carts and wheels', owner: 'poll_boll', buyRate: () => 0.5, footer: () => 'Poll pays half of an item\'s worth',
  stock: [{ item: 'cart_open', price: 600 }, { item: 'cart_candy', price: 1500 }, { item: 'cart_tilt', price: 3000 }, { item: 'cart_rootbeer', price: 6000 },
    { item: 'rims_r83', price: 1200 }, { item: 'rims_r84', price: 2400 }, { item: 'rims_blades', price: 3600 }, { item: 'rims_r84gold', price: 4800 }] };

export const CART_CONTENT: RegionContent = {
  id: 'carts', items: CART_ITEMS, npcs, dialogue: { poll_boll: poll }, shops: { poll_boll: shop },
  // one of his carts stands in the yard on its swangas, for show
  pieces: [{ id: 'pollShowCart', kind: 'wagon', x: 623.5, z: 308.5, ry: Math.PI / 2, tint: '#b0101e', when: () => true }],
};
